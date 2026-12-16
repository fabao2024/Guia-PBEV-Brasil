import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MarketSalesBox from '../MarketSalesBox';
import CarCard from '../CarCard';
import { CAR_DB } from '../../constants';
import '../../i18n';

const byModel = (model: string) => CAR_DB.find(car => car.model === model)!;

describe('MarketSalesBox (linha MERCADO da ficha)', () => {
  it('modelo no ranking geral: posição geral, mês e acumulado ABVE', () => {
    render(<MarketSalesBox car={byModel('Dolphin Mini GS')} />);
    expect(screen.getByRole('heading', { name: /Mercado/i })).toBeInTheDocument();
    expect(screen.getByText(/🏆 #1 no ranking geral de mais vendidos/)).toBeInTheDocument();
    expect(screen.getByText(/Família BYD Dolphin Mini \(todas as versões\):/))
    expect(screen.getByText(/7\.963 emplacamentos da família em nov\/2026/)).toBeInTheDocument();
    expect(screen.getByText(/77\.024 acumulados da família em jan–nov\/2026/)).toBeInTheDocument();
    expect(screen.getByText(/somando todas as versões — não é o número desta versão/)).toBeInTheDocument();
  });

  it('H6: geral soma HEV+PHEV no mês e no acumulado', () => {
    render(<MarketSalesBox car={byModel('Haval H6 PHEV35')} />);
    expect(screen.getByText(/🏆 #2 no ranking geral/)).toBeInTheDocument();
    expect(screen.getByText(/5\.899 emplacamentos da família em nov\/2026/)).toBeInTheDocument();
    expect(screen.getByText(/50\.575 acumulados da família em jan–nov\/2026/)).toBeInTheDocument();
  });

  it('Jaecoo 7: acumulado do recorte PHEV mesmo com posição geral', () => {
    render(<MarketSalesBox car={byModel('Jaecoo 7 Luxury')} />);
    expect(screen.getByText(/🏆 #8 no ranking geral/)).toBeInTheDocument();
    expect(screen.getByText(/2\.085 emplacamentos da família em nov\/2026/)).toBeInTheDocument();
    expect(screen.getByText(/18\.678 acumulados da família em jan–nov\/2026/)).toBeInTheDocument();
  });

  it('fora do geral: posição no recorte da propulsão, rotulada', () => {
    render(<MarketSalesBox car={byModel('Spark EUV')} />);
    expect(screen.getByText(/🏆 #5 entre os mais vendidos: Elétrico \(BEV\)/)).toBeInTheDocument();
    expect(screen.getByText(/1\.076 emplacamentos da família em nov\/2026/)).toBeInTheDocument();
    expect(screen.getByText(/7\.152 acumulados da família em jan–nov\/2026/)).toBeInTheDocument();
  });

  it('sem acumulado conhecido: só mês e posição, sem inventar', () => {
    render(<MarketSalesBox car={byModel('Song Pro GS')} />);
    expect(screen.getByText(/🏆 #6 entre os mais vendidos: Híbrido plug-in \(PHEV\)/)).toBeInTheDocument();
    expect(screen.getByText(/1\.800 emplacamentos da família em nov\/2026/)).toBeInTheDocument();
    expect(screen.queryByText(/acumulados/)).not.toBeInTheDocument();
  });

  it('EX5 EM-i Pro e Max: mesmo #7/1.116 rotulado como família, não versão', () => {
    for (const model of ['EX5 EM-i Pro', 'EX5 EM-i Max']) {
      const { unmount } = render(<MarketSalesBox car={byModel(model)} />);
      expect(screen.getByText(/Família Geely EX5 EM-i \(todas as versões\):/)).toBeInTheDocument();
      expect(screen.getByText(/🏆 #7 entre os mais vendidos: Híbrido plug-in \(PHEV\)/)).toBeInTheDocument();
      expect(screen.getByText(/1\.116 emplacamentos da família em nov\/2026/)).toBeInTheDocument();
      unmount();
    }
  });

  it('modelo fora dos rankings: sem linha', () => {
    const { container } = render(<MarketSalesBox car={byModel('Kwid E-Tech')} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('selo de mais vendido no card do catálogo', () => {
  const mini = byModel('Dolphin Mini GS');
  const renderCard = (bestSellersScope: 'geral' | 'BEV' | null) => render(
    <MemoryRouter>
      <CarCard
        car={mini}
        onClick={vi.fn()}
        isSelectedForCompare={false}
        onToggleCompare={vi.fn()}
        isFavorite={false}
        onToggleFavorite={vi.fn()}
        bestSellersScope={bestSellersScope}
      />
    </MemoryRouter>,
  );

  it('com filtro geral ativo: selo no topo com posição e emplacamentos', () => {
    renderCard('geral');
    expect(screen.getByText('🏆 Família BYD Dolphin Mini: #1 · 7.963 em nov/2026 (todas as versões)')).toBeInTheDocument();
  });

  it('com filtro por propulsão ativo: posição do recorte', () => {
    renderCard('BEV');
    expect(screen.getByText('🏆 Família BYD Dolphin Mini: #1 · 7.963 em nov/2026 (todas as versões)')).toBeInTheDocument();
  });

  it('sem filtro ativo: sem selo', () => {
    renderCard(null);
    expect(screen.queryByText(/🏆 Família/)).not.toBeInTheDocument();
  });
});
