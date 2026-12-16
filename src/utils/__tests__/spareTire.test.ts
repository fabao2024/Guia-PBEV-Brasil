import { describe, expect, it } from 'vitest';
import { CAR_DB } from '../../constants';
import { SPARE_TIRE_BY_SLUG } from '../../constants/spareTire';
import { toSlug } from '../slug';
import { getSpareTireEntry, getSpareTireEntryBySlug } from '../spareTire';

/**
 * Estepe de fábrica (15/12/2026): só versão com fonte qualificada
 * entra; sem fonte, omite. Escopo ≤ R$ 250 mil.
 */
describe('estepe de fábrica', () => {
  const upTo250k = CAR_DB.filter((car) => car.price <= 250_000);
  const slugs250k = new Set(upTo250k.map((car) => toSlug(car.brand, car.model)));

  it('cobre 83 das 91 versões até R$ 250 mil', () => {
    expect(upTo250k).toHaveLength(91);
    expect(Object.keys(SPARE_TIRE_BY_SLUG)).toHaveLength(83);
    for (const slug of Object.keys(SPARE_TIRE_BY_SLUG)) {
      expect(slugs250k.has(slug), slug).toBe(true);
    }
  });

  it('omite as 8 versões sem fonte qualificada', () => {
    const omitted = [...slugs250k].filter((slug) => !SPARE_TIRE_BY_SLUG[slug]).sort();
    expect(omitted).toEqual([
      'byd-et3',
      'byd-yuan-plus',
      'farizon-f3e',
      'foton-ewonder',
      'gac-aion-es',
      'hyundai-kona-hybrid',
      'neta-aya-luxury',
      'neta-neta-x-500',
    ]);
  });

  it('toda entrada tem fonte rotulada com URL http(s)', () => {
    for (const [slug, entry] of Object.entries(SPARE_TIRE_BY_SLUG)) {
      expect(entry.fonte.length, slug).toBeGreaterThan(3);
      expect(entry.fonteUrl, slug).toMatch(/^https?:\/\//);
      expect(['temporario', 'integral', 'kit-reparo'], slug).toContain(entry.tipo);
    }
  });

  it('casos âncora por tipo', () => {
    expect(getSpareTireEntryBySlug('byd-dolphin-mini-gs')?.tipo).toBe('kit-reparo');
    expect(getSpareTireEntryBySlug('gwm-ora-5-bev45')?.tipo).toBe('temporario');
    expect(getSpareTireEntryBySlug('gwm-ora-5')?.medida).toBe('135/90 R17');
    expect(getSpareTireEntryBySlug('renault-kwid-e-tech')?.tipo).toBe('integral');
    expect(getSpareTireEntryBySlug('toyota-corolla-gli-hybrid')?.tipo).toBe('integral');
    expect(getSpareTireEntryBySlug('toyota-corolla-altis-hybrid')?.tipo).toBe('temporario');
    // Dolphin GS tem estepe; Plus não — sem herança entre versões.
    expect(getSpareTireEntryBySlug('byd-dolphin-gs')?.tipo).toBe('temporario');
    expect(getSpareTireEntryBySlug('byd-dolphin-plus')?.tipo).toBe('kit-reparo');
    // EX5 elétrico kit; EM-i estepe.
    expect(getSpareTireEntryBySlug('geely-ex5-pro')?.tipo).toBe('kit-reparo');
    expect(getSpareTireEntryBySlug('geely-ex5-em-i-pro')?.tipo).toBe('temporario');
  });

  it('resolve pelo carro do catálogo e não vaza para acima do teto', () => {
    const dolphinMini = CAR_DB.find((car) => toSlug(car.brand, car.model) === 'byd-dolphin-mini-gs');
    expect(dolphinMini && getSpareTireEntry(dolphinMini)?.tipo).toBe('kit-reparo');
    const above = CAR_DB.filter((car) => car.price > 250_000);
    for (const car of above) {
      expect(getSpareTireEntry(car), toSlug(car.brand, car.model)).toBeUndefined();
    }
  });
});
