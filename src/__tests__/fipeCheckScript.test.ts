import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseBrl, parseFipeValues } from '../../tools/fipe-check/check.mjs';
import { FIPE_VALUES } from '../constants/fipeValues';

describe('tools/fipe-check parser', () => {
  it('parses every versioned entry from fipeValues.ts', () => {
    const source = readFileSync(
      path.resolve(process.cwd(), 'src', 'constants', 'fipeValues.ts'),
      'utf8',
    );
    const parsed = parseFipeValues(source);
    expect(parsed.referenceLabel).toBe('dez/2026');
    expect(parsed.referenceMonth).toBe('dezembro de 2026');
    expect(parsed.entries).toHaveLength(Object.keys(FIPE_VALUES).length);
    for (const entry of parsed.entries) {
      const stored = FIPE_VALUES[entry.slug];
      expect(stored, entry.slug).toBeDefined();
      expect(entry.brandId).toBe(stored.brandId);
      expect(entry.modelId).toBe(stored.modelId);
      expect(entry.fipeCode).toBe(stored.fipeCode);
      expect(entry.current).toEqual(stored.current);
      expect(entry.previous).toEqual(stored.previous);
      expect(entry.zeroKm).toEqual(stored.zeroKm);
      expect(entry.older).toEqual(stored.older);
    }
  });

  it('parses BRL values returned by the API', () => {
    expect(parseBrl('R$ 113.374,00')).toBe(113374);
    expect(parseBrl('R$ 1.234.567,89')).toBeCloseTo(1234567.89);
    expect(parseBrl(undefined)).toBeNull();
    expect(parseBrl('')).toBeNull();
  });
});
