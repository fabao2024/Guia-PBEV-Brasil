import { Car } from '../types';
import { FIPE_VALUES, FipeEntry } from '../constants/fipeValues';
import { toSlug } from './slug';

export type { FipeEntry };

/** Faixa sã da taxa anual observada aplicada no TCO. */
export const FIPE_DEPR_MIN = 0.03; // 3%/ano
export const FIPE_DEPR_MAX = 0.20; // 20%/ano

export function getFipeEntry(car: Pick<Car, 'brand' | 'model'>): FipeEntry | undefined {
  return FIPE_VALUES[toSlug(car.brand, car.model)];
}

export function getFipeEntryBySlug(slug: string): FipeEntry | undefined {
  return FIPE_VALUES[slug];
}

/**
 * Retenção observada de 1 ano: valor do ano-modelo anterior sobre o
 * valor zero km, ambos da mesma referência FIPE. Só existe quando há
 * ano-modelo imediatamente anterior ao mais recente — sem ele (modelo
 * recém-lançado) retorna null e nenhuma taxa é presumida.
 */
export function fipeRetention(entry: FipeEntry): number | null {
  if (!entry.previous) return null;
  if (entry.previous.modelYear !== entry.current.modelYear - 1) return null;
  if (entry.zeroKm.value <= 0) return null;
  return entry.previous.value / entry.zeroKm.value;
}

/**
 * Desvalorização anual observada (1 − retenção), limitada à faixa sã
 * de 3–20%/ano para uso no TCO. Null quando não há retenção observável.
 */
export function fipeObservedAnnualDepreciation(entry: FipeEntry): number | null {
  const retention = fipeRetention(entry);
  if (retention === null) return null;
  const raw = 1 - retention;
  return Math.min(FIPE_DEPR_MAX, Math.max(FIPE_DEPR_MIN, raw));
}

/** Variação do valor FIPE (ano-modelo atual) vs preço de catálogo do Guia, em %. */
export function fipeVsCatalogPct(entry: FipeEntry, catalogPrice: number): number | null {
  if (catalogPrice <= 0) return null;
  return (entry.current.value / catalogPrice - 1) * 100;
}
