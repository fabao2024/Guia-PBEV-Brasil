import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PlugZap, CarFront, ArrowUpRight, ArrowRight, Wrench } from 'lucide-react';
import AffiliateProductFigure from './AffiliateProductFigure';
import type { Car } from '../types';
import { powertrainOf } from '../types';
import {
  AFFILIATE_COMPATIVEL_CAVEAT,
  AFFILIATE_DISCLOSURE,
  AFFILIATE_NIVEL_LABELS,
  CHARGING_SP_PORTABLE_NOTICE,
  CHARGING_SP_SOURCES,
  CHARGING_SP_WALLBOX_NOTICE,
  type AffiliateNivel,
  type ProductAffiliateLink,
} from '../constants';
import { LEAD_CAPTURE_ENABLED } from '../config/leadCapture';
import { track } from '../utils/analytics';
import { carSlug } from '../utils/comparePairs';
import {
  buildAffiliateUrl,
  selectProductsForCar,
} from '../utils/affiliateSelection';

// A regra de seleção mora em src/utils/affiliateSelection.ts (módulo puro,
// reusado pela exportação de contexto do consultor no build). Re-exportada
// aqui para manter os imports existentes da ficha/comparação/testes.
export {
  AFFILIATE_UTM,
  FE_YR_EE_IDS,
  applyAffiliateNivelRules,
  sortByAffiliateNivel,
  MODEL_ACCESSORY_PRODUCTS,
  V2L_PRODUCT_COMPATIBILITY,
  V2L_SUPPORTED_MODELS,
  buildAffiliateUrl,
  modelAccessoriesForCar,
  selectProductsForCar,
  supportsV2L,
  v2lProductForCar,
} from '../utils/affiliateSelection';

export type AffiliatePlacement = 'vehicle-page' | 'accessories' | 'compare';

/**
 * Selo de nível (regra de dois níveis, 14/12/2026) junto ao produto:
 * Recomendado = selo forte (ciano sólido, texto preto); Compatível =
 * contorno ciano sem preenchimento — promessa menor, visual menor.
 */
export function AffiliateNivelBadge({ nivel }: { nivel: AffiliateNivel }) {
  const { t } = useTranslation();
  const label =
    nivel === 'recomendado'
      ? t('accessories.nivelRecomendado', AFFILIATE_NIVEL_LABELS.recomendado)
      : t('accessories.nivelCompativel', AFFILIATE_NIVEL_LABELS.compativel);
  return (
    <span
      data-affiliate-nivel={nivel}
      className={
        nivel === 'recomendado'
          ? 'inline-flex w-fit items-center rounded-full bg-pbev-cyan px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-black'
          : 'inline-flex w-fit items-center rounded-full border border-pbev-cyan/50 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-pbev-cyan-soft'
      }
    >
      {label}
    </span>
  );
}

/**
 * Ressalva única por box/seção quando há produto Compatível (texto exato
 * aprovado em 14/12/2026). O selo de afiliado continua onde já estava.
 */
export function AffiliateCompativelCaveat({ className = '' }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <p className={`m-0 text-xs leading-relaxed text-pbev-faint ${className}`}>
      {t('accessories.nivelCompativelCaveat', AFFILIATE_COMPATIVEL_CAVEAT)}
    </p>
  );
}


/**
 * Aviso paulista de recarga (19/12/2026): portátil em tomada comum é
 * para casa unifamiliar, não garagem de prédio (IT 41); wallbox em vaga
 * privativa tem base na Lei estadual SP 18.403/2026, junto ao CTA de
 * instalação. Escopo São Paulo, fontes oficiais citadas.
 */
export function ChargingSpNotice({ showPortable, showWallbox, className = '' }: {
  showPortable: boolean;
  showWallbox: boolean;
  className?: string;
}) {
  if (!showPortable && !showWallbox) return null;
  return (
    <div data-charging-sp-notice className={`rounded-pbev border border-amber-400/30 bg-amber-400/[0.06] px-3 py-2.5 text-xs leading-relaxed text-pbev-muted ${className}`}>
      {showPortable && <p className="m-0">{CHARGING_SP_PORTABLE_NOTICE}</p>}
      {showWallbox && <p className="m-0 mt-1.5">{CHARGING_SP_WALLBOX_NOTICE}</p>}
      <p className="m-0 mt-1.5 text-pbev-faint">
        Fontes (SP):{' '}
        {CHARGING_SP_SOURCES.map((src, i) => (
          <span key={src.url}>
            {i > 0 && ' · '}
            <a href={src.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-pbev-cyan-soft underline-offset-2 hover:underline">{src.label}</a>
          </span>
        ))}
        . Informação geral, não é recomendação jurídica para o seu caso.
      </p>
    </div>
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
        <AffiliateNivelBadge nivel={product.nivel} />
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
          <AffiliateNivelBadge nivel={product.nivel} />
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
   * de um carro com o outro; na ficha, o padrão é "Para carregar em casa"
   * (plug-in) ou "Acessórios sob medida para o seu modelo" (HEV, sem
   * recarga — o título nunca sugere carregamento para HEV).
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
  if (products.length === 0) return null;
  const vehicle = `${car.brand} ${car.model}`;
  const isHev = powertrainOf(car) === 'HEV';
  const boxTitle =
    title ??
    (isHev
      ? t('details.customAccessoriesBoxTitle', 'Acessórios sob medida para o seu modelo')
      : t('details.chargingBoxTitle', 'Para carregar em casa'));
  const BoxIcon = isHev ? CarFront : PlugZap;

  return (
    <section
      aria-label={boxTitle}
      className="flex w-full flex-col gap-3 rounded-pbev-lg border border-pbev-cyan/25 bg-pbev-cyan/[0.04] p-4"
    >
      <h2 className="label-eyebrow m-0 flex items-center gap-2">
        <BoxIcon className="h-4 w-4" aria-hidden="true" />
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
      <ChargingSpNotice
        showPortable={products.some((product) => product.category === 'carregador-portatil')}
        showWallbox={products.some((product) => product.fixedWallbox)}
      />
      {/*
        Âncora simples (não <Link>): o box também é testado sem
        contexto de Router.
      */}
      <a
        href={`/acessorios/?carro=${carSlug(car)}`}
        className="flex min-h-11 items-center justify-center gap-1.5 text-sm font-bold text-pbev-cyan-soft no-underline transition-colors hover:text-pbev-text"
      >
        {t('accessories.viewAll', 'Ver todos os acessórios')}
        <ArrowRight className="w-3.5 h-3.5" />
      </a>
      {products.some((product) => product.nivel === 'compativel') && (
        <AffiliateCompativelCaveat className="text-center" />
      )}
      <p className="m-0 text-center text-xs leading-relaxed text-pbev-faint">
        {t('details.affiliateDisclosure', AFFILIATE_DISCLOSURE)}
      </p>
    </section>
  );
}
