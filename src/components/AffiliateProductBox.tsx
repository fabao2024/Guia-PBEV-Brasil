import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PlugZap, ArrowUpRight, ArrowRight, Wrench } from 'lucide-react';
import AffiliateProductFigure from './AffiliateProductFigure';
import type { Car } from '../types';
import { powertrainOf } from '../types';
import { toSlug } from '../utils/slug';
import {
  AFFILIATE_DISCLOSURE,
  PRODUCT_AFFILIATE_LINKS,
  type ProductAffiliateLink,
} from '../constants';
import { LEAD_CAPTURE_ENABLED } from '../config/leadCapture';
import { track } from '../utils/analytics';

export type AffiliatePlacement = 'vehicle-page' | 'accessories' | 'compare';

export const AFFILIATE_UTM =
  'utm_source=guiapbev&utm_medium=referral&utm_campaign=affiliate';

/** Monta o URL do afiliado com UTM, preservando query params existentes. */
export function buildAffiliateUrl(product: ProductAffiliateLink): string {
  if (!product.url) return '';
  const separator = product.url.includes('?') ? '&' : '?';
  return `${product.url}${separator}${AFFILIATE_UTM}&utm_content=${encodeURIComponent(product.id)}`;
}

/**
 * Família Fe-yr-ee (VEDO/KINGSTER e o genérico 7 kW): mesmo hardware OEM
 * sob rótulos diferentes — o box mostra no máximo um deles por modelo
 * (shortlist revisada §2). O genérico (ASIN B0H4PYNWK8) é plausivelmente o
 * mesmo hardware; mantido na família por precaução. A seleção abaixo nunca
 * coloca dois deles juntos: cada faixa de AC tem um único slot de portátil,
 * com lista de prioridade própria.
 */
/**
 * Família Fe-yr-ee (VEDO/KINGSTER e o genérico 7 kW): mesmo hardware OEM
 * sob rótulos diferentes — o box mostra no máximo um deles por modelo
 * (shortlist revisada §2). O genérico (ASIN B0H4PYNWK8) é plausivelmente o
 * mesmo hardware; mantido na família por precaução. A seleção abaixo nunca
 * coloca dois deles juntos: cada faixa de AC tem um único slot de portátil,
 * com lista de prioridade própria.
 */
export const FE_YR_EE_IDS = ['vedo-portatil-35kw', 'generico-portatil-7kw', 'vedo-portatil-76kw'];

/**
 * Modelos com suporte a V2L (Vehicle-to-Load), por slug (toSlug de
 * brand+model). O catálogo não tem campo v2l — a lista é curada em duas
 * fontes: 31 modelos confirmados no campo `features` do catálogo e o
 * restante verificado em fontes externas em 09/12/2026 (MG4/MGS5 com V2L
 * de série, Dolphin Mini/Dolphin com V2L, EX5, Ora 5 BEV45/BEV58
 * (Ora 03 NÃO tem V2L — correção de Fabio em 11/12/2026), adaptador
 * oficial Leapmotor para C10/B10) e GAC Aion UT Premium/Elite, Aion Y
 * Elite e BAIC Arcfox T1 Pro/Max (imprensa de lançamento; escopo de
 * entrada aprovado por Fabio em 12/12/2026). Na dúvida, o modelo fica
 * FORA — o box
 * nunca recomenda V2L para um carro sem suporte confirmado.
 */
