import type { Car } from '../types';
import { findCarBySlug, toSlug } from './slug';

/**
 * Confrontos de comparação (/comparar).
 *
 * A URL canônica de um confronto é /comparar/<slugA>-vs-<slugB>. A rota
 * legada /comparar/<slugA>/<slugB> continua resolvendo no app, mas links
 * internos, canonical e sitemap usam o formato "-vs-".
 */

export function carSlug(car: Car): string {
  return toSlug(car.brand, car.model);
}

export function comparePairSlug(a: Car, b: Car): string {
  return `${carSlug(a)}-vs-${carSlug(b)}`;
}

export function comparePath(a: Car, b: Car): string {
  return `/comparar/${comparePairSlug(a, b)}`;
}

/**
 * Resolve "<slugA>-vs-<slugB>" para os dois carros. Slugs podem conter
 * "-vs-" no meio do nome do modelo, então cada ocorrência é testada até
 * os dois lados existirem no catálogo.
 */
export function parseComparePairSlug(
  pair: string,
  cars: Car[],
): { a: Car; b: Car } | undefined {
  const marker = '-vs-';
  let index = pair.indexOf(marker);
  while (index !== -1) {
    const a = findCarBySlug(pair.slice(0, index), cars);
    const b = findCarBySlug(pair.slice(index + marker.length), cars);
    if (a && b && carSlug(a) !== carSlug(b)) return { a, b };
    index = pair.indexOf(marker, index + 1);
  }
  return undefined;
}

/**
 * Rival natural de um carro: mesma categoria, marca distinta e preço mais
 * próximo (mesma lógica do "Comparar com {rival}" dos cards, com a marca
 * distinta para o confronto ser entre concorrentes de verdade).
 */
export function rivalFor(car: Car, cars: Car[]): Car | undefined {
  return cars
    .filter((c) => c.cat === car.cat && c.brand !== car.brand && !c.discontinued)
    .sort(
      (x, y) =>
        Math.abs(x.price - car.price) - Math.abs(y.price - car.price) ||
        carSlug(x).localeCompare(carSlug(y)),
    )[0];
}

export interface ComparePair {
  a: Car;
  b: Car;
  cat: string;
}

/** Ordem de exibição das categorias nos confrontos populares. */
const CATEGORY_ORDER = ['Urbano', 'Compacto', 'SUV', 'Sedan', 'Luxo', 'Comercial'];

/** Teto de distância de preço para um confronto ser considerado "popular". */
const MAX_PRICE_RATIO = 1.4;

/** Máximo de aparições do mesmo carro na grade de populares. */
const MAX_APPEARANCES = 2;

/**
 * Comparações populares automáticas: para cada carro em linha, o confronto
 * com seu rival natural; pares invertidos são deduplicados e confrontos com
 * preços muito distantes ficam fora. A seleção final alterna as categorias
 * (round-robin) priorizando os segmentos de menor preço — onde a busca por
 * comparativo é maior — e limita repetições do mesmo modelo.
 */
export function popularComparePairs(cars: Car[], limit = 12): ComparePair[] {
  const pool = cars.filter((c) => !c.discontinued);
  const byKey = new Map<string, ComparePair>();

  for (const car of pool) {
    const rival = rivalFor(car, pool);
    if (!rival) continue;
    const [a, b] = car.price <= rival.price ? [car, rival] : [rival, car];
    if (b.price / a.price > MAX_PRICE_RATIO) continue;
    const key = [carSlug(a), carSlug(b)].sort().join('|');
    if (!byKey.has(key)) byKey.set(key, { a, b, cat: car.cat });
  }

  const byCategory = new Map<string, ComparePair[]>();
  for (const pair of byKey.values()) {
    const list = byCategory.get(pair.cat) ?? [];
    list.push(pair);
    byCategory.set(pair.cat, list);
  }
  for (const list of byCategory.values()) {
    list.sort((x, y) => x.a.price - y.a.price || comparePairSlug(x.a, x.b).localeCompare(comparePairSlug(y.a, y.b)));
  }

  const categories = [
    ...CATEGORY_ORDER.filter((cat) => byCategory.has(cat)),
    ...[...byCategory.keys()].filter((cat) => !CATEGORY_ORDER.includes(cat)),
  ];

  const picked: ComparePair[] = [];
  const appearances = new Map<string, number>();
  const countOf = (car: Car) => appearances.get(carSlug(car)) ?? 0;

  let progressed = true;
  while (picked.length < limit && progressed) {
    progressed = false;
    for (const cat of categories) {
      if (picked.length >= limit) break;
      const candidate = (byCategory.get(cat) ?? []).find(
        (pair) =>
          !picked.includes(pair) &&
          countOf(pair.a) < MAX_APPEARANCES &&
          countOf(pair.b) < MAX_APPEARANCES,
      );
      if (candidate) {
        picked.push(candidate);
        appearances.set(carSlug(candidate.a), countOf(candidate.a) + 1);
        appearances.set(carSlug(candidate.b), countOf(candidate.b) + 1);
        progressed = true;
      }
    }
  }

  return picked;
}
