import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../i18n';
import ChatWidget from '../ChatWidget';
import { AFFILIATE_DISCLOSURE } from '../../constants';

vi.mock('../../utils/analytics', () => ({ track: vi.fn() }));
vi.mock('../../config/leadCapture', () => ({ LEAD_CAPTURE_ENABLED: true }));

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function mockFetchJson(body: unknown, status = 200) {
  const fetchMock = vi.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function openWidget(user: ReturnType<typeof userEvent.setup>) {
  render(<ChatWidget />);
  await user.click(screen.getByRole('button', { name: /consultor ia/i }));
}

async function sendMessage(user: ReturnType<typeof userEvent.setup>, text: string) {
  const input = screen.getByPlaceholderText(/autonomia real do Dolphin/i);
  await user.type(input, text);
  await user.keyboard('{Enter}');
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ChatWidget — consultor no servidor (fase 3)', () => {
  it('abre direto no chat, sem tela de chave, com chips novos e aviso de IA', async () => {
    const user = userEvent.setup();
    await openWidget(user);

    expect(screen.queryByText(/Configurar Assistente IA/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/chave/i)).not.toBeInTheDocument();
    expect(screen.getByText('Qual carregador para meu carro?')).toBeInTheDocument();
    expect(screen.getByText('O que é V2L?')).toBeInTheDocument();
    expect(screen.getByText('Acessórios para o meu modelo')).toBeInTheDocument();
    expect(
      screen.getByText('Assistente de IA — confira preços e autonomia na ficha do modelo.'),
    ).toBeInTheDocument();
    // Quiz sem IA e WhatsApp continuam.
    expect(screen.getByText(/Me ajude a escolher um EV/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /continuar no whatsapp/i })).toBeInTheDocument();
  });

  it('envia ao endpoint do servidor e renderiza o selo quando has_affiliate_link', async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetchJson({
      reply: 'Para o seu carro, veja o carregador portátil a partir de R$ 700.',
      has_affiliate_link: true,
    });
    await openWidget(user);
    await sendMessage(user, 'Qual carregador para meu carro?');

    expect(await screen.findByText(/carregador portátil a partir de/i)).toBeInTheDocument();
    expect(screen.getByText(AFFILIATE_DISCLOSURE)).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://bot.guiapbev.cloud/api/consultor/chat');
    const payload = JSON.parse(String(init.body));
    expect(payload.conversation_id).toMatch(UUID_RE);
    expect(payload.message).toBe('Qual carregador para meu carro?');
    expect(payload.history).toEqual([]);
  });

  it('não duplica o selo quando a resposta já o traz', async () => {
    const user = userEvent.setup();
    mockFetchJson({
      reply: `Veja este produto a partir de R$ 700.\n\n${AFFILIATE_DISCLOSURE}`,
      has_affiliate_link: true,
    });
    await openWidget(user);
    await sendMessage(user, 'Acessórios para o meu modelo');

    expect(await screen.findByText(/Veja este produto/i)).toBeInTheDocument();
    expect(screen.getAllByText(AFFILIATE_DISCLOSURE)).toHaveLength(1);
  });

  it('endpoint fora do ar: fallback determinístico, sem erro visível nem pedido de chave', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );
    await openWidget(user);
    await sendMessage(user, 'Quero instalar um wallbox em casa');

    expect(
      await screen.findByText(/interesse\?servico=wallbox/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/chave/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/erro/i)).not.toBeInTheDocument();
  });

  it('fallback genérico oferece quiz/acessórios sem inventar resposta de IA', async () => {
    const user = userEvent.setup();
    mockFetchJson({ detail: 'teto diário' }, 429);
    await openWidget(user);
    await sendMessage(user, 'Qual a autonomia do Dolphin Mini GS?');

    expect(await screen.findByText(/assistente automático/i)).toBeInTheDocument();
    expect(screen.queryByText(/chave/i)).not.toBeInTheDocument();
  });

  it('resposta fallback do servidor é exibida como veio', async () => {
    const user = userEvent.setup();
    mockFetchJson({
      reply: 'Posso ajudar com o catálogo. Veja os acessórios em https://guiapbev.cloud/acessorios',
      fallback: true,
    });
    await openWidget(user);
    await sendMessage(user, 'O que é V2L?');

    expect(await screen.findByText(/Posso ajudar com o catálogo/i)).toBeInTheDocument();
  });
});
