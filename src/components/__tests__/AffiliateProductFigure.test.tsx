import { render, screen } from '@testing-library/react';
import AffiliateProductFigure, {
  figureKindForProduct,
  type AffiliateFigureKind,
} from '../AffiliateProductFigure';
import { PRODUCT_AFFILIATE_LINKS } from '../../constants';

const ALL_KINDS: AffiliateFigureKind[] = [
  'portatil',
  'wallbox',
  'extensor',
  'adaptador',
  'v2l-plugue',
  'v2l-cabo',
  'compressor',
  'mini-compressor',
];

describe('figureKindForProduct', () => {
  it('maps every product in the shortlist to one of the 8 figures', () => {
    expect(PRODUCT_AFFILIATE_LINKS.length).toBeGreaterThan(0);
    for (const product of PRODUCT_AFFILIATE_LINKS) {
      expect(ALL_KINDS).toContain(figureKindForProduct(product));
    }
  });

  it('uses all 8 figures across the shortlist', () => {
    const kinds = new Set(PRODUCT_AFFILIATE_LINKS.map(figureKindForProduct));
    expect([...kinds].sort()).toEqual([...ALL_KINDS].sort());
  });

  it('maps by product id where the figure differs from the category default', () => {
    const byId = (id: string) =>
      PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
    expect(figureKindForProduct(byId('adaptador-soprano-16a'))).toBe('adaptador');
    expect(figureKindForProduct(byId('extensor-tipo2-5m'))).toBe('extensor');
    expect(figureKindForProduct(byId('v2l-evsplugs'))).toBe('v2l-plugue');
    expect(figureKindForProduct(byId('v2l-auxom-4kw'))).toBe('v2l-cabo');
    expect(figureKindForProduct(byId('vonder-cav126'))).toBe('compressor');
    expect(figureKindForProduct(byId('mini-compressor-usbc'))).toBe(
      'mini-compressor',
    );
  });

  it('falls back to the category figure for products without an id override', () => {
    const byId = (id: string) =>
      PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
    expect(figureKindForProduct(byId('vigomot-portatil-7kw'))).toBe('portatil');
    expect(figureKindForProduct(byId('enelx-waybox-t2'))).toBe('wallbox');
  });
});

describe('AffiliateProductFigure', () => {
  it('renders an inline SVG figure with the product name as accessible label', () => {
    const product = PRODUCT_AFFILIATE_LINKS.find(
      (p) => p.id === 'vigomot-portatil-7kw',
    )!;
    const { container } = render(
      <AffiliateProductFigure product={product} className="w-[72px] h-[72px]" />,
    );
    const svg = screen.getByRole('img', {
      name: 'VIGOMOT Carregador Portátil 7 kW',
    });
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(svg).toHaveAttribute('data-figure-kind', 'portatil');
    // Ilustração inline — nenhum <img> nem foto externa.
    expect(container.querySelector('img')).not.toBeInTheDocument();
  });

  it('renders a different drawing per figure kind', () => {
    const byId = (id: string) =>
      PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
    const { container: wallbox } = render(
      <AffiliateProductFigure product={byId('enelx-waybox-t2')} />,
    );
    const { container: compressor } = render(
      <AffiliateProductFigure product={byId('vonder-cav126')} />,
    );
    expect(wallbox.querySelector('svg')!.innerHTML).not.toBe(
      compressor.querySelector('svg')!.innerHTML,
    );
  });
});
