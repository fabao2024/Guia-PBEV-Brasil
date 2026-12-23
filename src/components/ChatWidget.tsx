import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageSquare, X, Send, Sparkles, User, Bot, ExternalLink } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { AFFILIATE_DISCLOSURE, CAR_DB } from '../constants';
import { Car, ChatMessage, powertrainOf } from '../types';
import { combinedRangeOf, electricRangeOf } from '../utils/powertrain';
import { sanitizeChatInput, validateChatInput } from '../utils/sanitize';
import { track } from '../utils/analytics';
import WhatsAppCta from './WhatsAppCta';
import { useRateLimit } from '../hooks/useRateLimit';
import { LEAD_CAPTURE_ENABLED } from '../config/leadCapture';
import { toSlug } from '../utils/slug';
import {
  newConversationId,
  sendConsultorMessage,
  type ConsultorLink,
} from '../services/consultorChat';

/**
 * Consultor de IA no servidor (desenho de 14/12/2026): o widget chama
 * POST https://bot.guiapbev.cloud/api/consultor/chat e a chave do modelo
 * fica só no servidor — sem tela de configuração nem chave do visitante.
 *
 * O roteamento determinístico local (parceiros/leads/financiamento) e a
 * busca por filtros abaixo duplicam o que o servidor faz antes do LLM;
 * ficam apenas como FALLBACK OFFLINE: se o endpoint estiver fora, no teto
 * ou responder fallback, o visitante vê o assistente determinístico
 * (quiz + respostas prontas), nunca erro nem pedido de chave. O caminho
 * principal é sempre o servidor — inclusive "comprar wallbox", que lá
 * recebe produto + selo + CTA de instalação juntos.
 */

const QUIZ_OPTIONS: Record<number, { pt: string[]; en: string[] }> = {
  1: { pt: ['Até 60km', '60–120km', 'Mais de 120km'], en: ['Up to 60km', '60–120km', 'Over 120km'] },
  2: { pt: ['Até R$150k', 'Até R$250k', 'Até R$400k', 'Sem limite'], en: ['Up to R$150k', 'Up to R$250k', 'Up to R$400k', 'No limit'] },
  3: { pt: ['Em casa à noite', 'No trabalho', 'Só eletroposto público'], en: ['At home overnight', 'At work', 'Public fast chargers only'] },
  4: { pt: ['Compacto/Hatch', 'SUV', 'Sedan', 'Não importa'], en: ['Compact/Hatch', 'SUV', 'Sedan', 'No preference'] },
  5: { pt: ['Menor preço', 'Maior autonomia', 'Marca conhecida', 'Design/Luxo'], en: ['Lowest price', 'Longest range', 'Well-known brand', 'Design & Luxury'] },
};

const QUIZ_QUESTIONS: Record<number, { pt: string; en: string }> = {
  1: { pt: 'Quantos km você roda por dia, em média?', en: 'How many km do you drive per day on average?' },
  2: { pt: 'Qual é seu orçamento máximo?', en: 'What is your maximum budget?' },
  3: { pt: 'Onde você vai carregar o carro principalmente?', en: 'Where will you mainly charge your car?' },
  4: { pt: 'Que tipo de carro prefere?', en: 'What type of car do you prefer?' },
  5: { pt: 'O que pesa mais na sua decisão?', en: 'What matters most in your decision?' },
};

const QUIZ_INTRO = {
  pt: 'Ótimo! São apenas 5 perguntas rápidas para encontrar o EV ideal para você.',
  en: 'Great! Just 5 quick questions to find your ideal EV.',
};

const KNOWN_BRANDS = ['BMW', 'Mercedes-Benz', 'Volvo', 'Hyundai', 'Kia', 'Nissan', 'Renault', 'Peugeot', 'Citroen', 'Fiat', 'Chevrolet', 'BYD', 'Mini', 'Audi'];

function buildQuizReason(car: Car, dailyKm: number, budget: number, preferredCats: string[], priority: string, isEn: boolean, charging?: string): string {
  const pt = powertrainOf(car);
  const noHomeCharging = charging !== undefined && /público|public|eletroposto|fast charger/i.test(charging);
  if (pt === 'HEV') return isEn ? `Self-charging hybrid, no plug needed${car.fuelConsumptionKml ? ` (${car.fuelConsumptionKml} km/L city)` : ''}` : `Híbrido sem tomada, sem dependência de recarga${car.fuelConsumptionKml ? ` (${car.fuelConsumptionKml} km/l cidade)` : ''}`;
  if (noHomeCharging && (pt === 'PHEV' || pt === 'REEV') && (electricRangeOf(car) ?? 0) < dailyKm) return isEn ? `Runs on fuel when you can't charge, electric when you can` : `Roda no combustível quando não dá para carregar e no elétrico quando dá`;
  if ((pt === 'PHEV' || pt === 'REEV') && (electricRangeOf(car) ?? 0) >= dailyKm) return isEn ? `Electric range covers your daily drive (${electricRangeOf(car)}km)` : `Autonomia elétrica cobre seu trajeto diário (${electricRangeOf(car)}km)`;
  if ((pt === 'PHEV' || pt === 'REEV') && (combinedRangeOf(car) ?? 0) >= dailyKm * 2) return isEn ? `Combined autonomy adds flexibility beyond the electric mode (${combinedRangeOf(car)}km)` : `A autonomia total combinada amplia o uso além do modo elétrico (${combinedRangeOf(car)} km)`;
  const electricRange = electricRangeOf(car) ?? 0;
  if (pt === 'BEV' && electricRange >= dailyKm * 3) return isEn ? `Exceptional PBEV range for your daily use (${electricRange}km)` : `Autonomia PBEV excepcional para seu uso diário (${electricRange} km)`;
  if (pt === 'BEV' && electricRange >= dailyKm * 2) return isEn ? `Comfortable PBEV range for your daily km (${electricRange}km)` : `Autonomia PBEV confortável para seu uso diário (${electricRange} km)`;
  if (priority.includes('preço') || priority.includes('price')) return isEn ? 'Best value for money in this selection' : 'Melhor custo-benefício desta seleção';
  if ((priority.includes('autonomia') || priority.includes('range')) && pt === 'BEV' && electricRange >= 400) return isEn ? 'One of the longest PBEV ranges available' : 'Uma das maiores autonomias PBEV disponíveis';
  if ((priority.includes('conhecida') || priority.includes('known')) && KNOWN_BRANDS.includes(car.brand)) return isEn ? `Well-known and trusted brand` : `Marca reconhecida e confiável`;
  if (preferredCats.includes(car.cat)) return isEn ? 'Matches your preferred body style' : 'Categoria exatamente como você prefere';
  return isEn ? `Well-balanced option within your budget` : `Opção equilibrada dentro do seu orçamento`;
}

