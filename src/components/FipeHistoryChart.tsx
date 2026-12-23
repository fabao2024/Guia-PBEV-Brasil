import { useTranslation } from 'react-i18next';
import type { FipeHistoryPoint } from '../constants/fipeValues';

/** '2026-10' → 'out/26' */
export function fipeMonthLabel(month: string, locale: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Intl.DateTimeFormat(locale, { month: 'short' })
    .format(new Date(y, m - 1, 1)).replace('.', '') + `/${String(y).slice(2)}`;
}

/**
 * Gráfico simples da série mensal FIPE (SVG próprio, sem lib):
 * linha do valor do ano-modelo escolhido, com a variação % de
 * cada mês rotulada (verde subiu, vermelho caiu). Só pontos reais
 * da tabela — sem interpolação.
 */
export default function FipeHistoryChart({ title, history }: { title: string; history: FipeHistoryPoint[] }) {
  const { t, i18n } = useTranslation();
  if (history.length < 2) {
    return (
      <div>
        <p className="text-sm font-bold text-pbev-text">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-pbev-muted">{t('fipe.singleMonth')}</p>
      </div>
    );
  }
  const locale = i18n?.language?.startsWith('en') ? 'en-US' : 'pt-BR';
  const money = (v: number) => `R$ ${v.toLocaleString(locale)}`;
  const flat = (v: number) => Math.abs(v) < 0.05;
  const pct = (v: number) =>
    `${v > 0 && !flat(v) ? '+' : ''}${(flat(v) ? 0 : v).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  const monthLabel = (month: string) => fipeMonthLabel(month, locale);

  const W = 360, H = 132, PAD = 40;
  const values = history.map(p => p.value);
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const x = (i: number) => PAD + (i * (W - 2 * PAD)) / (history.length - 1);
  const y = (v: number) => max === min ? 52 : 24 + (1 - (v - min) / span) * (H - 68);
  const points = history.map((p, i) => `${x(i)},${y(p.value)}`).join(' ');
  const totalPct = ((values[values.length - 1] - values[0]) / values[0]) * 100;

  return (
    <figure className="w-full">
      <figcaption className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
        <span className="text-sm font-bold text-pbev-text">{title}</span>
        <span className={flat(totalPct) ? 'text-pbev-muted' : totalPct > 0 ? 'text-emerald-400' : 'text-red-400'}>
          {pct(totalPct)} {t('fipe.historyPeriod')}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img"
        aria-label={history.map(p => `${monthLabel(p.month)} ${money(p.value)}`).join(', ')}>
        <polyline points={points} fill="none" stroke="#00b4ff" strokeWidth="2" />
        {history.map((p, i) => {
          const change = i > 0 ? ((p.value - history[i - 1].value) / history[i - 1].value) * 100 : null;
          return (
            <g key={p.month}>
              <circle cx={x(i)} cy={y(p.value)} r="3.5" fill="#00b4ff" />
              <text x={x(i)} y={y(p.value) - 10} textAnchor="middle" fontSize="11" paintOrder="stroke" stroke="#0b1119" strokeWidth="4" fill="#e5e7eb">
                {money(p.value)}
              </text>
              {change !== null && (
                <text x={x(i)} y={y(p.value) + 18} textAnchor="middle" fontSize="11" paintOrder="stroke" stroke="#0b1119" strokeWidth="4"
                  fill={flat(change) ? '#9ca3af' : change > 0 ? '#34d399' : '#f87171'}>
                  {pct(change)}
                </text>
              )}
              <text x={x(i)} y={H - 4} textAnchor="middle" fontSize="11" paintOrder="stroke" stroke="#0b1119" strokeWidth="4" fill="#9ca3af">
                {monthLabel(p.month)}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
