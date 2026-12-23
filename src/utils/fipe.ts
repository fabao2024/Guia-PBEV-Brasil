import { Car } from '../types';
import { FIPE_REFERENCE_YEAR, FIPE_VALUES, FipeEntry, FipeHistoryPoint } from '../constants/fipeValues';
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
 * recém-lançado) retorna null e nenhuma taxa é presumida. Também é null
 * quando a tabela não tem ano-modelo do ano da referência ou mais novo:
 * o ano anterior já teria dois anos ou mais.
 */
export function fipeRetention(entry: FipeEntry): number | null {
  if (!entry.previous) return null;
  if (entry.previous.modelYear !== entry.current.modelYear - 1) return null;
  if (entry.current.modelYear < FIPE_REFERENCE_YEAR) return null;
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

export interface FipeYearRow {
  kind: 'zeroKm' | 'modelYear';
  modelYear: number;
  value: number;
  /** Valor sobre o zero km da mesma referência, em %. */
  pctOfZeroKm: number;
  history: FipeHistoryPoint[];
  /** Variação entre o primeiro e o último mês da série, em %. Null com menos de 2 meses. */
  periodPct: number | null;
}

/** Zero km e todos os anos-modelo publicados, do mais novo ao mais antigo. */
export function fipeYearRows(entry: FipeEntry): FipeYearRow[] {
  const years = [entry.current, ...(entry.previous ? [entry.previous] : []), ...entry.older]
    .sort((a, b) => b.modelYear - a.modelYear);
  return [entry.zeroKm, ...years].map(item => {
    const history = item === entry.current ? entry.history : entry.historyByYear[item.modelYear] ?? [];
    return {
      kind: item === entry.zeroKm ? 'zeroKm' : 'modelYear',
      modelYear: item.modelYear,
      value: item.value,
      pctOfZeroKm: (item.value / entry.zeroKm.value) * 100,
      history,
      periodPct: history.length > 1 ? (history[history.length - 1].value / history[0].value - 1) * 100 : null,
    };
  });
}
