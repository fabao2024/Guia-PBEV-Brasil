import { BEST_SELLERS, BEST_SELLERS_REFERENCE, BEST_SELLERS_SOURCE } from '../constants/bestSellers';

/**
 * Contrato público de `public/data/market-ranking.json`: o ranking geral de
 * emplacamentos que o site já mostra, em formato legível por outros sistemas.
 * Sem data de geração, para o arquivo só mudar quando o dado mudar.
 */
export interface MarketRanking {
  schemaVersion: 1;
  /** Mês dos emplacamentos, em AAAA-MM. */
  month: string;
  source: string;
  scope: string;
  ranking: { position: number; model: string; registrations: number }[];
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "nov/2026" → "2026-11". */
export function referenceMonth(reference: string): string {
  const [name, year] = reference.split('/');
  const index = MONTHS.indexOf(name);
  if (index < 0 || !/^\d{4}$/.test(year ?? '')) {
    throw new Error(`Referência de mês inválida: ${reference}`);
  }
  return `${year}-${String(index + 1).padStart(2, '0')}`;
}

export function buildMarketRanking(): MarketRanking {
  return {
    schemaVersion: 1,
    month: referenceMonth(BEST_SELLERS_REFERENCE),
    source: BEST_SELLERS_SOURCE,
    scope: 'Eletrificados leves, por modelo, com todas as versões somadas',
    ranking: BEST_SELLERS.map(({ position, model, registrations }) => ({ position, model, registrations })),
  };
}