export function computeQuizResults(answers: string[], lang: string): string {
  const isEn = lang === 'en';

  const kmAns = answers[0];
  const dailyKm = kmAns.includes('60') && (kmAns.startsWith('Até') || kmAns.startsWith('Up to')) ? 40
    : kmAns.includes('120') ? 90 : 180;

  const budgetAns = answers[1];
  const budget = budgetAns.includes('150') ? 150000
    : budgetAns.includes('250') ? 250000
    : budgetAns.includes('400') ? 400000
    : Infinity;

  const chargingAns = answers[2] ?? '';
  const publicOnly = /público|public|eletroposto|fast charger/i.test(chargingAns);
  const homeOrWork = !publicOnly;

  const catAns = answers[3];
  const catMap: Record<string, string[]> = {
    'Compacto/Hatch': ['Compacto', 'Urbano'], 'Compact/Hatch': ['Compacto', 'Urbano'],
    'SUV': ['SUV'], 'Sedan': ['Sedan'], 'Não importa': [], 'No preference': [],
  };
  const preferredCats = catMap[catAns] ?? [];
  const priority = answers[4];

  const scored = CAR_DB
    .filter(car => car.price <= budget * 1.1)
    .map(car => {
      let score = 0;
      const pt = powertrainOf(car);
      const neededRange = dailyKm * 2.5;
      if (pt === 'PHEV' || pt === 'REEV') {
        // Autonomia elétrica cobre o dia = pontuação máxima de alcance
        const eRange = electricRangeOf(car) ?? 0;
        const totalRange = combinedRangeOf(car) ?? 0;
        if (eRange >= dailyKm) score += 40;
        else if ((car.fuelConsumptionKml ?? 0) >= 14) score += 35;
        else if ((car.fuelConsumptionKml ?? 0) >= 11) score += 25;
        else if (totalRange >= neededRange) score += 40;
        else if (totalRange >= dailyKm * 1.5) score += 20;
        else score += 5;
      } else if (pt === 'HEV') {
        const kml = car.fuelConsumptionKml ?? 0;
        if (kml >= 14) score += 35;
        else if (kml >= 11) score += 25;
        else if (kml > 0) score += 15;
        else score += 5;
      } else {
        const electricRange = electricRangeOf(car) ?? 0;
        if (electricRange >= neededRange) score += 40;
        else if (electricRange >= dailyKm * 1.5) score += 20;
        else score += 5;
      }
      // Onde carrega: sem recarga em casa penaliza BEV e premia HEV/PHEV-sustentação
      if (publicOnly) {
        if (pt === 'BEV') score -= 15;
        else if (pt === 'HEV') score += 20;
        else if ((car.electricRangeKm ?? 0) >= dailyKm) score += 10;
        else score += 5;
      } else if (homeOrWork && (pt === 'BEV' || (car.electricRangeKm ?? 0) >= dailyKm)) {
        score += 10;
      }
      if (car.price <= budget) {
        score += 25;
        if (budget !== Infinity) score += Math.round((1 - car.price / budget) * 10);
      }
      if (preferredCats.length === 0 || preferredCats.includes(car.cat)) score += 20;
      if ((priority.includes('preço') || priority.includes('price'))) score += Math.max(0, 15 - Math.round(car.price / 30000));
      else if (priority.includes('autonomia') || priority.includes('range')) score += Math.min(15, Math.round((electricRangeOf(car) ?? 0) / 30));
      else if ((priority.includes('conhecida') || priority.includes('known')) && KNOWN_BRANDS.includes(car.brand)) score += 15;
      else if ((priority.includes('Luxo') || priority.includes('Luxury') || priority.includes('Design')) && car.cat === 'Luxo') score += 15;
      return { car, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (scored.length === 0) {
    return isEn
      ? 'No vehicles found within your budget. Try increasing your budget range.'
      : 'Nenhum veículo encontrado dentro do seu orçamento. Tente aumentar a faixa de preço.';
  }

  const intro = isEn ? '**Your top 3 matches:**\n\n' : '**Os 3 mais adequados para você:**\n\n';

  const items = scored.map(({ car }, i) => {
    const price = `R$ ${car.price.toLocaleString('pt-BR')}`;
    const reason = buildQuizReason(car, dailyKm, budget, preferredCats, priority, isEn, chargingAns);
    const pt = powertrainOf(car);
    const metrics = pt === 'HEV'
      ? `${car.fuelConsumptionKml ? `${car.fuelConsumptionKml} km/L` : 'consumo não informado'}`
      : pt === 'BEV'
        ? `${electricRangeOf(car) ?? '—'} km PBEV`
        : `${electricRangeOf(car) ?? '—'} km elétricos${combinedRangeOf(car) ? ` · ${combinedRangeOf(car)} km totais combinados` : ''}${car.fuelConsumptionKml ? ` · ${car.fuelConsumptionKml} km/L` : ''}`;
    return `${i + 1}. **${car.brand} ${car.model}** [${pt}] — ${price} · ${metrics}\n_${reason}_`;
  }).join('\n\n');

  const outro = isEn
    ? '\n\nWould you like to compare any of these models?'
    : '\n\nQuer comparar algum desses modelos?';

  return intro + items + outro;
}

// Suggest EV flow
interface SuggestEVData {
  brand: string; model: string; price: string;
  range: string; category: string; source: string; notes: string;
}
const SUGGEST_MARKER = 'SUGGEST_EV_READY:';

function sanitizeSuggestField(value: string): string {
  return String(value ?? '').replace(/[<>"'&]/g, '').replace(/\n/g, ' ').trim().substring(0, 200);
}

function parseSuggestEV(text: string): { data: SuggestEVData | null; cleanText: string } {
  const idx = text.indexOf(SUGGEST_MARKER);
  if (idx === -1) return { data: null, cleanText: text };
  try {
    const data = JSON.parse(text.slice(idx + SUGGEST_MARKER.length).trim()) as SuggestEVData;
    const price = parseFloat(data.price);
    const range = parseFloat(data.range);
    if (price > 0 && (price < 30000 || price > 5000000)) return { data: null, cleanText: text };
    if (range > 0 && (range < 50 || range > 2000)) return { data: null, cleanText: text };
    return { data, cleanText: text.slice(0, idx).trim() };
  } catch { return { data: null, cleanText: text }; }
}

function buildIssueURL(data: SuggestEVData): string {
  const title = `[Sugestão EV] ${sanitizeSuggestField(data.brand)} ${sanitizeSuggestField(data.model)}`;
  const body = [
    `**Marca:** ${sanitizeSuggestField(data.brand)}`,
    `**Modelo:** ${sanitizeSuggestField(data.model)}`,
    `**Preço:** R$ ${sanitizeSuggestField(data.price)}`,
    `**Autonomia:** ${sanitizeSuggestField(data.range)} km`,
    `**Categoria:** ${sanitizeSuggestField(data.category)}`,
    `**Fonte:** ${sanitizeSuggestField(data.source)}`,
    data.notes ? `**Observações:** ${sanitizeSuggestField(data.notes)}` : '',
    '',
    '*Sugestão enviada via Consultor IA — Guia PBEV Brasil*',
  ].filter(Boolean).join('\n');
  return `https://github.com/fabao2024/Guia-PBEV-Brasil/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}&labels=sugest%C3%A3o-ev`;
}


export type PbevInteractionRoute =
  | { type: 'partner' }
  | { type: 'lead'; modality: 'seguro' | 'wallbox' | 'financiamento' | 'compra' | 'frota' | 'energia_solar_recarga' | 'limpeza_sistema_solar' }
  | { type: 'informational' };

function normalizeInteractionText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function classifyPbevInteraction(text: string): PbevInteractionRoute {
  const normalized = ` ${normalizeInteractionText(text)} `;
  const partnerSignals = [
    'sou fornecedor', 'somos fornecedores', 'sou parceiro', 'ser parceiro', 'quero ser parceiro',
    'programa de parceiros', 'receber leads', 'leads para minha empresa', 'cadastrar minha empresa',
    'somos instaladores', 'sou instalador', 'instalador de wallbox', 'corretora de seguro', 'empresa de recarga',
  ];
  const hasPartnerSignal = partnerSignals.some(signal => normalized.includes(signal));
  const hasBusinessActor = [' nossa empresa ', ' minha empresa ', ' somos ', ' trabalho com '].some(signal => normalized.includes(signal));
  const hasSupplierCategory = [' wallbox ', ' instalacao ', ' recarga ', ' seguro ', ' financiamento ', ' energia solar ', ' limpeza de placas '].some(signal => normalized.includes(signal));
  const hasPartnerWord = [' parceiro ', ' fornecedor ', ' leads ', ' cadastrar '].some(signal => normalized.includes(signal));
  if (hasPartnerSignal || (hasBusinessActor && hasSupplierCategory && hasPartnerWord)) return { type: 'partner' };

  if (/(seguro|apolice|apólice|cot(ar|acao|ação).*seguro)/i.test(text)) return { type: 'lead', modality: 'seguro' };
  if (/(limp(?:ar|eza)|lav(?:ar|agem)|higieniza(?:r|[çc][aã]o)).{0,80}(placas?|pain[eé]is?).{0,60}(solar(?:es)?|fotovoltaic[ao]s?)|(placas?|pain[eé]is?).{0,60}(solar(?:es)?|fotovoltaic[ao]s?).{0,80}(limp(?:ar|eza)|lav(?:ar|agem)|higieniza(?:r|[çc][aã]o))/i.test(text)) return { type: 'lead', modality: 'limpeza_sistema_solar' };
  if (/(wallbox|carregador residencial|instalar carregador|instalação de carregador|instalacao de carregador)/i.test(text)) return { type: 'lead', modality: 'wallbox' };
  if (/(energia solar|solar.*recarga|recarga.*solar|financia(r|mento).*(solar|fotovoltaic))/i.test(text)) return { type: 'lead', modality: 'energia_solar_recarga' };
  if (/(financiamento|financiar|parcela|entrada|taxa zero|leasing|cons[oó]rcio|cr[eé]dito)/i.test(text)) return { type: 'lead', modality: 'financiamento' };
  if (/(frota|cnpj|empresa.*ve[ií]culo|eletrifica[çc][aã]o de frota)/i.test(text)) return { type: 'lead', modality: 'frota' };
  if (/(comprar|compra|cot(a|ar|acao|ação)|proposta|concession[aá]ria|vendedor|tenho interesse)/i.test(text)) return { type: 'lead', modality: 'compra' };
  return { type: 'informational' };
}

export function buildPbevRedirectResponse(
  route: PbevInteractionRoute,
  lang: string,
  leadCaptureEnabled = LEAD_CAPTURE_ENABLED,
): string {
  const isEn = lang === 'en';
  if (route.type === 'partner') {
    return isEn
      ? 'This looks like a supplier/partner request. The partner flow is separate from consumer leads. Apply here: https://guiapbev.cloud/parceiros/. Guia PBEV reviews each supplier by category, coverage, SLA and LGPD/compliance before activation.'
      : 'Isso parece uma solicitação de fornecedor/parceiro. Esse fluxo é separado dos leads de consumidores. Faça a candidatura da sua empresa em https://guiapbev.cloud/parceiros/. O Guia PBEV avalia categoria, cobertura, SLA e LGPD antes de aprovar qualquer parceiro.';
  }
  if (route.type === 'lead') {
    if (route.modality === 'wallbox' || route.modality === 'energia_solar_recarga' || route.modality === 'limpeza_sistema_solar') {
      if (!leadCaptureEnabled) {
        return isEn
          ? 'The solar, wallbox and solar-panel cleaning partner pilot is still being validated and is not accepting requests yet.'
          : 'O piloto de parceiros para energia solar, wallbox e limpeza de placas ainda está em validação e ainda não está recebendo solicitações.';
      }
      const label = route.modality === 'wallbox'
        ? 'wallbox/instalação'
        : route.modality === 'energia_solar_recarga'
          ? 'energia solar para recarga'
          : 'limpeza de placas solares';
      const url = `https://guiapbev.cloud/interesse?servico=${route.modality}&origem=chat`;
      return isEn
        ? `The current pilot supports ${label}. Complete the qualification and explicit consent form so Guia PBEV can review the request before routing it to the selected partner: ${url}`
        : `O piloto atual atende ${label}. Preencha a qualificação e o consentimento explícito para o Guia PBEV revisar a solicitação antes do encaminhamento ao parceiro selecionado: ${url}`;
    }
    if (route.modality === 'financiamento') {
      return isEn
        ? 'Guia PBEV does not offer or route vehicle-acquisition financing. The current partner pilot is limited to solar, wallbox and solar-panel cleaning services.'
        : 'O Guia PBEV não oferece nem encaminha financiamento para aquisição de veículos. O piloto atual é restrito a energia solar, wallbox e limpeza de placas.';
    }
    return isEn
      ? 'The current partner pilot is limited to solar, wallbox and solar-panel cleaning. Guia PBEV can still help with informational EV research, but this request is not routed to a commercial partner.'
      : 'O piloto atual de parceiros é restrito a energia solar, wallbox e limpeza de placas. Posso ajudar na pesquisa informativa sobre EVs, mas esta solicitação não será encaminhada comercialmente.';
  }
  return '';
}


// ── RAG: query decomposition + metadata filtering ────────────────────────────
export interface QueryFilters {
  maxPrice?: number;
  minRange?: number;
  categories?: string[];
  brands?: string[];
  traction?: string[];
  powertrains?: Array<'BEV' | 'PHEV' | 'HEV' | 'REEV'>;
}

export function extractQueryFilters(query: string, lang: string): QueryFilters {
  const isEn = lang === 'en';
  const lower = query.toLowerCase();
  const filters: QueryFilters = {};

  // Parse numeric tokens: "200k", "200.000" (BR), "200,000" (US), "200 mil"
  function parseAmount(raw: string): number {
    const s = raw.replace(/\s/g, '').toLowerCase();
    // Remove BR thousands dots (e.g. "200.000" → "200000") but keep decimal commas
    const cleaned = s
      .replace(/\.(?=\d{3}(?!\d))/g, '')
      .replace(',', '.');
    const val = parseFloat(cleaned.replace(/[^0-9.]/g, ''));
    if (s.endsWith('k')) return val * 1000;
    if (s.startsWith('mil') || s.endsWith('mil')) return val * 1000;
    return val;
  }

  // Max price
  const maxPriceRx = isEn
    ? /(?:under|below|less than|up to|max(?:imum)?|no more than)\s*r?\$?\s*([\d.,]+\s*k?)/i
    : /(?:menos de|até|abaixo de|no máximo|máximo de)\s*r?\$?\s*([\d.,]+\s*(?:mil|k)?)/i;
  const maxPriceM = lower.match(maxPriceRx);
  if (maxPriceM) {
    const val = parseAmount(maxPriceM[1]);
    if (val >= 30_000 && val <= 5_000_000) filters.maxPrice = val;
  }

  // Min range
  const minRangeRx = isEn
    ? /(?:more than|at least|over|min(?:imum)?)\s*([\d]+)\s*km/i
    : /(?:mais de|pelo menos|acima de|mínimo de|no mínimo)\s*([\d]+)\s*km/i;
  const minRangeM = lower.match(minRangeRx);
  if (minRangeM) {
    const val = parseInt(minRangeM[1]);
    if (val >= 50 && val <= 2000) filters.minRange = val;
  }

  // Category
  const catKws: Record<string, string[]> = {
    'SUV':       ['suv', 'crossover', 'utilitário esportivo'],
    'Sedan':     ['sedan', 'berlina'],
    'Compacto':  isEn ? ['compact', 'hatch', 'hatchback'] : ['compacto', 'hatch', 'hatchback'],
    'Urbano':    isEn ? ['urban', 'city car', 'city'] : ['urbano', 'citadino', 'pequeno'],
    'Luxo':      isEn ? ['luxury', 'premium', 'executive'] : ['luxo', 'premium', 'executivo', 'luxuoso'],
    'Comercial': isEn ? ['commercial', 'van', 'cargo', 'fleet'] : ['comercial', 'van', 'carga', 'frota'],
  };
  const foundCats = Object.entries(catKws)
    .filter(([, kws]) => kws.some(kw => lower.includes(kw)))
    .map(([cat]) => cat);
  if (foundCats.length > 0) filters.categories = foundCats;

  // Brand (exact substring match against known brands)
  const foundBrands = [...new Set(CAR_DB.map(c => c.brand))].filter(b =>
    lower.includes(b.toLowerCase())
  );
  if (foundBrands.length > 0) filters.brands = foundBrands;

  // Traction
  const tractionKws: Array<[string[], 'FWD' | 'RWD' | 'AWD']> = [
    [['fwd', 'tração dianteira', 'dianteira', 'front-wheel drive', 'front wheel'], 'FWD'],
    [['rwd', 'tração traseira', 'traseira', 'rear-wheel drive', 'rear wheel'],     'RWD'],
    [['awd', '4x4', 'tração integral', 'integral', 'all-wheel drive', 'all wheel',
      'quattro', 'xdrive', '4matic', '4motion'], 'AWD'],
  ];
  const foundTraction = tractionKws
    .filter(([kws]) => kws.some(kw => lower.includes(kw)))
    .map(([, t]) => t);
  if (foundTraction.length > 0) filters.traction = foundTraction;

  // Powertrain — "híbrido", "plug-in", "sem tomada", "flex", "extensor", 100% elétrico
  const ptKws: Array<[string[], 'BEV' | 'PHEV' | 'HEV' | 'REEV']> = [
    [['phev', 'plug-in', 'plug in', 'hibrido plug', 'híbrido plug', 'hybrid plug'], 'PHEV'],
    [['reev', 'erev', 'extensor', 'range extender', 'ultra-híbrido', 'ultra-hibrido', 'ultra hibrido'], 'REEV'],
    [['hev', 'hibrido convencional', 'híbrido convencional', 'autocarregável', 'sem tomada'], 'HEV'],
    [[isEn ? 'hybrid' : 'hibrido', isEn ? '' : 'híbrido'], 'HEV'],
    [['100% el', '100 % el', 'puramente el', 'totalmente el', 'bev', 'somente bateria'], 'BEV'],
  ];
  const foundPt = ptKws
    .filter(([kws]) => kws.some(kw => kw && lower.includes(kw)))
    .map(([, t]) => t);
  // "híbrido" genérico = qualquer híbrido (HEV/PHEV/REEV), salvo menção explícita
  // a plug-in, extensor, convencional ou sem tomada
  if (foundPt.length > 0) {
    if (/(convencional|sem tomada|autocarreg)/i.test(query)) {
      filters.powertrains = ['HEV'];
    } else {
      const specific = [...new Set(foundPt.filter(t => t !== 'HEV'))];
      filters.powertrains = (specific.length > 0 ? specific : ['HEV', 'PHEV', 'REEV']) as Array<'BEV' | 'PHEV' | 'HEV' | 'REEV'>;
    }
  }

  return filters;
}

function retrieveRelevantCars(filters: QueryFilters): Car[] {
  let results = CAR_DB.filter(c => !c.discontinued);
  if (filters.maxPrice  !== undefined) results = results.filter(c => c.price <= filters.maxPrice!);
  if (filters.minRange !== undefined) results = results.filter(c => (electricRangeOf(c) ?? 0) >= filters.minRange!);
  if (filters.categories?.length)      results = results.filter(c => filters.categories!.includes(c.cat));
  if (filters.brands?.length)          results = results.filter(c => filters.brands!.some(b => b.toLowerCase() === c.brand.toLowerCase()));
  if (filters.traction?.length)        results = results.filter(c => !!c.traction && filters.traction!.includes(c.traction));
  if (filters.powertrains?.length)     results = results.filter(c => filters.powertrains!.includes(powertrainOf(c)));
  return results.sort((a, b) => a.price - b.price);
}


/**
 * Assistente determinístico local (fallback offline): roteamento de
 * parceiros/leads, lista do catálogo por filtros da pergunta e ajuda
 * genérica com quiz/acessórios. Sem IA, sem inventar número: só dado do
 * catálogo do próprio site, com link da ficha.
 */
export function buildOfflineFallbackResponse(text: string, lang: string): string {
  const isEn = lang === 'en';
  const route = classifyPbevInteraction(text);
  if (route.type !== 'informational') {
    return buildPbevRedirectResponse(route, lang);
  }

  const intro = isEn
    ? 'The AI consultant is unavailable right now, so here is the automatic assistant (no AI):'
    : 'O consultor de IA está indisponível no momento; aqui vai o assistente automático (sem IA):';

  const filters = extractQueryFilters(text, lang);
  if (Object.keys(filters).length > 0) {
    const relevant = retrieveRelevantCars(filters).slice(0, 5);
    if (relevant.length > 0) {
      const lines = relevant.map((car) => {
        const pt = powertrainOf(car);
        const metrics = pt === 'HEV'
          ? `${car.fuelConsumptionKml ?? '—'} km/L`
          : pt === 'BEV'
            ? `${electricRangeOf(car) ?? '—'} km PBEV`
            : `${electricRangeOf(car) ?? '—'} km elétricos${combinedRangeOf(car) ? ` · ${combinedRangeOf(car)} km combinados` : ''}`;
        return `- **${car.brand} ${car.model}** [${pt}] — R$ ${car.price.toLocaleString('pt-BR')} · ${metrics} · https://guiapbev.cloud/carro/${toSlug(car.brand, car.model)}`;
      });
      return `${intro}\n\n${lines.join('\n')}\n\n${isEn
        ? 'Reference prices from the catalog; check the model page for details. You can also take the recommendation quiz or browse accessories at https://guiapbev.cloud/acessorios'
        : 'Preços de referência do catálogo; confira os detalhes na ficha do modelo. Você também pode fazer o quiz de recomendação ou ver os acessórios em https://guiapbev.cloud/acessorios'}`;
    }
  }

  return `${intro}\n\n${isEn
    ? 'I can help right now with the recommendation quiz (no AI), the catalog at https://guiapbev.cloud, chargers and accessories at https://guiapbev.cloud/acessorios, or WhatsApp below. Try the quiz chip or ask again in a few minutes.'
    : 'Posso ajudar agora com o quiz de recomendação (sem IA), o catálogo em https://guiapbev.cloud, carregadores e acessórios em https://guiapbev.cloud/acessorios, ou pelo WhatsApp abaixo. Use o chip do quiz ou tente de novo em alguns minutos.'}`;
}

interface WidgetMessage extends ChatMessage {
  hasAffiliateLink?: boolean;
  links?: ConsultorLink[];
}

interface ChatWidgetProps {
  compareBarVisible?: boolean;
  triggerSuggest?: boolean;
  onTriggerSuggestHandled?: () => void;
  /** Abre o chat a partir da navegação da página. */
  openRequested?: boolean;
  onOpenHandled?: () => void;
  /** Sem o botão flutuante, quando a página já tem o item Consultor. */
  hideLauncher?: boolean;
}

export default function ChatWidget({ compareBarVisible = false, triggerSuggest = false, onTriggerSuggestHandled, openRequested = false, onOpenHandled, hideLauncher = false }: ChatWidgetProps) {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<WidgetMessage[]>([
    { role: 'model', text: t('chat.welcome') }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chipsVisible, setChipsVisible] = useState(true);
  const [quizStep, setQuizStep] = useState(0); // 0 = not in quiz, 1–5 = active step
  const [quizDone, setQuizDone] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<string[]>([]);
  const [suggestData, setSuggestData] = useState<SuggestEVData | null>(null);
  const [suggestIssueURL, setSuggestIssueURL] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const conversationIdRef = useRef<string>(newConversationId());
  const langRef = useRef(i18n.language);
  const { checkRateLimit, recordRequest } = useRateLimit();

  // Reset conversation when language changes
  useEffect(() => {
    if (langRef.current !== i18n.language) {
      langRef.current = i18n.language;
      conversationIdRef.current = newConversationId();
      setMessages([{ role: 'model', text: t('chat.welcome') }]);
      setChipsVisible(true);
      setQuizStep(0);
      setQuizDone(false);
      setQuizAnswers([]);
      setSuggestData(null);
      setSuggestIssueURL('');
    }
  }, [i18n.language, t]);

  useEffect(() => {
    if (!openRequested) return;
    setIsOpen(true);
    onOpenHandled?.();
  }, [openRequested, onOpenHandled]);

  // Auto-trigger suggest EV flow when requested from outside
  useEffect(() => {
    if (!triggerSuggest) return;
    setIsOpen(true);
    onTriggerSuggestHandled?.();
    // Wait for the widget to open, then send the suggest chip message
    const timer = setTimeout(async () => {
      await handleChipClick(t('chat.chipSuggestEVMsg'));
    }, 600);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerSuggest]);

  useEffect(() => {
    if (isOpen) {
      track('chat_open', { catalog_size: CAR_DB.length });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [messages, isOpen]);

  const doSend = async (text: string) => {
    setChipsVisible(false);

    // Rate limiting (cliente; o servidor tem os limites que valem)
    const rateLimitResult = checkRateLimit();
    if (!rateLimitResult.allowed) {
      const seconds = Math.ceil(rateLimitResult.retryAfterMs / 1000);
      setMessages(prev => [...prev, {
        role: 'model',
        text: t('chat.rateLimit', { seconds })
      }]);
      return;
    }

    // Sanitize and validate
    const sanitized = sanitizeChatInput(text);
    track('chat_question', {
      length: sanitized.length,
      has_compare_intent: /compar|versus|vs|melhor|better/i.test(sanitized),
      has_price_intent: /preço|valor|custa|barato|caro|price|cost/i.test(sanitized),
    });
    const validation = validateChatInput(sanitized, i18n.language);
    if (!validation.valid) {
      setMessages(prev => [...prev, { role: 'model', text: validation.error! }]);
      return;
    }

    // Histórico: conversa até aqui, sem a saudação inicial enlatada.
    const history = messages
      .slice(1)
      .map((msg) => ({ role: msg.role, text: msg.text }));
    setMessages(prev => [...prev, { role: 'user', text: sanitized }]);
    setIsLoading(true);
    recordRequest();

    try {
      const result = await sendConsultorMessage({
        conversationId: conversationIdRef.current,
        message: sanitized,
        history,
      });
      // Suggest EV flow — detect SUGGEST_EV_READY: marker
      const { data: evData, cleanText } = parseSuggestEV(result.reply);
      if (evData) {
        setSuggestData(evData);
        setSuggestIssueURL(buildIssueURL(evData));
      }
      setMessages(prev => [...prev, {
        role: 'model',
        text: evData ? cleanText : result.reply,
        hasAffiliateLink: result.hasAffiliateLink,
        links: result.links,
      }]);
    } catch {
      // Endpoint fora/teto/timeout: assistente determinístico local,
      // sem erro visível nem pedido de chave.
      track('chat_fallback_offline', {});
      setMessages(prev => [...prev, {
        role: 'model',
        text: buildOfflineFallbackResponse(sanitized, i18n.language),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;
    const text = inputValue.trim();
    setInputValue('');
    await doSend(text);
  };

  const startQuiz = (userMsg: string) => {
    const lang = i18n.language === 'en' ? 'en' : 'pt';
    setChipsVisible(false);
    setQuizAnswers([]);
    setQuizStep(1);
    setMessages(prev => [
      ...prev,
      { role: 'user', text: userMsg },
      { role: 'model', text: `${QUIZ_INTRO[lang]}\n\n${QUIZ_QUESTIONS[1][lang]}` },
    ]);
  };

  const handleChipClick = async (msg: string, startsQuiz = false) => {
    if (isLoading) return;
    if (startsQuiz) {
      startQuiz(msg);
    } else {
      await doSend(msg);
    }
  };

  const handleQuizOption = (option: string) => {
    if (isLoading) return;
    const newAnswers = [...quizAnswers, option];
    setQuizAnswers(newAnswers);
    setMessages(prev => [...prev, { role: 'user', text: option }]);

    if (quizStep >= 5) {
      // All answers collected — compute result locally, zero API calls
      setQuizStep(0);
      setQuizDone(true);
      const result = computeQuizResults(newAnswers, i18n.language);
      setMessages(prev => [...prev, { role: 'model', text: result }]);
    } else {
      const nextStep = quizStep + 1;
      setQuizStep(nextStep);
      const lang = i18n.language === 'en' ? 'en' : 'pt';
      setMessages(prev => [...prev, { role: 'model', text: QUIZ_QUESTIONS[nextStep][lang] }]);
    }
  };

  const handleRestartQuiz = () => {
    const lang = i18n.language === 'en' ? 'en' : 'pt';
    setQuizDone(false);
    setQuizAnswers([]);
    setQuizStep(1);
    setMessages(prev => [
      ...prev,
      { role: 'model', text: `${QUIZ_INTRO[lang]}\n\n${QUIZ_QUESTIONS[1][lang]}` },
    ]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const affiliateSeal = t('details.affiliateDisclosure', AFFILIATE_DISCLOSURE);

  return (
    <div className={`fixed right-4 sm:right-6 z-50 flex flex-col items-end transition-all duration-300 ${hideLauncher
      ? (compareBarVisible ? 'bottom-44 xl:bottom-24' : 'bottom-[calc(4.5rem+env(safe-area-inset-bottom))] xl:bottom-6')
      : (compareBarVisible ? 'bottom-28 sm:bottom-24' : 'bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6')}`}>
      {isOpen && (
        <div className="w-[calc(100vw-2rem)] max-w-96 h-[min(500px,72dvh)] bg-[#1c1e26] rounded-2xl shadow-2xl border border-white/10 flex flex-col mb-4 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#1c1e26]/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Sparkles className="text-yellow-300 w-4 h-4" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">{t('chat.headerTitle')}</h3>
                <p className="text-blue-100 text-xs font-medium">{t('chat.headerSubtitle')}</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white transition"
              aria-label={t('chat.close', 'Fechar')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Aviso de IA */}
          <p className="m-0 px-4 py-2 bg-[#0a0b12] border-b border-white/10 text-[11px] leading-snug text-slate-400">
            {t('chat.aiNotice', 'Assistente de IA — confira preços e autonomia na ficha do modelo.')}
          </p>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 bg-[#0a0b12] space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-indigo-100' : 'bg-[#00b4ff]/10'}`}>
                  {msg.role === 'user' ? (
                    <User className="w-4 h-4 text-indigo-600" />
                  ) : (
                    <Bot className="w-4 h-4 text-[#00b4ff]" />
                  )}
                </div>
                <div className="flex flex-col max-w-[85%]">
                  <div
                    className={`p-3 rounded-2xl shadow-sm text-sm leading-relaxed [overflow-wrap:anywhere] ${msg.role === 'user'
                      ? 'bg-[#00b4ff] text-white rounded-tr-none'
                      : 'bg-[#1c1e26] border border-white/10 text-white/90 rounded-tl-none'
                      }`}
                  >
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                        strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                        ul: ({ children }) => <ul className="list-disc ml-4 mb-1">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal ml-4 mb-1">{children}</ol>,
                        li: ({ children }) => <li className="mb-0.5">{children}</li>,
                        a: ({ href, children }) => (
                          <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#00b4ff] underline break-all">
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {msg.text}
                    </ReactMarkdown>
                  </div>

                  {/* Links estruturados da resposta (quando o servidor os manda) */}
                  {msg.role === 'model' && msg.links && msg.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {msg.links.map((link, i) => (
                        <a
                          key={i}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs bg-[#00b4ff]/10 text-[#00b4ff] border border-[#00b4ff]/30 px-2 py-1 rounded-md hover:bg-[#00b4ff]/20 hover:underline break-all"
                        >
                          {link.label ?? link.url}
                        </a>
                      ))}
                    </div>
                  )}

                  {/* Selo de afiliado: servidor sinaliza, UI renderiza sem duplicar */}
                  {msg.role === 'model' && msg.hasAffiliateLink && !msg.text.includes(affiliateSeal) && !msg.text.includes(AFFILIATE_DISCLOSURE) && (
                    <p className="mt-2 ml-1 text-[11px] leading-snug text-slate-400">
                      {affiliateSeal}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {chipsVisible && messages.length === 1 && !isLoading && (
              <div className="flex flex-wrap gap-2 pl-11">
                {([
                  { label: t('chat.chipFindEV'), msg: t('chat.chipFindEVMsg'), startsQuiz: true },
                  { label: t('chat.chipCharger', 'Qual carregador para meu carro?'), msg: t('chat.chipChargerMsg', 'Qual carregador para meu carro?'), startsQuiz: false },
                  { label: t('chat.chipV2l', 'O que é V2L?'), msg: t('chat.chipV2lMsg', 'O que é V2L? Meu carro tem?'), startsQuiz: false },
                  { label: t('chat.chipAccessories', 'Acessórios para o meu modelo'), msg: t('chat.chipAccessoriesMsg', 'Quais acessórios você recomenda para o meu modelo?'), startsQuiz: false },
                  { label: t('chat.chipSimulate'), msg: t('chat.chipSimulateMsg'), startsQuiz: false },
                  { label: t('chat.chipBestRange'), msg: t('chat.chipBestRangeMsg'), startsQuiz: false },
                  { label: t('chat.chipSuggestEV'), msg: t('chat.chipSuggestEVMsg'), startsQuiz: false },
                ] as { label: string; msg: string; startsQuiz: boolean }[]).map((chip) => (
                  <button
                    key={chip.label}
                    onClick={() => handleChipClick(chip.msg, chip.startsQuiz)}
                    className="text-xs bg-[#00b4ff]/10 hover:bg-[#00b4ff]/20 text-[#00b4ff] border border-[#00b4ff]/30 hover:border-[#00b4ff]/60 rounded-full px-3 py-1.5 transition-all text-left"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}

            {quizStep >= 1 && quizStep <= 5 && !isLoading && messages.length > 0 && messages[messages.length - 1].role === 'model' && (
              <div className="pl-11 space-y-1.5">
                <p className="text-xs uppercase font-bold text-slate-400">
                  {i18n.language === 'en' ? `Step ${quizStep} of 5` : `Passo ${quizStep} de 5`}
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUIZ_OPTIONS[quizStep][i18n.language === 'en' ? 'en' : 'pt'].map((option) => (
                    <button
                      key={option}
                      onClick={() => handleQuizOption(option)}
                      className="text-xs bg-white/5 hover:bg-[#00b4ff]/15 text-white/80 hover:text-[#00b4ff] border border-white/10 hover:border-[#00b4ff]/50 rounded-xl px-3 py-2 transition-all text-left"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {quizDone && !isLoading && messages[messages.length - 1]?.role === 'model' && (
              <div className="pl-11">
                <button
                  onClick={handleRestartQuiz}
                  className="text-xs bg-white/5 hover:bg-[#00b4ff]/15 text-white/60 hover:text-[#00b4ff] border border-white/10 hover:border-[#00b4ff]/50 rounded-xl px-3 py-2 transition-all"
                >
                  🔄 {i18n.language === 'en' ? 'Retake quiz' : 'Refazer o quiz'}
                </button>
              </div>
            )}

            {suggestData && !isLoading && messages[messages.length - 1]?.role === 'model' && (
              <div className="pl-11 space-y-1.5">
                <a
                  href={suggestIssueURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setSuggestData(null)}
                  className="flex items-center gap-2 bg-[#00e5a0]/10 border border-[#00e5a0]/30 text-[#00e5a0] px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-[#00e5a0]/20 transition-all w-full justify-center"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {i18n.language === 'en' ? 'Submit suggestion on GitHub' : 'Enviar sugestão no GitHub'}
                </a>
                <p className="text-xs text-white/30 ml-1">
                  {i18n.language === 'en'
                    ? 'Opens GitHub with pre-filled data. Review before confirming.'
                    : 'Abre o GitHub com os dados pré-preenchidos. Revise antes de confirmar.'}
                </p>
              </div>
            )}

            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-[#00b4ff]/10 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-[#00b4ff]" />
                </div>
                <div className="bg-[#1c1e26] border border-white/10 p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-1 items-center h-10">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.32s]"></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.16s]"></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-[#1c1e26] border-t border-white/10">
            <WhatsAppCta
              placement="chat_widget"
              className="mb-2 w-full border border-[#37f29b]/40 bg-[#37f29b]/10 px-3 py-2.5 text-xs text-[#8affc7] hover:bg-[#37f29b]/20"
            />
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder={t('chat.placeholder')}
                maxLength={1000}
                className="w-full bg-white/5 border-0 rounded-full pl-4 pr-12 py-3 text-sm text-white placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:bg-[#1c1e26] transition outline-none disabled:opacity-50"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isLoading}
                className="absolute right-2 top-1.5 bg-[#00b4ff] text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#0082ff] transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={t('chat.send', 'Enviar')}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      {!isOpen && !hideLauncher && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label={t('chat.toggleLabel', 'Consultor IA')}
          className="group flex min-h-11 items-center gap-3 bg-[#00b4ff] hover:bg-[#0082ff] text-white px-4 py-3 sm:px-6 sm:py-4 rounded-full shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-blue-500/30"
        >
          <span className="font-bold hidden sm:group-hover:inline-block transition-all text-sm">{t('chat.toggleLabel')}</span>
          <MessageSquare className="w-6 h-6" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
