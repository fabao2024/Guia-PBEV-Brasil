/**
 * Exportação de contexto do consultor de IA (fase 1 do desenho de
 * 14/12/2026): o site é a fonte única e o build gera
 * `public/data/consultor-context.json` (versionado, como cars.json), que o
 * servidor do consultor consome. Nada aqui é importado pelo app — só pelo
 * script de build (`generate-sitemap.ts`) e pelos testes.
 *
 * Contrato (schemaVersion 1):
 * - Campo sem dado no catálogo é OMITIDO, nunca estimado nem zerado.
 *   Exceções rotuladas: `tempoRecarga*Estimado` (mesma estimativa exibida
 *   na ficha) e `v2l` (lista curada: true = suporte confirmado;
 *   false = fora da lista curada, não afirmar suporte).
 * - `suportaRecargaDc: false` só quando o catálogo registra `chargeDC: null`
 *   (não suporta); campo ausente = sem dado.
 * - `afiliadosPorSlug[slug]` é o resultado de `selectProductsForCar`
 *   (src/utils/affiliateSelection.ts), a mesma função da ficha e da
 *   comparação. `link` é o link de afiliado como cadastrado, sem UTM: o
 *   servidor anexa o UTM do chat sem alterar o link em si. Produto sem
 *   link cadastrado sai sem `link` e não deve ser recomendado com compra.
 * - `wallboxFixo: true` exige o CTA de instalação ao lado, sempre.
 * - `nivel` (regra de dois níveis, 14/12/2026): 'recomendado' = preço,
 *   vendas e reputação comprovados; 'compativel' = encaixe exato e preço
 *   justo, ainda sem histórico de vendas no Guia — nunca chamar um
 *   'compativel' de recomendado/mais vendido. `nivelDesde` é a data ISO
 *   de entrada no nível (janela de avaliação de 45/90 dias).
 * - `fipe` só aparece nas versões com correspondência exata em
 *   src/constants/fipeValues.ts (modelos dos rankings, referência jan/2027);
 *   sem correspondência, o campo é omitido — nunca estimado nem herdado
 *   de outra versão. `retencao1Ano`/`desvalorizacaoAnualObservada` só
 *   existem quando há ano-modelo anterior (src/utils/fipe.ts).
 * - `contentHash` é o SHA-256 do conteúdo canônico (chaves ordenadas),
 *   excluindo `geradoEm` e o próprio hash: muda só quando o conteúdo muda.
 */
import { createHash } from 'crypto';
import { AFFILIATE_DISCLOSURE, CAR_DB, type AffiliateNivel } from '../constants';
import { ANNOUNCED_CARS } from '../constants/announcedVehicles';
import { CATALOG_EVIDENCE } from '../constants/catalogEvidence';
import {
  ELECTRICITY_PRICES_BY_STATE,
  ELECTRICITY_PRICES_UPDATED,
} from '../constants/electricityPricesByState';
import {
  FIPE_REFERENCE_LABEL,
  FIPE_SOURCE_LABEL,
} from '../constants/fipeValues';
import {
  FUEL_PRICES_BY_STATE,
  FUEL_PRICES_UPDATED,
} from '../constants/fuelPricesByState';
import type { AnnouncedCar, Car } from '../types';
import { powertrainOf } from '../types';
import { selectProductsForCar, supportsV2L } from './affiliateSelection';
import {
  FIPE_DEPR_MAX,
  FIPE_DEPR_MIN,
  fipeObservedAnnualDepreciation,
  fipeRetention,
  getFipeEntry,
} from './fipe';
import { ETHANOL_FACTOR, USABLE_BATTERY_FACTOR } from './hybridCost';
import { toSlug } from './slug';
import { getSpareTireEntry, SPARE_TIRE_LABEL } from './spareTire';
import { COMB_DEPR_ANNUAL, EV_DEPR_ANNUAL, TCO_BY_CATEGORY } from './tco';

