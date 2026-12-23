import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Car } from '../types';
import { FIPE_REFERENCE_LABEL, FIPE_SOURCE_LABEL } from '../constants/fipeValues';
import {
  FipeYearRow,
  FIPE_DEPR_MAX,
  fipeRetention,
  fipeVsCatalogPct,
  fipeYearRows,
  getFipeEntry,
} from '../utils/fipe';
import FipeHistoryChart, { fipeMonthLabel } from './FipeHistoryChart';

/**
 * Bloco FIPE da ficha: só renderiza quando a versão tem correspondência
 * inequívoca na Tabela FIPE (src/constants/fipeValues.ts). Lista o zero km
 * e todos os anos-modelo publicados; a linha escolhida alimenta o gráfico.
 * Sem dado, retorna null.
 */
export default function FipeValueBox({ car }: { car: Car }) {
  const { t, i18n } = useTranslation();
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const entry = getFipeEntry(car);
  if (!entry) return null;

  const locale = i18n?.language?.startsWith('en') ? 'en-US' : 'pt-BR';
  const money = (value: number) => `R$ ${value.toLocaleString(locale)}`;
  const pct = (value: number) =>
    `${value.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  const signed = (value: number) => {
    const rounded = Math.round(value * 10) / 10;
    return `${rounded > 0 ? '+' : ''}${pct(rounded === 0 ? 0 : rounded)}`;
  };
  const tone = (value: number) => {
    const rounded = Math.round(value * 10) / 10;
    if (rounded === 0) return 'text-pbev-muted';
    return rounded > 0 ? 'text-emerald-400' : 'text-red-400';
  };

  const rows = fipeYearRows(entry);
  const labelOf = (row: FipeYearRow) =>
    row.kind === 'zeroKm' ? t('fipe.zeroRow') : t('fipe.yearRow', { year: row.modelYear });
  const selected = rows.find(row => row.modelYear === selectedYear)
    ?? rows.find(row => row.modelYear === entry.current.modelYear)!;
  const vsCatalog = fipeVsCatalogPct(entry, car.price);
  const retention = fipeRetention(entry);
  const oldest = entry.older.length > 0 ? rows[rows.length - 1] : null;

  const facts: { label: string; value: string; detail: string }[] = [];
  if (entry.previous && retention !== null) {
    facts.push({
      label: t('fipe.firstYear', { year: entry.previous.modelYear }),
      value: signed((retention - 1) * 100),
      detail: 1 - retention > FIPE_DEPR_MAX
        ? t('fipe.firstYearCapped', { max: FIPE_DEPR_MAX * 100 })
        : t('fipe.firstYearDetail'),
    });
  }
  if (oldest) {
    facts.push({
      label: t('fipe.oldest', { year: oldest.modelYear }),
      value: signed(oldest.pctOfZeroKm - 100),
      detail: t('fipe.oldestDetail'),
    });
  }

  return (
    <section className="mb-10" aria-labelledby="car-fipe">
      <h2 id="car-fipe" className="label-eyebrow mb-3">
        {t('fipe.title', { reference: FIPE_REFERENCE_LABEL })}
      </h2>
      <div className="rounded-pbev border border-pbev-border bg-pbev-panel p-4">
        <div className="lg:grid lg:grid-cols-2 lg:gap-8">
          <div>
            <h3 className="text-sm font-bold text-pbev-text">{t('fipe.rowsTitle')}</h3>
            <p className="mb-2 mt-0.5 text-xs text-pbev-muted">{t('fipe.rowsHint')}</p>
            <ul className="-mx-2">
              {rows.map(row => {
                const active = row === selected;
                const isCurrent = row.modelYear === entry.current.modelYear;
                return (
                  <li key={row.modelYear}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedYear(row.modelYear)}
                      className={`block min-h-11 w-full rounded-pbev-sm border px-2 py-2 text-left transition-colors ${
                        active ? 'border-pbev-cyan/40 bg-pbev-cyan/10' : 'border-transparent hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className={`text-sm ${active ? 'font-bold text-pbev-text' : 'text-pbev-muted'}`}>
                          {labelOf(row)}
                        </span>
                        <span className="text-base font-bold tabular-nums text-pbev-cyan-soft">{money(row.value)}</span>
                      </span>
                      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/5" aria-hidden="true">
                        <span
                          className="block h-full rounded-full bg-pbev-cyan"
                          style={{ width: `${Math.min(100, row.pctOfZeroKm)}%` }}
                        />
                      </span>
                      <span className="mt-1 flex flex-wrap justify-between gap-x-3 text-xs text-pbev-muted">
                        {row.kind === 'modelYear' && <span>{t('fipe.ofZeroKm', { pct: pct(row.pctOfZeroKm) })}</span>}
                        {row.periodPct !== null && (
                          <span className={`ml-auto ${tone(row.periodPct)}`}>
                            {t('fipe.sinceMonth', {
                              pct: signed(row.periodPct),
                              month: fipeMonthLabel(row.history[0].month, locale),
                            })}
                          </span>
                        )}
                      </span>
                      {isCurrent && vsCatalog !== null && (
                        <span className="mt-0.5 block text-xs text-pbev-muted">
                          {t('fipe.vsCatalog', { pct: signed(vsCatalog) })}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-4 border-t border-pbev-border pt-4 lg:mt-0 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <FipeHistoryChart
              title={t('fipe.chartTitle', { row: labelOf(selected) })}
              history={selected.history}
            />
            {facts.length > 0 && (
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {facts.map(fact => (
                  <div key={fact.label} className="rounded-pbev-sm border border-pbev-border px-3 py-2.5">
                    <dt className="text-xs text-pbev-muted">{fact.label}</dt>
                    <dd>
                      <span className="block text-xl font-bold tabular-nums text-pbev-text">{fact.value}</span>
                      <span className="block text-xs leading-relaxed text-pbev-muted">{fact.detail}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {retention === null && (
              <p className="mt-4 text-xs leading-relaxed text-pbev-muted">{t('fipe.noPreviousYear')}</p>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-1 border-t border-pbev-border pt-3 text-xs leading-relaxed text-pbev-muted">
          {rows.length > 2 && <p>{t('fipe.yearsNote', { reference: FIPE_REFERENCE_LABEL })}</p>}
          <p>{t('fipe.source', { source: FIPE_SOURCE_LABEL, code: entry.fipeCode })}</p>
          <p>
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
      </div>
    </section>
  );
}
