import type { Car } from '../types';
import { BEST_SELLERS, bestSellerRegistrations } from '../constants/bestSellers';
import { toSlug } from './slug';

export type RankMode = 'catalog' | 'best-sellers' | 'price-asc' | 'range-desc' | 'efficiency-asc' | 'power-desc';

function compareNumbers(a: number | undefined, b: number | undefined, direction: 'asc' | 'desc'): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return direction === 'asc' ? a - b : b - a;
}

/**
 * Orders the public catalog without mutating the source array.
 * Missing measurements are kept after measured values so rankings do not
 * silently treat an absent value as zero.
 */
export function sortCars(cars: Car[], mode: RankMode): Car[] {
  if (mode === 'catalog') return [...cars];

  return [...cars].sort((a, b) => {
    // Mais vendidos: emplacamentos do modelo (nov/2026); fora dos
    // rankings vai ao final (compareNumbers trata null por último).
    const primary = mode === 'best-sellers'
      ? compareNumbers(
          bestSellerRegistrations(toSlug(a.brand, a.model)) ?? undefined,
          bestSellerRegistrations(toSlug(b.brand, b.model)) ?? undefined,
          'desc',
        )
      : mode === 'price-asc'
      ? compareNumbers(a.price, b.price, 'asc')
      : mode === 'range-desc'
        ? compareNumbers(a.range, b.range, 'desc')
        : mode === 'power-desc'
          ? compareNumbers(a.power, b.power, 'desc')
          : compareNumbers(a.energyMJkm, b.energyMJkm, 'asc');

    if (primary !== 0) return primary;
    const rangeTieBreak = compareNumbers(a.range, b.range, 'desc');
    if (rangeTieBreak !== 0) return rangeTieBreak;
    const priceTieBreak = compareNumbers(a.price, b.price, 'asc');
    if (priceTieBreak !== 0) return priceTieBreak;
    return `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`, 'pt-BR');
  });
}

/**
 * Destaques da home: uma versão por modelo do ranking geral, na ordem dos
 * emplacamentos. Mostra a versão em linha de menor preço, porque a fonte
 * não separa as vendas por versão.
 */
export function topSellerHighlights(cars: Car[]): Car[] {
  const bySlug = new Map(cars.map(car => [toSlug(car.brand, car.model), car]));
  return BEST_SELLERS.flatMap(({ slugs }) => {
    const versions = slugs
      .map(slug => bySlug.get(slug))
      .filter((car): car is Car => car !== undefined && !car.discontinued);
    return versions.length > 0 ? [sortCars(versions, 'price-asc')[0]] : [];
  });
}
