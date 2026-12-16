import { useTranslation } from 'react-i18next';
import type { FipeHistoryPoint } from '../constants/fipeValues';

/**
 * Gráfico simples da série mensal FIPE (SVG próprio, sem lib):
 * linha do valor do ano-modelo mais recente, com a variação % de
 * cada mês rotulada (verde subiu, vermelho caiu). Só pontos reais
 * da tabela — sem interpolação.
 */
export default function FipeHistoryChart({ history }: { history: FipeHistoryPoint[] }) {
  const { t, i18n } = useTranslation();
  if (history.length < 2) return null;
  const locale = i18n?.language?.startsWith('en') ? 'en-US' : 'pt-BR';
  const money = (v: number) => `R$ ${v.toLocaleString(locale)}`;
  const pct = (v: number) =>
    `${v > 0 ? '+' : ''}${v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  const monthLabel = (month: string) => {
    const [y, m] = month.split('-').map(Number);
    return new Intl.DateTimeFormat(locale, { month: 'short' })
      .format(new Date(y, m - 1, 1)).replace('.', '') + `/${String(y).slice(2)}`;
  };

  const W = 320, H = 96, PAD = 34;
  const values = history.map(p => p.value);
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const x = (i: number) => PAD + (i * (W - 2 * PAD)) / (history.length - 1);
  const y = (v: number) => 16 + (1 - (v - min) / span) * (H - 48);
  const points = history.map((p, i) => `${x(i)},${y(p.value)}`).join(' ');
  const totalPct = ((values[values.length - 1] - values[0]) / values[0]) * 100;

  return (
    <figure className="mx-auto mt-3 max-w-md border-t border-pbev-border pt-3">
      <figcaption className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 text-xs text-pbev-muted">
        <span className="font-bold uppercase tracking-wider">{t('fipe.historyTitle')}</span>
        <span className={totalPct >= 0 ? 'text-emerald-400' : 'text-red-400'}>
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
              <text x={x(i)} y={y(p.value) - 8} textAnchor="middle" fontSize="9" fill="#e5e7eb">
                {money(p.value)}
              </text>
              {change !== null && (
                <text x={x(i)} y={y(p.value) + 16} textAnchor="middle" fontSize="9"
                  fill={change >= 0 ? '#34d399' : '#f87171'}>
                  {pct(change)}
                </text>
              )}
              <text x={x(i)} y={H - 4} textAnchor="middle" fontSize="9" fill="#9ca3af">
                {monthLabel(p.month)}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
