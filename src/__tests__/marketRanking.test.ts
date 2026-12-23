import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BEST_SELLERS, BEST_SELLERS_REFERENCE, BEST_SELLERS_SOURCE } from '../constants/bestSellers';
import { buildMarketRanking, referenceMonth } from '../utils/marketRanking';

describe('ranking público de emplacamentos', () => {
  it('converte a referência em ano-mês e recusa formato estranho', () => {
    expect(referenceMonth('nov/2026')).toBe('2026-11');
    expect(referenceMonth('jan/2027')).toBe('2027-01');
    expect(() => referenceMonth('novembro 2026')).toThrow();
    expect(() => referenceMonth('xyz/2026')).toThrow();
  });

  it('exporta o ranking geral na ordem, só com números inteiros e decrescentes', () => {
    const { ranking } = buildMarketRanking();
    expect(ranking.map(item => item.model)).toEqual(BEST_SELLERS.map(item => item.model));
    ranking.forEach((item, index) => {
      expect(item.position).toBe(index + 1);
      expect(Number.isInteger(item.registrations) && item.registrations > 0).toBe(true);
      if (index > 0) expect(item.registrations).toBeLessThanOrEqual(ranking[index - 1].registrations);
    });
  });

  it('mês da fonte e mês de referência são atualizados juntos', () => {
    const month = Number(referenceMonth(BEST_SELLERS_REFERENCE).slice(5));
    const name = new Date(2026, month - 1, 15).toLocaleDateString('pt-BR', { month: 'long' });
    expect(BEST_SELLERS_SOURCE).toContain(`${name}/${BEST_SELLERS_REFERENCE.slice(-4)}`);
  });

  it('o arquivo publicado está em dia com a constante', () => {
    expect(JSON.parse(readFileSync('public/data/market-ranking.json', 'utf8'))).toEqual(buildMarketRanking());
  });
});
