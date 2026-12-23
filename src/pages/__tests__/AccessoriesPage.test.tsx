import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import '../../i18n';
import AccessoriesPage from '../AccessoriesPage';
import { PRODUCT_AFFILIATE_LINKS, CAR_DB } from '../../constants';
import { selectProductsForCar } from '../../utils/affiliateSelection';
import { carSlug } from '../../utils/comparePairs';

const renderAt = (url: string) =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[url]}>
        <AccessoriesPage />
      </MemoryRouter>
    </HelmetProvider>,
  );

const car = CAR_DB.find((c) => carSlug(c) === 'byd-dolphin-mini-gs')!;
const hev = CAR_DB.find((c) => carSlug(c) === 'toyota-corolla-cross-hybrid')!;
const names = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);

describe('AccessoriesPage por carro', () => {
  it('sem carro mostra o seletor, os atalhos e o catálogo inteiro', () => {
    renderAt('/acessorios/');
    expect(screen.getByRole('combobox', { name: /qual é o seu carro/i })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: /categorias/i })).toBeTruthy();
    expect(document.querySelectorAll('article h3, [data-product] p').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('[data-product]')).toHaveLength(PRODUCT_AFFILIATE_LINKS.length);
  });

  it('recolhe categorias longas e expande no botão', () => {
    renderAt('/acessorios/');
    const section = document.getElementById('accessories-tapetes')!.closest('section')!;
    const last = () => [...section.querySelectorAll('[data-product]')].at(-1)!;
    expect(last().className).toContain('hidden');
    const toggle = within(section).getByRole('button', { name: /ver todos/i });
    fireEvent.click(toggle);
    expect(last().className).not.toContain('hidden');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
  });

  it('com ?carro= destaca só a seleção daquele modelo', () => {
    renderAt(`/acessorios/?carro=${carSlug(car)}`);
    const own = screen.getByTestId('accessories-for-car');
    const ids = [...own.querySelectorAll('[data-product]')].map((el) => el.getAttribute('data-product'));
    expect(ids.sort()).toEqual(selectProductsForCar(car).map((p) => p.id).sort());
    expect(document.querySelector('[data-product="tapete-song-plus"]')).toBeNull();
  });

  it('HEV não recebe item de recarga', () => {
    renderAt(`/acessorios/?carro=${carSlug(hev)}`);
    for (const id of ['accessories-carregador-portatil', 'accessories-wallbox-fixo', 'accessories-cabo']) {
      expect(document.getElementById(id)).toBeNull();
    }
  });

  it('lembra a escolha e permite limpar', () => {
    const first = renderAt(`/acessorios/?carro=${carSlug(car)}`);
    first.unmount();
    renderAt('/acessorios/');
    expect(screen.getByTestId('accessories-for-car')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /limpar e ver/i }));
    expect(screen.queryByTestId('accessories-for-car')).toBeNull();
    expect(names().length).toBeGreaterThan(0);
  });

  it('a lista de carros abre acima das categorias e abaixo do cabeçalho', () => {
    renderAt('/acessorios/');
    fireEvent.focus(screen.getByRole('combobox', { name: /qual é o seu carro/i }));
    const layer = (el: Element) => Number(el.className.match(/(?:^| )z-\[?(\d+)/)![1]);
    const list = layer(screen.getByRole('listbox'));
    expect(list).toBeGreaterThan(layer(screen.getByRole('navigation', { name: /categorias/i })));
    expect(list).toBeLessThan(layer(document.querySelector('nav.top-0')!));
  });

  it('slug desconhecido cai no catálogo', () => {
    renderAt('/acessorios/?carro=nao-existe');
    expect(screen.queryByTestId('accessories-for-car')).toBeNull();
  });
});