export interface ConsultorFipeSummary {
  /** CodigoFipe da Tabela FIPE. */
  codigoFipe: string;
  /** Nome da versão na Tabela FIPE (correspondência exata com o slug). */
  modeloFipe: string;
  fonte: string;
  /** Mês de referência da tabela (ex.: "dezembro de 2026"). */
  mesReferencia: string;
  anoModeloAtual: { anoModelo: number; valorBrl: number };
  /** Omitido quando a tabela não tem ano-modelo anterior. */
  anoModeloAnterior?: { anoModelo: number; valorBrl: number };
  /** Anos-modelo mais antigos da mesma versão; omitido quando não há. */
  anosModeloMaisAntigos?: { anoModelo: number; valorBrl: number }[];
  valorZeroKmBrl: number;
  /** Série mensal real (mês/valor) do ano-modelo atual, out/2026–jan/2027. */
  historicoMensal?: { mes: string; valorBrl: number }[];
  /**
   * Retenção observada de 1 ano (fração 0–1): ano-modelo anterior ÷
   * zero km, mesma referência. Omitida sem ano-modelo anterior.
   */
  retencao1Ano?: number;
  /**
   * Desvalorização anual observada (fração/ano): 1 − retenção, limitada
   * a 3–20%/ano — a mesma taxa que o TCO do site aplica a esta versão.
   * Omitida sem retenção calculável.
   */
  desvalorizacaoAnualObservada?: number;
}

export interface ConsultorCarSummary {
  slug: string;
  marca: string;
  modelo: string;
  fichaUrl: string;
  propulsao: string;
  categoria: string;
  precoReferenciaBrl?: number;
  autonomiaPbevKm?: number;
  autonomiaEletricaKm?: number;
  autonomiaCombinadaKm?: number;
  potenciaCv?: number;
  bateriaKwh?: number;
  recargaAcKw?: number;
  recargaDcKw?: number;
  suportaRecargaDc?: boolean;
  /** Estimativa rotulada (mesma fórmula da ficha): AC 0→100%. */
  tempoRecargaAcEstimado?: string;
  /** Estimativa rotulada (mesma fórmula da ficha): DC 10→80%. */
  tempoRecargaDcEstimado?: string;
  /** true = suporte confirmado na lista curada; false = fora dela. */
  v2l: boolean;
  tracao?: string;
  /** Só elétricos com consumo oficial (energyMJkm do PBEV ÷ 3,6 × 100). */
  consumoEletricoKwh100km?: number;
  portaMalasLitros?: number;
  garantiaAnos?: number;
  garantiaBateriaAnos?: number;
  consumoCombustivelKmL?: number;
  consumoEtanolKmL?: number;
  combustivel?: string;
  foraDeLinha?: boolean;
  /** Só nas versões com correspondência FIPE exata; ausente = sem dado. */
  fipe?: ConsultorFipeSummary;
  /**
   * Estepe de fábrica (só versões ≤ R$ 250 mil com fonte qualificada,
   * src/constants/spareTire.ts); ausente = sem dado confirmado, nunca
   * afirmar estepe/kit. Sem produto/link de kit de estepe.
   */
  estepe?: { tipo: string; medida?: string; fonte: string; nota?: string };
}

export interface ConsultorAnnouncedSummary extends ConsultorCarSummary {
  precoStatus: string;
  anunciadoEm: string;
  notaEspecificacao: string;
}

export interface ConsultorAffiliateProduct {
  id: string;
  produto: string;
  categoria: string;
  /** Preço de referência, sempre rotular "a partir de". */
  precoAPartirDe: string;
  precoReferenciaData: string;
  /** Link de afiliado como cadastrado (sem UTM); ausente = sem link. */
  link?: string;
  wallboxFixo: boolean;
  /**
   * Nível do produto (contrato com o servidor do consultor):
   * 'recomendado' | 'compativel' — ver cabeçalho do módulo.
   */
  nivel: AffiliateNivel;
  /** Data ISO de entrada no nível (janela de 45/90 dias do Compatível). */
  nivelDesde: string;
  nota: string;
}

