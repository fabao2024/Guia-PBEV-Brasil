import { describe, expect, it, vi } from 'vitest';
import {
  CONSULTOR_CHAT_URL,
  ConsultorChatError,
  dedupeConsultorLinks,
  sendConsultorMessage,
  stripRawLinkUrls,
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
    expect(payload.history[0]).toEqual({ role: 'user', content: 'mensagem 4' });
    expect(payload.history[7]).toEqual({ role: 'assistant', content: 'mensagem 11' });

    expect(result.reply).toContain('Dolphin Mini');
    expect(result.hasAffiliateLink).toBe(true);
    expect(result.fallback).toBe(false);
    expect(result.links).toEqual([{ url: 'https://example.com/produto', label: 'Produto' }]);
  });

  it('pede inglês pela URL, sem mudar o corpo aceito pelo servidor', async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ reply: 'Hi' }));
    await sendConsultorMessage(
      { conversationId: CONVERSATION_ID, message: 'hi', history: [], lang: 'en' },
      fetchMock as unknown as typeof fetch,
    );
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${CONSULTOR_CHAT_URL}?lang=en`);
    expect(Object.keys(JSON.parse(String(init.body))).sort()).toEqual(['conversation_id', 'history', 'message']);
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

describe('links do consultor — rótulos distintos, sem duplicar, sem URL crua', () => {
  const fichaMg4 =
    'https://guiapbev.cloud/carro/mg-mg4-urban-comfort?utm_source=chat&utm_medium=consultor&utm_content=v2l';
  const fichaMg4OutroUtm =
    'https://guiapbev.cloud/carro/mg-mg4-urban-comfort?utm_source=chat&utm_medium=consultor&utm_content=geral';
  const fichaOra5 =
    'https://guiapbev.cloud/carro/gwm-ora-5-bev45?utm_source=chat&utm_medium=consultor&utm_content=v2l';

  it('dedupe por destino ignora UTM e mantém rótulos por modelo', () => {
    const links = dedupeConsultorLinks([
      { url: fichaMg4, label: 'Ficha do MG4 Urban Comfort' },
      { url: fichaOra5, label: 'Ficha do Ora 5 BEV45' },
      { url: fichaMg4OutroUtm, label: 'Ficha do MG4 Urban Comfort' },
      { url: fichaMg4, label: 'Ficha do MG4 Urban Comfort' },
    ]);
    expect(links.map((link) => link.label)).toEqual([
      'Ficha do MG4 Urban Comfort',
      'Ficha do Ora 5 BEV45',
    ]);
  });

  it('remove URL crua do texto quando há botão para o destino', () => {
    const links = [
      { url: fichaMg4, label: 'Ficha do MG4 Urban Comfort' },
      { url: fichaOra5, label: 'Ficha do Ora 5 BEV45' },
    ];
    const text = [
      'Ambos têm V2L.',
      `Ficha completa: ${fichaMg4OutroUtm}`,
      `Veja também ${fichaOra5} para comparar.`,
      'Fonte externa: https://example.com/v2l',
    ].join('\n');
    const cleaned = stripRawLinkUrls(text, links);
    expect(cleaned).not.toContain('guiapbev.cloud/carro/');
    expect(cleaned).not.toContain('Ficha completa:');
    expect(cleaned).toContain('Ambos têm V2L.');
    expect(cleaned).toContain('Veja também para comparar.');
    expect(cleaned).toContain('https://example.com/v2l');
  });

  it('resposta do servidor chega sem URL crua e com botões únicos', async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({
        reply: `O MG4 Urban Comfort tem V2L. Ficha: ${fichaMg4}`,
        has_affiliate_link: false,
        fallback: false,
        links: [
          { url: fichaMg4, label: 'Ficha do MG4 Urban Comfort' },
          { url: fichaMg4OutroUtm, label: 'Ficha do MG4 Urban Comfort' },
          { url: fichaOra5, label: 'Ficha do Ora 5 BEV45' },
        ],
      }),
    );
    const result = await sendConsultorMessage(
      { conversationId: CONVERSATION_ID, message: 'Meu carro tem V2L?', history: [] },
      fetchMock as unknown as typeof fetch,
    );
    expect(result.reply).not.toContain('https://');
    expect(result.links.map((link) => link.label)).toEqual([
      'Ficha do MG4 Urban Comfort',
      'Ficha do Ora 5 BEV45',
    ]);
  });
});

describe('stripRawLinkUrls(): pontuação', () => {
  it('não deixa dois-pontos órfão no lugar do endereço', () => {
    const url = 'https://guiapbev.cloud/?abrir=economia';
    const links = [{ label: 'Abrir simulador de economia', url, kind: 'simulador' }] as Parameters<typeof stripRawLinkUrls>[1];
    expect(stripRawLinkUrls(`Use o simulador de economia: ${url}. Ele considera seu estado.`, links))
      .toBe('Use o simulador de economia. Ele considera seu estado.');
  });
});
