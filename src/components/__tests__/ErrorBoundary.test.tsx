import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../../i18n';
import { track } from '../../utils/analytics';
import { importWithRetry, lazyWithRetry } from '../../utils/lazyWithRetry';
import { ErrorBoundary, LazyPanel, PageErrorNotice } from '../ErrorBoundary';

vi.mock('../../utils/analytics', () => ({ track: vi.fn() }));

const Broken = () => { throw new Error('quebrou'); };

describe('proteção contra tela em branco', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await i18n.changeLanguage('pt-BR');
  });
  afterEach(() => vi.restoreAllMocks());

  it('a falha de uma parte não derruba o resto da página', async () => {
    const onClose = vi.fn();
    render(<><h1>Catálogo</h1><LazyPanel area="simulador" onClose={onClose}><Broken /></LazyPanel></>);

    expect(screen.getByRole('heading', { name: 'Catálogo' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/esta parte não carregou/i);
    expect(screen.getByRole('button', { name: 'Recarregar' })).toBeInTheDocument();
    expect(track).toHaveBeenCalledWith('screen_error', { area: 'simulador' });
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('parte que o visitante não pediu some sem aviso', () => {
    render(<><h1>Catálogo</h1><LazyPanel area="consultor" silent><Broken /></LazyPanel></>);
    expect(screen.getByRole('heading', { name: 'Catálogo' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('erro na página inteira mostra como sair dele', () => {
    render(<ErrorBoundary area="pagina" fallback={<PageErrorNotice />}><Broken /></ErrorBoundary>);
    expect(screen.getByRole('heading', { name: /não carregou por completo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Recarregar' })).toBeInTheDocument();
  });

  it('tenta de novo antes de desistir', async () => {
    const flaky = vi.fn().mockRejectedValueOnce(new TypeError('rede')).mockResolvedValue('ok');
    await expect(importWithRetry(flaky, 3, 1)).resolves.toBe('ok');
    expect(flaky).toHaveBeenCalledTimes(2);

    const dead = vi.fn().mockRejectedValue(new TypeError('rede'));
    await expect(importWithRetry(dead, 3, 1)).rejects.toThrow('rede');
    expect(dead).toHaveBeenCalledTimes(3);
  });

  it('o componente abre quando a segunda tentativa funciona', async () => {
    const load = vi.fn()
      .mockRejectedValueOnce(new TypeError('rede'))
      .mockResolvedValue({ default: () => <p>Simulador aberto</p> });
    const Panel = lazyWithRetry(load);
    render(<LazyPanel area="simulador"><Panel /></LazyPanel>);
    await waitFor(() => expect(screen.getByText('Simulador aberto')).toBeInTheDocument(), { timeout: 3000 });
    expect(track).not.toHaveBeenCalled();
  });
});