export const V2L_SUPPORTED_MODELS = new Set<string>([
  // Confirmados no campo `features` do catálogo.
  'gwm-haval-h7-phev',
  'gwm-tank-400-hi4-t',
  'byd-dolphin-plus',
  'omoda-omoda-e5-elite',
  'omoda-omoda-e5-prestige',
  'geely-ex5-em-i-pro',
  'geely-ex5-em-i-max',
  'geely-ex5-em-i-ultra',
  'hyundai-kona-ev',
  'byd-song-pro-gl',
  'byd-song-pro-gs',
  'byd-song-plus-premium',
  'byd-atto-2-gs',
  'denza-b5-gl',
  'denza-b5-gs',
  'denza-d9-ev',
  'byd-sealion-7',
  'volvo-ex90-twin',
  'kia-ev5-land',
  'hyundai-ioniq-5',
  'zeekr-x-flagship',
  'caoa-chery-tiggo-7-pro-phev',
  'caoa-chery-tiggo-8-pro-phev',
  'caoa-chery-tiggo-9-phev',
  'jetour-t2-4x4',
  'byd-seal-awd',
  'byd-tan-ev',
  'kia-ev9-gt-line',
  'farizon-f3e',
  'dfm-box-urban',
  'dfm-vigo-urban-plus',
  // Verificado em fontes externas (09/12/2026): BYD e-Platform 3.0, V2L de
  // série na linha MG, Geely EX5, GWM Ora 5 BEV45/BEV58 (Ora 03 fora:
  // sem V2L — correção de Fabio em 11/12/2026) e adaptador Leapmotor.
  'byd-dolphin-mini-gs',
  'byd-dolphin-mini-gl',
  'byd-dolphin-gs',
  'byd-dolphin-special-edition',
  'byd-han-ev',
  'byd-yuan-plus',
  'byd-yuan-plus-awd',
  'byd-song-plus',
  'byd-shark',
  'mg-motor-mg4-urban-comfort',
  'mg-motor-mg4-urban-luxury',
  'mg-motor-mg4-urban-luxury-54kwh',
  'mg-motor-mg4-comfort',
  'mg-motor-mg4-luxury',
  'mg-motor-mg4-xpower',
  'mg-motor-mgs5-comfort',
  'mg-motor-mgs5-luxury',
  'mg-motor-cyberster',
  'mg-motor-im6-signature',
  'mg-motor-im6-performance-signature',
  'geely-ex5-max',
  'geely-ex5-pro',
  'gwm-ora-5-bev45',
  // Ora 5 BEV58: slug canônico 'gwm-ora-5' preservado em toSlug
  // (src/utils/slug.ts) — não é desencontro com o catálogo.
  'gwm-ora-5',
  'leapmotor-c10-bev',
  'leapmotor-c10-reev',
  'leapmotor-b10-bev',
  'leapmotor-b10-reev',
  'omoda-omoda-e5',
  // Escopo de entrada (12/12/2026): V2L na imprensa de lançamento.
  'gac-aion-ut-premium',
  'gac-aion-ut-elite',
  'gac-aion-y-elite',
  'baic-arcfox-t1-pro',
  'baic-arcfox-t1-max',
]);

/** O modelo tem suporte a V2L confirmado (lista curada — ver acima). */
export function supportsV2L(car: Car): boolean {
  return V2L_SUPPORTED_MODELS.has(toSlug(car.brand, car.model));
}

/**
 * Compatibilidade de cada produto V2L por marca (bug reportado por Fabio
 * em 11/12/2026: o plugue versão Geely aparecia para qualquer carro).
 * Adaptador V2L NÃO é universal — cada versão sinaliza para uma montadora,
 * e a versão errada pode simplesmente não funcionar. Só entra marca com
 * compatibilidade registrada nos dados:
 * - v2l-evsplugs: o anúncio linkado (meli.la/14xrJoP) é a versão Geely; o
 *   próprio anúncio declara incompatibilidade com GWM Ora, BYD King GL,
 *   Volvo, BMW, Omoda, Jaecoo e Leapmotor (pesquisa de 09/12/2026). Sem
 *   registro de compatibilidade com outras marcas, só Geely.
 * - v2l-auxom-4kw: o anúncio linkado (meli.la/1RskXZR) é a versão BYD
 *   (Dolphin). GWM saiu do mapa em 11/12/2026 (decisão de Fabio): a
 *   cobertura Ora/Haval não foi confirmada — evidência fraca/conflitante
 *   (guia diz "BYD e GWM" mas alerta que Ora pede modelo específico;
 *   outra página do produto lista só BYD). Volta só com confirmação.
 *   DENZA entra só no modelo D9 (loja TOP BYD lista o adaptador BYD na
 *   coleção DENZA D9 — pesquisa de 11/12/2026); B5 já traz função e
 *   cabo V2L de série no Brasil (sem item afiliado) e Z9 não tem
 *   confirmação. Universalidade NÃO comprovada — fora do registrado,
 *   não recomenda.
 * Modelo com V2L mas sem produto compatível registrado (MG, Omoda,
 * Leapmotor, Volvo, Kia, Hyundai, CAOA Chery, DENZA B5/Z9, Zeekr
 * etc.) fica SEM item V2L no box — nunca a versão de outra montadora.
 * Compatibilidade pode ser por marca inteira ou por modelo específico
 * (slug) — o caso DENZA D9 é por modelo, não pela marca.
 */
