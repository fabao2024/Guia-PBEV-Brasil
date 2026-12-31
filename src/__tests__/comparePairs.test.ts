import { describe, expect, it } from 'vitest';
import { CAR_DB } from '../constants';
import {
  carSlug,
  compareCarsPath,
  compareCarsSlug,
  comparePath,
  MAX_COMPARE_CARS_DESKTOP,
  parseComparePairSlug,
  parseCompareSlugs,
  popularComparePairs,
  rivalFor,
} from '../utils/comparePairs';

describe('comparePairs', () => {
  it('monta a URL canônica do confronto no formato -vs-', () => {
    const a = CAR_DB.find((c) => carSlug(c) === 'byd-dolphin-mini-gs')!;
    const b = CAR_DB.find((c) => carSlug(c) === 'renault-kwid-e-tech')!;
    expect(comparePath(a, b)).toBe('/comparar/byd-dolphin-mini-gs-vs-renault-kwid-e-tech');
  });

  it('resolve o par -vs- de volta para os dois carros', () => {
    const parsed = parseComparePairSlug('byd-dolphin-mini-gs-vs-renault-kwid-e-tech', CAR_DB);
    expect(parsed?.a.brand).toBe('BYD');
    expect(parsed?.b.brand).toBe('Renault');
  });

  it('retorna undefined para slug inválido ou carro repetido', () => {
    expect(parseComparePairSlug('nao-existe-vs-renault-kwid-e-tech', CAR_DB)).toBeUndefined();
    expect(parseComparePairSlug('byd-dolphin-mini-gs-vs-byd-dolphin-mini-gs', CAR_DB)).toBeUndefined();
    expect(parseComparePairSlug('byd-dolphin-mini-gs', CAR_DB)).toBeUndefined();
  });

  it('rival natural é da mesma categoria, marca distinta e preço próximo', () => {
    const dolphin = CAR_DB.find((c) => carSlug(c) === 'byd-dolphin-mini-gs')!;
    const rival = rivalFor(dolphin, CAR_DB)!;
    expect(rival.cat).toBe(dolphin.cat);
    expect(rival.brand).not.toBe(dolphin.brand);
    expect(rival.discontinued).not.toBe(true);
  });

  it('populares: 12 confrontos sem par invertido duplicado e com diversidade', () => {
    const popular = popularComparePairs(CAR_DB, 12);
    expect(popular).toHaveLength(12);

    const keys = popular.map(({ a, b }) => [carSlug(a), carSlug(b)].sort().join('|'));
    expect(new Set(keys).size).toBe(12);

    for (const { a, b } of popular) {
      expect(a.brand).not.toBe(b.brand);
      expect(a.cat).toBe(b.cat);
      expect(b.price / a.price).toBeLessThanOrEqual(1.4);
      expect(a.discontinued).not.toBe(true);
      expect(b.discontinued).not.toBe(true);
    }

    const categories = new Set(popular.map((p) => p.cat));
    expect(categories.size).toBeGreaterThanOrEqual(4);

    const appearances = new Map<string, number>();
    for (const { a, b } of popular) {
      appearances.set(carSlug(a), (appearances.get(carSlug(a)) ?? 0) + 1);
      appearances.set(carSlug(b), (appearances.get(carSlug(b)) ?? 0) + 1);
    }
    expect(Math.max(...appearances.values())).toBeLessThanOrEqual(2);
  });

  it('populares são determinísticos entre chamadas', () => {
    const first = popularComparePairs(CAR_DB, 12).map(({ a, b }) => comparePath(a, b));
    const second = popularComparePairs(CAR_DB, 12).map(({ a, b }) => comparePath(a, b));
    expect(second).toEqual(first);
  });

  it('monta e resolve URL de comparação com até 3 carros no formato -vs-', () => {
    const a = CAR_DB.find((c) => carSlug(c) === 'byd-dolphin-mini-gs')!;
    const b = CAR_DB.find((c) => carSlug(c) === 'renault-kwid-e-tech')!;
    const c = CAR_DB.find((c) => carSlug(c) === 'byd-dolphin-gs')!;

    expect(MAX_COMPARE_CARS_DESKTOP).toBe(3);
    expect(compareCarsSlug([a, b])).toBe('byd-dolphin-mini-gs-vs-renault-kwid-e-tech');
    expect(compareCarsPath([a, b])).toBe(comparePath(a, b));
    expect(compareCarsPath([a, b, c])).toBe(
      '/comparar/byd-dolphin-mini-gs-vs-renault-kwid-e-tech-vs-byd-dolphin-gs',
    );

    const parsedTwo = parseCompareSlugs('byd-dolphin-mini-gs-vs-renault-kwid-e-tech', CAR_DB);
    expect(parsedTwo?.map(carSlug)).toEqual(['byd-dolphin-mini-gs', 'renault-kwid-e-tech']);

    const parsedThree = parseCompareSlugs(
      'byd-dolphin-mini-gs-vs-renault-kwid-e-tech-vs-byd-dolphin-gs',
      CAR_DB,
    );
    expect(parsedThree?.map(carSlug)).toEqual([
      'byd-dolphin-mini-gs',
      'renault-kwid-e-tech',
      'byd-dolphin-gs',
    ]);
  });

  it('rejeita mais de 3 carros, duplicatas ou slugs inválidos em parseCompareSlugs', () => {
    const slugs = [
      'byd-dolphin-mini-gs',
      'renault-kwid-e-tech',
      'byd-dolphin-gs',
      'byd-dolphin-mini-gl',
    ];
    expect(parseCompareSlugs(slugs.join('-vs-'), CAR_DB)).toBeUndefined();
    expect(
      parseCompareSlugs('byd-dolphin-mini-gs-vs-renault-kwid-e-tech-vs-byd-dolphin-mini-gs', CAR_DB),
    ).toBeUndefined();
    expect(
      parseCompareSlugs('byd-dolphin-mini-gs-vs-nao-existe-vs-byd-dolphin-gs', CAR_DB),
    ).toBeUndefined();
    expect(
      parseCompareSlugs('byd-dolphin-mini-gs-vs-renault-kwid-e-tech-vs-byd-dolphin-gs', CAR_DB, 2),
    ).toBeUndefined();
  });
});
