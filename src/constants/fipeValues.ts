/**
 * Valores da Tabela FIPE dos modelos mais vendidos do catálogo.
 *
 * Coleta assistida mensal (ver tools/fipe-check/): os valores são
 * versionados aqui, com mês de referência e fonte rotulados na UI.
 * Nada muda no ar sem revisão — a atualização mensal gera PR.
 *
 * Fonte: Tabela FIPE (Fundação Instituto de Pesquisas Econômicas),
 * referência janeiro de 2027, via API Parallelum
 * (https://parallelum.com.br/fipe/api/v1), serviço independente que
 * reproduz a tabela mensal. A FIPE oficial não oferece API pública
 * gratuita; valores amostrados foram conferidos contra outras
 * reproduções da mesma referência.
 *
 * Escopo: modelos dos rankings ABVE (src/constants/bestSellers.ts) com
 * correspondência inequívoca entre a versão do Guia e a da tabela.
 * Ora 05: a tabela traz uma única versão, publicada antes do BEV45
 * (vendas a partir de 07/12/2026) e com zero km no patamar do BEV58 —
 * vale só para o BEV58. Kona: "Signature" pelo preço (Ultimate custa
 * ~R$ 40 mil menos). Fora: Ora 5 BEV45 (sem linha própria) e Corolla
 * Cross Hybrid (a tabela separa XRV e XRX, o Guia tem uma ficha só).
 *
 * Para cada versão: ano-modelo mais recente (`current`), ano-modelo
 * anterior quando existe (`previous`, base da retenção observada) e
 * zero km (`zeroKm`, denominador da retenção). `older` traz os anos-modelo
 * mais antigos que a tabela ainda publica para a mesma versão. `anoId` é o código de
 * ano da API Parallelum ("2027-4" = ano-modelo 2027, elétrico;
 * "32000-6" = zero km, híbrido).
 */

export interface FipeYearValue {
  modelYear: number;
  anoId: string;
  value: number; // R$
}

export interface FipeHistoryPoint {
  month: string; // 'AAAA-MM' da referência mensal
  value: number; // R$ do ano-modelo mais recente naquela referência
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
  /** Demais anos-modelo que a tabela traz para a versão, do mais novo ao mais antigo. */
  older: FipeYearValue[];
  /**
   * Série mensal real do ano-modelo mais recente (referências
   * out/2026–jan/2027, coletadas mensalmente na mesma fonte; o histórico
   * estendido da API gratuita só cobre as 3 referências mais recentes).
   * A checagem mensal acrescenta o mês novo a cada atualização — sem
   * interpolação: mês sem valor na tabela fica fora da série.
   */
  history: FipeHistoryPoint[];
  /**
   * Mesma série mensal para os outros anos-modelo e o zero km (chave 32000),
   * na mesma fonte e referências.
   */
  historyByYear: Record<number, FipeHistoryPoint[]>;
}

/** Rótulo curto do mês de referência exibido na UI. */
export const FIPE_REFERENCE_LABEL = 'jan/2027';

/** Ano da referência, base da retenção de 1 ano. */
export const FIPE_REFERENCE_YEAR = 2027;

/** Fonte rotulada na UI (ficha e simulador). */
export const FIPE_SOURCE_LABEL =
  'Tabela FIPE, referência jan/2027, via API Parallelum';

const REFERENCE_MONTH = 'janeiro de 2027';

