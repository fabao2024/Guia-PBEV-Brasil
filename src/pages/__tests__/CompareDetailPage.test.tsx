import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CompareDetailPage from '../CompareDetailPage';
import i18n from '../../i18n';

describe('CompareDetailPage (/comparar/:a-vs-:b)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('pt-BR');
  });

  const renderAt = (entry: string) =>
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={[entry]}>
          <Routes>
            <Route path="/comparar/:pair" element={<CompareDetailPage />} />
            <Route path="/comparar/:slugA/:slugB" element={<CompareDetailPage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>,
    );

  it('renderiza o confronto com canonical -vs- e título de SEO', () => {
    renderAt('/comparar/byd-dolphin-mini-gs-vs-renault-kwid-e-tech');

    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://guiapbev.cloud/comparar/byd-dolphin-mini-gs-vs-renault-kwid-e-tech',
    );
    expect(document.title).toMatch(/BYD Dolphin Mini GS vs Renault Kwid E-Tech: preço, autonomia e custo de uso/);
    expect(screen.getByRole('heading', { level: 1, name: /Dolphin Mini GS vs Renault Kwid E-Tech/i })).toBeInTheDocument();
    expect(screen.getByText('Autonomia elétrica')).toBeInTheDocument();
  });

  it('rota legada /comparar/:a/:b resolve com canonical no formato novo', () => {
    renderAt('/comparar/byd-dolphin-mini-gs/renault-kwid-e-tech');

    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://guiapbev.cloud/comparar/byd-dolphin-mini-gs-vs-renault-kwid-e-tech',
    );
    expect(screen.getByRole('heading', { level: 1, name: /Dolphin Mini GS/i })).toBeInTheDocument();
  });

  it('slug inválido mostra estado amigável com caminho para /comparar', () => {
    renderAt('/comparar/modelo-inexistente-vs-renault-kwid-e-tech');

    expect(screen.getByRole('heading', { name: /comparativo não encontrado/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ir para comparações/i })).toHaveAttribute('href', '/comparar');
  });

  it('CTA final tem simulador TCO e box de acessórios com selo de afiliado', () => {
    renderAt('/comparar/byd-dolphin-mini-gs-vs-renault-kwid-e-tech');

    expect(screen.getByRole('button', { name: /simular custo de uso/i })).toBeInTheDocument();
    expect(screen.getByText(/links de afiliado/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ver todos os acessórios/i })).toBeInTheDocument();
  });

  it('links de outros confrontos usam o formato -vs-', () => {
    renderAt('/comparar/byd-dolphin-mini-gs-vs-renault-kwid-e-tech');

    const moreLinks = screen
      .getAllByRole('link', { name: /^vs /i })
      .map((link) => link.getAttribute('href'));
    expect(moreLinks.length).toBeGreaterThan(0);
    for (const href of moreLinks) {
      expect(href).toMatch(/^\/comparar\/byd-dolphin-mini-gs-vs-[a-z0-9-]+$/);
    }
  });
});
