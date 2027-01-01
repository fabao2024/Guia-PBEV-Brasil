import { fireEvent, render, screen } from '@testing-library/react';
import FipeValueBox from '../FipeValueBox';
import { CAR_DB } from '../../constants';
import '../../i18n';

const miniGs = CAR_DB.find(car => car.model === 'Dolphin Mini GS')!;
const atto2 = CAR_DB.find(car => car.model === 'Atto 2 GS')!;
const kwid = CAR_DB.find(car => car.model === 'Kwid E-Tech')!;
const ora5 = CAR_DB.find(car => car.model === 'Ora 5 BEV45')!;

describe('FipeValueBox', () => {
  it('shows current/previous/zero-km values, retention, code and labeled source', () => {
    render(<FipeValueBox car={miniGs} />);
    expect(screen.getByRole('heading', { name: /Tabela FIPE.*jan\/2027/ })).toBeInTheDocument();
    const labels = screen.getAllByRole('button').map(b => b.textContent);
    expect(labels).toHaveLength(5); // zero km + 2027, 2026, 2025 e 2024
    expect(labels[0]).toMatch(/Zero km.*R\$ 120\.987/);
    expect(labels[1]).toMatch(/Ano-modelo 2027.*R\$ 113\.980.*94,2% do zero km.*vs\. preço de catálogo do Guia/);
    expect(labels[2]).toMatch(/Ano-modelo 2026.*R\$ 108\.499.*89,7% do zero km/);
    expect(labels[3]).toMatch(/Ano-modelo 2025.*R\$ 101\.472/);
    expect(labels[4]).toMatch(/Ano-modelo 2024.*R\$ 97\.703.*80,8% do zero km/);
    expect(screen.getByText('-10,3%')).toBeInTheDocument(); // zero km → 2026
    expect(screen.getByText('-19,2%')).toBeInTheDocument(); // zero km → 2024
    expect(screen.getByText(/Tabela FIPE, referência jan\/2027, via API Parallelum/)).toBeInTheDocument();
    expect(screen.getAllByText(/095010-6/).length).toBeGreaterThanOrEqual(2);
    const official = screen.getByRole('link', { name: /Histórico completo na Tabela FIPE/ });
    expect(official).toHaveAttribute('href', 'https://veiculos.fipe.org.br/');
    expect(official).toHaveAttribute('target', '_blank');
    expect(official).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(screen.getByText(/pesquisa por código FIPE 095010-6/)).toBeInTheDocument();
  });

  it('shows FIPE without retention when there is no previous model year', () => {
    render(<FipeValueBox car={atto2} />);
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.getAllByText('R$ 158.563')[0]).toBeInTheDocument();
    expect(screen.getAllByText('R$ 171.074')[0]).toBeInTheDocument();
    expect(screen.getByText(/Sem base para a taxa de 1 ano: o simulador usa 9,5/)).toBeInTheDocument();
    expect(screen.queryByText(/desvalorização observada/)).not.toBeInTheDocument();
  });

  it('troca o gráfico para o ano escolhido', () => {
    render(<FipeValueBox car={miniGs} />);
    expect(screen.getByText('Ano-modelo 2027 · mês a mês')).toBeInTheDocument();
    const y2024 = screen.getByRole('button', { name: /Ano-modelo 2024/ });
    expect(y2024).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(y2024);
    expect(y2024).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Ano-modelo 2024 · mês a mês')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAccessibleName(/out\/26 R\$ 100\.189.*jan\/27 R\$ 97\.703/);
  });

  it('renders nothing for cars without FIPE data', () => {
    const { container } = render(<FipeValueBox car={kwid} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing for the Ora 5 BEV45, sem linha própria na tabela', () => {
    const { container } = render(<FipeValueBox car={ora5} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('avisa quando o simulador limita a taxa e quando só há um mês', () => {
    const premium = render(<FipeValueBox car={CAR_DB.find(c => c.model === 'GS4 Premium')!} />);
    expect(screen.getByText('-20,5%')).toBeInTheDocument();
    expect(screen.getByText(/o simulador limita a 20%\/ano/)).toBeInTheDocument();
    premium.unmount();
    render(<FipeValueBox car={CAR_DB.find(c => c.model === 'EX5 EM-i Max')!} />);
    expect(screen.getByText(/Entrou na tabela neste mês/)).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
  });
});
