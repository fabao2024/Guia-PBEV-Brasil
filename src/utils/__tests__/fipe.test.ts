import { CAR_DB } from '../../constants';
import { FIPE_REFERENCE_LABEL, FIPE_SOURCE_LABEL, FIPE_VALUES, FipeEntry } from '../../constants/fipeValues';
import { findCarBySlug } from '../slug';
import {
  FIPE_DEPR_MAX,
  FIPE_DEPR_MIN,
  fipeObservedAnnualDepreciation,
  fipeRetention,
  fipeVsCatalogPct,
  fipeYearRows,
  getFipeEntry,
  getFipeEntryBySlug,
} from '../fipe';

// Mapeamento pinado: slug do catálogo ↔ marca/modelo/código FIPE.
// Mudança aqui exige nova coleta (tools/fipe-check/) e revisão.
const PINNED: Record<string, { brandId: number; modelId: number; fipeCode: string }> = {
  'byd-dolphin-mini-gl': { brandId: 238, modelId: 12123, fipeCode: '095022-0' },
  'byd-dolphin-mini-gs': { brandId: 238, modelId: 12124, fipeCode: '095010-6' },
  'gwm-haval-h6-hev2': { brandId: 240, modelId: 11722, fipeCode: '096001-2' },
  'gwm-haval-h6-phev19': { brandId: 240, modelId: 11721, fipeCode: '096008-0' },
  'gwm-haval-h6-phev35': { brandId: 240, modelId: 11794, fipeCode: '096016-0' },
  'byd-dolphin-gs': { brandId: 238, modelId: 12122, fipeCode: '095007-6' },
  'byd-atto-2-gs': { brandId: 238, modelId: 12268, fipeCode: '095023-8' },
  'geely-ex2-pro': { brandId: 199, modelId: 11771, fipeCode: '088005-1' },
  'geely-ex2-max': { brandId: 199, modelId: 11770, fipeCode: '088006-0' },
  'toyota-yaris-cross-xre-hybrid': { brandId: 56, modelId: 11856, fipeCode: '002225-0' },
  'byd-song-plus': { brandId: 238, modelId: 11084, fipeCode: '095005-0' },
  'jaecoo-jaecoo-7-elite': { brandId: 251, modelId: 11985, fipeCode: '303003-2' },
  'jaecoo-jaecoo-7-luxury': { brandId: 251, modelId: 11452, fipeCode: '303001-6' },
  'byd-king-gl': { brandId: 238, modelId: 11078, fipeCode: '095012-2' },
  'byd-king-gs': { brandId: 238, modelId: 11079, fipeCode: '095011-4' },
};

describe('FIPE mapping (dez/2026)', () => {
  it('pins exactly the 15 mapped versions', () => {
    expect(Object.keys(FIPE_VALUES).sort()).toEqual(Object.keys(PINNED).sort());
    for (const [slug, pinned] of Object.entries(PINNED)) {
      const entry = FIPE_VALUES[slug];
      expect(entry.slug).toBe(slug);
      expect(entry.brandId).toBe(pinned.brandId);
      expect(entry.modelId).toBe(pinned.modelId);
      expect(entry.fipeCode).toBe(pinned.fipeCode);
      expect(entry.referenceMonth).toBe('dezembro de 2026');
    }
    expect(FIPE_REFERENCE_LABEL).toBe('dez/2026');
    expect(FIPE_SOURCE_LABEL).toContain('Tabela FIPE');
    expect(FIPE_SOURCE_LABEL).toContain('API Parallelum');
  });

  it('every slug resolves to a catalog car and back', () => {
    for (const slug of Object.keys(FIPE_VALUES)) {
      const car = findCarBySlug(slug, CAR_DB);
      expect(car, slug).toBeDefined();
      expect(getFipeEntry(car!)?.slug).toBe(slug);
      expect(getFipeEntryBySlug(slug)?.slug).toBe(slug);
    }
  });

  it('keeps ambiguous or out-of-scope versions unmapped', () => {
    // Ora 5: tabela tem uma única versão "Ora 05", sem distinguir bateria.
    expect(getFipeEntryBySlug('gwm-ora-5')).toBeUndefined();
    expect(getFipeEntryBySlug('gwm-ora-5-bev45')).toBeUndefined();
    // HEV ONE sem ano-modelo 2026; demais fora do escopo desta leva.
    expect(getFipeEntryBySlug('gwm-haval-h6-hev-one')).toBeUndefined();
    expect(getFipeEntryBySlug('gwm-haval-h6-gt')).toBeUndefined();
    expect(getFipeEntryBySlug('byd-dolphin-plus')).toBeUndefined();
    expect(getFipeEntryBySlug('byd-song-plus-premium')).toBeUndefined();
    expect(getFipeEntryBySlug('toyota-yaris-cross-xrx-hybrid')).toBeUndefined();
    expect(getFipeEntryBySlug('jaecoo-jaecoo-7-prestige')).toBeUndefined();
  });

  it('anoIds match model years and fuel codes', () => {
    for (const entry of Object.values(FIPE_VALUES)) {
      const fuelCode = entry.fuel === 'Elétrico' ? '4' : '6';
      expect(entry.current.anoId).toBe(`${entry.current.modelYear}-${fuelCode}`);
      expect(entry.zeroKm.anoId).toBe(`32000-${fuelCode}`);
      expect(entry.current.value).toBeGreaterThan(0);
      expect(entry.zeroKm.value).toBeGreaterThan(entry.current.value);
      if (entry.previous) {
        expect(entry.previous.modelYear).toBe(entry.current.modelYear - 1);
        expect(entry.previous.anoId).toBe(`${entry.previous.modelYear}-${fuelCode}`);
        expect(entry.previous.value).toBeLessThan(entry.current.value);
      }
    }
  });
});

