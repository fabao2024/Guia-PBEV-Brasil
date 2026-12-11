import { ALL_POWERTRAINS, type PowertrainType } from '../types';

export type PowertrainFacetCounts = Record<PowertrainType, number> & { total: number };

/**
 * Contagem facetada dos chips de propulsão: recebe o conjunto já filtrado
 * pelos demais filtros (preço, categoria, busca, autonomia etc.), mas SEM o
 * filtro de propulsão — assim cada chip mostra quantos carros aquela
 * propulsão traria ao conjunto, independente da seleção atual.
 */
export function countPowertrainFacets(
  cars: ReadonlyArray<{ powertrain?: PowertrainType }>,
): PowertrainFacetCounts {
  const counts = Object.fromEntries(
    ALL_POWERTRAINS.map(pt => [pt, 0]),
  ) as Record<PowertrainType, number>;
  for (const car of cars) {
    counts[car.powertrain ?? 'BEV'] += 1;
  }
  return { ...counts, total: cars.length };
}
