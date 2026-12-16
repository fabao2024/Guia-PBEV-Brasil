import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BestSellerScope, Car } from '../types';
import { BEST_SELLERS_REFERENCE, bestSellerEntry } from '../constants/bestSellers';
import { BRAND_URLS, isCarNew, CAR_DB } from '../constants';
import { getPriceDelta } from '../constants/priceHistory';
import { toSlug } from '../utils/slug';
import { comparePath } from '../utils/comparePairs';
import { getCarImageDimensions, resolveCarImageSrcSet, resolveCarImageUrl } from '../utils/imageUrl';
import { powertrainOf, primaryCarMetric, combinedRangeOf } from '../utils/powertrain';
import { powerLabelKey } from '../utils/power';
import { Check, ImageOff, Heart, BatteryCharging, Fuel, Scale, ArrowUpRight } from 'lucide-react';

interface CarCardProps {
  car: Car;
  onClick: () => void;
  isSelectedForCompare: boolean;
  onToggleCompare: (e: React.MouseEvent) => void;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent) => void;
  /** Recorte ativo do filtro Mais Vendidos; selo no topo só quando ativo. */
  bestSellersScope?: BestSellerScope | null;
}

// Tração com rótulo compreensível (sigla + explicação), via i18n.
const TRACTION_LABEL_KEY: Record<string, string> = {
  AWD: 'card.tractionAWD',
  RWD: 'card.tractionRWD',
  FWD: 'card.tractionFWD',
};
const TRACTION_FALLBACK: Record<string, string> = {
  AWD: 'Integral (AWD)',
  RWD: 'Traseira (RWD)',
  FWD: 'Dianteira (FWD)',
};