export interface ConsultorContext {
  schemaVersion: 1;
  geradoEm: string;
  databaseUpdatedMonth: string;
  contentHash: string;
  fonte: {
    catalogo: string;
    referenciaCatalogo: string;
    avisoPreco: string;
    avisoAutonomia: string;
    avisoV2l: string;
    avisoTempoRecarga: string;
    avisoFipe: string;
    avisoNivelAfiliado: string;
  };
  totalCarros: number;
  carros: ConsultorCarSummary[];
  preLancamentos: ConsultorAnnouncedSummary[];
  afiliadosPorSlug: Record<string, ConsultorAffiliateProduct[]>;
  seloAfiliado: string;
  precosEnergiaPorEstado: {
    atualizadoEm: string;
    unidade: 'R$/kWh';
    precos: Record<string, number>;
  };
  precosCombustivelPorEstado: {
    atualizadoEm: string;
    unidade: 'R$/L';
    precos: Record<string, { gasolina: number; etanol: number }>;
  };
  simulador: {
    formulas: string[];
    eficienciaPorCategoriaKwh100km: Record<string, number>;
    consumoCombustaoPorCategoriaKmL: Record<string, number>;
    premissas: {
      fracaoUtilBateria: number;
      fatorConsumoEtanol: number;
      /** Taxa anual padrão (fração/ano) do lado eletrificado sem FIPE. */
      desvalorizacaoAnualPadraoEletrificado: number;
      /** Taxa anual padrão (fração/ano) do comparador a combustão. */
      desvalorizacaoAnualPadraoCombustao: number;
      desvalorizacaoFipe: {
        fonte: string;
        referencia: string;
        /** Faixa sã da taxa observada aplicada no TCO (fração/ano). */
        faixaMinimaAnual: number;
        faixaMaximaAnual: number;
        nota: string;
      };
      nota: string;
    };
  };
}

/** Mesma estimativa exibida na ficha (CarDetailPage.calcChargeTime). */
function chargeTimeEstimates(car: Car): {
  tempoRecargaAcEstimado?: string;
  tempoRecargaDcEstimado?: string;
} {
  const result: {
    tempoRecargaAcEstimado?: string;
    tempoRecargaDcEstimado?: string;
  } = {};
  if (car.battery == null) return result;
  if (car.chargeAC) {
    const totalHours = car.battery / car.chargeAC / 0.88;
    const h = Math.floor(totalHours);
    const rawMin = (totalHours - h) * 60;
    const m = Math.round(rawMin / 15) * 15;
    result.tempoRecargaAcEstimado =
      m === 60 ? `~${h + 1}h` : m === 0 ? `~${h}h` : `~${h}h${m}`;
  }
  if (car.chargeDC) {
    const rawMin = ((car.battery * 0.7) / car.chargeDC / 0.65) * 60;
    const rounded = Math.max(5, Math.round(rawMin / 5) * 5);
    result.tempoRecargaDcEstimado = `~${rounded}min`;
  }
  return result;
}

/**
 * FIPE da versão, só com correspondência exata (getFipeEntry por slug):
 * valores de src/constants/fipeValues.ts e retenção/taxa de
 * src/utils/fipe.ts, sem duplicar nem estimar. Sem entrada, undefined e
 * o campo é omitido do JSON.
 */
function summarizeFipe(car: Car): ConsultorFipeSummary | undefined {
  const entry = getFipeEntry(car);
  if (!entry) return undefined;
  const summary: ConsultorFipeSummary = {
    codigoFipe: entry.fipeCode,
    modeloFipe: entry.fipeModelName,
    fonte: FIPE_SOURCE_LABEL,
    mesReferencia: entry.referenceMonth,
    anoModeloAtual: {
      anoModelo: entry.current.modelYear,
      valorBrl: entry.current.value,
    },
    valorZeroKmBrl: entry.zeroKm.value,
    historicoMensal: entry.history.map(p => ({ mes: p.month, valorBrl: p.value })),
  };
  if (entry.previous) {
    summary.anoModeloAnterior = {
      anoModelo: entry.previous.modelYear,
      valorBrl: entry.previous.value,
    };
  }
  if (entry.older.length > 0) {
    summary.anosModeloMaisAntigos = entry.older.map(o => ({ anoModelo: o.modelYear, valorBrl: o.value }));
  }
  const retention = fipeRetention(entry);
  if (retention !== null) summary.retencao1Ano = retention;
  const observedRate = fipeObservedAnnualDepreciation(entry);
  if (observedRate !== null) {
    summary.desvalorizacaoAnualObservada = observedRate;
  }
  return summary;
}

