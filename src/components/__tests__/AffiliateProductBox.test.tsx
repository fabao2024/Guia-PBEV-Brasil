import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AffiliateProductBox, {
  AffiliateProductItem,
  FE_YR_EE_IDS,
  buildAffiliateUrl,
  selectProductsForCar,
} from '../AffiliateProductBox';
import { AFFILIATE_DISCLOSURE, CAR_DB, PRODUCT_AFFILIATE_LINKS, type ProductAffiliateLink } from '../../constants';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, fallback?: string) => fallback ?? key }),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    Link: ({ to, children, ...props }: { to: string; children: React.ReactNode }) => (
      <a href={typeof to === 'string' ? to : ''} {...props}>
        {children}
      </a>
    ),
  };
});

const car7kW = CAR_DB.find((car) => (car.chargeAC ?? 0) >= 7)!;
const car6kW = CAR_DB.find((car) => car.model === 'GS9 Ultra')!;

describe('selectProductsForCar', () => {
  it('picks a 7 kW portable, a fixed wallbox and V2L for cars with 7 kW AC', () => {
    // VIGOMOT (mais vendido) passou a ser o primeiro agora que o link ML
    // existe — antes era o TAYNIU, fallback enquanto não havia link.
    expect(selectProductsForCar(car7kW).map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
      'mfpower-wallbox-7kw',
      'v2l-evsplugs',
    ]);
  });

  it('picks the 3.5 kW portable and V2L — no fixed wallbox — for cars below 7 kW AC', () => {
    expect(car6kW.chargeAC).toBe(6);
    expect(selectProductsForCar(car6kW).map((p) => p.id)).toEqual([
      'mfpower-portatil-35kw',
      'v2l-evsplugs',
    ]);
  });
});

describe('selectProductsForCar — shortlist revisada (critério novo)', () => {
  // Os produtos são placeholders (url === '') até os links existirem; os
  // testes abaixo simulam links gerados mutando a constante e restaurando.
  const urlsBefore = new Map(PRODUCT_AFFILIATE_LINKS.map((p) => [p.id, p.url]));
  afterEach(() => {
    for (const product of PRODUCT_AFFILIATE_LINKS) {
      product.url = urlsBefore.get(product.id) ?? '';
    }
  });

  it('selects VIGOMOT, the best seller, now that its ML link is live', () => {
    const ids = selectProductsForCar(car7kW).map((p) => p.id);
    expect(ids[0]).toBe('vigomot-portatil-7kw');
    expect(ids).not.toContain('bravebull-portatil-7kw');
  });

  it('falls back to TAYNIU (Em breve) if VIGOMOT loses its link — never Brave Bull', () => {
    PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'vigomot-portatil-7kw')!.url = '';
    const ids = selectProductsForCar(car7kW).map((p) => p.id);
    expect(ids[0]).toBe('tayniu-portatil-7kw');
    expect(ids).not.toContain('bravebull-portatil-7kw');
  });

  it('selects Feyree 3,5 kW for cars below 7 kW AC once it has a link, else MF Power 3,5 kW', () => {
    expect(selectProductsForCar(car6kW).map((p) => p.id)).toEqual([
      'mfpower-portatil-35kw',
      'v2l-evsplugs',
    ]);
    PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'feyree-portatil-35kw')!.url =
      'https://www.amazon.com.br/dp/EXAMPLE';
    expect(selectProductsForCar(car6kW).map((p) => p.id)).toEqual([
      'feyree-portatil-35kw',
      'v2l-evsplugs',
    ]);
  });

  it('never shows two labels of the Fe-yr-ee family together in one box', () => {
    // Feyree, VEDO/KINGSTER são o mesmo hardware OEM (shortlist revisada §2).
    for (const car of CAR_DB) {
      const selected = selectProductsForCar(car).map((p) => p.id);
      const family = selected.filter((id) => FE_YR_EE_IDS.includes(id));
      expect(family.length, `${car.brand} ${car.model}: ${family.join(', ')}`).toBeLessThanOrEqual(1);
    }
  });
});

describe('buildAffiliateUrl', () => {
  it('returns empty for placeholder products without a URL', () => {
    expect(buildAffiliateUrl(PRODUCT_AFFILIATE_LINKS[0])).toBe('');
  });

  it('appends UTM with ? or & depending on existing query params', () => {
    const plain: ProductAffiliateLink = { ...PRODUCT_AFFILIATE_LINKS[0], url: 'https://www.amazon.com.br/dp/EXAMPLE' };
    expect(buildAffiliateUrl(plain)).toContain('?utm_source=guiapbev&utm_medium=referral&utm_campaign=affiliate&utm_content=tayniu-portatil-7kw');
    const withTag: ProductAffiliateLink = { ...plain, url: 'https://www.amazon.com.br/dp/EXAMPLE?tag=guiapbevbrasi-20' };
    expect(buildAffiliateUrl(withTag)).toContain('tag=guiapbevbrasi-20&utm_source=guiapbev');
  });
});

