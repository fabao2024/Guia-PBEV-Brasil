import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import AccessoriesPage from '../pages/AccessoriesPage';
import { AFFILIATE_DISCLOSURE } from '../constants';
import i18n from '../i18n';

// Fase 2 do redesign: card → ficha como página; /acessorios integrado.
describe('Redesign Fase 2', () => {
  beforeEach(async () => { await i18n.changeLanguage('pt-BR'); });

  it('clicking a catalog card navigates to the car page instead of a modal', async () => {
    const user = userEvent.setup();
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      </HelmetProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Ver os 207 veículos' }));
    await user.click(screen.getByRole('button', { name: 'Ver ficha: BYD Dolphin Mini GS' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Dolphin Mini GS' })).toBeInTheDocument();
    // Dados decisivos + box de afiliados preservados na página.
    expect(screen.getAllByText('Autonomia PBEV').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Para carregar em casa')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Comparar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Adicionar aos favoritos' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  }, 30_000);

  it('renders /acessorios as a product grid with the affiliate disclosure', () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/acessorios']}>
          <AccessoriesPage />
        </MemoryRouter>
      </HelmetProvider>,
    );

    expect(screen.getByRole('heading', { level: 1, name: /acessórios para carro elétrico/i })).toBeInTheDocument();
    expect(screen.getAllByText(AFFILIATE_DISCLOSURE).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('link', { name: /comprar/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /voltar ao catálogo/i }).length).toBeGreaterThan(0);
  }, 30_000);
});
