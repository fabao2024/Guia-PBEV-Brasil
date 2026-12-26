import { compativelWindow, readProducts } from '../../tools/price-check/check.mjs';

type WindowEntry = {
  id: string;
  dias: number;
  status: string;
  marco: string;
  nivelDesde: string;
};
import { PRODUCT_AFFILIATE_LINKS } from '../constants';

describe('tools/price-check — janela dos Compatíveis (45/90 dias)', () => {
  it('lê nivel/nivelDesde de todos os produtos de src/constants.ts', () => {
    const products = readProducts();
    expect(products).toHaveLength(PRODUCT_AFFILIATE_LINKS.length);
    for (const product of products) {
      const source = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === product.id)!;
      expect(product.nivel, product.id).toBe(source.nivel);
      expect(product.nivelDesde, product.id).toBe(source.nivelDesde);
    }
  });

  it('lista só Compatíveis, com dias no nível e marco vencendo/perto', () => {
    const fixture = [
      { id: 'rec', name: 'Recomendado', nivel: 'recomendado', nivelDesde: '2026-01-01' },
      { id: 'novo', name: 'Novo', nivel: 'compativel', nivelDesde: '2026-12-14' },
      { id: 'perto45', name: 'Perto 45', nivel: 'compativel', nivelDesde: '2026-11-14' },
      { id: 'leitura45', name: 'Leitura 45', nivel: 'compativel', nivelDesde: '2026-10-30' },
      { id: 'perto90', name: 'Perto 90', nivel: 'compativel', nivelDesde: '2026-09-25' },
      { id: 'vencida', name: 'Vencida', nivel: 'compativel', nivelDesde: '2026-09-15' },
    ];
    const window = compativelWindow(fixture, '2026-12-14') as WindowEntry[];
    expect(window.map((w) => w.id)).toEqual([
      'vencida',
      'perto90',
      'leitura45',
      'perto45',
      'novo',
    ]);
    const byId = new Map(window.map((w) => [w.id, w]));
    expect(byId.get('novo')).toMatchObject({ dias: 0, status: 'em-janela' });
    expect(byId.get('perto45')).toMatchObject({ dias: 30, status: 'perto-45' });
    expect(byId.get('leitura45')).toMatchObject({ dias: 45, status: 'leitura-45' });
    expect(byId.get('perto90')).toMatchObject({ dias: 80, status: 'perto-90' });
    expect(byId.get('vencida')).toMatchObject({ dias: 90, status: 'vencida-90' });
    expect(byId.get('vencida')!.marco).toMatch(/VENCIDA/);
  });

  it('plugue Ora 5 entra na janela desde 2026-12-11 (marcos 45/90)', () => {
    const products = readProducts();
    const at45 = compativelWindow(products, '2027-01-25') as WindowEntry[];
    expect(at45).toHaveLength(103);
    expect(at45[0]).toMatchObject({
      id: 'v2l-gwm-ora5',
      nivelDesde: '2026-12-11',
      dias: 45,
      status: 'leitura-45',
    });
    const at90 = compativelWindow(products, '2027-03-11') as WindowEntry[];
    expect(at90).toHaveLength(103);
    expect(at90[0]).toMatchObject({ dias: 90, status: 'vencida-90' });
    // Levas de 15/12/2026: 17 Compatíveis novos entram na janela juntos
    // (6 dos 20 produtos + 11 da leva 1 + 15 da sessão A/Ora 5 +
    // 19 da sessão B + 13 da sessão C + 20 da sessão E).
    const novos = at45.filter((w) => w.nivelDesde === '2026-12-15');
    expect(novos).toHaveLength(84);
    expect(novos.every((w) => w.dias === 41 && w.status === 'perto-45')).toBe(true);
  });
});
