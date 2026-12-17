import { render, screen } from '@testing-library/react';
import FipeValueBox from '../FipeValueBox';
import { CAR_DB } from '../../constants';
import '../../i18n';

const miniGs = CAR_DB.find(car => car.model === 'Dolphin Mini GS')!;
const atto2 = CAR_DB.find(car => car.model === 'Atto 2 GS')!;
const kwid = CAR_DB.find(car => car.model === 'Kwid E-Tech')!;
const ora5 = CAR_DB.find(car => car.model === 'Ora 5 BEV58')!;

describe('FipeValueBox', () => {
  it('shows current/previous/zero-km values, retention, code and labeled source', () => {
    render(<FipeValueBox car={miniGs} />);
    expect(screen.getByRole('heading', { name: /Tabela FIPE.*dez\/2026/ })).toBeInTheDocument();
    expect(screen.getByText(/ano-modelo 2027/)).toBeInTheDocument();
    expect(screen.getAllByText('R$ 113.374')[0]).toBeInTheDocument();
    expect(screen.getByText(/vs\. preço de catálogo do Guia/)).toBeInTheDocument();
    expect(screen.getByText('R$ 120.722')).toBeInTheDocument(); // zero km
    expect(screen.getByText(/ano-modelo 2026/)).toBeInTheDocument();
    expect(screen.getByText('R$ 108.823')).toBeInTheDocument();
    expect(screen.getByText(/Retenção de 1 ano: 90,1% do zero km/)).toBeInTheDocument();
    expect(screen.getByText(/desvalorização observada de 9,9%\/ano/)).toBeInTheDocument();
    expect(screen.getByText(/Tabela FIPE, referência dez\/2026, via API Parallelum/)).toBeInTheDocument();
    expect(screen.getAllByText(/095010-6/).length).toBeGreaterThanOrEqual(2);
    const official = screen.getByRole('link', { name: /Histórico completo na Tabela FIPE/ });
    expect(official).toHaveAttribute('href', 'https://veiculos.fipe.org.br/');
    expect(official).toHaveAttribute('target', '_blank');
    expect(official).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(screen.getByText(/pesquisa por código FIPE 095010-6/)).toBeInTheDocument();
  });

  it('shows FIPE without retention when there is no previous model year', () => {
    render(<FipeValueBox car={atto2} />);
    expect(screen.getAllByText('R$ 153.201')[0]).toBeInTheDocument();
    expect(screen.getByText('R$ 170.833')).toBeInTheDocument();
    expect(screen.getByText(/Sem ano anterior: TCO usa 9,5/)).toBeInTheDocument();
    expect(screen.queryByText(/Retenção de 1 ano/)).not.toBeInTheDocument();
  });

  it('renders nothing for cars without FIPE data', () => {
    const { container } = render(<FipeValueBox car={kwid} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing for the ambiguous Ora 5 mapping', () => {
    const { container } = render(<FipeValueBox car={ora5} />);
    expect(container).toBeEmptyDOMElement();
  });
});
