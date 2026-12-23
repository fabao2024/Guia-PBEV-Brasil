import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../i18n';
import ChatWidget, { findSuggestedCar } from '../ChatWidget';
import { track } from '../../utils/analytics';

vi.mock('../../utils/analytics', () => ({ track: vi.fn() }));

const fetchMock = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ reply: 'Resposta do servidor' }) }));

async function open(props: Parameters<typeof ChatWidget>[0] = {}) {
  vi.stubGlobal('fetch', fetchMock);
  const user = userEvent.setup();
  render(<ChatWidget {...props} />);
  await user.click(screen.getByRole('button', { name: /consultor ia/i }));
  return user;
}

const type = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  await user.type(screen.getByRole('textbox'), `${text}{Enter}`);
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('perguntas prontas do consultor', () => {
  it('"Simular minha economia" abre o simulador, sem passar pelo servidor', async () => {
    const onOpenSimulator = vi.fn();
    const user = await open({ onOpenSimulator });
    await user.click(screen.getByRole('button', { name: /simular minha economia/i }));
    expect(onOpenSimulator).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(track).toHaveBeenCalledWith('chat_chip_click', { chip: 'savings' });
  });

  it('link do simulador na resposta abre aqui mesmo', async () => {
    const onOpenSimulator = vi.fn();
    const user = await open({ onOpenSimulator });
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({
      reply: 'Cerca de R$ 91 por mês.',
      links: [{ url: 'https://guiapbev.cloud/?abrir=economia&utm_source=chat', label: 'Abrir simulador de economia' }],
    }) } as never);
    await type(user, 'Quanto gasto por mês?');
    await user.click(await screen.findByRole('link', { name: /abrir simulador/i }));
    expect(onOpenSimulator).toHaveBeenCalledTimes(1);
  });

  it('sugerir carro: pergunta modelo e fonte e entrega os dois envios', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: /sugerir ev fora do catálogo/i }));
    expect(screen.getByText(/qual é a marca e o modelo/i)).toBeInTheDocument();
    await type(user, 'Marca Nova X9');
    expect(screen.getByText(/link ou fonte/i)).toBeInTheDocument();
    await type(user, 'https://marca.example/x9?versao=1');
    const whatsapp = screen.getByRole('link', { name: /enviar pelo whatsapp/i });
    expect(decodeURIComponent(whatsapp.getAttribute('href')!.replace(/\+/g, ' '))).toContain('Marca Nova X9. Fonte: https://marca.example/x9');
    expect(decodeURIComponent(screen.getByRole('link', { name: /github/i }).getAttribute('href')!)).toContain('[Sugestão EV] Marca Nova X9');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sugerir carro que já existe leva à ficha', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: /sugerir ev fora do catálogo/i }));
    await type(user, 'BYD Dolphin Mini GS');
    expect(screen.getByText(/já está no catálogo/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ficha do dolphin mini gs/i })).toHaveAttribute('href', expect.stringContaining('/carro/byd-dolphin-mini-gs'));
  });

  it('pergunta no meio da sugestão volta ao consultor', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: /sugerir ev fora do catálogo/i }));
    await type(user, 'Qual carro é mais econômico?');
    expect(await screen.findByText('Resposta do servidor')).toBeInTheDocument();
  });

  it('reconhece o carro com ou sem a marca', () => {
    expect(findSuggestedCar('dolphin mini gs')?.model).toBe('Dolphin Mini GS');
    expect(findSuggestedCar('BYD Dolphin Mini GS')?.model).toBe('Dolphin Mini GS');
    expect(findSuggestedCar('Dolphin')).toBeNull();
  });

  it('quiz termina com ficha dos indicados e comparação', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: /me ajude a escolher um carro/i }));
    for (const option of ['Até 60km', 'Até R$250k', 'Em casa à noite', 'SUV', 'Mais vendidos']) {
      await user.click(screen.getByRole('button', { name: option }));
    }
    expect(screen.getAllByRole('link', { name: /^ficha do/i })).toHaveLength(3);
    expect(screen.getByRole('link', { name: /comparar os 2 primeiros/i })).toHaveAttribute('href', expect.stringContaining('-vs-'));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('manda ao servidor a conversa no formato que ele lê', async () => {
    const user = await open();
    await type(user, 'Quero saber do Dolphin Mini GS');
    await screen.findByText('Resposta do servidor');
    await type(user, 'E a autonomia dele?');
    const body = JSON.parse(String((fetchMock.mock.calls[1] as unknown as [string, RequestInit])[1].body));
    expect(body.history).toEqual([
      { role: 'user', content: 'Quero saber do Dolphin Mini GS' },
      { role: 'assistant', content: 'Resposta do servidor' },
    ]);
  });
});
