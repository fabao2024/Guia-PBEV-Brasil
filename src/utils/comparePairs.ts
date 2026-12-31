import type { Car } from '../types';
import { findCarBySlug, toSlug } from './slug';

/**
 * Confrontos de comparação (/comparar).
 *
 * A URL canônica de um confronto é /comparar/<slugA>-vs-<slugB> (e no desktop
 * suporta até 3 carros: /comparar/<slugA>-vs-<slugB>-vs-<slugC>). A rota
 * legada /comparar/<slugA>/<slugB> continua resolvendo no app, mas links
 * internos, canonical e sitemap usam o formato "-vs-".
 */

export const MAX_COMPARE_CARS_DESKTOP = 3;
export const MAX_COMPARE_CARS_MOBILE = 2;

export function carSlug(car: Car): string {
  return toSlug(car.brand, car.model);
}

export function comparePairSlug(a: Car, b: Car): string {
  return `${carSlug(a)}-vs-${carSlug(b)}`;
}

export function comparePath(a: Car, b: Car): string {
  return `/comparar/${comparePairSlug(a, b)}`;
}

export function compareCarsSlug(cars: Car[]): string {
  return cars.map(carSlug).join('-vs-');
}

export function compareCarsPath(cars: Car[]): string {
  return `/comparar/${compareCarsSlug(cars)}`;
}

/**
 * Resolve "<slugA>-vs-<slugB>[-vs-<slugC>]" para 2 até `maxCars` carros
 * distintos do catálogo. Slugs podem conter "-vs-" no nome do modelo, então
 * cada ocorrência do marcador é testada recursivamente até todos os lados
 * existirem no catálogo.
 */
export function parseCompareSlugs(
  raw: string,
  cars: Car[],
  maxCars = MAX_COMPARE_CARS_DESKTOP,
): Car[] | undefined {
  const marker = '-vs-';
  const max = Math.max(2, maxCars);

  const solve = (segment: string, picked: Car[], seen: Set<string>): Car[] | undefined => {
    if (picked.length >= max) return undefined;

    if (picked.length >= 1) {
      const last = findCarBySlug(segment, cars);
      if (last) {
        const lastSlug = carSlug(last);
        if (!seen.has(lastSlug)) return [...picked, last];
      }
    }

    if (picked.length + 1 >= max) return undefined;

    let index = segment.indexOf(marker);
    while (index !== -1) {
      const head = findCarBySlug(segment.slice(0, index), cars);
      if (head) {
        const headSlug = carSlug(head);
        if (!seen.has(headSlug)) {
          seen.add(headSlug);
          const resolved = solve(segment.slice(index + marker.length), [...picked, head], seen);
          if (resolved) return resolved;
          seen.delete(headSlug);
        }
      }
      index = segment.indexOf(marker, index + 1);
    }

    return undefined;
  };

  return solve(raw, [], new Set());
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
  const parsed = parseCompareSlugs(pair, cars, 2);
  if (!parsed || parsed.length !== 2) return undefined;
  return { a: parsed[0], b: parsed[1] };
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
