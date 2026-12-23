import { CAR_DB } from '../../constants';
import { FIPE_REFERENCE_LABEL, FIPE_SOURCE_LABEL, FIPE_VALUES, FipeEntry } from '../../constants/fipeValues';
import { BEST_SELLERS, BEST_SELLERS_BY_POWERTRAIN } from '../../constants/bestSellers';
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
  'byd-dolphin-plus': { brandId: 238, modelId: 10878, fipeCode: '095009-2' },
  'byd-dolphin-special-edition': { brandId: 238, modelId: 11992, fipeCode: '095019-0' },
  'byd-atto-2-gl': { brandId: 238, modelId: 12267, fipeCode: '095024-6' },
  'byd-song-plus-premium': { brandId: 238, modelId: 11299, fipeCode: '095017-3' },
  'byd-song-pro-gl': { brandId: 238, modelId: 11106, fipeCode: '095013-0' },
  'byd-song-pro-gs': { brandId: 238, modelId: 11107, fipeCode: '095014-9' },
  'denza-b5-gl': { brandId: 263, modelId: 12106, fipeCode: '306002-0' },
  'denza-b5-gs': { brandId: 263, modelId: 12107, fipeCode: '306001-2' },
  'ford-maverick-hybrid-lariat': { brandId: 22, modelId: 11775, fipeCode: '003518-1' },
  'gac-aion-ut-elite': { brandId: 254, modelId: 12009, fipeCode: '304012-7' },
  'gac-aion-ut-premium': { brandId: 254, modelId: 12010, fipeCode: '304011-9' },
  'gac-gs4-elite': { brandId: 254, modelId: 11495, fipeCode: '304003-8' },
  'gac-gs4-premium': { brandId: 254, modelId: 11496, fipeCode: '304001-1' },
  'geely-ex5-em-i-max': { brandId: 199, modelId: 11947, fipeCode: '088008-6' },
  'geely-ex5-em-i-pro': { brandId: 199, modelId: 11948, fipeCode: '088007-8' },
  'geely-ex5-em-i-ultra': { brandId: 199, modelId: 11949, fipeCode: '088009-4' },
  'geely-ex5-max': { brandId: 199, modelId: 11536, fipeCode: '088004-3' },
  'geely-ex5-pro': { brandId: 199, modelId: 11537, fipeCode: '088003-5' },
  'chevrolet-spark-euv': { brandId: 23, modelId: 11621, fipeCode: '004560-8' },
  'gwm-haval-h6-hev-one': { brandId: 240, modelId: 11725, fipeCode: '096010-1' },
  'gwm-haval-h6-gt': { brandId: 240, modelId: 11724, fipeCode: '096003-9' },
  'gwm-haval-h7-phev': { brandId: 240, modelId: 12273, fipeCode: '096022-5' },
  'gwm-ora-5': { brandId: 240, modelId: 12027, fipeCode: '096018-7' },
  'jaecoo-jaecoo-5-comfort': { brandId: 251, modelId: 12265, fipeCode: '303004-0' },
  'jaecoo-jaecoo-5-prestige': { brandId: 251, modelId: 12266, fipeCode: '303005-9' },
  'jaecoo-jaecoo-7-prestige': { brandId: 251, modelId: 11453, fipeCode: '303002-4' },
  'jetour-t2-advance': { brandId: 264, modelId: 12287, fipeCode: '307003-4' },
  'jetour-t2-premium': { brandId: 264, modelId: 12288, fipeCode: '307004-2' },
  'jetour-t2-4x4': { brandId: 264, modelId: 12289, fipeCode: '307007-7' },
  'leapmotor-b10-bev': { brandId: 260, modelId: 11751, fipeCode: '305003-3' },
  'leapmotor-c10-reev': { brandId: 260, modelId: 11753, fipeCode: '305002-5' },
  'omoda-omoda-5-shs-h-luxury': { brandId: 252, modelId: 11747, fipeCode: '302002-9' },
  'omoda-omoda-5-shs-h-prestige': { brandId: 252, modelId: 11748, fipeCode: '302003-7' },
  'omoda-omoda-e5-elite': { brandId: 252, modelId: 12314, fipeCode: '302006-1' },
  'omoda-omoda-e5': { brandId: 252, modelId: 11756, fipeCode: '302001-0' },
  'omoda-omoda-e5-prestige': { brandId: 252, modelId: 12315, fipeCode: '302007-0' },
  'toyota-corolla-altis-hybrid': { brandId: 56, modelId: 9985, fipeCode: '002183-0' },
  'toyota-corolla-gli-hybrid': { brandId: 56, modelId: 11635, fipeCode: '002222-5' },
  'toyota-rav4-s-hybrid': { brandId: 56, modelId: 11998, fipeCode: '002179-2' },
  'toyota-rav4-sx-hybrid': { brandId: 56, modelId: 11999, fipeCode: '002180-6' },
  'toyota-yaris-cross-xrx-hybrid': { brandId: 56, modelId: 11858, fipeCode: '002226-8' },
  'hyundai-kona-hybrid': { brandId: 26, modelId: 11503, fipeCode: '015254-4' },
  'mg-motor-mg4-urban-comfort': { brandId: 167, modelId: 12101, fipeCode: '076010-2' },
  'mg-motor-mg4-urban-luxury': { brandId: 167, modelId: 12102, fipeCode: '076009-9' },
  'mg-motor-mg4-urban-luxury-54kwh': { brandId: 167, modelId: 12103, fipeCode: '076011-0' },
};