export const V2L_PRODUCT_COMPATIBILITY: Record<
  string,
  {
    brands: readonly string[];
    modelSlugs?: readonly string[];
    /** Nota exibida no box só para estes slugs (substitui a do produto). */
    modelNotes?: Readonly<Record<string, string>>;
  }
> = {
  'v2l-evsplugs': { brands: ['Geely'] },
  'v2l-auxom-4kw': { brands: ['BYD'], modelSlugs: ['denza-d9-ev'] },
  // Decisão de Fabio em 11/12/2026: produto do anúncio meli.la/2xqft93
  // (título declara GWM) só para Ora 5 BEV45/BEV58 — nível de modelo,
  // não GWM inteira (Haval H7 e Tank 400 ficam sem item).
  'v2l-gwm-ora5': { brands: [], modelSlugs: ['gwm-ora-5', 'gwm-ora-5-bev45'] },
  // Aprovado por Fabio em 12/12/2026 após verificar o anúncio CVLITE
  // (MLB7514967710) no Chrome logado dele e gerar o link meli.la/2A9V6mZ:
  // só os 5 modelos do escopo de entrada, nível de modelo — nenhum outro
  // GAC/BAIC. O T1 entrega ~218 V/50 Hz (teste em vídeo): o aviso de
  // 50 Hz aparece só no box do T1, sem afirmar 50 Hz para os GAC.
  'v2l-cvlite-gac-baic': {
    brands: [],
    modelSlugs: [
      'gac-aion-ut-premium',
      'gac-aion-ut-elite',
      'gac-aion-y-elite',
      'baic-arcfox-t1-pro',
      'baic-arcfox-t1-max',
    ],
    modelNotes: {
      'baic-arcfox-t1-pro':
        'Usa a bateria do carro como tomada. Atenção: no Arcfox T1 a saída V2L medida é de ~218 V/50 Hz — aparelhos com motor feitos para 60 Hz podem não funcionar direito; confira antes de comprar.',
      'baic-arcfox-t1-max':
        'Usa a bateria do carro como tomada. Atenção: no Arcfox T1 a saída V2L medida é de ~218 V/50 Hz — aparelhos com motor feitos para 60 Hz podem não funcionar direito; confira antes de comprar.',
    },
  },
};

/**
 * Produto V2L do box: só para modelo com suporte confirmado E produto
 * comprovadamente compatível com a marca/modelo do carro; senão, nenhum
 * item.
 */
export function v2lProductForCar(car: Car): ProductAffiliateLink | undefined {
  if (!supportsV2L(car)) return undefined;
  const slug = toSlug(car.brand, car.model);
  const entry = Object.entries(V2L_PRODUCT_COMPATIBILITY).find(
    ([, compat]) =>
      compat.brands.includes(car.brand) ||
      (compat.modelSlugs?.includes(slug) ?? false),
  );
  if (!entry) return undefined;
  const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === entry[0]);
  if (!product) return undefined;
  const modelNote = entry[1].modelNotes?.[slug];
  return modelNote ? { ...product, note: modelNote } : product;
}

/**
 * Acessórios sob medida por modelo (slug): produto desenhado para um carro
 * específico só aparece na ficha desse carro — nunca em outro modelo, nem
 * da mesma marca/família (piloto aprovado por Fabio em 13/12/2026: tapete
 * bandeja só Dolphin Mini GL/GS; Dolphin e Song Pro ficaram fora por
 * vendas baixas e não recebem item).
 */