const CarCard: React.FC<CarCardProps> = ({
  car, onClick, isSelectedForCompare, onToggleCompare, isFavorite, onToggleFavorite,
  bestSellersScope = null,
}) => {
  const { t, i18n } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const isNew = isCarNew(car);
  const priceDelta = getPriceDelta(car.model, car.price);
  const powertrain = powertrainOf(car);
  const primaryMetric = primaryCarMetric(car);
  const rangePercent = primaryMetric.progressValue;
  const combinedRange = combinedRangeOf(car);

  const carSlug = useMemo(() => toSlug(car.brand, car.model), [car.brand, car.model]);
  // Selo de mais vendido: só com o filtro ativo, posição+emplacamentos
  // do recorte ativo (geral ou por propulsão). O número é da
  // família/modelo (todas as versões), rotulado como tal no selo.
  const bestSeller = bestSellersScope ? bestSellerEntry(carSlug, bestSellersScope) : null;
  const bestSellerLocale = i18n?.language?.startsWith('en') ? 'en-US' : 'pt-BR';
  const bestSellerReference = bestSellerLocale === 'en-US'
    ? BEST_SELLERS_REFERENCE.replace('nov', 'Nov')
    : BEST_SELLERS_REFERENCE;
  const topSimilar = useMemo(() => {
    return CAR_DB
      .filter(c => c.cat === car.cat && toSlug(c.brand, c.model) !== carSlug)
      .sort((a, b) => Math.abs(a.price - car.price) - Math.abs(b.price - car.price))[0];
  }, [car.cat, car.price, carSlug]);

  const brandUrl = car.url ?? BRAND_URLS[car.brand] ?? `https://www.google.com/search?q=${encodeURIComponent(car.brand + ' Brasil')}`;
  const estimatedPower = car.power ?? Math.round(car.price / 3000);

  const imgSrc = resolveCarImageUrl(car.img, 800);
  const imgSrcSet = resolveCarImageSrcSet(car.img);
  const imageDimensions = getCarImageDimensions(car.img);

  return (
    <article
      onClick={onClick}
      className={`relative flex flex-col h-full cursor-pointer overflow-hidden rounded-pbev-lg border bg-pbev-panel transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-pbev-cyan/40 ${
        isSelectedForCompare
          ? 'border-pbev-cyan shadow-[0_0_0_1px_var(--color-pbev-cyan),0_16px_48px_rgba(0,180,255,0.18)]'
          : 'border-pbev-border shadow-[0_8px_40px_rgba(0,0,0,0.55)]'
      }`}
    >
      {/* ── FOTO: painel claro uniforme (aspecto fixo) ──
          As fotos do catálogo misturam estúdio branco e externas; o painel
          claro arredondado com object-contain uniformiza a grade sem
          distorcer nem cortar o carro. */}
      {bestSeller && (
        <div className="px-2.5 pt-2.5 sm:px-3 sm:pt-3">
          <span
            title={t('card.bestSellerBadgeTitle', { model: bestSeller.model })}
            className="inline-flex items-center gap-1 rounded-full border border-pbev-yellow/50 bg-pbev-yellow/15 px-2.5 py-1 text-xs font-bold leading-snug text-pbev-yellow"
          >
            {t('card.bestSellerBadge', {
              model: bestSeller.model,
              position: bestSeller.position,
              registrations: bestSeller.registrations.toLocaleString(bestSellerLocale),
              reference: bestSellerReference,
            })}
          </span>
        </div>
      )}
      <div className={bestSeller ? 'px-2.5 pt-2 sm:px-3' : 'p-2.5 pb-0 sm:p-3 sm:pb-0'}>
        <div className="relative aspect-[16/10] overflow-hidden rounded-pbev bg-[linear-gradient(160deg,#f2f6fa_0%,#dbe6f0_55%,#c3d3e2_100%)]">
          {isLoading && !hasError && (
            <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-pbev-cyan/25 border-t-pbev-cyan" />
            </div>
          )}
          {hasError ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-4">
              <ImageOff className="h-7 w-7 text-slate-400" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-500">{t('card.unavailable')}</span>
            </div>
          ) : (
            <img
              src={imgSrc}
              srcSet={imgSrcSet}
              sizes={imgSrcSet ? '(min-width: 1536px) calc((min(100vw, 1600px) - 456px) / 4), (min-width: 1280px) calc((100vw - 432px) / 3), (min-width: 768px) calc((100vw - 408px) / 2), (min-width: 640px) calc((100vw - 56px) / 2), calc((100vw - 44px) / 2)' : undefined}
              width={imageDimensions?.width}
              height={imageDimensions?.height}
              decoding="async"
              alt={`${car.brand} ${car.model}`}
              loading="lazy"
              onLoad={() => setIsLoading(false)}
              onError={() => { setHasError(true); setIsLoading(false); }}
              className={`absolute inset-0 h-full w-full object-contain p-3 transition-opacity duration-500 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
            />
          )}
        </div>
      </div>

      {/* ── DADOS ── */}
      <div className="flex flex-1 flex-col gap-2.5 px-3.5 pb-3.5 pt-3 sm:px-4 sm:pb-4">
        {/* Marca + categoria + propulsão explicada */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-pbev-cyan-soft">{car.brand}</span>
          <span className="rounded-full border border-pbev-border px-2 py-0.5 text-xs font-semibold text-pbev-muted">
            {t(`categories.${car.cat}`)}
          </span>
          <span className="rounded-full border border-pbev-cyan/30 bg-pbev-cyan/10 px-2 py-0.5 text-xs font-semibold text-pbev-cyan-soft">
            {t(`powertrain.${powertrain.toLowerCase()}`, powertrain)}
          </span>
        </div>

        {/* Badges de status (cores semânticas), em fluxo normal */}
        {(car.discontinued || isNew) && (
          <div className="flex flex-wrap gap-1.5">
            {car.discontinued && (
              <span className="rounded-md border border-pbev-red/50 bg-pbev-red/15 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-[#fca5a5]">
                {t('card.discontinued')}
              </span>
            )}
            {isNew && (
              <span className="rounded-md border border-pbev-yellow/50 bg-pbev-yellow/15 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-pbev-yellow">
                {t('card.newBadge', 'Novidade')}
              </span>
            )}
          </div>
        )}

        {/* Modelo (1º na hierarquia) */}
        <h2 aria-label={car.model} className="font-display text-lg font-bold leading-tight tracking-tight text-pbev-text sm:text-xl">
          <button
            type="button"
            aria-label={t('card.viewDetails', { brand: car.brand, model: car.model })}
            className="min-h-11 w-full rounded text-left focus-visible:outline-2 focus-visible:outline-pbev-cyan"
            onClick={event => { event.stopPropagation(); onClick(); }}
          >
            {car.model}
          </button>
        </h2>

        {/* Preço (2º na hierarquia) */}
        <div className="-mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-display text-xl font-bold leading-none tracking-tight text-pbev-cyan-strong sm:text-2xl">
            R$ {car.price.toLocaleString('pt-BR')}
          </span>
          {priceDelta !== null && (
            <span
              className={`rounded-full border px-1.5 py-0.5 text-xs font-bold leading-none ${
                priceDelta < 0
                  ? 'border-pbev-green/40 bg-pbev-green/10 text-pbev-green'
                  : 'border-pbev-orange/40 bg-pbev-orange/10 text-pbev-orange'
              }`}
              title={priceDelta < 0 ? t('card.priceDown', 'Preço reduziu') : t('card.priceUp', 'Preço aumentou')}
            >
              {priceDelta < 0 ? '↓' : '↑'} R$ {Math.abs(priceDelta).toLocaleString('pt-BR')}
            </span>
          )}
        </div>

        {/* Autonomia/consumo (3º) com barra */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold uppercase leading-tight tracking-[0.06em] text-pbev-faint">
              {powertrain === 'HEV'
                ? <Fuel className="h-3.5 w-3.5" aria-hidden="true" />
                : <BatteryCharging className="h-3.5 w-3.5" aria-hidden="true" />}
              {primaryMetric.label}
            </span>
            <span className="shrink-0 font-display text-base font-bold leading-none text-pbev-text">
              {primaryMetric.value}
              <span className="ml-1 text-xs font-normal text-pbev-muted">{primaryMetric.unit}</span>
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,rgba(0,180,255,0.45),var(--color-pbev-cyan))]"
              style={{ width: `${rangePercent}%` }}
            />
          </div>
          {combinedRange && (
            <p className="mt-1.5 text-xs text-pbev-muted">
              {t('card.combinedRange', 'Autonomia total combinada')}:{' '}
              <strong className="text-pbev-text">{combinedRange} km</strong>
            </p>
          )}
        </div>

        {/* Potência + tração explicada */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="min-w-0 rounded-pbev-sm border border-pbev-border bg-white/[0.03] px-2 py-2 sm:px-3">
            <div className="mb-0.5 text-xs font-semibold uppercase leading-tight tracking-[0.04em] text-pbev-faint">
              {t(powerLabelKey(car))}
            </div>
            <div className="font-display text-base font-bold leading-none text-pbev-text">
              {estimatedPower}
              <span className="ml-1 text-xs font-normal text-pbev-muted">cv</span>
            </div>
          </div>
          {car.traction ? (
            <div className="min-w-0 rounded-pbev-sm border border-pbev-border bg-white/[0.03] px-2 py-2 sm:px-3">
              <div className="mb-0.5 text-xs font-semibold uppercase leading-tight tracking-[0.04em] text-pbev-faint">
                {t('card.traction')}
              </div>
              <div className="text-sm font-bold leading-tight text-pbev-text">
                {t(TRACTION_LABEL_KEY[car.traction] ?? 'card.traction', TRACTION_FALLBACK[car.traction] ?? car.traction)}
              </div>
            </div>
          ) : (
            <div className="min-w-0 rounded-pbev-sm border border-pbev-border bg-white/[0.03] px-2 py-2 sm:px-3">
              <div className="mb-0.5 text-xs font-semibold uppercase leading-tight tracking-[0.04em] text-pbev-faint">
                {t('card.traction')}
              </div>
              <div className="text-sm font-bold leading-tight text-pbev-muted">—</div>
            </div>
          )}
        </div>

        {/* Ações: comparar / favoritar + fabricante (secundária) */}
        <div className="mt-auto flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleCompare}
            aria-label={isSelectedForCompare ? t('card.removeCompare') : t('card.compare')}
            aria-pressed={isSelectedForCompare}
            className={`flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-pbev-sm border px-1 text-sm font-bold transition-colors ${
              isSelectedForCompare
                ? 'border-pbev-cyan bg-pbev-cyan text-black'
                : 'border-pbev-cyan/40 bg-pbev-cyan/10 text-pbev-cyan-soft hover:bg-pbev-cyan/20'
            }`}
          >
            {isSelectedForCompare
              ? <Check className="h-4 w-4" aria-hidden="true" />
              : <Scale className="h-4 w-4" aria-hidden="true" />}
            {isSelectedForCompare ? t('details.comparing', 'Comparando') : t('card.compare')}
          </button>
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? t('card.removeFavorite') : t('card.addFavorite')}
            aria-pressed={isFavorite}
            className={`flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-pbev-sm border px-2.5 text-sm font-bold transition-colors ${
              isFavorite
                ? 'border-pbev-red/50 bg-pbev-red/10 text-[#fca5a5]'
                : 'border-pbev-border bg-white/[0.03] text-pbev-muted hover:text-pbev-text'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
            <span className="hidden sm:inline">{t('details.addFavorite', 'Favoritar')}</span>
          </button>
        </div>
        <a
          href={brandUrl}
          aria-label={t('card.manufacturerLink', { brand: car.brand, model: car.model })}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="inline-flex min-h-11 items-center gap-1 self-start text-sm font-semibold text-pbev-muted underline decoration-pbev-border underline-offset-4 transition-colors hover:text-pbev-cyan-soft"
        >
          {t('card.buyBtn')}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        {/* Comparar com o rival mais próximo */}
        {topSimilar && (
          <div onClick={e => e.stopPropagation()}>
            <Link
              to={comparePath(car, topSimilar)}
              className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-pbev-sm border border-pbev-border px-2 py-2 text-center text-sm font-semibold text-pbev-muted transition-colors hover:border-pbev-cyan/40 hover:text-pbev-cyan-soft"
            >
              <Scale className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t('card.compareWith', {
                rival: `${topSimilar.brand} ${topSimilar.model}`,
                defaultValue: `Comparar com ${topSimilar.brand} ${topSimilar.model}`,
              })}
            </Link>
          </div>
        )}
      </div>
    </article>
  );
};

export default CarCard;
