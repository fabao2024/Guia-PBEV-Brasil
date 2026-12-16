import type { BestSellerScope, PowertrainType } from '../types';

/**
 * Ranking de mais vendidos — emplacamentos ABVE de novembro/2026
 * (mês mais recente publicado), por família/modelo: a posição e os
 * emplacamentos somam TODAS as versões do modelo (a fonte não separa
 * por versão — ex.: EX5 EM-i Pro e Max exibem o mesmo #7/1.116 da
 * família). A UI rotula isso explicitamente. `slugs` são as versões
 * do modelo no catálogo do Guia
 * (toSlug marca+modelo); o filtro "Mais vendidos" da sidebar mostra
 * os cards dessas versões, na ordem do ranking.
 *
 * Atualização mensal junto ao post de mercado (ABVE é a fonte quando
 * há divergência). Números: Dolphin Mini 7.963, Haval H6 5.899,
 * Dolphin 4.390, Atto 2 DM-i 4.207, EX2 2.589, Yaris Cross 2.546,
 * Song Plus DM-i 2.538, Jaecoo 7 2.085, Ora 5 2.081, King DM-i 2.078.
 */
export interface BestSeller {
  position: number;
  model: string;
  registrations: number;
  /**
   * Acumulado jan–nov/2026 (ABVE, via UOL 10/12/2026 e Recarregados),
   * só onde conhecido por modelo — nunca agregado de família (ex.:
   * Song Pro+Plus 60.474 fica fora). Ausente = sem dado publicado.
   */
  accumulated?: number;
  slugs: string[];
}

export const BEST_SELLERS_REFERENCE = 'nov/2026';
export const BEST_SELLERS_SOURCE = 'ABVE, emplacamentos de novembro/2026';
export const BEST_SELLERS_ACCUMULATED_REFERENCE = 'jan–nov/2026';
export const BEST_SELLERS_ACCUMULATED_SOURCE =
  'ABVE, acumulado jan–nov/2026 (via UOL 10/12/2026 e Recarregados)';

export const BEST_SELLERS: BestSeller[] = [
  { position: 1, model: 'BYD Dolphin Mini', registrations: 7963, accumulated: 77024, slugs: ['byd-dolphin-mini-gl', 'byd-dolphin-mini-gs'] },
  { position: 2, model: 'GWM Haval H6', registrations: 5899, accumulated: 50575, slugs: ['gwm-haval-h6-hev-one', 'gwm-haval-h6-hev2', 'gwm-haval-h6-phev19', 'gwm-haval-h6-phev35', 'gwm-haval-h6-gt'] },
  { position: 3, model: 'BYD Dolphin', registrations: 4390, accumulated: 45081, slugs: ['byd-dolphin-gs', 'byd-dolphin-plus', 'byd-dolphin-special-edition'] },
  { position: 4, model: 'BYD Atto 2 DM-i', registrations: 4207, slugs: ['byd-atto-2-gl', 'byd-atto-2-gs'] },
  { position: 5, model: 'Geely EX2', registrations: 2589, accumulated: 33278, slugs: ['geely-ex2-pro', 'geely-ex2-max'] },
  { position: 6, model: 'Toyota Yaris Cross', registrations: 2546, accumulated: 16404, slugs: ['toyota-yaris-cross-xre-hybrid', 'toyota-yaris-cross-xrx-hybrid'] },
  { position: 7, model: 'BYD Song Plus DM-i', registrations: 2538, slugs: ['byd-song-plus', 'byd-song-plus-premium'] },
  { position: 8, model: 'Jaecoo 7', registrations: 2085, slugs: ['jaecoo-jaecoo-7-elite', 'jaecoo-jaecoo-7-luxury', 'jaecoo-jaecoo-7-prestige'] },
  { position: 9, model: 'GWM Ora 5', registrations: 2081, accumulated: 5680, slugs: ['gwm-ora-5-bev45', 'gwm-ora-5'] },
  { position: 10, model: 'BYD King DM-i', registrations: 2078, slugs: ['byd-king-gl', 'byd-king-gs'] },
];

/**
 * Rankings por propulsão, novembro/2026, por família/modelo
 * (todas as versões somadas, como no geral):
 * BEV via JATO Dynamics/Webmotors; PHEV e HEV via ABVE Data
 * (Recarregados). Haval H6 desdobrado: HEV 3.763 + PHEV 2.136 =
 * 5.899 do ranking geral. REEV: só o C10 REEV tem volume publicado
 * no mês (1.078, ABVE Data) — ranking com um modelo, sem inventar
 * os demais.
 */
