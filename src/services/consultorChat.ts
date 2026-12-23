/**
 * Cliente do consultor de IA no servidor (fase 3 do desenho de 14/12/2026).
 *
 * Contrato público mínimo:
 *   POST https://bot.guiapbev.cloud/api/consultor/chat
 *   { conversation_id: UUID, message: string,
 *     history: [{ role: 'user' | 'assistant', content: string }] }  // últimas 8
 *   ?lang=en pede a resposta em inglês
 *   → { reply: string, has_affiliate_link?: boolean, fallback?: boolean,
 *       links?: [{ url: string, label?: string }] }
 *
 * A chave do modelo fica só no servidor: o navegador nunca pede nem guarda
 * chave do visitante. Campos extras na resposta são ignorados (tolerante a
 * evolução do contrato). Qualquer falha (rede, HTTP, corpo inválido) vira
 * ConsultorChatError e o widget cai para o assistente determinístico local,
 * sem erro visível.
 */

export const CONSULTOR_CHAT_URL = 'https://bot.guiapbev.cloud/api/consultor/chat';

/** Histórico enviado ao servidor: últimas mensagens da conversa. */
export const CONSULTOR_HISTORY_LIMIT = 8;

/** Servidor tem timeout de 20 s no modelo; o cliente espera um pouco mais. */
export const CONSULTOR_TIMEOUT_MS = 25_000;

export interface ConsultorHistoryMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ConsultorLink {
  url: string;
  label?: string;
}

export interface ConsultorChatResult {
  reply: string;
  hasAffiliateLink: boolean;
  fallback: boolean;
  links: ConsultorLink[];
}

export class ConsultorChatError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ConsultorChatError';
    this.status = status;
  }
}

function parseLinks(value: unknown): ConsultorLink[] {
  if (!Array.isArray(value)) return [];
  return dedupeConsultorLinks(
    value.flatMap((entry) => {
      if (!entry || typeof entry !== 'object') return [];
      const { url, label } = entry as { url?: unknown; label?: unknown };
      if (typeof url !== 'string' || !url) return [];
      return [{ url, ...(typeof label === 'string' && label ? { label } : {}) }];
    }),
  );
}

/**
 * Destino do link sem parâmetros de medição (utm_*): duas URLs da mesma
 * ficha com UTM diferente são o mesmo botão.
 */
export function consultorLinkDestination(url: string): string {
  try {
    const parsed = new URL(url);
    const params = [...parsed.searchParams.entries()]
      .filter(([key]) => !key.startsWith('utm_'))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    const path = parsed.pathname.replace(/\/+$/, '') || '/';
    return `${parsed.host.toLowerCase()}${path}${params ? `?${params}` : ''}`;
  } catch {
    return url;
  }
}

/**
 * Botões sem duplicar destino (regressão 14/12/2026: 4 botões idênticos
 * "Ficha do modelo"). O rótulo com o modelo vem do servidor; aqui só
 * garantimos um botão por destino, preferindo a entrada rotulada.
 */
export function dedupeConsultorLinks(links: ConsultorLink[]): ConsultorLink[] {
  const byDestination = new Map<string, ConsultorLink>();
  for (const link of links) {
    const key = consultorLinkDestination(link.url);
    const existing = byDestination.get(key);
    if (!existing) {
      byDestination.set(key, link);
    } else if (!existing.label && link.label) {
      byDestination.set(key, link);
    }
  }
  return [...byDestination.values()];
}

const MARKDOWN_LINK_RE = /\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g;
const RAW_URL_RE = /https?:\/\/[^\s<>"')\]]+/g;

/**
 * Remove a URL crua do corpo quando já existe botão para o destino — o
 * visitante vê o botão rotulado ("Ficha do MG4 Urban Comfort"), não o
 * link com UTM no meio do texto. URL sem botão correspondente fica.
 */
export function stripRawLinkUrls(text: string, links: ConsultorLink[]): string {
  if (!links.length) return text;
  const destinations = new Set(links.map((link) => consultorLinkDestination(link.url)));
  const cleanedLines: string[] = [];
  for (const line of text.split('\n')) {
    let changed = false;
    let cleaned = line.replace(MARKDOWN_LINK_RE, (match, label: string, url: string) => {
      if (!destinations.has(consultorLinkDestination(url))) return match;
      changed = true;
      return label && !/^https?:\/\//.test(label) ? label : '';
    });
    cleaned = cleaned.replace(RAW_URL_RE, (match) => {
      const url = match.replace(/[.,;:!?]+$/, '');
      if (!destinations.has(consultorLinkDestination(url))) return match;
      changed = true;
      return match.slice(url.length);
    });
    if (!changed) {
      cleanedLines.push(line);
      continue;
    }
    cleaned = cleaned
      .replace(/\(\s*\)/g, '')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\s+([.,;:!?])/g, '$1')
      // "no simulador: https://… ." sem o endereço viraria "no simulador:."
      .replace(/:([.,;!?])/g, '$1')
      .trim();
    // Linha que era só o rótulo do link ("Ficha completa:") some junto.
    if (!cleaned || (cleaned.endsWith(':') && cleaned.length <= 60)) continue;
    cleanedLines.push(cleaned);
  }
  return cleanedLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export async function sendConsultorMessage(
  input: {
    conversationId: string;
    message: string;
    history: ConsultorHistoryMessage[];
    lang?: string;
  },
  fetchImpl: typeof fetch = fetch,
): Promise<ConsultorChatResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CONSULTOR_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetchImpl(input.lang === 'en' ? `${CONSULTOR_CHAT_URL}?lang=en` : CONSULTOR_CHAT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversation_id: input.conversationId,
        message: input.message,
        history: input.history
          .filter((entry) => entry.text.trim().length > 0)
          .slice(-CONSULTOR_HISTORY_LIMIT)
          .map((entry) => ({
            role: entry.role === 'model' ? 'assistant' : 'user',
            // Limite do servidor por item: acima dele a mensagem toda seria recusada.
            content: entry.text.slice(0, 4000),
          })),
      }),
      signal: controller.signal,
    });
  } catch (error) {
    throw new ConsultorChatError(
      error instanceof Error ? error.message : 'Falha de rede ao falar com o consultor.',
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new ConsultorChatError(
      `Consultor indisponível (HTTP ${response.status}).`,
      response.status,
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ConsultorChatError('Resposta inválida do consultor.');
  }
  const data = (body ?? {}) as {
    reply?: unknown;
    has_affiliate_link?: unknown;
    fallback?: unknown;
    links?: unknown;
  };
  if (typeof data.reply !== 'string' || !data.reply.trim()) {
    throw new ConsultorChatError('Resposta do consultor sem texto.');
  }
  const links = parseLinks(data.links);
  return {
    reply: stripRawLinkUrls(data.reply, links),
    hasAffiliateLink: data.has_affiliate_link === true,
    fallback: data.fallback === true,
    links,
  };
}

/** UUID da conversa, gerado no navegador, sem dado pessoal. */
export function newConversationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback para contextos sem crypto.randomUUID (ex.: HTTP local antigo).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}
