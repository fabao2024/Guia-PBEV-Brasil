import { describe, expect, it, vi } from 'vitest';
import {
  CONSULTOR_CHAT_URL,
  ConsultorChatError,
  sendConsultorMessage,
} from './consultorChat';

const CONVERSATION_ID = '123e4567-e89b-42d3-a456-426614174000';

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('sendConsultorMessage — contrato POST /api/consultor/chat', () => {
  it('envia conversation_id, message e history (últimas 8) e tolera campos extras', async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({
        reply: 'Para o Dolphin Mini, o portátil de 3,5 kW atende.',
        has_affiliate_link: true,
        fallback: false,
        links: [{ url: 'https://example.com/produto', label: 'Produto' }],
        campo_futuro: { qualquer: 'coisa' },
      }),
    );
    const history = Array.from({ length: 12 }, (_, i) => ({
      role: (i % 2 === 0 ? 'user' : 'model') as 'user' | 'model',
      text: `mensagem ${i}`,
    }));

    const result = await sendConsultorMessage(
      { conversationId: CONVERSATION_ID, message: 'Qual carregador?', history },
      fetchMock as unknown as typeof fetch,
    );

    expect(CONSULTOR_CHAT_URL).toBe('https://bot.guiapbev.cloud/api/consultor/chat');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(CONSULTOR_CHAT_URL);
    expect(init.method).toBe('POST');
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json' });
    const payload = JSON.parse(String(init.body));
    expect(payload.conversation_id).toBe(CONVERSATION_ID);
    expect(payload.message).toBe('Qual carregador?');
    expect(payload.history).toHaveLength(8);
    expect(payload.history[0]).toEqual({ role: 'user', text: 'mensagem 4' });
    expect(payload.history[7]).toEqual({ role: 'model', text: 'mensagem 11' });

    expect(result.reply).toContain('Dolphin Mini');
    expect(result.hasAffiliateLink).toBe(true);
    expect(result.fallback).toBe(false);
    expect(result.links).toEqual([{ url: 'https://example.com/produto', label: 'Produto' }]);
  });

  it('resposta mínima (só reply) assume has_affiliate_link/fallback falsos', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ reply: 'Olá!' }));
    const result = await sendConsultorMessage(
      { conversationId: CONVERSATION_ID, message: 'oi', history: [] },
      fetchMock as unknown as typeof fetch,
    );
    expect(result).toEqual({ reply: 'Olá!', hasAffiliateLink: false, fallback: false, links: [] });
  });

  it('HTTP de erro (teto/fora do ar) vira ConsultorChatError com status', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ detail: 'limite' }, 429));
    await expect(
      sendConsultorMessage(
        { conversationId: CONVERSATION_ID, message: 'oi', history: [] },
        fetchMock as unknown as typeof fetch,
      ),
    ).rejects.toMatchObject({ name: 'ConsultorChatError', status: 429 });
  });

  it('resposta sem reply utilizável vira ConsultorChatError', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ has_affiliate_link: true }));
    await expect(
      sendConsultorMessage(
        { conversationId: CONVERSATION_ID, message: 'oi', history: [] },
        fetchMock as unknown as typeof fetch,
      ),
    ).rejects.toBeInstanceOf(ConsultorChatError);
  });

  it('falha de rede propaga como ConsultorChatError (widget cai no fallback)', async () => {
    const fetchMock = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(
      sendConsultorMessage(
        { conversationId: CONVERSATION_ID, message: 'oi', history: [] },
        fetchMock as unknown as typeof fetch,
      ),
    ).rejects.toBeInstanceOf(ConsultorChatError);
  });
});
