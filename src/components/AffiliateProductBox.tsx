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

export type AffiliatePlacement = 'vehicle-page' | 'accessories';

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
 * de série, Dolphin Mini/Dolphin com V2L, EX5, Ora 03/05, adaptador
 * oficial Leapmotor para C10/B10). Na dúvida, o modelo fica FORA — o box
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
  // série na linha MG, Geely EX5, GWM Ora e adaptador oficial Leapmotor.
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
  'gwm-ora-03-skin-bev48',
  'gwm-ora-03-skin-bev58',
  'gwm-ora-03-gt-bev63',
  'gwm-ora-5',
  'leapmotor-c10-bev',
  'leapmotor-c10-reev',
  'leapmotor-b10-bev',
  'leapmotor-b10-reev',
  'omoda-omoda-e5',
]);

/** O modelo tem suporte a V2L confirmado (lista curada — ver acima). */
export function supportsV2L(car: Car): boolean {
  return V2L_SUPPORTED_MODELS.has(toSlug(car.brand, car.model));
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
 * carro (7,4 / 11 / 22 kW); V2L só para modelos com suporte confirmado.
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
  const v2l = supportsV2L(car) ? byId('v2l-evsplugs') : undefined;
  return [portable, wallbox, v2l].filter(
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

  return (
    <div
      className="flex flex-col gap-2 p-3 rounded-xl"
      style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className="flex items-start gap-3">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            width={figureSize === 'large' ? 104 : 72}
            height={figureSize === 'large' ? 104 : 72}
            className={`${figureClass} object-contain bg-white`}
          />
        ) : (
          <AffiliateProductFigure product={product} className={figureClass} />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-white leading-snug m-0">{product.name}</p>
            <p className="text-xs font-bold whitespace-nowrap m-0" style={{ color: '#00e5a0' }}>
              {t('accessories.from', 'a partir de')} {product.priceRef}
            </p>
          </div>
          <p className="text-xs leading-relaxed m-0" style={{ color: 'rgba(255,255,255,0.55)' }}>
            {product.note}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-1">
        {showBuyButton ? (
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
            className="py-2 px-3 rounded-xl transition-all font-bold uppercase tracking-wider text-[11px] flex items-center justify-center gap-1.5 no-underline hover:brightness-110 active:scale-[0.99]"
            style={{
              background: 'rgba(0,229,160,0.07)',
              border: '1px solid rgba(0,229,160,0.25)',
              color: '#00e5a0',
            }}
          >
            {t('accessories.buyNow', 'Comprar')}
            <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
          </a>
        ) : (
          <span
            className="py-2 px-3 rounded-xl font-bold uppercase tracking-wider text-[11px] flex items-center justify-center gap-1.5"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.4)',
            }}
          >
            {t('accessories.comingSoon', 'Em breve')}
          </span>
        )}
        {product.fixedWallbox && canShowInstallCta && (
          onInstallRequest ? (
            <button
              onClick={onInstallRequest}
              className="py-2 px-3 rounded-xl transition-all font-bold uppercase tracking-wider text-[11px] flex items-center justify-center gap-1.5 hover:brightness-110 active:scale-[0.99]"
              style={{
                background: 'linear-gradient(135deg, #006ce5, #00b4ff)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Wrench className="w-3.5 h-3.5" />
              {t('details.installCta', 'Solicitar instalação do wallbox')}
            </button>
          ) : (
            <Link
              to="/interesse/?servico=wallbox&origem=affiliate_wallbox"
              className="py-2 px-3 rounded-xl transition-all font-bold uppercase tracking-wider text-[11px] flex items-center justify-center gap-1.5 no-underline hover:brightness-110 active:scale-[0.99]"
              style={{
                background: 'linear-gradient(135deg, #006ce5, #00b4ff)',
                color: '#fff',
              }}
            >
              <Wrench className="w-3.5 h-3.5" />
              {t('details.installCta', 'Solicitar instalação do wallbox')}
            </Link>
          )
        )}
      </div>
    </div>
  );
}

interface AffiliateProductBoxProps {
  car: Car;
  placement: AffiliatePlacement;
  /** No modal: abre o LeadCaptureModal direto (mesmo handler do botão wallbox). */
  onInstallRequest?: () => void;
}

export default function AffiliateProductBox({
  car,
  placement,
  onInstallRequest,
}: AffiliateProductBoxProps) {
  const { t } = useTranslation();
  const products = selectProductsForCar(car);
  // HEV não tem plugue: o box não aparece na ficha do veículo.
  if (products.length === 0) return null;
  const vehicle = `${car.brand} ${car.model}`;

  return (
    <section
      aria-label={t('details.chargingBoxTitle', 'Para carregar em casa')}
      className="w-full rounded-2xl p-4 flex flex-col gap-3"
      style={{ background: 'rgba(0,229,160,0.04)', border: '1px solid rgba(0,229,160,0.15)' }}
    >
      <h2
        className="text-xs uppercase tracking-widest font-bold flex items-center gap-2 m-0"
        style={{ color: '#00e5a0' }}
      >
        <PlugZap className="w-4 h-4" />
        {t('details.chargingBoxTitle', 'Para carregar em casa')}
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
        Âncora simples (não <Link>): o box também é renderizado dentro do
        CarDetailsModal, que é testado sem contexto de Router.
      */}
      <a
        href="/acessorios"
        className="flex items-center justify-center gap-1.5 text-xs font-bold no-underline hover:brightness-125 transition-all"
        style={{ color: '#00e5a0' }}
      >
        {t('accessories.viewAll', 'Ver todos os acessórios')}
        <ArrowRight className="w-3.5 h-3.5" />
      </a>
      <p className="text-center text-[11px] leading-relaxed m-0" style={{ color: 'rgba(255,255,255,0.35)' }}>
        {t('details.affiliateDisclosure', AFFILIATE_DISCLOSURE)}
      </p>
    </section>
  );
}