describe('FIPE mapping (dez/2026)', () => {
  it('pins exactly the mapped versions', () => {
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
    // Ora 05 da tabela é o BEV58; o BEV45 (dez/2026) não tem linha própria.
    expect(getFipeEntryBySlug('gwm-ora-5-bev45')).toBeUndefined();
    // A tabela separa XRV e XRX; o Guia tem uma ficha só.
    expect(getFipeEntryBySlug('toyota-corolla-cross-hybrid')).toBeUndefined();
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

  it('só Song Plus Premium e GS4 Premium passam do teto de 20%/ano', () => {
    const clamped = Object.values(FIPE_VALUES)
      .filter(entry => (fipeRetention(entry) ?? 1) < 1 - FIPE_DEPR_MAX)
      .map(entry => entry.slug);
    expect(clamped.sort()).toEqual(['byd-song-plus-premium', 'gac-gs4-premium']);
  });

  it('sem ano-modelo do ano da referência, não há taxa de 1 ano (Dolphin Plus)', () => {
    const plus = FIPE_VALUES['byd-dolphin-plus'];
    expect(plus.current.modelYear).toBe(2025);
    expect(fipeRetention(plus)).toBeNull();
    expect(fipeObservedAnnualDepreciation(plus)).toBeNull();
  });

  it('com salto de ano-modelo não há taxa de 1 ano (H6 HEV ONE)', () => {
    const one = FIPE_VALUES['gwm-haval-h6-hev-one'];
    expect(one.previous).toBeNull();
    expect(one.older.map(y => y.modelYear)).toEqual([2025]);
    expect(fipeRetention(one)).toBeNull();
  });

  it('cobre todos os modelos dos rankings, menos as exceções conhecidas', () => {
    const ranked = [BEST_SELLERS, ...Object.values(BEST_SELLERS_BY_POWERTRAIN)].flat().flatMap(e => e.slugs);
    expect([...new Set(ranked)].filter(slug => !FIPE_VALUES[slug]).sort())
      .toEqual(['gwm-ora-5-bev45', 'toyota-corolla-cross-hybrid']);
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
        expect(row.history.length, `${entry.slug} ${row.modelYear}`).toBeGreaterThanOrEqual(1);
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
