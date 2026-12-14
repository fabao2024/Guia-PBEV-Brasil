/**
 * Cliente do consultor de IA no servidor (fase 3 do desenho de 14/12/2026).
 *
 * Contrato público mínimo:
 *   POST https://bot.guiapbev.cloud/api/consultor/chat
 *   { conversation_id: UUID, message: string,
 *     history: [{ role: 'user' | 'model', text: string }] }  // últimas 8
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
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== 'object') return [];
    const { url, label } = entry as { url?: unknown; label?: unknown };
    if (typeof url !== 'string' || !url) return [];
    return [{ url, ...(typeof label === 'string' && label ? { label } : {}) }];
  });
}

export async function sendConsultorMessage(
  input: {
    conversationId: string;
    message: string;
    history: ConsultorHistoryMessage[];
  },
  fetchImpl: typeof fetch = fetch,
): Promise<ConsultorChatResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CONSULTOR_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetchImpl(CONSULTOR_CHAT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversation_id: input.conversationId,
        message: input.message,
        history: input.history
          .filter((entry) => entry.text.trim().length > 0)
          .slice(-CONSULTOR_HISTORY_LIMIT)
          .map((entry) => ({ role: entry.role, text: entry.text })),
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
  return {
    reply: data.reply,
    hasAffiliateLink: data.has_affiliate_link === true,
    fallback: data.fallback === true,
    links: parseLinks(data.links),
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