export const MODEL_ACCESSORY_PRODUCTS: Readonly<Record<string, readonly string[]>> = {
  'byd-dolphin-mini-gl': ['tapete-dolphin-mini'],
  'byd-dolphin-mini-gs': ['tapete-dolphin-mini'],
};

/** Acessórios sob medida do modelo exato (slug), se houver. */
export function modelAccessoriesForCar(car: Car): ProductAffiliateLink[] {
  const ids = MODEL_ACCESSORY_PRODUCTS[toSlug(car.brand, car.model)] ?? [];
  return ids
    .map((id) => PRODUCT_AFFILIATE_LINKS.find((product) => product.id === id))
    .filter((product): product is ProductAffiliateLink => Boolean(product?.url));
}

/** Primeiro da lista de prioridade que já tem link de afiliado. */
function firstWithUrl(ids: string[]): ProductAffiliateLink | undefined {
  return ids
    .map((id) => PRODUCT_AFFILIATE_LINKS.find((product) => product.id === id))
    .find((product): product is ProductAffiliateLink => Boolean(product?.url));
}

/**
 * 2–3 produtos para a ficha do veículo, conforme a ficha técnica do carro
 * (propulsão + carregador AC onboard) — estratégia revisada por Fabio em
 * 09/12/2026. HEV não tem plugue: sem box. O wallbox acompanha o AC do
 * carro (7,4 / 11 / 22 kW); V2L só para modelos com suporte confirmado
 * E produto compatível com a marca/modelo (ver V2L_PRODUCT_COMPATIBILITY).
 * AC ausente no dado: PHEV/REEV assume 3,5 kW (conservador, a maioria é
 * 3,3 kW); BEV assume a banda de 7 kW (o wallbox 7,4 kW carrega qualquer
 * BEV, só mais devagar que o máximo do carro).
 */
export function selectProductsForCar(car: Car): ProductAffiliateLink[] {
  const byId = (id: string) =>
    PRODUCT_AFFILIATE_LINKS.find((product) => product.id === id);
  const powertrain = powertrainOf(car);
  if (powertrain === 'HEV') return [];
  const ac = car.chargeAC;

  // Portátil 7 kW: o mais vendido (VIGOMOT, só no ML) quando já tiver link;
  // antes disso, o TAYNIU (Amazon). Sem link em nenhum dos dois, exibe o
  // TAYNIU como "Em breve" — o box nunca fica vazio antes dos links existirem.
  // Portátil de entrada: VEDO 3,5 kW (decisão de Fabio em 10/12/2026 —
  // substitui a Feyree 3,5 kW; o MF Power 3,5 kW saiu da shortlist em
  // 10/12/2026 por não ter link Amazon). Sem link, exibe o VEDO como
  // "Em breve" — o box nunca fica vazio.
  const portable7kw =
    firstWithUrl(['vigomot-portatil-7kw', 'tayniu-portatil-7kw']) ??
    byId('tayniu-portatil-7kw');
  const portable35kw =
    firstWithUrl(['vedo-portatil-35kw']) ?? byId('vedo-portatil-35kw');

  let portable: ProductAffiliateLink | undefined;
  let wallbox: ProductAffiliateLink | undefined;
  if (powertrain === 'PHEV' || powertrain === 'REEV') {
    // PHEV/REEV: o onboard limita (3,3 kW típico em tomada 20 A). Wallbox
    // só vale a pena a partir de 7 kW onboard.
    portable = (ac ?? 0) <= 3.7 ? portable35kw : portable7kw;
    wallbox = (ac ?? 0) >= 7 ? byId('mfpower-wallbox-7kw') : undefined;
  } else {
    // BEV: o wallbox acompanha o AC do carro.
    if ((ac ?? 7) <= 3.7) {
      portable = portable35kw;
    } else {
      portable = portable7kw;
      if (ac === undefined || ac < 11) {
        wallbox = byId('mfpower-wallbox-7kw');
      } else if (ac < 22) {
        // 11/11,5 kW: Waybox — o único flexível (7,2 kW mono / 11 kW trifásico).
        wallbox = byId('enelx-waybox-t2');
      } else {
        wallbox = byId('weg-wemob-parking-g2-22kw');
      }
    }
  }
  const v2l = v2lProductForCar(car);
  const modelAccessories = modelAccessoriesForCar(car);
  return [portable, wallbox, v2l, ...modelAccessories].filter(
    (product): product is ProductAffiliateLink => product !== undefined,
  );
}