export const FIPE_VALUES: Record<string, FipeEntry> = {
  'byd-dolphin-mini-gl': {
    slug: 'byd-dolphin-mini-gl', brandId: 238, modelId: 12123,
    fipeCode: '095022-0', fipeModelName: 'Dolphin Mini GL', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 110639 },
    previous: { modelYear: 2026, anoId: '2026-4', value: 107716 },
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 117170 },
    older: [{ modelYear: 2025, anoId: '2025-4', value: 97517 }],
    history: [{ month: '2026-10', value: 112634 }, { month: '2026-11', value: 112161 }, { month: '2026-12', value: 110020 }, { month: '2027-01', value: 110639 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 119679 }, { month: '2026-11', value: 119257 }, { month: '2026-12', value: 115985 }, { month: '2027-01', value: 117170 }],
      2026: [{ month: '2026-10', value: 106009 }, { month: '2026-11', value: 105054 }, { month: '2026-12', value: 104528 }, { month: '2027-01', value: 107716 }],
      2025: [{ month: '2026-10', value: 103220 }, { month: '2026-11', value: 102291 }, { month: '2026-12', value: 98562 }, { month: '2027-01', value: 97517 }],
    },
  },
  'byd-dolphin-mini-gs': {
    slug: 'byd-dolphin-mini-gs', brandId: 238, modelId: 12124,
    fipeCode: '095010-6', fipeModelName: 'Dolphin Mini GS (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 113980 },
    previous: { modelYear: 2026, anoId: '2026-4', value: 108499 },
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 120987 },
    older: [{ modelYear: 2025, anoId: '2025-4', value: 101472 }, { modelYear: 2024, anoId: '2024-4', value: 97703 }],
    history: [{ month: '2026-10', value: 114281 }, { month: '2026-11', value: 115975 }, { month: '2026-12', value: 113374 }, { month: '2027-01', value: 113980 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 120832 }, { month: '2026-11', value: 120983 }, { month: '2026-12', value: 120722 }, { month: '2027-01', value: 120987 }],
      2026: [{ month: '2026-10', value: 109203 }, { month: '2026-11', value: 109370 }, { month: '2026-12', value: 108823 }, { month: '2027-01', value: 108499 }],
      2025: [{ month: '2026-10', value: 104508 }, { month: '2026-11', value: 103671 }, { month: '2026-12', value: 101757 }, { month: '2027-01', value: 101472 }],
      2024: [{ month: '2026-10', value: 100189 }, { month: '2026-11', value: 99985 }, { month: '2026-12', value: 97818 }, { month: '2027-01', value: 97703 }],
    },
  },
  'gwm-haval-h6-hev2': {
    slug: 'gwm-haval-h6-hev2', brandId: 240, modelId: 11722,
    fipeCode: '096001-2', fipeModelName: 'Haval H6 2 1.5 (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 212039 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 199282 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 225614 },
    older: [{ modelYear: 2025, anoId: '2025-6', value: 172321 }, { modelYear: 2024, anoId: '2024-6', value: 162464 }, { modelYear: 2023, anoId: '2023-6', value: 143957 }],
    history: [{ month: '2026-10', value: 208208 }, { month: '2026-11', value: 206334 }, { month: '2026-12', value: 204869 }, { month: '2027-01', value: 212039 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 225000 }, { month: '2026-11', value: 225000 }, { month: '2026-12', value: 225000 }, { month: '2027-01', value: 225614 }],
      2026: [{ month: '2026-10', value: 201200 }, { month: '2026-11', value: 199173 }, { month: '2026-12', value: 192543 }, { month: '2027-01', value: 199282 }],
      2025: [{ month: '2026-10', value: 178959 }, { month: '2026-11', value: 178064 }, { month: '2026-12', value: 173280 }, { month: '2027-01', value: 172321 }],
      2024: [{ month: '2026-10', value: 164501 }, { month: '2026-11', value: 164102 }, { month: '2026-12', value: 163281 }, { month: '2027-01', value: 162464 }],
      2023: [{ month: '2026-10', value: 155200 }, { month: '2026-11', value: 155200 }, { month: '2026-12', value: 145500 }, { month: '2027-01', value: 143957 }],
    },
  },
  'gwm-haval-h6-phev19': {
    slug: 'gwm-haval-h6-phev19', brandId: 240, modelId: 11721,
    fipeCode: '096008-0', fipeModelName: 'Haval H6 19 1.5 (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 235069 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 218593 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 250182 },
    older: [{ modelYear: 2025, anoId: '2025-6', value: 187118 }],
    history: [{ month: '2026-10', value: 237652 }, { month: '2026-11', value: 236073 }, { month: '2026-12', value: 230811 }, { month: '2027-01', value: 235069 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 248759 }, { month: '2026-11', value: 250091 }, { month: '2026-12', value: 250027 }, { month: '2027-01', value: 250182 }],
      2026: [{ month: '2026-10', value: 226519 }, { month: '2026-11', value: 222021 }, { month: '2026-12', value: 214858 }, { month: '2027-01', value: 218593 }],
      2025: [{ month: '2026-10', value: 195020 }, { month: '2026-11', value: 190645 }, { month: '2026-12', value: 189780 }, { month: '2027-01', value: 187118 }],
    },
  },
  'gwm-haval-h6-phev35': {
    slug: 'gwm-haval-h6-phev35', brandId: 240, modelId: 11794,
    fipeCode: '096016-0', fipeModelName: 'Haval H6 35 1.5 AWD', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 266701 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 246813 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 286720 },
    older: [{ modelYear: 2025, anoId: '2025-6', value: 204597 }],
    history: [{ month: '2026-10', value: 265787 }, { month: '2026-11', value: 271503 }, { month: '2026-12', value: 269575 }, { month: '2027-01', value: 266701 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 289782 }, { month: '2026-11', value: 288580 }, { month: '2026-12', value: 290178 }, { month: '2027-01', value: 286720 }],
      2026: [{ month: '2026-10', value: 255810 }, { month: '2026-11', value: 246856 }, { month: '2026-12', value: 239687 }, { month: '2027-01', value: 246813 }],
      2025: [{ month: '2026-10', value: 210160 }, { month: '2026-11', value: 208268 }, { month: '2026-12', value: 206789 }, { month: '2027-01', value: 204597 }],
    },
  },
  'byd-dolphin-gs': {
    slug: 'byd-dolphin-gs', brandId: 238, modelId: 12122,
    fipeCode: '095007-6', fipeModelName: 'Dolphin EV GS (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 130919 },
    previous: { modelYear: 2026, anoId: '2026-4', value: 124748 },
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 150047 },
    older: [{ modelYear: 2025, anoId: '2025-4', value: 120632 }, { modelYear: 2024, anoId: '2024-4', value: 116181 }],
    history: [{ month: '2026-10', value: 133010 }, { month: '2026-11', value: 134547 }, { month: '2026-12', value: 129837 }, { month: '2027-01', value: 130919 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 147055 }, { month: '2026-11', value: 149990 }, { month: '2026-12', value: 147634 }, { month: '2027-01', value: 150047 }],
      2026: [{ month: '2026-10', value: 129551 }, { month: '2026-11', value: 128690 }, { month: '2026-12', value: 125997 }, { month: '2027-01', value: 124748 }],
      2025: [{ month: '2026-10', value: 121374 }, { month: '2026-11', value: 118226 }, { month: '2026-12', value: 118955 }, { month: '2027-01', value: 120632 }],
      2024: [{ month: '2026-10', value: 117564 }, { month: '2026-11', value: 115010 }, { month: '2026-12', value: 115077 }, { month: '2027-01', value: 116181 }],
    },
  },
  'byd-atto-2-gs': {
    slug: 'byd-atto-2-gs', brandId: 238, modelId: 12268,
    fipeCode: '095023-8', fipeModelName: 'Atto 2 GS 1.5 16V Aut.', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 158563 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 171074 },
    older: [],
    history: [{ month: '2026-11', value: 154185 }, { month: '2026-12', value: 153201 }, { month: '2027-01', value: 158563 }],
    historyByYear: {
      32000: [{ month: '2026-11', value: 169995 }, { month: '2026-12', value: 170833 }, { month: '2027-01', value: 171074 }],
    },
  },
  'geely-ex2-pro': {
    slug: 'geely-ex2-pro', brandId: 199, modelId: 11771,
    fipeCode: '088005-1', fipeModelName: 'EX2 PRO', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-4', value: 116178 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 124942 },
    older: [],
    history: [{ month: '2026-10', value: 115414 }, { month: '2026-11', value: 117066 }, { month: '2026-12', value: 115403 }, { month: '2027-01', value: 116178 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 125671 }, { month: '2026-11', value: 125910 }, { month: '2026-12', value: 125323 }, { month: '2027-01', value: 124942 }],
    },
  },
  'geely-ex2-max': {
    slug: 'geely-ex2-max', brandId: 199, modelId: 11770,
    fipeCode: '088006-0', fipeModelName: 'EX2 MAX', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-4', value: 128800 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 139014 },
    older: [],
    history: [{ month: '2026-10', value: 130602 }, { month: '2026-11', value: 131351 }, { month: '2026-12', value: 128838 }, { month: '2027-01', value: 128800 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 138568 }, { month: '2026-11', value: 139493 }, { month: '2026-12', value: 138777 }, { month: '2027-01', value: 139014 }],
    },
  },
  'toyota-yaris-cross-xre-hybrid': {
    slug: 'toyota-yaris-cross-xre-hybrid', brandId: 56, modelId: 11856,
    fipeCode: '002225-0', fipeModelName: 'YARIS Cross XRE 1.5 16V 5p Aut. (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 157849 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 150979 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 164749 },
    older: [],
    history: [{ month: '2026-10', value: 167064 }, { month: '2026-11', value: 165560 }, { month: '2026-12', value: 160020 }, { month: '2027-01', value: 157849 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 177351 }, { month: '2026-11', value: 173555 }, { month: '2026-12', value: 168682 }, { month: '2027-01', value: 164749 }],
      2026: [{ month: '2026-10', value: 157662 }, { month: '2026-11', value: 154108 }, { month: '2026-12', value: 152398 }, { month: '2027-01', value: 150979 }],
    },
  },
  'byd-song-plus': {
    slug: 'byd-song-plus', brandId: 238, modelId: 11084,
    fipeCode: '095005-0', fipeModelName: 'Song Plus 1.5 16V Aut. (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 226038 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 208371 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 248427 },
    older: [{ modelYear: 2025, anoId: '2025-6', value: 171056 }, { modelYear: 2024, anoId: '2024-6', value: 157932 }, { modelYear: 2023, anoId: '2023-6', value: 149977 }],
    history: [{ month: '2026-10', value: 230871 }, { month: '2026-11', value: 231274 }, { month: '2026-12', value: 228464 }, { month: '2027-01', value: 226038 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 249457 }, { month: '2026-11', value: 249402 }, { month: '2026-12', value: 249405 }, { month: '2027-01', value: 248427 }],
      2026: [{ month: '2026-10', value: 217202 }, { month: '2026-11', value: 212928 }, { month: '2026-12', value: 209028 }, { month: '2027-01', value: 208371 }],
      2025: [{ month: '2026-10', value: 177175 }, { month: '2026-11', value: 175404 }, { month: '2026-12', value: 172221 }, { month: '2027-01', value: 171056 }],
      2024: [{ month: '2026-10', value: 162923 }, { month: '2026-11', value: 161832 }, { month: '2026-12', value: 159095 }, { month: '2027-01', value: 157932 }],
      2023: [{ month: '2026-10', value: 157049 }, { month: '2026-11', value: 156205 }, { month: '2026-12', value: 152289 }, { month: '2027-01', value: 149977 }],
    },
  },
  'jaecoo-jaecoo-7-elite': {
    slug: 'jaecoo-jaecoo-7-elite', brandId: 251, modelId: 11985,
    fipeCode: '303003-2', fipeModelName: '7 Elite 1.5 TB 16v Aut 5p (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 175590 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 190697 },
    older: [],
    history: [{ month: '2026-10', value: 181358 }, { month: '2026-11', value: 179725 }, { month: '2026-12', value: 175540 }, { month: '2027-01', value: 175590 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 191399 }, { month: '2026-11', value: 189990 }, { month: '2026-12', value: 190517 }, { month: '2027-01', value: 190697 }],
    },
  },
  'jaecoo-jaecoo-7-luxury': {
    slug: 'jaecoo-jaecoo-7-luxury', brandId: 251, modelId: 11452,
    fipeCode: '303001-6', fipeModelName: '7 Luxury 1.5 TB 16v Aut 5p (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 212881 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 193258 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 228109 },
    older: [],
    history: [{ month: '2026-10', value: 205937 }, { month: '2026-11', value: 213144 }, { month: '2026-12', value: 205683 }, { month: '2027-01', value: 212881 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 231259 }, { month: '2026-11', value: 231303 }, { month: '2026-12', value: 232692 }, { month: '2027-01', value: 228109 }],
      2026: [{ month: '2026-10', value: 194186 }, { month: '2026-11', value: 192438 }, { month: '2026-12', value: 187217 }, { month: '2027-01', value: 193258 }],
    },
  },
  'byd-king-gl': {
    slug: 'byd-king-gl', brandId: 238, modelId: 11078,
    fipeCode: '095012-2', fipeModelName: 'King GL 1.5 16V Aut. (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 148306 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 141119 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 164748 },
    older: [{ modelYear: 2025, anoId: '2025-6', value: 129251 }],
    history: [{ month: '2026-10', value: 154912 }, { month: '2026-11', value: 153517 }, { month: '2026-12', value: 149895 }, { month: '2027-01', value: 148306 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 165295 }, { month: '2026-11', value: 164804 }, { month: '2026-12', value: 159010 }, { month: '2027-01', value: 164748 }],
      2026: [{ month: '2026-10', value: 146128 }, { month: '2026-11', value: 147482 }, { month: '2026-12', value: 142596 }, { month: '2027-01', value: 141119 }],
      2025: [{ month: '2026-10', value: 131636 }, { month: '2026-11', value: 131325 }, { month: '2026-12', value: 130028 }, { month: '2027-01', value: 129251 }],
    },
  },
  'byd-king-gs': {
    slug: 'byd-king-gs', brandId: 238, modelId: 11079,
    fipeCode: '095011-4', fipeModelName: 'King GS 1.5 16V Aut. (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 154916 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 149314 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 176238 },
    older: [{ modelYear: 2025, anoId: '2025-6', value: 138605 }],
    history: [{ month: '2026-10', value: 160733 }, { month: '2026-11', value: 166358 }, { month: '2026-12', value: 160535 }, { month: '2027-01', value: 154916 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 176250 }, { month: '2026-11', value: 176178 }, { month: '2026-12', value: 175951 }, { month: '2027-01', value: 176238 }],
      2026: [{ month: '2026-10', value: 154576 }, { month: '2026-11', value: 152072 }, { month: '2026-12', value: 148659 }, { month: '2027-01', value: 149314 }],
      2025: [{ month: '2026-10', value: 143178 }, { month: '2026-11', value: 140651 }, { month: '2026-12', value: 139242 }, { month: '2027-01', value: 138605 }],
    },
  },
  // Demais modelos dos rankings ABVE (geral e por propulsão), coleta de 23/12/2026.
  'byd-dolphin-plus': {
    slug: 'byd-dolphin-plus', brandId: 238, modelId: 10878,
    fipeCode: '095009-2', fipeModelName: 'Dolphin Plus (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2025, anoId: '2025-4', value: 141924 },
    previous: { modelYear: 2024, anoId: '2024-4', value: 131453 },
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 179556 },
    older: [],
    history: [{ month: '2026-10', value: 145131 }, { month: '2026-11', value: 145150 }, { month: '2026-12', value: 143418 }, { month: '2027-01', value: 141924 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 182902 }, { month: '2026-11', value: 184800 }, { month: '2026-12', value: 181546 }, { month: '2027-01', value: 179556 }],
      2024: [{ month: '2026-10', value: 134160 }, { month: '2026-11', value: 132548 }, { month: '2026-12', value: 129934 }, { month: '2027-01', value: 131453 }],
    },
  },
  'byd-dolphin-special-edition': {
    slug: 'byd-dolphin-special-edition', brandId: 238, modelId: 11992,
    fipeCode: '095019-0', fipeModelName: 'Dolphin SE', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 152259 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 173917 },
    older: [],
    history: [{ month: '2026-10', value: 150300 }, { month: '2026-11', value: 155560 }, { month: '2026-12', value: 147111 }, { month: '2027-01', value: 152259 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 167900 }, { month: '2026-11', value: 172417 }, { month: '2026-12', value: 173606 }, { month: '2027-01', value: 173917 }],
    },
  },
  'byd-atto-2-gl': {
    slug: 'byd-atto-2-gl', brandId: 238, modelId: 12267,
    fipeCode: '095024-6', fipeModelName: 'Atto 2 GL 1.5 16V Aut.', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 141538 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 160738 },
    older: [],
    history: [{ month: '2026-11', value: 144793 }, { month: '2026-12', value: 143055 }, { month: '2027-01', value: 141538 }],
    historyByYear: {
      32000: [{ month: '2026-11', value: 159993 }, { month: '2026-12', value: 155193 }, { month: '2027-01', value: 160738 }],
    },
  },
  'byd-song-plus-premium': {
    slug: 'byd-song-plus-premium', brandId: 238, modelId: 11299,
    fipeCode: '095017-3', fipeModelName: 'Song Plus Premium 1.5 16V Aut. (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-6', value: 231916 },
    previous: { modelYear: 2025, anoId: '2025-6', value: 197573 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 292563 },
    older: [{ modelYear: 2024, anoId: '2024-6', value: 158214 }],
    history: [{ month: '2026-10', value: 241569 }, { month: '2026-11', value: 234916 }, { month: '2026-12', value: 231525 }, { month: '2027-01', value: 231916 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 298582 }, { month: '2026-11', value: 297929 }, { month: '2026-12', value: 288090 }, { month: '2027-01', value: 292563 }],
      2025: [{ month: '2026-10', value: 208234 }, { month: '2026-11', value: 207548 }, { month: '2026-12', value: 200283 }, { month: '2027-01', value: 197573 }],
      2024: [{ month: '2026-10', value: 154947 }, { month: '2026-11', value: 153552 }, { month: '2026-12', value: 150350 }, { month: '2027-01', value: 158214 }],
    },
  },
  'byd-song-pro-gl': {
    slug: 'byd-song-pro-gl', brandId: 238, modelId: 11106,
    fipeCode: '095013-0', fipeModelName: 'Song Pro GL 1.5 16V Aut. (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 169390 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 154389 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 186287 },
    older: [{ modelYear: 2025, anoId: '2025-6', value: 146436 }],
    history: [{ month: '2026-10', value: 175245 }, { month: '2026-11', value: 171421 }, { month: '2026-12', value: 167250 }, { month: '2027-01', value: 169390 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 188437 }, { month: '2026-11', value: 189614 }, { month: '2026-12', value: 184100 }, { month: '2027-01', value: 186287 }],
      2026: [{ month: '2026-10', value: 161740 }, { month: '2026-11', value: 163095 }, { month: '2026-12', value: 157534 }, { month: '2027-01', value: 154389 }],
      2025: [{ month: '2026-10', value: 148895 }, { month: '2026-11', value: 149552 }, { month: '2026-12', value: 145550 }, { month: '2027-01', value: 146436 }],
    },
  },
  'byd-song-pro-gs': {
    slug: 'byd-song-pro-gs', brandId: 238, modelId: 11107,
    fipeCode: '095014-9', fipeModelName: 'Song Pro GS 1.5 16V Aut. (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 183673 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 166535 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 200026 },
    older: [{ modelYear: 2025, anoId: '2025-6', value: 152187 }],
    history: [{ month: '2026-10', value: 188452 }, { month: '2026-11', value: 188800 }, { month: '2026-12', value: 179045 }, { month: '2027-01', value: 183673 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 199721 }, { month: '2026-11', value: 200273 }, { month: '2026-12', value: 200039 }, { month: '2027-01', value: 200026 }],
      2026: [{ month: '2026-10', value: 172495 }, { month: '2026-11', value: 170566 }, { month: '2026-12', value: 167902 }, { month: '2027-01', value: 166535 }],
      2025: [{ month: '2026-10', value: 158633 }, { month: '2026-11', value: 156358 }, { month: '2026-12', value: 153715 }, { month: '2027-01', value: 152187 }],
    },
  },
  'denza-b5-gl': {
    slug: 'denza-b5-gl', brandId: 263, modelId: 12106,
    fipeCode: '306002-0', fipeModelName: 'B5 GL 4WD', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 351510 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 410215 },
    older: [],
    history: [{ month: '2026-10', value: 361067 }, { month: '2026-11', value: 357817 }, { month: '2026-12', value: 355276 }, { month: '2027-01', value: 351510 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 405000 }, { month: '2026-11', value: 405000 }, { month: '2026-12', value: 405000 }, { month: '2027-01', value: 410215 }],
    },
  },
  'denza-b5-gs': {
    slug: 'denza-b5-gs', brandId: 263, modelId: 12107,
    fipeCode: '306001-2', fipeModelName: 'B5 GS 4WD', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 434266 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 402011 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 497545 },
    older: [],
    history: [{ month: '2026-10', value: 424184 }, { month: '2026-11', value: 425092 }, { month: '2026-12', value: 419581 }, { month: '2027-01', value: 434266 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 450780 }, { month: '2026-11', value: 451137 }, { month: '2026-12', value: 470100 }, { month: '2027-01', value: 497545 }],
      2026: [{ month: '2026-10', value: 394748 }, { month: '2026-11', value: 391195 }, { month: '2026-12', value: 388417 }, { month: '2027-01', value: 402011 }],
    },
  },
  'ford-maverick-hybrid-lariat': {
    slug: 'ford-maverick-hybrid-lariat', brandId: 22, modelId: 11775,
    fipeCode: '003518-1', fipeModelName: 'Maverick Lariat Hybrid 2.5 AWD Aut.', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-6', value: 208550 },
    previous: { modelYear: 2025, anoId: '2025-6', value: 194052 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 229733 },
    older: [],
    history: [{ month: '2026-10', value: 220792 }, { month: '2026-11', value: 214628 }, { month: '2026-12', value: 208485 }, { month: '2027-01', value: 208550 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 239454 }, { month: '2026-11', value: 232244 }, { month: '2026-12', value: 230719 }, { month: '2027-01', value: 229733 }],
      2025: [{ month: '2026-10', value: 199052 }, { month: '2026-11', value: 192085 }, { month: '2026-12', value: 198807 }, { month: '2027-01', value: 194052 }],
    },
  },
  'gac-aion-ut-elite': {
    slug: 'gac-aion-ut-elite', brandId: 254, modelId: 12009,
    fipeCode: '304012-7', fipeModelName: 'AION UT Elite (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 139503 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 161793 },
    older: [],
    history: [{ month: '2026-10', value: 143297 }, { month: '2026-11', value: 142007 }, { month: '2026-12', value: 140998 }, { month: '2027-01', value: 139503 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 159990 }, { month: '2026-11', value: 159990 }, { month: '2026-12', value: 159990 }, { month: '2027-01', value: 161793 }],
    },
  },
  'gac-aion-ut-premium': {
    slug: 'gac-aion-ut-premium', brandId: 254, modelId: 12010,
    fipeCode: '304011-9', fipeModelName: 'AION UT Premium (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 123405 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 141693 },
    older: [],
    history: [{ month: '2026-10', value: 126761 }, { month: '2026-11', value: 125620 }, { month: '2026-12', value: 124728 }, { month: '2027-01', value: 123405 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 139990 }, { month: '2026-11', value: 139990 }, { month: '2026-12', value: 139990 }, { month: '2027-01', value: 141693 }],
    },
  },
  'gac-gs4-elite': {
    slug: 'gac-gs4-elite', brandId: 254, modelId: 11495,
    fipeCode: '304003-8', fipeModelName: 'GS4 Elite (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 181611 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 168176 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 208255 },
    older: [],
    history: [{ month: '2026-10', value: 186549 }, { month: '2026-11', value: 184870 }, { month: '2026-12', value: 183557 }, { month: '2027-01', value: 181611 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 199990 }, { month: '2026-11', value: 194990 }, { month: '2026-12', value: 196656 }, { month: '2027-01', value: 208255 }],
      2026: [{ month: '2026-10', value: 176902 }, { month: '2026-11', value: 173887 }, { month: '2026-12', value: 168947 }, { month: '2027-01', value: 168176 }],
    },
  },
  'gac-gs4-premium': {
    slug: 'gac-gs4-premium', brandId: 254, modelId: 11496,
    fipeCode: '304001-1', fipeModelName: 'GS4 Premium (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 168662 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 152679 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 191990 },
    older: [],
    history: [{ month: '2026-10', value: 173248 }, { month: '2026-11', value: 171688 }, { month: '2026-12', value: 170469 }, { month: '2027-01', value: 168662 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 186490 }, { month: '2026-11', value: 184656 }, { month: '2026-12', value: 191990 }, { month: '2027-01', value: 191990 }],
      2026: [{ month: '2026-10', value: 156135 }, { month: '2026-11', value: 155126 }, { month: '2026-12', value: 149200 }, { month: '2027-01', value: 152679 }],
    },
  },
  'geely-ex5-em-i-max': {
    slug: 'geely-ex5-em-i-max', brandId: 199, modelId: 11947,
    fipeCode: '088008-6', fipeModelName: 'EX5 EM-i MAX', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 205322 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 199200 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 214997 },
    older: [],
    history: [{ month: '2027-01', value: 205322 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 215297 }, { month: '2026-11', value: 211490 }, { month: '2026-12', value: 211823 }, { month: '2027-01', value: 214997 }],
      2026: [{ month: '2026-10', value: 205317 }, { month: '2026-11', value: 201015 }, { month: '2026-12', value: 202151 }, { month: '2027-01', value: 199200 }],
    },
  },
  'geely-ex5-em-i-pro': {
    slug: 'geely-ex5-em-i-pro', brandId: 199, modelId: 11948,
    fipeCode: '088007-8', fipeModelName: 'EX5 EM-i PRO', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 179393 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 170759 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 194993 },
    older: [],
    history: [{ month: '2027-01', value: 179393 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 191442 }, { month: '2026-11', value: 191490 }, { month: '2026-12', value: 189305 }, { month: '2027-01', value: 194993 }],
      2026: [{ month: '2026-10', value: 180357 }, { month: '2026-11', value: 178733 }, { month: '2026-12', value: 164985 }, { month: '2027-01', value: 170759 }],
    },
  },
  'geely-ex5-em-i-ultra': {
    slug: 'geely-ex5-em-i-ultra', brandId: 199, modelId: 11949,
    fipeCode: '088009-4', fipeModelName: 'EX5 EM-i ULTRA', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 223675 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 216424 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 239995 },
    older: [],
    history: [{ month: '2027-01', value: 223675 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 234990 }, { month: '2026-11', value: 235138 }, { month: '2026-12', value: 235525 }, { month: '2027-01', value: 239995 }],
      2026: [{ month: '2026-10', value: 219525 }, { month: '2026-11', value: 220682 }, { month: '2026-12', value: 219065 }, { month: '2027-01', value: 216424 }],
    },
  },
  'geely-ex5-max': {
    slug: 'geely-ex5-max', brandId: 199, modelId: 11536,
    fipeCode: '088004-3', fipeModelName: 'EX5 MAX (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-4', value: 198557 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 226728 },
    older: [],
    history: [{ month: '2026-10', value: 203837 }, { month: '2026-11', value: 197080 }, { month: '2026-12', value: 202491 }, { month: '2027-01', value: 198557 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 224337 }, { month: '2026-11', value: 226292 }, { month: '2026-12', value: 226617 }, { month: '2027-01', value: 226728 }],
    },
  },
  'geely-ex5-pro': {
    slug: 'geely-ex5-pro', brandId: 199, modelId: 11537,
    fipeCode: '088003-5', fipeModelName: 'EX5 PRO (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-4', value: 170996 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 199035 },
    older: [],
    history: [{ month: '2026-10', value: 163500 }, { month: '2026-11', value: 157777 }, { month: '2026-12', value: 165214 }, { month: '2027-01', value: 170996 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 192410 }, { month: '2026-11', value: 188650 }, { month: '2026-12', value: 197800 }, { month: '2027-01', value: 199035 }],
    },
  },
  'chevrolet-spark-euv': {
    slug: 'chevrolet-spark-euv', brandId: 23, modelId: 11621,
    fipeCode: '004560-8', fipeModelName: 'SPARK EUV ACTIV', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 138700 },
    previous: { modelYear: 2026, anoId: '2026-4', value: 129991 },
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 151581 },
    older: [{ modelYear: 2025, anoId: '2025-4', value: 125499 }],
    history: [{ month: '2026-11', value: 144069 }, { month: '2026-12', value: 139026 }, { month: '2027-01', value: 138700 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 151927 }, { month: '2026-11', value: 156938 }, { month: '2026-12', value: 150230 }, { month: '2027-01', value: 151581 }],
      2026: [{ month: '2026-10', value: 137349 }, { month: '2026-11', value: 134261 }, { month: '2026-12', value: 133191 }, { month: '2027-01', value: 129991 }],
      2025: [{ month: '2026-10', value: 128913 }, { month: '2026-11', value: 127752 }, { month: '2026-12', value: 126844 }, { month: '2027-01', value: 125499 }],
    },
  },
  'gwm-haval-h6-hev-one': {
    slug: 'gwm-haval-h6-hev-one', brandId: 240, modelId: 11725,
    fipeCode: '096010-1', fipeModelName: 'Haval H6 ONE 1.5 (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 188299 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 205049 },
    older: [{ modelYear: 2025, anoId: '2025-6', value: 170639 }],
    history: [{ month: '2026-10', value: 184898 }, { month: '2026-11', value: 183233 }, { month: '2026-12', value: 181932 }, { month: '2027-01', value: 188299 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 199540 }, { month: '2026-11', value: 199540 }, { month: '2026-12', value: 201697 }, { month: '2027-01', value: 205049 }],
      2025: [{ month: '2026-10', value: 175648 }, { month: '2026-11', value: 174769 }, { month: '2026-12', value: 169038 }, { month: '2027-01', value: 170639 }],
    },
  },
  'gwm-haval-h6-gt': {
    slug: 'gwm-haval-h6-gt', brandId: 240, modelId: 11724,
    fipeCode: '096003-9', fipeModelName: 'Haval H6 GT 1.5 AWD (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 296399 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 279053 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 324336 },
    older: [{ modelYear: 2025, anoId: '2025-6', value: 217610 }, { modelYear: 2024, anoId: '2024-6', value: 199685 }, { modelYear: 2023, anoId: '2023-6', value: 191020 }],
    history: [{ month: '2026-10', value: 300055 }, { month: '2026-11', value: 297354 }, { month: '2026-12', value: 300603 }, { month: '2027-01', value: 296399 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 322054 }, { month: '2026-11', value: 326000 }, { month: '2026-12', value: 323423 }, { month: '2027-01', value: 324336 }],
      2026: [{ month: '2026-10', value: 284355 }, { month: '2026-11', value: 286780 }, { month: '2026-12', value: 277255 }, { month: '2027-01', value: 279053 }],
      2025: [{ month: '2026-10', value: 236560 }, { month: '2026-11', value: 233036 }, { month: '2026-12', value: 224879 }, { month: '2027-01', value: 217610 }],
      2024: [{ month: '2026-10', value: 209722 }, { month: '2026-11', value: 205920 }, { month: '2026-12', value: 199789 }, { month: '2027-01', value: 199685 }],
      2023: [{ month: '2026-10', value: 201929 }, { month: '2026-11', value: 200111 }, { month: '2026-12', value: 191482 }, { month: '2027-01', value: 191020 }],
    },
  },
  'gwm-haval-h7-phev': {
    slug: 'gwm-haval-h7-phev', brandId: 240, modelId: 12273,
    fipeCode: '096022-5', fipeModelName: 'Haval H7 1.5 AWD', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 241201 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 268585 },
    older: [],
    history: [{ month: '2026-11', value: 232254 }, { month: '2026-12', value: 232254 }, { month: '2027-01', value: 241201 }],
    historyByYear: {
      32000: [{ month: '2026-11', value: 261047 }, { month: '2026-12', value: 261047 }, { month: '2027-01', value: 268585 }],
    },
  },
  'gwm-ora-5': {
    slug: 'gwm-ora-5', brandId: 240, modelId: 12027,
    fipeCode: '096018-7', fipeModelName: 'Ora 5 BEV58', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 142510 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 166560 },
    older: [],
    history: [{ month: '2026-10', value: 142088 }, { month: '2026-11', value: 140809 }, { month: '2026-12', value: 139809 }, { month: '2027-01', value: 142510 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 163900 }, { month: '2026-11', value: 162318 }, { month: '2026-12', value: 165900 }, { month: '2027-01', value: 166560 }],
    },
  },
  'jaecoo-jaecoo-5-comfort': {
    slug: 'jaecoo-jaecoo-5-comfort', brandId: 251, modelId: 12265,
    fipeCode: '303004-0', fipeModelName: '5 Comfort 1.5 TB 16v Aut 5p', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 144088 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 157408 },
    older: [],
    history: [{ month: '2026-11', value: 145632 }, { month: '2026-12', value: 145632 }, { month: '2027-01', value: 144088 }],
    historyByYear: {
      32000: [{ month: '2026-11', value: 159993 }, { month: '2026-12', value: 159993 }, { month: '2027-01', value: 157408 }],
    },
  },
  'jaecoo-jaecoo-5-prestige': {
    slug: 'jaecoo-jaecoo-5-prestige', brandId: 251, modelId: 12266,
    fipeCode: '303005-9', fipeModelName: '5 Prestige1.5 TB 16v Aut 5p', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 167764 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 182299 },
    older: [],
    history: [{ month: '2026-11', value: 169562 }, { month: '2026-12', value: 169562 }, { month: '2027-01', value: 167764 }],
    historyByYear: {
      32000: [{ month: '2026-11', value: 184992 }, { month: '2026-12', value: 184992 }, { month: '2027-01', value: 182299 }],
    },
  },
  'jaecoo-jaecoo-7-prestige': {
    slug: 'jaecoo-jaecoo-7-prestige', brandId: 251, modelId: 11453,
    fipeCode: '303002-4', fipeModelName: '7 Prestige1.5 TB 16v Aut (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 227973 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 205586 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 250376 },
    older: [],
    history: [{ month: '2026-10', value: 227258 }, { month: '2026-11', value: 235212 }, { month: '2026-12', value: 233011 }, { month: '2027-01', value: 227973 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 253644 }, { month: '2026-11', value: 253036 }, { month: '2026-12', value: 256440 }, { month: '2027-01', value: 250376 }],
      2026: [{ month: '2026-10', value: 211159 }, { month: '2026-11', value: 207801 }, { month: '2026-12', value: 206029 }, { month: '2027-01', value: 205586 }],
    },
  },
  'jetour-t2-advance': {
    slug: 'jetour-t2-advance', brandId: 264, modelId: 12287,
    fipeCode: '307003-4', fipeModelName: 'T2 Advance 1.5 TB 16V Aut. 5p', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 260196 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 253366 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 289900 },
    older: [],
    history: [{ month: '2026-10', value: 269606 }, { month: '2026-11', value: 267179 }, { month: '2026-12', value: 265282 }, { month: '2027-01', value: 260196 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 288240 }, { month: '2026-11', value: 289900 }, { month: '2026-12', value: 286100 }, { month: '2027-01', value: 289900 }],
      2026: [{ month: '2026-10', value: 261441 }, { month: '2026-11', value: 259088 }, { month: '2026-12', value: 258649 }, { month: '2027-01', value: 253366 }],
    },
  },
  'jetour-t2-premium': {
    slug: 'jetour-t2-premium', brandId: 264, modelId: 12288,
    fipeCode: '307004-2', fipeModelName: 'T2 Premium 1.5 TB 16V Aut. 5p', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 279767 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 260575 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 300806 },
    older: [],
    history: [{ month: '2026-10', value: 284069 }, { month: '2026-11', value: 281154 }, { month: '2026-12', value: 277936 }, { month: '2027-01', value: 279767 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 303648 }, { month: '2026-11', value: 300290 }, { month: '2026-12', value: 299897 }, { month: '2027-01', value: 300806 }],
      2026: [{ month: '2026-10', value: 270385 }, { month: '2026-11', value: 267951 }, { month: '2026-12', value: 266048 }, { month: '2027-01', value: 260575 }],
    },
  },
  'jetour-t2-4x4': {
    slug: 'jetour-t2-4x4', brandId: 264, modelId: 12289,
    fipeCode: '307007-7', fipeModelName: 'T2 Premium 1.5 TB 16V XWD Aut. 5p', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 326895 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 347396 },
    older: [],
    history: [{ month: '2026-10', value: 320868 }, { month: '2026-11', value: 317980 }, { month: '2026-12', value: 329109 }, { month: '2027-01', value: 326895 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 349584 }, { month: '2026-11', value: 349481 }, { month: '2026-12', value: 352539 }, { month: '2027-01', value: 347396 }],
    },
  },
  'leapmotor-b10-bev': {
    slug: 'leapmotor-b10-bev', brandId: 260, modelId: 11751,
    fipeCode: '305003-3', fipeModelName: 'B10 (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 169359 },
    previous: { modelYear: 2026, anoId: '2026-4', value: 156921 },
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 182195 },
    older: [],
    history: [{ month: '2026-10', value: 166847 }, { month: '2026-11', value: 165345 }, { month: '2026-12', value: 163632 }, { month: '2027-01', value: 169359 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 181285 }, { month: '2026-11', value: 182990 }, { month: '2026-12', value: 183220 }, { month: '2027-01', value: 182195 }],
      2026: [{ month: '2026-10', value: 161189 }, { month: '2026-11', value: 159738 }, { month: '2026-12', value: 158603 }, { month: '2027-01', value: 156921 }],
    },
  },
  'leapmotor-c10-reev': {
    slug: 'leapmotor-c10-reev', brandId: 260, modelId: 11753,
    fipeCode: '305002-5', fipeModelName: 'C10 (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 197300 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 185573 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 216888 },
    older: [],
    history: [{ month: '2026-10', value: 203072 }, { month: '2026-11', value: 201244 }, { month: '2026-12', value: 195427 }, { month: '2027-01', value: 197300 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 218111 }, { month: '2026-11', value: 219990 }, { month: '2026-12', value: 215449 }, { month: '2027-01', value: 216888 }],
      2026: [{ month: '2026-10', value: 192726 }, { month: '2026-11', value: 192846 }, { month: '2026-12', value: 188391 }, { month: '2027-01', value: 185573 }],
    },
  },
  'omoda-omoda-5-shs-h-luxury': {
    slug: 'omoda-omoda-5-shs-h-luxury', brandId: 252, modelId: 11747,
    fipeCode: '302002-9', fipeModelName: '5 Luxury 1.5 TB FWD', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 154584 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 143668 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 166688 },
    older: [],
    history: [{ month: '2026-10', value: 152641 }, { month: '2026-11', value: 154120 }, { month: '2026-12', value: 149357 }, { month: '2027-01', value: 154584 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 163503 }, { month: '2026-11', value: 162984 }, { month: '2026-12', value: 165171 }, { month: '2027-01', value: 166688 }],
      2026: [{ month: '2026-10', value: 147276 }, { month: '2026-11', value: 148802 }, { month: '2026-12', value: 143026 }, { month: '2027-01', value: 143668 }],
    },
  },
  'omoda-omoda-5-shs-h-prestige': {
    slug: 'omoda-omoda-5-shs-h-prestige', brandId: 252, modelId: 11748,
    fipeCode: '302003-7', fipeModelName: '5 Prestige 1.5 TB FWD', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 164837 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 160534 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 185821 },
    older: [],
    history: [{ month: '2026-10', value: 175263 }, { month: '2026-11', value: 173685 }, { month: '2026-12', value: 168188 }, { month: '2027-01', value: 164837 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 184960 }, { month: '2026-11', value: 185561 }, { month: '2026-12', value: 184707 }, { month: '2027-01', value: 185821 }],
      2026: [{ month: '2026-10', value: 168424 }, { month: '2026-11', value: 166992 }, { month: '2026-12', value: 162619 }, { month: '2027-01', value: 160534 }],
    },
  },
  'omoda-omoda-e5-elite': {
    slug: 'omoda-omoda-e5-elite', brandId: 252, modelId: 12314,
    fipeCode: '302006-1', fipeModelName: 'E5 Elite FWD', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 130988 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 158840 },
    older: [],
    history: [{ month: '2026-12', value: 131543 }, { month: '2027-01', value: 130988 }],
    historyByYear: {
      32000: [{ month: '2026-12', value: 149993 }, { month: '2027-01', value: 158840 }],
    },
  },
  'omoda-omoda-e5': {
    slug: 'omoda-omoda-e5', brandId: 252, modelId: 11756,
    fipeCode: '302001-0', fipeModelName: 'E5 FWD (Elétrico)', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 174202 },
    previous: { modelYear: 2026, anoId: '2026-4', value: 168974 },
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 202264 },
    older: [],
    history: [{ month: '2026-11', value: 180521 }, { month: '2026-12', value: 180521 }, { month: '2027-01', value: 174202 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 205366 }, { month: '2026-11', value: 209900 }, { month: '2026-12', value: 209900 }, { month: '2027-01', value: 202264 }],
      2026: [{ month: '2026-10', value: 175733 }, { month: '2026-11', value: 173933 }, { month: '2026-12', value: 170298 }, { month: '2027-01', value: 168974 }],
    },
  },
  'omoda-omoda-e5-prestige': {
    slug: 'omoda-omoda-e5-prestige', brandId: 252, modelId: 12315,
    fipeCode: '302007-0', fipeModelName: 'E5 Prestige FWD', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 155828 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 185990 },
    older: [],
    history: [{ month: '2026-12', value: 157498 }, { month: '2027-01', value: 155828 }],
    historyByYear: {
      32000: [{ month: '2026-12', value: 179998 }, { month: '2027-01', value: 185990 }],
    },
  },
  'toyota-corolla-altis-hybrid': {
    slug: 'toyota-corolla-altis-hybrid', brandId: 56, modelId: 9985,
    fipeCode: '002183-0', fipeModelName: 'Corolla Altis Prem. 1.8 Aut. (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-6', value: 171975 },
    previous: { modelYear: 2025, anoId: '2025-6', value: 164787 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 203373 },
    older: [{ modelYear: 2024, anoId: '2024-6', value: 148796 }, { modelYear: 2023, anoId: '2023-6', value: 139022 }, { modelYear: 2022, anoId: '2022-6', value: 127945 }, { modelYear: 2021, anoId: '2021-6', value: 122501 }, { modelYear: 2020, anoId: '2020-6', value: 119513 }],
    history: [{ month: '2026-10', value: 183838 }, { month: '2026-11', value: 178890 }, { month: '2026-12', value: 177440 }, { month: '2027-01', value: 171975 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 205002 }, { month: '2026-11', value: 207861 }, { month: '2026-12', value: 206628 }, { month: '2027-01', value: 203373 }],
      2025: [{ month: '2026-10', value: 174336 }, { month: '2026-11', value: 172766 }, { month: '2026-12', value: 169128 }, { month: '2027-01', value: 164787 }],
      2024: [{ month: '2026-10', value: 158418 }, { month: '2026-11', value: 156099 }, { month: '2026-12', value: 154193 }, { month: '2027-01', value: 148796 }],
      2023: [{ month: '2026-10', value: 139274 }, { month: '2026-11', value: 139968 }, { month: '2026-12', value: 136774 }, { month: '2027-01', value: 139022 }],
      2022: [{ month: '2026-10', value: 131296 }, { month: '2026-11', value: 129802 }, { month: '2026-12', value: 127841 }, { month: '2027-01', value: 127945 }],
      2021: [{ month: '2026-10', value: 126502 }, { month: '2026-11', value: 124890 }, { month: '2026-12', value: 123817 }, { month: '2027-01', value: 122501 }],
      2020: [{ month: '2026-10', value: 120787 }, { month: '2026-11', value: 121843 }, { month: '2026-12', value: 120797 }, { month: '2027-01', value: 119513 }],
    },
  },
  'toyota-corolla-gli-hybrid': {
    slug: 'toyota-corolla-gli-hybrid', brandId: 56, modelId: 11635,
    fipeCode: '002222-5', fipeModelName: 'Corolla GLi 1.8 16V Aut.', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-6', value: 151776 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 180046 },
    older: [],
    history: [{ month: '2026-10', value: 158991 }, { month: '2026-11', value: 156899 }, { month: '2026-12', value: 156858 }, { month: '2027-01', value: 151776 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 183188 }, { month: '2026-11', value: 183630 }, { month: '2026-12', value: 181586 }, { month: '2027-01', value: 180046 }],
    },
  },
  'toyota-rav4-s-hybrid': {
    slug: 'toyota-rav4-s-hybrid', brandId: 56, modelId: 11998,
    fipeCode: '002179-2', fipeModelName: 'RAV4 2.5 S 4x4 Aut.', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-6', value: 272274 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 308185 },
    older: [{ modelYear: 2020, anoId: '2020-6', value: 143556 }, { modelYear: 2019, anoId: '2019-6', value: 133468 }],
    history: [{ month: '2026-10', value: 288058 }, { month: '2026-11', value: 285465 }, { month: '2026-12', value: 278541 }, { month: '2027-01', value: 272274 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 316459 }, { month: '2026-11', value: 318296 }, { month: '2026-12', value: 305632 }, { month: '2027-01', value: 308185 }],
      2020: [{ month: '2026-10', value: 153908 }, { month: '2026-11', value: 153792 }, { month: '2026-12', value: 148409 }, { month: '2027-01', value: 143556 }],
      2019: [{ month: '2026-10', value: 139198 }, { month: '2026-11', value: 137396 }, { month: '2026-12', value: 133901 }, { month: '2027-01', value: 133468 }],
    },
  },
  'toyota-rav4-sx-hybrid': {
    slug: 'toyota-rav4-sx-hybrid', brandId: 56, modelId: 11999,
    fipeCode: '002180-6', fipeModelName: 'RAV4 2.5 SX 4x4 Aut.', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-6', value: 308035 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 350051 },
    older: [{ modelYear: 2020, anoId: '2020-6', value: 153976 }, { modelYear: 2019, anoId: '2019-6', value: 143783 }],
    history: [{ month: '2026-10', value: 316411 }, { month: '2026-11', value: 313563 }, { month: '2026-12', value: 311336 }, { month: '2027-01', value: 308035 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 347913 }, { month: '2026-11', value: 350389 }, { month: '2026-12', value: 350505 }, { month: '2027-01', value: 350051 }],
      2020: [{ month: '2026-10', value: 159758 }, { month: '2026-11', value: 154166 }, { month: '2026-12', value: 159561 }, { month: '2027-01', value: 153976 }],
      2019: [{ month: '2026-10', value: 150855 }, { month: '2026-11', value: 147396 }, { month: '2026-12', value: 143561 }, { month: '2027-01', value: 143783 }],
    },
  },
  'toyota-yaris-cross-xrx-hybrid': {
    slug: 'toyota-yaris-cross-xrx-hybrid', brandId: 56, modelId: 11858,
    fipeCode: '002226-8', fipeModelName: 'YARIS Cross XRX 1.5 16V 5p Aut. (Híbrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-6', value: 171449 },
    previous: { modelYear: 2026, anoId: '2026-6', value: 163342 },
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 179450 },
    older: [],
    history: [{ month: '2026-10', value: 182076 }, { month: '2026-11', value: 180437 }, { month: '2026-12', value: 176030 }, { month: '2027-01', value: 171449 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 191659 }, { month: '2026-11', value: 190230 }, { month: '2026-12', value: 184843 }, { month: '2027-01', value: 179450 }],
      2026: [{ month: '2026-10', value: 176644 }, { month: '2026-11', value: 170956 }, { month: '2026-12', value: 166931 }, { month: '2027-01', value: 163342 }],
    },
  },
  'hyundai-kona-hybrid': {
    slug: 'hyundai-kona-hybrid', brandId: 26, modelId: 11503,
    fipeCode: '015254-4', fipeModelName: 'KONA Signature GDI 1.6 16V Aut (Hibrido)', fuel: 'Híbrido',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2026, anoId: '2026-6', value: 176619 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-6', value: 224041 },
    older: [],
    history: [{ month: '2026-10', value: 181586 }, { month: '2026-11', value: 180062 }, { month: '2026-12', value: 177148 }, { month: '2027-01', value: 176619 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 225490 }, { month: '2026-11', value: 225020 }, { month: '2026-12', value: 222716 }, { month: '2027-01', value: 224041 }],
    },
  },
  'mg-motor-mg4-urban-comfort': {
    slug: 'mg-motor-mg4-urban-comfort', brandId: 167, modelId: 12101,
    fipeCode: '076010-2', fipeModelName: '4 Urban Comfort 43', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 114505 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 137644 },
    older: [],
    history: [{ month: '2026-10', value: 117619 }, { month: '2026-11', value: 116560 }, { month: '2026-12', value: 115732 }, { month: '2027-01', value: 114505 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 134572 }, { month: '2026-11', value: 139181 }, { month: '2026-12', value: 138711 }, { month: '2027-01', value: 137644 }],
    },
  },
  'mg-motor-mg4-urban-luxury': {
    slug: 'mg-motor-mg4-urban-luxury', brandId: 167, modelId: 12102,
    fipeCode: '076009-9', fipeModelName: '4 Urban Luxury 43', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 129424 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 147975 },
    older: [],
    history: [{ month: '2026-10', value: 127087 }, { month: '2026-11', value: 125943 }, { month: '2026-12', value: 125048 }, { month: '2027-01', value: 129424 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 143740 }, { month: '2026-11', value: 145990 }, { month: '2026-12', value: 144990 }, { month: '2027-01', value: 147975 }],
    },
  },
  'mg-motor-mg4-urban-luxury-54kwh': {
    slug: 'mg-motor-mg4-urban-luxury-54kwh', brandId: 167, modelId: 12103,
    fipeCode: '076011-0', fipeModelName: '4 Urban Luxury 54', fuel: 'Elétrico',
    referenceMonth: REFERENCE_MONTH,
    current: { modelYear: 2027, anoId: '2027-4', value: 131696 },
    previous: null,
    zeroKm: { modelYear: 32000, anoId: '32000-4', value: 154990 },
    older: [],
    history: [{ month: '2026-10', value: 135277 }, { month: '2026-11', value: 134059 }, { month: '2026-12', value: 133107 }, { month: '2027-01', value: 131696 }],
    historyByYear: {
      32000: [{ month: '2026-10', value: 153740 }, { month: '2026-11', value: 154990 }, { month: '2026-12', value: 154990 }, { month: '2027-01', value: 154990 }],
    },
  },
};