describe('AffiliateProductBox', () => {
  it('renders buy buttons for linked products and "Em breve" for the linkless wallbox', () => {
    render(<AffiliateProductBox car={car7kW} placement="vehicle-page" />);

    expect(screen.getByText('Para carregar em casa')).toBeInTheDocument();
    expect(screen.getByText('VIGOMOT Carregador Portátil 7 kW')).toBeInTheDocument();
    expect(screen.getByText('MF Power Wallbox 7 kW')).toBeInTheDocument();
    expect(screen.getByText('Plugue V2L EVSPLUGS (Tipo 2 → tomada 20 A)')).toBeInTheDocument();
    // VIGOMOT e V2L já têm link ML; o wallbox (sem link e sem CTA de
    // instalação neste render) continua "Em breve".
    expect(screen.getAllByRole('link', { name: /comprar/i })).toHaveLength(2);
    expect(screen.getAllByText('Em breve')).toHaveLength(1);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText(AFFILIATE_DISCLOSURE)).toBeInTheDocument();
  });

  it('renders the install CTA for the fixed wallbox when the lead handler is provided', async () => {
    const onInstallRequest = vi.fn();
    const user = userEvent.setup();
    render(
      <AffiliateProductBox car={car7kW} placement="vehicle-page" onInstallRequest={onInstallRequest} />,
    );

    const installCta = screen.getByRole('button', { name: /solicitar instalação do wallbox/i });
    await user.click(installCta);
    expect(onInstallRequest).toHaveBeenCalledTimes(1);
  });
});

describe('AffiliateProductItem', () => {
  const withUrl = (id: string, url: string): ProductAffiliateLink => ({
    ...PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!,
    url,
  });

  it('renders the buy link with UTM and fires affiliate_click with the right props', async () => {
    const plausible = vi.fn();
    window.plausible = plausible;
    const user = userEvent.setup();
    const product = withUrl('tayniu-portatil-7kw', 'https://www.amazon.com.br/dp/EXAMPLE');

    render(<AffiliateProductItem product={product} vehicle="BYD Dolphin Mini" placement="vehicle-page" />);

    const buyLink = screen.getByRole('link', { name: /comprar/i });
    expect(buyLink.getAttribute('href')).toContain('utm_campaign=affiliate');
    expect(buyLink.getAttribute('href')).toContain('utm_content=tayniu-portatil-7kw');
    await user.click(buyLink);
    expect(plausible).toHaveBeenCalledWith('affiliate_click', {
      props: {
        product: 'tayniu-portatil-7kw',
        category: 'carregador-portatil',
        vehicle: 'BYD Dolphin Mini',
        placement: 'vehicle-page',
      },
    });
  });

  it('renders buy link AND install CTA for a fixed wallbox with the lead handler', () => {
    const product = withUrl('mfpower-wallbox-7kw', 'https://www.amazon.com.br/dp/EXAMPLE');
    render(
      <AffiliateProductItem
        product={product}
        vehicle="BYD Dolphin Mini"
        placement="vehicle-page"
        onInstallRequest={vi.fn()}
      />,
    );

    expect(screen.getByRole('link', { name: /comprar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /solicitar instalação do wallbox/i })).toBeInTheDocument();
  });

  it('renders the product photo with the right src/alt when imageUrl is set', () => {
    const product: ProductAffiliateLink = {
      ...PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'tayniu-portatil-7kw')!,
      imageUrl: 'https://m.media-amazon.com/images/I/EXAMPLE123.jpg',
    };
    render(<AffiliateProductItem product={product} vehicle="BYD Dolphin Mini" placement="vehicle-page" />);

    const img = screen.getByRole('img', { name: 'TAYNIU Carregador Portátil 7 kW' });
    expect(img.getAttribute('src')).toBe('https://m.media-amazon.com/images/I/EXAMPLE123.jpg');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('renders no photo when imageUrl is empty, even with a buy link', () => {
    const product = withUrl('tayniu-portatil-7kw', 'https://www.amazon.com.br/dp/EXAMPLE');
    render(<AffiliateProductItem product={product} vehicle="BYD Dolphin Mini" placement="vehicle-page" />);

    expect(screen.getByRole('link', { name: /comprar/i })).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('never renders the buy link alone for a fixed wallbox without an install CTA available', () => {
    // Sem onInstallRequest e com a captura de leads desligada (padrão no vitest),
    // o wallbox fixo não exibe nem o botão de compra — regra aprovada anti-canibalização.
    const product = withUrl('mfpower-wallbox-7kw', 'https://www.amazon.com.br/dp/EXAMPLE');
    render(<AffiliateProductItem product={product} vehicle="BYD Dolphin Mini" placement="vehicle-page" />);

    expect(screen.queryByRole('link', { name: /comprar/i })).not.toBeInTheDocument();
    expect(screen.getByText('Em breve')).toBeInTheDocument();
  });
});