describe('fipeRetention / observed depreciation', () => {
  it('computes retention as previous model year over zero km', () => {
    const miniGs = FIPE_VALUES['byd-dolphin-mini-gs'];
    expect(fipeRetention(miniGs)).toBeCloseTo(108823 / 120722, 10);
    expect(fipeObservedAnnualDepreciation(miniGs)).toBeCloseTo(1 - 108823 / 120722, 10);

    const phev35 = FIPE_VALUES['gwm-haval-h6-phev35'];
    expect(fipeObservedAnnualDepreciation(phev35)).toBeCloseTo(1 - 239687 / 290178, 10);
  });

  it('returns null without a previous model year (no invented rate)', () => {
    for (const slug of ['byd-atto-2-gs', 'geely-ex2-pro', 'geely-ex2-max', 'jaecoo-jaecoo-7-elite']) {
      expect(FIPE_VALUES[slug].previous).toBeNull();
      expect(fipeRetention(FIPE_VALUES[slug])).toBeNull();
      expect(fipeObservedAnnualDepreciation(FIPE_VALUES[slug])).toBeNull();
    }
  });

  it('returns null when the previous year is not immediately before', () => {
    const gap: FipeEntry = {
      ...FIPE_VALUES['byd-dolphin-mini-gs'],
      previous: { modelYear: 2025, anoId: '2025-4', value: 101757 },
    };
    expect(fipeRetention(gap)).toBeNull();
    expect(fipeObservedAnnualDepreciation(gap)).toBeNull();
  });

  it('clamps the observed rate to the sane 3–20%/year band', () => {
    const base = FIPE_VALUES['byd-dolphin-mini-gs'];
    const almostNoDepreciation: FipeEntry = {
      ...base,
      previous: { modelYear: 2026, anoId: '2026-4', value: Math.round(base.zeroKm.value * 0.995) },
    };
    expect(fipeObservedAnnualDepreciation(almostNoDepreciation)).toBe(FIPE_DEPR_MIN);

    const steepDepreciation: FipeEntry = {
      ...base,
      previous: { modelYear: 2026, anoId: '2026-4', value: Math.round(base.zeroKm.value * 0.6) },
    };
    expect(fipeObservedAnnualDepreciation(steepDepreciation)).toBe(FIPE_DEPR_MAX);
  });

  it('all mapped observed rates stay inside the band without clamping', () => {
    for (const entry of Object.values(FIPE_VALUES)) {
      const rate = fipeObservedAnnualDepreciation(entry);
      if (rate !== null) {
        expect(rate).toBeGreaterThan(FIPE_DEPR_MIN);
        expect(rate).toBeLessThan(FIPE_DEPR_MAX);
      }
    }
  });
});

describe('fipeVsCatalogPct', () => {
  it('compares current model-year value with the catalog price', () => {
    const miniGl = FIPE_VALUES['byd-dolphin-mini-gl'];
    const car = findCarBySlug('byd-dolphin-mini-gl', CAR_DB)!;
    expect(fipeVsCatalogPct(miniGl, car.price)).toBeCloseTo((110020 / car.price - 1) * 100, 10);
    expect(fipeVsCatalogPct(miniGl, 0)).toBeNull();
  });
});

describe('fipeYearRows (todos os anos-modelo)', () => {
  it('traz zero km e anos em ordem, com série real terminando no valor atual', () => {
    for (const entry of Object.values(FIPE_VALUES)) {
      const rows = fipeYearRows(entry);
      expect(rows).toHaveLength(2 + (entry.previous ? 1 : 0) + entry.older.length);
      expect(rows[0].kind).toBe('zeroKm');
      const years = rows.slice(1).map(row => row.modelYear);
      expect(years).toEqual([...new Set(years)].sort((a, b) => b - a));
      rows.forEach((row, i) => {
        expect(row.history.length, `${entry.slug} ${row.modelYear}`).toBeGreaterThanOrEqual(2);
        expect(row.history.at(-1)).toEqual({ month: '2026-12', value: row.value });
        if (i > 0) expect(row.value, `${entry.slug} ${row.modelYear}`).toBeLessThan(rows[i - 1].value);
      });
      const fuelCode = entry.fuel === 'Elétrico' ? '4' : '6';
      for (const year of entry.older) expect(year.anoId).toBe(`${year.modelYear}-${fuelCode}`);
    }
  });

  it('cobre desde o primeiro ano publicado na tabela', () => {
    const oldest = (slug: string) => fipeYearRows(FIPE_VALUES[slug]).at(-1)!.modelYear;
    expect(oldest('byd-song-plus')).toBe(2023);
    expect(oldest('gwm-haval-h6-hev2')).toBe(2023);
    expect(oldest('byd-dolphin-gs')).toBe(2024);
    expect(oldest('byd-dolphin-mini-gl')).toBe(2025);
    expect(oldest('byd-atto-2-gs')).toBe(2027);
  });
});