export const BEST_SELLERS_BY_POWERTRAIN: Record<PowertrainType, BestSeller[]> = {
  BEV: [
    { position: 1, model: 'BYD Dolphin Mini', registrations: 7963, accumulated: 77024, slugs: ['byd-dolphin-mini-gl', 'byd-dolphin-mini-gs'] },
    { position: 2, model: 'BYD Dolphin', registrations: 4390, accumulated: 45081, slugs: ['byd-dolphin-gs', 'byd-dolphin-plus', 'byd-dolphin-special-edition'] },
    { position: 3, model: 'Geely EX2', registrations: 2589, accumulated: 33278, slugs: ['geely-ex2-pro', 'geely-ex2-max'] },
    { position: 4, model: 'GWM Ora 5', registrations: 2081, accumulated: 5680, slugs: ['gwm-ora-5-bev45', 'gwm-ora-5'] },
    { position: 5, model: 'Chevrolet Spark EUV', registrations: 1076, accumulated: 7152, slugs: ['chevrolet-spark-euv'] },
    { position: 6, model: 'Omoda E5', registrations: 1038, slugs: ['omoda-omoda-e5', 'omoda-omoda-e5-elite', 'omoda-omoda-e5-prestige'] },
    { position: 7, model: 'Geely EX5', registrations: 462, accumulated: 3316, slugs: ['geely-ex5-pro', 'geely-ex5-max'] },
    { position: 8, model: 'MG4 Urban', registrations: 444, slugs: ['mg-motor-mg4-urban-comfort', 'mg-motor-mg4-urban-luxury', 'mg-motor-mg4-urban-luxury-54kwh'] },
    { position: 9, model: 'Leapmotor B10', registrations: 433, slugs: ['leapmotor-b10-bev'] },
    { position: 10, model: 'GAC Aion UT', registrations: 364, accumulated: 5200, slugs: ['gac-aion-ut-premium', 'gac-aion-ut-elite'] },
  ],
  PHEV: [
    { position: 1, model: 'BYD Atto 2 DM-i', registrations: 4207, slugs: ['byd-atto-2-gl', 'byd-atto-2-gs'] },
    { position: 2, model: 'BYD Song Plus DM-i', registrations: 2538, slugs: ['byd-song-plus', 'byd-song-plus-premium'] },
    { position: 3, model: 'GWM Haval H6 PHEV', registrations: 2136, accumulated: 25442, slugs: ['gwm-haval-h6-phev19', 'gwm-haval-h6-phev35', 'gwm-haval-h6-gt'] },
    { position: 4, model: 'Jaecoo 7', registrations: 2085, accumulated: 18678, slugs: ['jaecoo-jaecoo-7-elite', 'jaecoo-jaecoo-7-luxury', 'jaecoo-jaecoo-7-prestige'] },
    { position: 5, model: 'BYD King DM-i', registrations: 2078, slugs: ['byd-king-gl', 'byd-king-gs'] },
    { position: 6, model: 'BYD Song Pro DM-i', registrations: 1800, slugs: ['byd-song-pro-gl', 'byd-song-pro-gs'] },
    { position: 7, model: 'Geely EX5 EM-i', registrations: 1116, slugs: ['geely-ex5-em-i-pro', 'geely-ex5-em-i-max', 'geely-ex5-em-i-ultra'] },
    { position: 8, model: 'GWM Haval H7', registrations: 990, slugs: ['gwm-haval-h7-phev'] },
    { position: 9, model: 'Jetour T2', registrations: 788, slugs: ['jetour-t2-advance', 'jetour-t2-premium', 'jetour-t2-4x4'] },
    { position: 10, model: 'DENZA B5', registrations: 501, slugs: ['denza-b5-gl', 'denza-b5-gs'] },
  ],
  HEV: [
    { position: 1, model: 'GWM Haval H6 HEV', registrations: 3763, accumulated: 25133, slugs: ['gwm-haval-h6-hev-one', 'gwm-haval-h6-hev2'] },
    { position: 2, model: 'Toyota Yaris Cross Hybrid', registrations: 2546, accumulated: 16404, slugs: ['toyota-yaris-cross-xre-hybrid', 'toyota-yaris-cross-xrx-hybrid'] },
    { position: 3, model: 'Omoda 5 HEV', registrations: 1745, accumulated: 23158, slugs: ['omoda-omoda-5-shs-h-luxury', 'omoda-omoda-5-shs-h-prestige'] },
    { position: 4, model: 'Toyota Corolla Cross Hybrid', registrations: 1192, slugs: ['toyota-corolla-cross-hybrid'] },
    { position: 5, model: 'Jaecoo 5 HEV', registrations: 971, slugs: ['jaecoo-jaecoo-5-comfort', 'jaecoo-jaecoo-5-prestige'] },
    { position: 6, model: 'Toyota Corolla Hybrid', registrations: 479, slugs: ['toyota-corolla-gli-hybrid', 'toyota-corolla-altis-hybrid'] },
    { position: 7, model: 'Toyota RAV4 Hybrid', registrations: 443, slugs: ['toyota-rav4-s-hybrid', 'toyota-rav4-sx-hybrid'] },
    { position: 8, model: 'GAC GS4 Hybrid', registrations: 388, slugs: ['gac-gs4-premium', 'gac-gs4-elite'] },
    { position: 9, model: 'Ford Maverick Hybrid', registrations: 173, slugs: ['ford-maverick-hybrid-lariat'] },
    { position: 10, model: 'Hyundai Kona Hybrid', registrations: 63, slugs: ['hyundai-kona-hybrid'] },
  ],
  REEV: [
    { position: 1, model: 'Leapmotor C10 REEV', registrations: 1078, slugs: ['leapmotor-c10-reev'] },
  ],
};

