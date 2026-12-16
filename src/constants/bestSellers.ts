/**
 * Ranking de mais vendidos — emplacamentos ABVE de novembro/2026
 * (mês mais recente publicado), separado por modelo, nunca por
 * família. `slugs` são as versões do modelo no catálogo do Guia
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
  slugs: string[];
}

export const BEST_SELLERS_REFERENCE = 'nov/2026';
export const BEST_SELLERS_SOURCE = 'ABVE, emplacamentos de novembro/2026';

export const BEST_SELLERS: BestSeller[] = [
  { position: 1, model: 'BYD Dolphin Mini', registrations: 7963, slugs: ['byd-dolphin-mini-gl', 'byd-dolphin-mini-gs'] },
  { position: 2, model: 'GWM Haval H6', registrations: 5899, slugs: ['gwm-haval-h6-hev-one', 'gwm-haval-h6-hev2', 'gwm-haval-h6-phev19', 'gwm-haval-h6-phev35', 'gwm-haval-h6-gt'] },
  { position: 3, model: 'BYD Dolphin', registrations: 4390, slugs: ['byd-dolphin-gs', 'byd-dolphin-plus', 'byd-dolphin-special-edition'] },
  { position: 4, model: 'BYD Atto 2 DM-i', registrations: 4207, slugs: ['byd-atto-2-gl', 'byd-atto-2-gs'] },
  { position: 5, model: 'Geely EX2', registrations: 2589, slugs: ['geely-ex2-pro', 'geely-ex2-max'] },
  { position: 6, model: 'Toyota Yaris Cross', registrations: 2546, slugs: ['toyota-yaris-cross-xre-hybrid', 'toyota-yaris-cross-xrx-hybrid'] },
  { position: 7, model: 'BYD Song Plus DM-i', registrations: 2538, slugs: ['byd-song-plus', 'byd-song-plus-premium'] },
  { position: 8, model: 'Jaecoo 7', registrations: 2085, slugs: ['jaecoo-jaecoo-7-elite', 'jaecoo-jaecoo-7-luxury', 'jaecoo-jaecoo-7-prestige'] },
  { position: 9, model: 'GWM Ora 5', registrations: 2081, slugs: ['gwm-ora-5-bev45', 'gwm-ora-5'] },
  { position: 10, model: 'BYD King DM-i', registrations: 2078, slugs: ['byd-king-gl', 'byd-king-gs'] },
];

const POSITION_BY_SLUG = new Map<string, number>(
  BEST_SELLERS.flatMap(entry => entry.slugs.map(slug => [slug, entry.position] as const)),
);

/** Posição no ranking do slug, ou null se não é mais vendido. */
export function bestSellerPosition(slug: string): number | null {
  return POSITION_BY_SLUG.get(slug) ?? null;
}
