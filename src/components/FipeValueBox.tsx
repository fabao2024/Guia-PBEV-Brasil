import { useTranslation } from 'react-i18next';
import { Car } from '../types';
import { FIPE_REFERENCE_LABEL, FIPE_SOURCE_LABEL } from '../constants/fipeValues';
import {
  fipeObservedAnnualDepreciation,
  fipeRetention,
  fipeVsCatalogPct,
  getFipeEntry,
} from '../utils/fipe';
import FipeHistoryChart from './FipeHistoryChart';

/**
 * Bloco FIPE da ficha: só renderiza quando a versão tem correspondência
 * inequívoca na Tabela FIPE (src/constants/fipeValues.ts). Sem dado,
 * retorna null e a ficha fica idêntica à atual.
 */
export default function FipeValueBox({ car }: { car: Car }) {
  const { t, i18n } = useTranslation();
  const entry = getFipeEntry(car);
  if (!entry) return null;

  const locale = i18n?.language?.startsWith('en') ? 'en-US' : 'pt-BR';
  const money = (value: number) => `R$ ${value.toLocaleString(locale)}`;
  const pct = (value: number, digits = 1) =>
    `${value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;

  const vsCatalog = fipeVsCatalogPct(entry, car.price);
  const retention = fipeRetention(entry);
  const observedRate = fipeObservedAnnualDepreciation(entry);

  const rows: { label: string; value: string; detail?: string }[] = [
    {
      label: t('fipe.currentYear', { year: entry.current.modelYear }),
      value: money(entry.current.value),
      detail: vsCatalog !== null
        ? t('fipe.vsCatalog', { pct: `${vsCatalog > 0 ? '+' : ''}${pct(vsCatalog)}` })
        : undefined,
    },
    {
      label: t('fipe.zeroKm'),
      value: money(entry.zeroKm.value),
    },
  ];
  if (entry.previous && retention !== null && observedRate !== null) {
    rows.push({
      label: t('fipe.previousYear', { year: entry.previous.modelYear }),
      value: money(entry.previous.value),
      detail: t('fipe.retention', {
        retention: pct(retention * 100),
        rate: pct(observedRate * 100),
      }),
    });
  }

  return (
    <section className="mb-10" aria-labelledby="car-fipe">
      <h2 id="car-fipe" className="label-eyebrow mb-3">
        {t('fipe.title', { reference: FIPE_REFERENCE_LABEL })}
      </h2>
      <div className="rounded-pbev border border-pbev-border bg-pbev-panel px-4 py-3">
        <dl>
          {rows.map(row => (
            <div
              key={row.label}
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-pbev-border py-2.5 last:border-b-0"
            >
              <dt className="text-sm text-pbev-muted">{row.label}</dt>
              <dd className="text-right">
                <span className="text-base font-bold text-pbev-cyan-soft">{row.value}</span>
                {row.detail && (
                  <span className="block text-xs text-pbev-muted">{row.detail}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <FipeHistoryChart history={entry.history} />
        {retention === null && (
          <p className="mt-2 text-xs leading-relaxed text-pbev-muted">
            {t('fipe.noPreviousYear')}
          </p>
        )}
        <p className="mt-2 text-xs leading-relaxed text-pbev-faint">
          {t('fipe.source', { source: FIPE_SOURCE_LABEL, code: entry.fipeCode })}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-pbev-faint">
          <a
            href="https://veiculos.fipe.org.br/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-pbev-cyan-soft underline decoration-pbev-border underline-offset-4 transition-colors hover:text-pbev-text"
          >
            {t('fipe.officialLink')}
          </a>{' '}
          — {t('fipe.officialLinkHint', { code: entry.fipeCode })}
        </p>
      </div>
    </section>
  );
}
