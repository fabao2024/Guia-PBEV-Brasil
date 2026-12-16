import { describe, expect, it } from 'vitest';
import { FIPE_VALUES } from '../constants/fipeValues';
import { BEST_SELLERS, bestSellerPosition } from '../constants/bestSellers';
import { CAR_DB } from '../constants';
import { toSlug } from '../utils/slug';

describe('série mensal FIPE', () => {
  it('todas as 15 versões têm série real out–dez/2026 terminando no valor atual', () => {
    const entries = Object.values(FIPE_VALUES);
    expect(entries).toHaveLength(15);
    for (const entry of entries) {
      expect(entry.history.length).toBeGreaterThanOrEqual(2);
      const months = entry.history.map(p => p.month);
      expect(months).toEqual([...months].sort());
      expect(months[months.length - 1]).toBe('2026-12');
      expect(entry.history[entry.history.length - 1].value).toBe(entry.current.value);
      for (const point of entry.history) expect(point.value).toBeGreaterThan(0);
    }
  });

  it('Atto 2 GS sem valor em out/2026 fica com 2 pontos, sem interpolar', () => {
    expect(FIPE_VALUES['byd-atto-2-gs'].history.map(p => p.month)).toEqual(['2026-11', '2026-12']);
  });
});

describe('ranking de mais vendidos ABVE nov/2026', () => {
  it('top 10 por modelo, posições 1–10, emplacamentos decrescentes', () => {
    expect(BEST_SELLERS).toHaveLength(10);
    expect(BEST_SELLERS.map(b => b.position)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const regs = BEST_SELLERS.map(b => b.registrations);
    expect(regs).toEqual([...regs].sort((a, b) => b - a));
    expect(BEST_SELLERS[0].model).toContain('Dolphin Mini');
  });

  it('todos os slugs do ranking existem no catálogo', () => {
    const catalogSlugs = new Set(CAR_DB.map(car => toSlug(car.brand, car.model)));
    for (const entry of BEST_SELLERS) {
      for (const slug of entry.slugs) expect(catalogSlugs.has(slug), slug).toBe(true);
    }
    expect(bestSellerPosition('byd-dolphin-mini-gs')).toBe(1);
    expect(bestSellerPosition('gwm-ora-5')).toBe(9);
    expect(bestSellerPosition('byd-seal')).toBeNull();
  });
});