function summarizeCar(car: Car): ConsultorCarSummary {
  const slug = toSlug(car.brand, car.model);
  const propulsao = powertrainOf(car);
  const summary: ConsultorCarSummary = {
    slug,
    marca: car.brand,
    modelo: car.model,
    fichaUrl: `https://guiapbev.cloud/carro/${slug}`,
    propulsao,
    categoria: car.cat,
    v2l: supportsV2L(car),
  };
  if (car.price != null) summary.precoReferenciaBrl = car.price;
  if (car.range > 0) summary.autonomiaPbevKm = car.range;
  const electricRangeKm =
    car.electricRangeKm ?? (propulsao === 'BEV' && car.range > 0 ? car.range : undefined);
  if (electricRangeKm != null) summary.autonomiaEletricaKm = electricRangeKm;
  if (car.combinedRangeKm != null) summary.autonomiaCombinadaKm = car.combinedRangeKm;
  if (car.power != null) summary.potenciaCv = car.power;
  if (car.battery != null) summary.bateriaKwh = car.battery;
  if (car.chargeAC != null) summary.recargaAcKw = car.chargeAC;
  if (car.chargeDC != null) {
    summary.recargaDcKw = car.chargeDC;
    summary.suportaRecargaDc = true;
  } else if (car.chargeDC === null) {
    summary.suportaRecargaDc = false;
  }
  Object.assign(summary, chargeTimeEstimates(car));
  if (car.traction) summary.tracao = car.traction;
  if (propulsao === 'BEV' && car.energyMJkm) {
    summary.consumoEletricoKwh100km = Math.round((car.energyMJkm / 3.6) * 10_000) / 100;
  }
  if (car.trunkLiters) summary.portaMalasLitros = car.trunkLiters;
  if (car.warrantyYears) summary.garantiaAnos = car.warrantyYears;
  if (car.warrantyBatteryYears) summary.garantiaBateriaAnos = car.warrantyBatteryYears;
  if (car.fuelConsumptionKml != null) summary.consumoCombustivelKmL = car.fuelConsumptionKml;
  if (car.fuelConsumptionKmlEthanol != null) {
    summary.consumoEtanolKmL = car.fuelConsumptionKmlEthanol;
  }
  if (car.fuelType2) summary.combustivel = car.fuelType2;
  if (car.discontinued) summary.foraDeLinha = true;
  const fipe = summarizeFipe(car);
  if (fipe) summary.fipe = fipe;
  const estepe = getSpareTireEntry(car);
  if (estepe) {
    summary.estepe = {
      tipo: SPARE_TIRE_LABEL[estepe.tipo],
      ...(estepe.medida ? { medida: estepe.medida } : {}),
      fonte: estepe.fonte,
      ...(estepe.nota ? { nota: estepe.nota } : {}),
    };
  }
  return summary;
}

function summarizeAnnounced(car: AnnouncedCar): ConsultorAnnouncedSummary {
  // Pré-lançamento: preço/autonomia pendentes nunca viram zero nem base de
  // cálculo; sem afiliado pré-computado (fora do CAR_DB).
  const base = summarizeCar(car as unknown as Car);
  // Pré-lançamento nunca carrega FIPE (fora do CAR_DB, sem correspondência).
  delete base.fipe;
  delete base.estepe;
  if (car.price == null) delete base.precoReferenciaBrl;
  if (car.range == null) {
    delete base.autonomiaPbevKm;
    delete base.autonomiaEletricaKm;
  }
  return {
    ...base,
    precoStatus: car.priceStatus,
    anunciadoEm: car.announcedOn,
    notaEspecificacao: car.specificationNote,
  };
}

