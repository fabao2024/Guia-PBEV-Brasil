import { useTranslation } from 'react-i18next';
import { Car, powertrainOf } from '../types';
import {
  BEST_SELLERS_ACCUMULATED_REFERENCE,
  BEST_SELLERS_REFERENCE,
  bestSellerMarketInfo,
} from '../constants/bestSellers';
import { toSlug } from '../utils/slug';

/**
 * Linha MERCADO da ficha (logo acima do bloco FIPE; sem FIPE, no mesmo
 * lugar relativo, após o IPVA): só para modelos nos rankings ABVE de
 * mais vendidos — posição geral quando o modelo está nela, senão a
 * posição no recorte da propulsão, rotulada. Posição e emplacamentos
 * são da família/modelo (todas as versões somadas), nunca da versão
 * da ficha — o rótulo diz isso explicitamente. Sem dado, retorna null.
 */
export default function MarketSalesBox({ car }: { car: Car }) {
  const { t, i18n } = useTranslation();
  const info = bestSellerMarketInfo(toSlug(car.brand, car.model), powertrainOf(car));
  if (!info) return null;

  const isEn = i18n?.language?.startsWith('en');
  const locale = isEn ? 'en-US' : 'pt-BR';
  const num = (value: number) => value.toLocaleString(locale);
  const monthRef = isEn ? BEST_SELLERS_REFERENCE.replace('nov', 'Nov') : BEST_SELLERS_REFERENCE;
  const accumulatedRef = isEn
    ? BEST_SELLERS_ACCUMULATED_REFERENCE.replace('jan', 'Jan').replace('nov', 'Nov')
    : BEST_SELLERS_ACCUMULATED_REFERENCE;

  const positionLabel = info.scope === 'geral'
    ? t('market.generalPosition', { position: info.entry.position })
    : t('market.powertrainPosition', {
        position: info.entry.position,
        powertrain: t(`powertrain.${info.scope.toLowerCase()}`, info.scope),
      });

  return (
    <section className="mb-10" aria-labelledby="car-market">
      <h2 id="car-market" className="label-eyebrow mb-3">
        {t('market.title')}
      </h2>
      <div className="rounded-pbev border border-pbev-border bg-pbev-panel px-4 py-3">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-pbev-muted">
          <span className="font-semibold text-pbev-text">
            {t('market.familyLabel', { model: info.entry.model })}
          </span>
          <strong className="text-base font-bold text-pbev-text">{positionLabel}</strong>
          <span aria-hidden="true">·</span>
          <span>
            {t('market.registrations', {
              registrations: num(info.entry.registrations),
              reference: monthRef,
            })}
          </span>
          {info.accumulated !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {t('market.accumulated', {
                  accumulated: num(info.accumulated),
                  reference: accumulatedRef,
                })}
              </span>
            </>
          )}
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-pbev-faint">
          {t('market.source')}
        </p>
      </div>
    </section>
  );
}
