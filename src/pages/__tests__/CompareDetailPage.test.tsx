import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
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
    // Um box por carro, cada um com o selo de afiliado e o "ver todos".
    expect(screen.getAllByText(/links de afiliado/i)).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: /ver todos os acessórios/i })).toHaveLength(2);
  });

  it('acessórios por carro: item sob medida só no lado do modelo exato', () => {
    renderAt('/comparar/byd-dolphin-mini-gs-vs-renault-kwid-e-tech');

    const dolphinBox = screen.getByRole('region', {
      name: 'Acessórios para BYD Dolphin Mini GS',
    });
    const kwidBox = screen.getByRole('region', {
      name: 'Acessórios para Renault Kwid E-Tech',
    });

    // Tapete sob medida e V2L versão BYD são do Dolphin Mini — nunca do Kwid.
    expect(within(dolphinBox).getByText(/tapete bandeja premium/i)).toBeInTheDocument();
    expect(within(dolphinBox).getByText(/cabo v2l auxom/i)).toBeInTheDocument();
    expect(within(kwidBox).queryByText(/tapete/i)).not.toBeInTheDocument();
    expect(within(kwidBox).queryByText(/v2l/i)).not.toBeInTheDocument();

    // Selo de afiliado visível nos dois boxes.
    for (const box of [dolphinBox, kwidBox]) {
      expect(
        within(box).getByText(
          'Links de afiliado: se você comprar por este link, o Guia PBEV pode receber uma comissão, sem custo extra para você.',
        ),
      ).toBeInTheDocument();
    }
  });

  it('carro com V2L mas sem produto compatível não recebe V2L de outra marca', () => {
    // Omoda E5 tem suporte a V2L, mas não há produto compatível registrado:
    // o box dele existe (portátil/wallbox + tapete próprio da leva 1) sem
    // item V2L e sem o tapete do Dolphin Mini do outro lado.
    renderAt('/comparar/omoda-omoda-e5-vs-byd-dolphin-mini-gl');

    const omodaBox = screen.getByRole('region', {
      name: 'Acessórios para Omoda Omoda E5',
    });
    expect(within(omodaBox).queryByText(/v2l/i)).not.toBeInTheDocument();
    expect(within(omodaBox).getByText(/tapete bandeja premium — omoda e5/i)).toBeInTheDocument();
    expect(within(omodaBox).queryByText(/dolphin mini \(a1\)/i)).not.toBeInTheDocument();

    const dolphinBox = screen.getByRole('region', {
      name: 'Acessórios para BYD Dolphin Mini GL',
    });
    expect(within(dolphinBox).getByText(/tapete bandeja premium/i)).toBeInTheDocument();
  });

  it('HEV com box sob medida e zero recarga na comparação (15/12/2026)', () => {
    renderAt('/comparar/toyota-corolla-cross-hybrid-vs-byd-dolphin-mini-gl');

    const toyotaBox = screen.getByRole('region', {
      name: /acessórios para toyota corolla cross hybrid/i,
    });
    expect(within(toyotaBox).getByText(/tapete bandeja grid/i)).toBeInTheDocument();
    expect(within(toyotaBox).getByText(/capa automotiva sob medida/i)).toBeInTheDocument();
    expect(within(toyotaBox).queryByText(/wallbox|carregador portátil|v2l/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'Acessórios para BYD Dolphin Mini GL' }),
    ).toBeInTheDocument();
    // Um box por carro: selo de afiliado e "ver todos" nos dois.
    expect(screen.getAllByText(/links de afiliado/i)).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: /ver todos os acessórios/i })).toHaveLength(2);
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
