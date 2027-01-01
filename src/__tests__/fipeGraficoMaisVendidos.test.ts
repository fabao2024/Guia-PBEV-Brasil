import { describe, expect, it } from 'vitest';
import { FIPE_VALUES } from '../constants/fipeValues';
import { BEST_SELLERS, BEST_SELLERS_BY_POWERTRAIN, bestSellerEntry, bestSellerMarketInfo, bestSellerPosition, bestSellerRegistrations, bestSellersForScope } from '../constants/bestSellers';
import { CAR_DB } from '../constants';
import { toSlug } from '../utils/slug';

describe('série mensal FIPE', () => {
  it('todas as versões têm série real até jan/2027 terminando no valor atual', () => {
    const entries = Object.values(FIPE_VALUES);
    expect(entries).toHaveLength(60);
    for (const entry of entries) {
      // EX5 EM-i ganhou ano-modelo 2027 em jan/2027: série do ano atual recomeça.
      const single = ['geely-ex5-em-i-max', 'geely-ex5-em-i-pro', 'geely-ex5-em-i-ultra'].includes(entry.slug);
      expect(entry.history.length, entry.slug).toBeGreaterThanOrEqual(single ? 1 : 2);
      const months = entry.history.map(p => p.month);
      expect(months).toEqual([...months].sort());
      expect(months[months.length - 1]).toBe('2027-01');
      expect(entry.history[entry.history.length - 1].value).toBe(entry.current.value);
      for (const point of entry.history) expect(point.value).toBeGreaterThan(0);
    }
  });

  it('Atto 2 GS sem valor em out/2026 segue sem interpolar', () => {
    expect(FIPE_VALUES['byd-atto-2-gs'].history.map(p => p.month)).toEqual(['2026-11', '2026-12', '2027-01']);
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

describe('mais vendidos por propulsão nov/2026', () => {
  it('BEV/PHEV/HEV top 10 decrescentes; REEV só C10 com volume publicado', () => {
    for (const pt of ['BEV', 'PHEV', 'HEV'] as const) {
      const ranking = BEST_SELLERS_BY_POWERTRAIN[pt];
      expect(ranking).toHaveLength(10);
      const regs = ranking.map(b => b.registrations);
      expect(regs).toEqual([...regs].sort((a, b) => b - a));
    }
    expect(BEST_SELLERS_BY_POWERTRAIN.REEV).toHaveLength(1);
    expect(BEST_SELLERS_BY_POWERTRAIN.REEV[0].registrations).toBe(1078);
    expect(bestSellersForScope('geral')).toBe(BEST_SELLERS);
  });

  it('todos os slugs por propulsão existem no catálogo', () => {
    const catalogSlugs = new Set(CAR_DB.map(car => toSlug(car.brand, car.model)));
    for (const ranking of Object.values(BEST_SELLERS_BY_POWERTRAIN)) {
      for (const entry of ranking) {
        for (const slug of entry.slugs) expect(catalogSlugs.has(slug), slug).toBe(true);
      }
    }
  });

  it('H6 desdobrado por propulsão soma o geral; posição por recorte', () => {
    expect(bestSellerRegistrations('gwm-haval-h6-hev2')).toBe(3763);
    expect(bestSellerRegistrations('gwm-haval-h6-phev35')).toBe(2136);
    expect(3763 + 2136).toBe(5899);
    expect(bestSellerPosition('gwm-haval-h6-hev2', 'HEV')).toBe(1);
    expect(bestSellerPosition('gwm-haval-h6-hev2', 'PHEV')).toBeNull();
    expect(bestSellerPosition('byd-song-pro-gs', 'PHEV')).toBe(6);
    expect(bestSellerRegistrations('byd-seal')).toBeNull();
  });
});

describe('acumulado jan–nov/2026 (ABVE) e entry por slug+recorte', () => {
  it('acumulados conhecidos por modelo; sem agregado de família', () => {
    expect(bestSellerEntry('byd-dolphin-mini-gs', 'geral')?.accumulated).toBe(77024);
    expect(bestSellerEntry('byd-dolphin-gs', 'BEV')?.accumulated).toBe(45081);
    expect(bestSellerEntry('geely-ex2-max', 'BEV')?.accumulated).toBe(33278);
    expect(bestSellerEntry('chevrolet-spark-euv', 'BEV')?.accumulated).toBe(7152);
    expect(bestSellerEntry('gwm-ora-5', 'geral')?.accumulated).toBe(5680);
    expect(bestSellerEntry('gac-aion-ut-elite', 'BEV')?.accumulated).toBe(5200);
    expect(bestSellerEntry('geely-ex5-pro', 'BEV')?.accumulated).toBe(3316);
    expect(bestSellerEntry('gwm-haval-h6-phev35', 'PHEV')?.accumulated).toBe(25442);
    expect(bestSellerEntry('jaecoo-jaecoo-7-luxury', 'PHEV')?.accumulated).toBe(18678);
    expect(bestSellerEntry('gwm-haval-h6-hev2', 'HEV')?.accumulated).toBe(25133);
    expect(bestSellerEntry('omoda-omoda-5-shs-h-luxury', 'HEV')?.accumulated).toBe(23158);
    expect(bestSellerEntry('toyota-yaris-cross-xrx-hybrid', 'geral')?.accumulated).toBe(16404);
    // H6 geral = soma dos desdobrados; Song Pro/Plus sem acumulado de família.
    expect(bestSellerEntry('gwm-haval-h6-phev35', 'geral')?.accumulated).toBe(25133 + 25442);
    expect(bestSellerEntry('byd-song-pro-gs', 'PHEV')?.accumulated).toBeUndefined();
    expect(bestSellerEntry('byd-song-plus', 'geral')?.accumulated).toBeUndefined();
    expect(bestSellerEntry('byd-atto-2-gs', 'geral')?.accumulated).toBeUndefined();
    expect(bestSellerEntry('byd-king-gs', 'geral')?.accumulated).toBeUndefined();
    expect(bestSellerEntry('byd-seal', 'geral')).toBeNull();
  });

  it('marketInfo: geral vence; senão recorte da propulsão; acumulado com fallback', () => {
    const mini = bestSellerMarketInfo('byd-dolphin-mini-gs', 'BEV')!;
    expect(mini.scope).toBe('geral');
    expect(mini.entry.position).toBe(1);
    expect(mini.accumulated).toBe(77024);

    const spark = bestSellerMarketInfo('chevrolet-spark-euv', 'BEV')!;
    expect(spark.scope).toBe('BEV');
    expect(spark.entry.position).toBe(5);
    expect(spark.accumulated).toBe(7152);

    const jaecoo = bestSellerMarketInfo('jaecoo-jaecoo-7-luxury', 'PHEV')!;
    expect(jaecoo.scope).toBe('geral');
    expect(jaecoo.accumulated).toBe(18678);

    const songPro = bestSellerMarketInfo('byd-song-pro-gs', 'PHEV')!;
    expect(songPro.scope).toBe('PHEV');
    expect(songPro.accumulated).toBeNull();

    expect(bestSellerMarketInfo('byd-seal', 'BEV')).toBeNull();
  });
});