/** JSON canônico (chaves ordenadas) do conteúdo, sem geradoEm/contentHash. */
export function canonicalConsultorContent(context: ConsultorContext): string {
  const { geradoEm: _geradoEm, contentHash: _contentHash, ...content } = context;
  const sortValue = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(sortValue);
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value as Record<string, unknown>)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([key, entry]) => [key, sortValue(entry)]),
      );
    }
    return value;
  };
  return JSON.stringify(sortValue(content));
}

export function buildConsultorContext(generatedAt: Date = new Date()): ConsultorContext {
  const carros = CAR_DB.map(summarizeCar);
  const afiliadosPorSlug: Record<string, ConsultorAffiliateProduct[]> = {};
  for (const car of CAR_DB) {
    afiliadosPorSlug[toSlug(car.brand, car.model)] = selectProductsForCar(car).map(
      (product) => ({
        id: product.id,
        produto: product.name,
        categoria: product.category,
        precoAPartirDe: product.priceRef,
        precoReferenciaData: product.priceRefDate,
        ...(product.url ? { link: product.url } : {}),
        wallboxFixo: product.fixedWallbox,
        nivel: product.nivel,
        nivelDesde: product.nivelDesde,
        nota: product.note,
      }),
    );
  }

  const context: ConsultorContext = {
    schemaVersion: 1,
    geradoEm: generatedAt.toISOString(),
    databaseUpdatedMonth: CATALOG_EVIDENCE.databaseUpdatedMonth,
    contentHash: '',
    fonte: {
      catalogo: CATALOG_EVIDENCE.officialSourceLabel,
      referenciaCatalogo: CATALOG_EVIDENCE.officialReference,
      avisoPreco:
        'Preço de referência do catálogo (base indicada em databaseUpdatedMonth); pode variar na concessionária.',
      avisoAutonomia:
        'Autonomia PBEV/Inmetro; o uso real varia com condução, clima e carga.',
      avisoV2l:
        'v2l=true é suporte confirmado na lista curada do Guia; v2l=false é ausência de confirmação, não prova de ausência do recurso.',
      avisoTempoRecarga:
        'tempoRecargaAcEstimado (0→100%) e tempoRecargaDcEstimado (10→80%) são estimativas da ficha, não tempos homologados.',
      avisoFipe:
        'fipe só aparece nas versões com correspondência exata na Tabela FIPE (mais vendidas); campo ausente = sem dado FIPE no Guia, nunca estimar nem usar a FIPE de outra versão. retencao1Ano = ano-modelo anterior ÷ zero km na mesma referência; desvalorizacaoAnualObservada = 1 − retenção, limitada a 3–20%/ano. Sem ano-modelo anterior, retenção e taxa são omitidas. anosModeloMaisAntigos traz o valor de hoje dos outros anos-modelo da mesma versão; ano fora da lista = sem valor na tabela. Sempre citar fonte e mês de referência (fipe.fonte/fipe.mesReferencia).',
      avisoNivelAfiliado:
        'nivel=recomendado: preço, vendas e reputação do vendedor comprovados. nivel=compativel: encaixe confirmado para o modelo e preço justo, mas ainda sem histórico de vendas no Guia — ao indicar um compativel, dizer isso e nunca chamá-lo de recomendado ou mais vendido. nivelDesde é a entrada no nível (janela de avaliação de 45/90 dias).',
    },
    totalCarros: carros.length,
    carros,
    preLancamentos: ANNOUNCED_CARS.map(summarizeAnnounced),
    afiliadosPorSlug,
    seloAfiliado: AFFILIATE_DISCLOSURE,
    precosEnergiaPorEstado: {
      atualizadoEm: ELECTRICITY_PRICES_UPDATED,
      unidade: 'R$/kWh',
      precos: { ...ELECTRICITY_PRICES_BY_STATE },
    },
    precosCombustivelPorEstado: {
      atualizadoEm: FUEL_PRICES_UPDATED,
      unidade: 'R$/L',
      precos: Object.fromEntries(
        Object.entries(FUEL_PRICES_BY_STATE).map(([uf, prices]) => [
          uf,
          { gasolina: prices.gasoline, etanol: prices.ethanol },
        ]),
      ),
    },
    simulador: {
      formulas: [
        'Custo elétrico mensal (R$) = (km/mês ÷ 100) × consumo (kWh/100km) × preço da energia (R$/kWh)',
        'Custo a combustão mensal (R$) = (km/mês ÷ consumo em km/L) × preço do combustível (R$/L)',
        'Economia mensal (R$) = custo a combustão − custo elétrico; economia anual = economia mensal × 12',
        'PHEV/REEV combinado: fração elétrica α = autonomia elétrica PBEV ÷ autonomia combinada; custo = α × custo elétrico + (1 − α) × custo a combustão (km/L oficial em sustentação)',
        'HEV: só combustão (sem recarga externa)',
        'Consumo elétrico oficial do carro: energyMJkm (Inmetro/PBEV) convertido para kWh/100km; sem dado oficial, usa a eficiência da categoria',
        'TCO/desvalorização linear: valor no início do ano Y (1 a 4) = preço × (1 − taxa anual × (Y − 1)); residual ao fim de 4 anos = preço × (1 − taxa anual × 4). A mesma taxa alimenta seguro, base do IPVA e residual no simulador',
        'Taxa anual do lado eletrificado: se o carro tem fipe.desvalorizacaoAnualObservada, essa é a taxa (observada na FIPE, limitada a 3–20%/ano — rotular como FIPE com fonte e mês de referência); sem esse campo, vale a premissa padrão de 9,5%/ano (premissas.desvalorizacaoAnualPadraoEletrificado — rotular como premissa padrão do Guia). Nunca aplicar a taxa FIPE de outro modelo/versão',
        'Comparador a combustão: taxa padrão de 7,0%/ano (premissas.desvalorizacaoAnualPadraoCombustao), linear',
      ],
      eficienciaPorCategoriaKwh100km: Object.fromEntries(
        Object.entries(TCO_BY_CATEGORY).map(([cat, values]) => [cat, values.efficiencyKwh]),
      ),
      consumoCombustaoPorCategoriaKmL: Object.fromEntries(
        Object.entries(TCO_BY_CATEGORY).map(([cat, values]) => [cat, values.combKmL]),
      ),
      premissas: {
        fracaoUtilBateria: USABLE_BATTERY_FACTOR,
        fatorConsumoEtanol: ETHANOL_FACTOR,
        desvalorizacaoAnualPadraoEletrificado: EV_DEPR_ANNUAL,
        desvalorizacaoAnualPadraoCombustao: COMB_DEPR_ANNUAL,
        desvalorizacaoFipe: {
          fonte: FIPE_SOURCE_LABEL,
          referencia: FIPE_REFERENCE_LABEL,
          faixaMinimaAnual: FIPE_DEPR_MIN,
          faixaMaximaAnual: FIPE_DEPR_MAX,
          nota: 'Onde o carro tem fipe.desvalorizacaoAnualObservada, o TCO usa essa taxa observada (limitada à faixa acima) no lugar da premissa padrão de 9,5%/ano; sem o campo, vale a premissa padrão. Mesma regra do simulador (src/utils/tco.ts e src/utils/fipe.ts).',
        },
        nota: 'Premissas do simulador/TCO do site (src/utils/hybridCost.ts, src/utils/tco.ts e src/utils/fipe.ts); cálculo personalizado fica no simulador da página inicial.',
      },
    },
  };
  context.contentHash = createHash('sha256')
    .update(canonicalConsultorContent(context))
    .digest('hex');
  return context;
}
