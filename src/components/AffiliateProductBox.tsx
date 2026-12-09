import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PlugZap, ArrowUpRight, Wrench } from 'lucide-react';
import type { Car } from '../types';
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
 * Família Fe-yr-ee (Feyree, VEDO/KINGSTER): mesmo hardware OEM sob rótulos
 * diferentes — o box mostra no máximo um deles por modelo (shortlist
 * revisada §2). A seleção abaixo nunca coloca dois deles juntos: cada faixa
 * de AC tem um único slot de portátil, com lista de prioridade própria.
 */
export const FE_YR_EE_IDS = ['feyree-portatil-35kw', 'feyree-portatil-76kw', 'vedo-portatil-76kw'];

/** Primeiro da lista de prioridade que já tem link de afiliado. */
function firstWithUrl(ids: string[]): ProductAffiliateLink | undefined {
  return ids
    .map((id) => PRODUCT_AFFILIATE_LINKS.find((product) => product.id === id))
    .find((product): product is ProductAffiliateLink => Boolean(product?.url));
}

/** 2–3 produtos para a ficha do veículo, conforme o carregador AC onboard. */
export function selectProductsForCar(car: Car): ProductAffiliateLink[] {
  const byId = (id: string) =>
    PRODUCT_AFFILIATE_LINKS.find((product) => product.id === id);
  const ac = car.chargeAC ?? 0;
  // Portátil 7 kW: o mais vendido (VIGOMOT, só no ML) quando já tiver link;
  // antes disso, o TAYNIU (Amazon). Sem link em nenhum dos dois, exibe o
  // TAYNIU como "Em breve" — o box nunca fica vazio antes dos links existirem.
  // Portátil de entrada: Feyree 3,5 kW quando tiver link, senão MF Power 3,5 kW.
  const portable =
    ac >= 7
      ? firstWithUrl(['vigomot-portatil-7kw', 'tayniu-portatil-7kw']) ??
        byId('tayniu-portatil-7kw')
      : firstWithUrl(['feyree-portatil-35kw', 'mfpower-portatil-35kw']) ??
        byId('mfpower-portatil-35kw');
  const wallbox = ac >= 7 ? byId('mfpower-wallbox-7kw') : undefined;
  const v2l = byId('v2l-evsplugs');
  return [portable, wallbox, v2l].filter(
    (product): product is ProductAffiliateLink => product !== undefined,
  );
}

interface AffiliateProductItemProps {
  product: ProductAffiliateLink;
  vehicle: string;
  placement: AffiliatePlacement;
  onInstallRequest?: () => void;
}

/**
 * Um item da shortlist de afiliados. Sem botão de compra enquanto url === ''.
 * Foto do produto (imageUrl, imagem do SiteStripe da Amazon) quando houver;
 * sem ela, o layout só-texto é mantido — nenhum <img> é renderizado.
 * Wallbox fixo SEMPRE acompanha o CTA de instalação — nunca o link sozinho.
 */
export function AffiliateProductItem({
  product,
  vehicle,
  placement,
  onInstallRequest,
}: AffiliateProductItemProps) {
  const { t } = useTranslation();
  const buyUrl = buildAffiliateUrl(product);
  const canShowInstallCta = Boolean(onInstallRequest) || LEAD_CAPTURE_ENABLED;
  // Regra aprovada: sem CTA de instalação disponível, o wallbox fixo não
  // exibe nem o botão de compra.
  const showBuyButton = Boolean(buyUrl) && (!product.fixedWallbox || canShowInstallCta);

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
            width={72}
            height={72}
            className="w-[72px] h-[72px] shrink-0 rounded-lg object-contain bg-white"
          />
        ) : null}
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
      <p className="text-center text-[11px] leading-relaxed m-0" style={{ color: 'rgba(255,255,255,0.35)' }}>
        {t('details.affiliateDisclosure', AFFILIATE_DISCLOSURE)}
      </p>
    </section>
  );
}