interface AffiliateProductItemProps {
  product: ProductAffiliateLink;
  vehicle: string;
  placement: AffiliatePlacement;
  onInstallRequest?: () => void;
  /** Miniatura 72×72 no box; visual maior na página /acessorios. */
  figureSize?: 'thumb' | 'large';
  /** 'card': grade de produtos de /acessorios; 'row': box na ficha do carro. */
  variant?: 'row' | 'card';
}

/**
 * Um item da shortlist de afiliados. Sem botão de compra enquanto url === ''.
 * Foto do produto (imageUrl, imagem do SiteStripe da Amazon) quando houver;
 * sem ela, a figura ilustrativa inline (AffiliateProductFigure) — nunca só
 * texto e nunca foto de vendedor/fabricante sem autorização.
 * Wallbox fixo SEMPRE acompanha o CTA de instalação — nunca o link sozinho.
 */
export function AffiliateProductItem({
  product,
  vehicle,
  placement,
  onInstallRequest,
  figureSize = 'thumb',
  variant = 'row',
}: AffiliateProductItemProps) {
  const { t } = useTranslation();
  const buyUrl = buildAffiliateUrl(product);
  const canShowInstallCta = Boolean(onInstallRequest) || LEAD_CAPTURE_ENABLED;
  // Regra aprovada: sem CTA de instalação disponível, o wallbox fixo não
  // exibe nem o botão de compra.
  const showBuyButton = Boolean(buyUrl) && (!product.fixedWallbox || canShowInstallCta);
  const figureClass =
    figureSize === 'large'
      ? 'w-[104px] h-[104px] shrink-0 rounded-lg'
      : 'w-[72px] h-[72px] shrink-0 rounded-lg';

  const buyButton = showBuyButton ? (
    <a
      href={buyUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        track('affiliate_click', {
          product: product.id,
          category: product.category,
          vehicle,
          placement,
        })
      }
      className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-pbev-sm bg-pbev-cyan px-4 py-2.5 text-sm font-black uppercase tracking-wide text-black no-underline transition-colors hover:bg-pbev-cyan-strong"
    >
      {t('accessories.buyNow', 'Comprar')}
      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
    </a>
  ) : (
    <span className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-pbev-sm border border-pbev-border bg-white/[0.03] px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-pbev-faint">
      {t('accessories.comingSoon', 'Em breve')}
    </span>
  );

  // Wallbox fixo SEMPRE junto ao CTA de instalação (regra aprovada).
  const installCta = product.fixedWallbox && canShowInstallCta ? (
    onInstallRequest ? (
      <button
        type="button"
        onClick={onInstallRequest}
        className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-pbev-sm border border-pbev-cyan/40 bg-pbev-cyan/10 px-4 py-2.5 text-sm font-bold text-pbev-cyan-soft transition-colors hover:bg-pbev-cyan/20"
      >
        <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
        {t('details.installCta', 'Solicitar instalação do wallbox')}
      </button>
    ) : (
      <Link
        to="/interesse/?servico=wallbox&origem=affiliate_wallbox"
        className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-pbev-sm border border-pbev-cyan/40 bg-pbev-cyan/10 px-4 py-2.5 text-sm font-bold text-pbev-cyan-soft no-underline transition-colors hover:bg-pbev-cyan/20"
      >
        <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
        {t('details.installCta', 'Solicitar instalação do wallbox')}
      </Link>
    )
  ) : null;

  const figure = product.imageUrl ? (
    <img
      src={product.imageUrl}
      alt={product.name}
      loading="lazy"
      width={figureSize === 'large' ? 104 : 72}
      height={figureSize === 'large' ? 104 : 72}
      className={`${figureClass} object-contain`}
    />
  ) : (
    <AffiliateProductFigure product={product} className={figureClass} />
  );

  if (variant === 'card') {
    return (
      <article className="flex h-full flex-col gap-3 rounded-pbev-lg border border-pbev-border bg-pbev-panel p-3.5 transition-colors hover:border-pbev-cyan/40">
        {/* Miniatura de fundo branco em painel claro arredondado */}
        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-pbev bg-[linear-gradient(160deg,#ffffff_0%,#e8eff6_100%)] p-4">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              className="max-h-full w-full object-contain"
            />
          ) : (
            <AffiliateProductFigure product={product} className="h-full max-h-40 w-auto" />
          )}
        </div>
        <h3 className="m-0 text-base font-bold leading-snug text-pbev-text">{product.name}</h3>
        <p className="m-0 text-sm leading-relaxed text-pbev-muted">{product.note}</p>
        <p className="m-0 mt-auto pt-1">
          <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-pbev-faint">
            {t('accessories.from', 'a partir de')}
          </span>
          <span className="font-display text-2xl font-bold leading-tight text-pbev-cyan-strong">{product.priceRef}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {buyButton}
          {installCta}
        </div>
      </article>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-pbev border border-pbev-border bg-white/[0.02] p-3">
      <div className="flex items-start gap-3">
        <span className="shrink-0 overflow-hidden rounded-pbev-sm bg-[linear-gradient(160deg,#ffffff_0%,#e8eff6_100%)] p-1">
          {figure}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="m-0 text-sm font-semibold leading-snug text-pbev-text">{product.name}</p>
          <p className="m-0 text-base font-bold text-pbev-cyan-strong">
            <span className="text-xs font-semibold uppercase tracking-wide text-pbev-faint">
              {t('accessories.from', 'a partir de')}{' '}
            </span>
            {product.priceRef}
          </p>
          <p className="m-0 text-sm leading-relaxed text-pbev-muted">{product.note}</p>
        </div>
      </div>
      <div className="mt-1 flex flex-wrap gap-2">
        {buyButton}
        {installCta}
      </div>
    </div>
  );
}

interface AffiliateProductBoxProps {
  car: Car;
  placement: AffiliatePlacement;
  /** No modal: abre o LeadCaptureModal direto (mesmo handler do botão wallbox). */
  onInstallRequest?: () => void;
  /**
   * Título do box. Na comparação, cada carro tem o seu box rotulado com o
   * modelo ("Acessórios para <modelo>") para nunca misturar recomendação
   * de um carro com o outro; na ficha, o padrão é "Para carregar em casa".
   */
  title?: string;
}

export default function AffiliateProductBox({
  car,
  placement,
  onInstallRequest,
  title,
}: AffiliateProductBoxProps) {
  const { t } = useTranslation();
  const products = selectProductsForCar(car);
  // HEV não tem plugue: o box não aparece na ficha do veículo.
  if (products.length === 0) return null;
  const vehicle = `${car.brand} ${car.model}`;
  const boxTitle = title ?? t('details.chargingBoxTitle', 'Para carregar em casa');

  return (
    <section
      aria-label={boxTitle}
      className="flex w-full flex-col gap-3 rounded-pbev-lg border border-pbev-cyan/25 bg-pbev-cyan/[0.04] p-4"
    >
      <h2 className="label-eyebrow m-0 flex items-center gap-2">
        <PlugZap className="h-4 w-4" aria-hidden="true" />
        {boxTitle}
      </h2>
      {products.map((product) => (
        <AffiliateProductItem
          key={product.id}
          product={product}
          vehicle={vehicle}
          placement={placement}
          onInstallRequest={onInstallRequest}
        />
      ))}
      {/*
        Âncora simples (não <Link>): o box também é testado sem
        contexto de Router.
      */}
      <a
        href="/acessorios"
        className="flex min-h-11 items-center justify-center gap-1.5 text-sm font-bold text-pbev-cyan-soft no-underline transition-colors hover:text-pbev-text"
      >
        {t('accessories.viewAll', 'Ver todos os acessórios')}
        <ArrowRight className="w-3.5 h-3.5" />
      </a>
      <p className="m-0 text-center text-xs leading-relaxed text-pbev-faint">
        {t('details.affiliateDisclosure', AFFILIATE_DISCLOSURE)}
      </p>
    </section>
  );
}
