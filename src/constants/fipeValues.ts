/**
 * Valores da Tabela FIPE dos modelos mais vendidos do catálogo.
 *
 * Coleta assistida mensal (ver tools/fipe-check/): os valores são
 * versionados aqui, com mês de referência e fonte rotulados na UI.
 * Nada muda no ar sem revisão — a atualização mensal gera PR.
 *
 * Fonte: Tabela FIPE (Fundação Instituto de Pesquisas Econômicas),
 * referência dezembro de 2026, via API Parallelum
 * (https://parallelum.com.br/fipe/api/v1), serviço independente que
 * reproduz a tabela mensal. A FIPE oficial não oferece API pública
 * gratuita; valores amostrados foram conferidos contra outras
 * reproduções da mesma referência.
 *
 * Escopo: versões com correspondência inequívoca entre o catálogo do
 * Guia (slug marca+modelo) e a versão da tabela. Correspondência
 * ambígua fica fora — ex.: GWM Ora 5 (a tabela traz uma única versão
 * "Ora 05", sem distinguir BEV45/BEV58) e Haval H6 HEV ONE (sem
 * ano-modelo 2026, salto 2027 → 2025 impede a retenção de 1 ano).
 *
 * Para cada versão: ano-modelo mais recente (`current`), ano-modelo
 * anterior quando existe (`previous`, base da retenção observada) e
 * zero km (`zeroKm`, denominador da retenção). `anoId` é o código de
 * ano da API Parallelum ("2027-4" = ano-modelo 2027, elétrico;
 * "32000-6" = zero km, híbrido).
 */

export interface FipeYearValue {
  modelYear: number;
  anoId: string;
  value: number; // R$
}

export interface FipeEntry {
  slug: string;
  brandId: number; // código da marca na API Parallelum
  modelId: number; // código do modelo na API Parallelum
  fipeCode: string; // CodigoFipe da Tabela FIPE
  fipeModelName: string; // nome da versão na Tabela FIPE
  fuel: 'Elétrico' | 'Híbrido';
  referenceMonth: string; // MesReferencia retornado pela fonte
  current: FipeYearValue;
  previous: FipeYearValue | null;
  zeroKm: FipeYearValue;
}

/** Rótulo curto do mês de referência exibido na UI. */
export const FIPE_REFERENCE_LABEL = 'dez/2026';

/** Fonte rotulada na UI (ficha e simulador). */
export const FIPE_SOURCE_LABEL =
  'Tabela FIPE, referência dez/2026, via API Parallelum';

const REFERENCE_MONTH = 'dezembro de 2026';

export const FIPE_VALUES: Record<string, FipeEntry> = {
  'byd-dolphin-mini-gl': {
    slug: 'byd-dolphin-mini-gl', brandId: 238, modelId: 12123,
    fipeCode: '095022-0', fipeModelName: 'Dolphin Mini GL', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 110020 },
    previous: { modelYear: 2026, anoId: '2026-4', value: 104528 },
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 115985 },
  },
  'byd-dolphin-mini-gs': {
    slug: 'byd-dolphin-mini-gs', brandId: 238, modelId: 12124,
    fipeCode: '095010-6', fipeModelName: 'Dolphin Mini GS (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 113374 },
    previous: { modelYear: 2026, anoId: '2026-4', value: 108823 },
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 120722 },
  },
  'gwm-haval-h6-hev2': {
    slug: 'gwm-haval-h6-hev2', brandId: 240, modelId: 11722,
    fipeCode: '096001-2', fipeModelName: 'Haval H6 2 1.5 (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 204869 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 192543 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 225000 },
  },
  'gwm-haval-h6-phev19': {
    slug: 'gwm-haval-h6-phev19', brandId: 240, modelId: 11721,
    fipeCode: '096008-0', fipeModelName: 'Haval H6 19 1.5 (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 230811 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 214858 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 250027 },
  },
  'gwm-haval-h6-phev35': {
    slug: 'gwm-haval-h6-phev35', brandId: 240, modelId: 11794,
    fipeCode: '096016-0', fipeModelName: 'Haval H6 35 1.5 AWD', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 269575 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 239687 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 290178 },
  },
  'byd-dolphin-gs': {
    slug: 'byd-dolphin-gs', brandId: 238, modelId: 12122,
    fipeCode: '095007-6', fipeModelName: 'Dolphin EV GS (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 129837 },
    previous: { modelYear: 2026, anoId: '2026-4', value: 125997 },
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 147634 },
  },
  'byd-atto-2-gs': {
    slug: 'byd-atto-2-gs', brandId: 238, modelId: 12268,
    fipeCode: '095023-8', fipeModelName: 'Atto 2 GS 1.5 16V Aut.', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 153201 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 170833 },
  },
  'geely-ex2-pro': {
    slug: 'geely-ex2-pro', brandId: 199, modelId: 11771,
    fipeCode: '088005-1', fipeModelName: 'EX2 PRO', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-4', value: 115403 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 125323 },
  },
  'geely-ex2-max': {
    slug: 'geely-ex2-max', brandId: 199, modelId: 11770,
    fipeCode: '088006-0', fipeModelName: 'EX2 MAX', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-4', value: 128838 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 138777 },
  },
  'toyota-yaris-cross-xre-hybrid': {
    slug: 'toyota-yaris-cross-xre-hybrid', brandId: 56, modelId: 11856,
    fipeCode: '002225-0', fipeModelName: 'YARIS Cross XRE 1.5 16V 5p Aut. (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 160020 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 152398 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 168682 },
  },
  'byd-song-plus': {
    slug: 'byd-song-plus', brandId: 238, modelId: 11084,
    fipeCode: '095005-0', fipeModelName: 'Song Plus 1.5 16V Aut. (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 228464 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 209028 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 249405 },
  },
  'jaecoo-jaecoo-7-elite': {
    slug: 'jaecoo-jaecoo-7-elite', brandId: 251, modelId: 11985,
    fipeCode: '303003-2', fipeModelName: '7 Elite 1.5 TB 16v Aut 5p (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 175540 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 190517 },
  },
  'jaecoo-jaecoo-7-luxury': {
    slug: 'jaecoo-jaecoo-7-luxury', brandId: 251, modelId: 11452,
    fipeCode: '303001-6', fipeModelName: '7 Luxury 1.5 TB 16v Aut 5p (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 205683 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 187217 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 232692 },
  },
  'byd-king-gl': {
    slug: 'byd-king-gl', brandId: 238, modelId: 11078,
    fipeCode: '095012-2', fipeModelName: 'King GL 1.5 16V Aut. (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 149895 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 142596 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 159010 },
  },
  'byd-king-gs': {
    slug: 'byd-king-gs', brandId: 238, modelId: 11079,
    fipeCode: '095011-4', fipeModelName: 'King GS 1.5 16V Aut. (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 160535 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 148659 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 175951 },
  },
};
