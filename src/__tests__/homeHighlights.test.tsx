import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { CAR_DB } from '../constants';
import { BEST_SELLERS } from '../constants/bestSellers';
import i18n from '../i18n';

// O filtro de preço vai até R$ 1,5 milhão; acima disso o carro não entra na lista.
const listed = CAR_DB.filter(car => car.price <= 1_500_000).length;
const cards = () => screen.getAllByRole('button', { name: /^Ver ficha: / });
const renderHome = () => render(
  <HelmetProvider><MemoryRouter initialEntries={['/']}><App /></MemoryRouter></HelmetProvider>,
);

describe('home: destaques e navegação', () => {
  beforeEach(async () => { await i18n.changeLanguage('pt-BR'); });

  it('abre com uma versão por modelo mais vendido e libera o catálogo inteiro no botão', () => {
    renderHome();
    expect(screen.getByRole('heading', { level: 2, name: 'Mais vendidos' })).toBeInTheDocument();
    expect(cards()).toHaveLength(BEST_SELLERS.length);
    expect(screen.queryByText('Fora de linha')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Ver os \d+ veículos$/ }));
    expect(cards()).toHaveLength(listed);
    expect(screen.getByRole('heading', { level: 2, name: 'Catálogo' })).toBeInTheDocument();
  }, 30_000);

  it('busca e ordenação consultam todas as versões, não só os destaques', async () => {
    renderHome();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Dolphin Mini' } });
    expect(await screen.findByRole('button', { name: 'Ver ficha: BYD Dolphin Mini GS' })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
    await waitFor(() => expect(cards()).toHaveLength(BEST_SELLERS.length));
    fireEvent.change(screen.getByLabelText('Ordenar catálogo'), { target: { value: 'price-asc' } });
    expect(cards()).toHaveLength(listed);
  }, 30_000);

  it('abre o consultor pela navegação e mantém o botão flutuante', async () => {
    renderHome();
    fireEvent.click(screen.getAllByRole('button', { name: 'Consultor' })[0]);
    expect(await screen.findByRole('button', { name: 'Enviar' }, { timeout: 15_000 })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(await screen.findByRole('button', { name: 'Consultor IA' })).toBeInTheDocument();
  }, 30_000);

  it('oferece as três intenções', () => {
    renderHome();
    expect(screen.getByRole('button', { name: /^Escolher um carro/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Calcular economia/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Equipar meu carro/ })).toHaveAttribute('href', '/acessorios');
  });
});