/** Ranking do recorte (geral ou por propulsão). */
export function bestSellersForScope(scope: BestSellerScope): BestSeller[] {
  return scope === 'geral' ? BEST_SELLERS : BEST_SELLERS_BY_POWERTRAIN[scope];
}

const ENTRY_BY_SCOPE = new Map<BestSellerScope, Map<string, BestSeller>>(
  (['geral', 'BEV', 'PHEV', 'HEV', 'REEV'] as BestSellerScope[]).map(scope => [
    scope,
    new Map(bestSellersForScope(scope).flatMap(entry => entry.slugs.map(slug => [slug, entry] as const))),
  ]),
);

/** Entry do slug no recorte, ou null se fora do ranking. */
export function bestSellerEntry(slug: string, scope: BestSellerScope = 'geral'): BestSeller | null {
  return ENTRY_BY_SCOPE.get(scope)?.get(slug) ?? null;
}

/** Posição do slug no recorte, ou null se fora do ranking. */
export function bestSellerPosition(slug: string, scope: BestSellerScope = 'geral'): number | null {
  return bestSellerEntry(slug, scope)?.position ?? null;
}

export interface BestSellerMarketInfo {
  entry: BestSeller;
  /** Recorte da posição exibida: geral quando o modelo está nele. */
  scope: BestSellerScope;
  /** Acumulado jan–nov/2026 conhecido, ou null sem dado publicado. */
  accumulated: number | null;
}

/**
 * Linha MERCADO da ficha: posição do ranking geral quando o modelo
 * está nele; senão, a posição no recorte da sua propulsão. O acumulado
 * vem da entry exibida ou, quando ela não o traz (ex.: Jaecoo 7 no
 * geral), da entry do mesmo modelo no recorte da propulsão.
 */
export function bestSellerMarketInfo(
  slug: string,
  powertrain: PowertrainType,
): BestSellerMarketInfo | null {
  const general = bestSellerEntry(slug, 'geral');
  const scoped = bestSellerEntry(slug, powertrain);
  const entry = general ?? scoped;
  if (!entry) return null;
  return {
    entry,
    scope: general ? 'geral' : powertrain,
    accumulated: entry.accumulated ?? scoped?.accumulated ?? null,
  };
}

// Emplacamentos por slug para a ordenação "Mais vendidos": o recorte
// por propulsão é mais preciso que o geral (ex.: H6 HEV 3.763 e
// H6 PHEV 2.136, não 5.899 para todas as versões), então ele vence.
const REGISTRATIONS_BY_SLUG = new Map<string, number>();
for (const entry of BEST_SELLERS) {
  for (const slug of entry.slugs) REGISTRATIONS_BY_SLUG.set(slug, entry.registrations);
}
for (const ranking of Object.values(BEST_SELLERS_BY_POWERTRAIN)) {
  for (const entry of ranking) {
    for (const slug of entry.slugs) REGISTRATIONS_BY_SLUG.set(slug, entry.registrations);
  }
}

/** Emplacamentos do modelo do slug (nov/2026), ou null fora dos rankings. */
export function bestSellerRegistrations(slug: string): number | null {
  return REGISTRATIONS_BY_SLUG.get(slug) ?? null;
}
