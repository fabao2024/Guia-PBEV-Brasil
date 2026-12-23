import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BestSellerScope, Car } from '../types';
import { BEST_SELLERS_REFERENCE, bestSellerEntry } from '../constants/bestSellers';
import { isCarNew } from '../constants';
import { getPriceDelta } from '../constants/priceHistory';
import { toSlug } from '../utils/slug';
import { getCarImageDimensions, resolveCarImageSrcSet, resolveCarImageUrl } from '../utils/imageUrl';
import { powertrainOf, primaryCarMetric } from '../utils/powertrain';
import { Check, ImageOff, Heart } from 'lucide-react';

interface CarCardProps {
  car: Car;
  onClick: () => void;
  isSelectedForCompare: boolean;
  onToggleCompare: (e: React.MouseEvent) => void;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent) => void;
  /** Recorte ativo do filtro Mais Vendidos; selo no topo só quando ativo. */
  bestSellersScope?: BestSellerScope | null;
  /** Linha com foto lateral no celular; cartão normal nas telas maiores. */
  compact?: boolean;
}

const CarCard: React.FC<CarCardProps> = ({
  car, onClick, isSelectedForCompare, onToggleCompare, isFavorite, onToggleFavorite,
  bestSellersScope = null, compact = false,
}) => {
  const { t, i18n } = useTranslation();
  const [hasError, setHasError] = useState(false);

  const isNew = isCarNew(car);
  const priceDelta = getPriceDelta(car.model, car.price);
  const powertrain = powertrainOf(car);
  const primaryMetric = primaryCarMetric(car);

  const carSlug = useMemo(() => toSlug(car.brand, car.model), [car.brand, car.model]);
  // Selo de mais vendido: só com o filtro ativo, posição+emplacamentos
  // do recorte ativo (geral ou por propulsão). O número é da
  // família/modelo (todas as versões), rotulado como tal no selo.
  const bestSeller = bestSellersScope ? bestSellerEntry(carSlug, bestSellersScope) : null;
  const bestSellerLocale = i18n?.language?.startsWith('en') ? 'en-US' : 'pt-BR';
  const bestSellerReference = bestSellerLocale === 'en-US'
    ? BEST_SELLERS_REFERENCE.replace('nov', 'Nov')
    : BEST_SELLERS_REFERENCE;
  // Ex.: marca Jaecoo, modelo "Jaecoo 7": não repetir a marca.
  const displayName = car.model.toLowerCase().startsWith(car.brand.toLowerCase()) ? car.model : `${car.brand} ${car.model}`;

  const imgSrc = resolveCarImageUrl(car.img, 800);
  const imgSrcSet = resolveCarImageSrcSet(car.img);
  const imageDimensions = getCarImageDimensions(car.img);

  return (
    <article
      onClick={onClick}
      className={`relative h-full cursor-pointer overflow-hidden rounded-2xl border bg-pbev-panel transition-colors hover:border-pbev-cyan/50 ${compact ? 'grid grid-cols-[9rem_minmax(0,1fr)] gap-3 p-3 sm:flex sm:flex-col sm:gap-0 sm:p-0' : 'flex flex-col'} ${
        isSelectedForCompare ? 'border-pbev-cyan' : 'border-transparent'
      }`}
    >
      <div className={`relative shrink-0 overflow-hidden bg-[#dbe6f0] aspect-[16/9] w-full ${compact ? 'self-start rounded-lg sm:rounded-none' : ''}`}>
        {hasError ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
            <ImageOff className="h-7 w-7 text-slate-500" aria-hidden="true" />
            <span className="text-xs font-semibold text-slate-600">{t('card.unavailable')}</span>
          </div>
        ) : (
          <img
            src={imgSrc}
            srcSet={imgSrcSet}
            sizes={imgSrcSet ? '(min-width: 1536px) 310px, (min-width: 1280px) 340px, (min-width: 640px) 46vw, 92vw' : undefined}
            width={imageDimensions?.width}
            height={imageDimensions?.height}
            decoding="async"
            alt={`${car.brand} ${car.model}`}
            loading="lazy"
            onError={() => setHasError(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </div>

      <button
        type="button"
        onClick={onToggleFavorite}
        aria-label={isFavorite ? t('card.removeFavorite') : t('card.addFavorite')}
        aria-pressed={isFavorite}
        className={`absolute right-2 flex h-11 w-11 items-center justify-center rounded-full bg-pbev-bg/75 text-white transition-colors hover:bg-pbev-bg ${compact ? 'bottom-3 sm:bottom-auto sm:top-2' : 'top-2'}`}
      >
        <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current text-[#fca5a5]' : ''}`} aria-hidden="true" />
      </button>

      <div className={`min-w-0 flex-1 flex-col gap-2.5 ${compact ? 'contents sm:flex sm:p-4' : 'flex p-4'}`}>
      <div className={`flex min-w-0 flex-col ${compact ? 'gap-1.5 sm:gap-2.5' : 'gap-2.5'}`}>
        {bestSeller && (
          <span
            title={t('card.bestSellerBadgeTitle', { model: bestSeller.model })}
            className="self-start rounded-lg bg-pbev-yellow/15 px-2.5 py-1 text-xs font-semibold leading-snug text-pbev-yellow"
          >
            {t('card.bestSellerBadge', {
              model: bestSeller.model,
              position: bestSeller.position,
              registrations: bestSeller.registrations.toLocaleString(bestSellerLocale),
              reference: bestSellerReference,
            })}
          </span>
        )}
        <div>
          <h3 aria-label={car.model} className="text-[17px] font-bold leading-snug text-pbev-text">{displayName}</h3>
          <p className="mt-0.5 text-sm text-pbev-muted">
            {t(`home.short${powertrain[0]}${powertrain.slice(1).toLowerCase()}`)} · {t(`categories.${car.cat}`)}
          </p>
        </div>
        {(car.discontinued || isNew) && (
          <div className="flex flex-wrap gap-1.5">
            {car.discontinued && (
              <span className="rounded-md bg-pbev-red/15 px-2 py-0.5 text-xs font-semibold text-[#fca5a5]">{t('card.discontinued')}</span>
            )}
            {isNew && (
              <span className="rounded-md bg-pbev-yellow/15 px-2 py-0.5 text-xs font-semibold text-pbev-yellow">{t('card.newBadge', 'Novidade')}</span>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="flex flex-wrap items-baseline gap-x-2 text-lg font-bold text-pbev-cyan-strong">
            R$ {car.price.toLocaleString('pt-BR')}
            {priceDelta !== null && (
              <span
                className={`text-xs font-semibold ${priceDelta < 0 ? 'text-pbev-green' : 'text-pbev-orange'}`}
                title={priceDelta < 0 ? t('card.priceDown', 'Preço reduziu') : t('card.priceUp', 'Preço aumentou')}
              >
                {priceDelta < 0 ? '↓' : '↑'} R$ {Math.abs(priceDelta).toLocaleString('pt-BR')}
              </span>
            )}
          </p>
          <p className="text-sm text-pbev-muted">
            <strong className="font-bold text-pbev-text">{primaryMetric.value.toLocaleString(bestSellerLocale)} {primaryMetric.unit}</strong> <span>{primaryMetric.label}</span>
          </p>
        </div>
      </div>
        <div className={`mt-auto flex gap-2 ${compact ? 'col-span-2 pr-11 sm:pr-0 sm:pt-1' : 'pt-1'}`}>
          <button
            type="button"
            aria-label={t('card.viewDetails', { brand: car.brand, model: car.model })}
            onClick={event => { event.stopPropagation(); onClick(); }}
            className="min-h-11 min-w-0 flex-1 rounded-[10px] bg-[#14263a] px-1 text-sm font-semibold text-pbev-text transition-colors hover:bg-[#1c3550]"
          >
            {t('card.open')}
          </button>
          <button
            type="button"
            onClick={onToggleCompare}
            aria-label={isSelectedForCompare ? t('card.removeCompare') : t('card.compare')}
            aria-pressed={isSelectedForCompare}
            className={`flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-[10px] border px-1 text-sm font-semibold transition-colors ${
              isSelectedForCompare
                ? 'border-pbev-cyan bg-pbev-cyan text-black'
                : 'border-white/20 text-pbev-text hover:border-pbev-cyan/60'
            }`}
          >
            {isSelectedForCompare && <Check className="h-4 w-4" aria-hidden="true" />}
            {t('card.compare')}
          </button>
        </div>
      </div>
    </article>
  );
};

export default CarCard;
