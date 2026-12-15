import { Car } from '../types';
import {
  SPARE_TIRE_BY_SLUG,
  SPARE_TIRE_LABEL,
  type SpareTireEntry,
} from '../constants/spareTire';
import { toSlug } from './slug';

export type { SpareTireEntry };
export { SPARE_TIRE_LABEL };

/** Estepe de fábrica da versão, só com fonte qualificada (ver spareTire.ts). */
export function getSpareTireEntry(
  car: Pick<Car, 'brand' | 'model'>,
): SpareTireEntry | undefined {
  return SPARE_TIRE_BY_SLUG[toSlug(car.brand, car.model)];
}

export function getSpareTireEntryBySlug(
  slug: string,
): SpareTireEntry | undefined {
  return SPARE_TIRE_BY_SLUG[slug];
}
