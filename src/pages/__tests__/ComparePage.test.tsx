import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import ComparePage from '../ComparePage';
import CompareDetailPage from '../CompareDetailPage';
import i18n from '../../i18n';

function mockMobileViewport(isMobile: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn((query: string) => ({
      matches: query === '(max-width: 767px)' ? isMobile : false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })),
  });
}

function LocationProbe() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname}</p>;
}

describe('ComparePage (/comparar)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('pt-BR');
    mockMobileViewport(false);
  });

  afterEach(() => {
    mockMobileViewport(false);
  });

  const renderPage = () =>
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/comparar']}>
          <LocationProbe />
          <Routes>
            <Route path="/comparar" element={<ComparePage />} />
            <Route path="/comparar/:pair" element={<CompareDetailPage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>,
    );

  it('publica canonical /comparar/ e a grade de confrontos populares -vs-', () => {
    renderPage();

    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://guiapbev.cloud/comparar/',
    );
    expect(screen.getByRole('heading', { level: 1, name: /comparar carros eletrificados/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /comparações populares/i })).toBeInTheDocument();

    const popularLinks = screen
      .getAllByRole('link', { name: /ver comparativo/i })
      .map((link) => link.getAttribute('href'));
    expect(popularLinks).toHaveLength(12);
    for (const href of popularLinks) {
      expect(href).toMatch(/^\/comparar\/[a-z0-9-]+-vs-[a-z0-9-]+$/);
    }
    expect(new Set(popularLinks).size).toBe(12);
  });

  it('botão comparar só habilita com os dois carros e navega para o confronto', async () => {
    const user = userEvent.setup();
    renderPage();

    const button = screen.getByRole('button', { name: /comparar agora/i });
    expect(button).toBeDisabled();

    const first = screen.getByRole('combobox', { name: /primeiro carro/i });
    await user.click(first);
    await user.type(first, 'Dolphin Mini GS');
    const firstList = screen.getByRole('listbox', { name: /primeiro carro/i });
    await user.click(within(firstList).getByRole('button', { name: /BYD Dolphin Mini GS/i }));
    expect(button).toBeDisabled();

    const second = screen.getByRole('combobox', { name: /segundo carro/i });
    await user.click(second);
    await user.type(second, 'Kwid E-Tech');
    const secondList = screen.getByRole('listbox', { name: /segundo carro/i });
    await user.click(within(secondList).getByRole('button', { name: /Renault Kwid E-Tech/i }));

    expect(button).toBeEnabled();
    await user.click(button);
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/comparar/byd-dolphin-mini-gs-vs-renault-kwid-e-tech',
    );
  });

  it('o outro lado do confronto não aparece nas opções do seletor', async () => {
    const user = userEvent.setup();
    renderPage();

    const first = screen.getByRole('combobox', { name: /primeiro carro/i });
    await user.click(first);
    await user.type(first, 'Dolphin Mini GS');
    await user.click(
      within(screen.getByRole('listbox', { name: /primeiro carro/i }))
        .getByRole('button', { name: /BYD Dolphin Mini GS/i }),
    );

    const second = screen.getByRole('combobox', { name: /segundo carro/i });
    await user.click(second);
    await user.type(second, 'Dolphin Mini GS');
    const secondList = screen.getByRole('listbox', { name: /segundo carro/i });
    expect(within(secondList).queryByRole('button', { name: /BYD Dolphin Mini GS/i })).not.toBeInTheDocument();
  });

  it('no desktop permite adicionar um terceiro carro, evita duplicatas e navega com 3 slugs', async () => {
    const user = userEvent.setup();
    renderPage();

    const first = screen.getByRole('combobox', { name: /primeiro carro/i });
    await user.click(first);
    await user.type(first, 'Dolphin Mini GS');
    await user.click(
      within(screen.getByRole('listbox', { name: /primeiro carro/i }))
        .getByRole('button', { name: /BYD Dolphin Mini GS/i }),
    );

    const second = screen.getByRole('combobox', { name: /segundo carro/i });
    await user.click(second);
    await user.type(second, 'Kwid E-Tech');
    await user.click(
      within(screen.getByRole('listbox', { name: /segundo carro/i }))
        .getByRole('button', { name: /Renault Kwid E-Tech/i }),
    );

    await user.click(screen.getByRole('button', { name: /adicionar 3º carro/i }));
    // Terceiro seletor vazio não bloqueia comparar os dois já escolhidos.
    const compareButton = screen.getByRole('button', { name: /comparar agora/i });
    expect(compareButton).toBeEnabled();

    const third = screen.getByRole('combobox', { name: /terceiro carro/i });
    await user.click(third);
    await user.type(third, 'Dolphin');
    const thirdList = screen.getByRole('listbox', { name: /terceiro carro/i });
    expect(within(thirdList).queryByRole('button', { name: /BYD Dolphin Mini GS/i })).not.toBeInTheDocument();
    await user.click(within(thirdList).getByRole('button', { name: /BYD Dolphin GS/i }));

    // Não permite adicionar um quarto carro.
    expect(screen.queryByRole('button', { name: /adicionar 4º carro/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /adicionar 3º carro/i })).not.toBeInTheDocument();

    await user.click(compareButton);
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/comparar/byd-dolphin-mini-gs-vs-renault-kwid-e-tech-vs-byd-dolphin-gs',
    );
  });

  it('no desktop permite remover o 3º slot e voltar à comparação de 2 carros', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: /adicionar 3º carro/i }));
    expect(screen.getByRole('combobox', { name: /terceiro carro/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /remover 3º carro/i }));
    expect(screen.queryByRole('combobox', { name: /terceiro carro/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /adicionar 3º carro/i })).toBeInTheDocument();
  });

  it('no mobile preserva o fluxo atual com apenas dois carros e sem botão de 3º carro', () => {
    mockMobileViewport(true);
    renderPage();

    expect(screen.getByRole('combobox', { name: /primeiro carro/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /segundo carro/i })).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: /terceiro carro/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /adicionar 3º carro/i })).not.toBeInTheDocument();
  });
});
