import { useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X } from 'lucide-react';
import type { Car } from '../types';
import { carSlug } from '../utils/comparePairs';
import { resolveCarImageUrl } from '../utils/imageUrl';

interface CarPickerProps {
  label: string;
  cars: Car[];
  value: Car | null;
  onChange: (car: Car | null) => void;
  /** Slug que não pode ser escolhido (o outro lado do confronto). */
  excludeSlug?: string;
  /** Slugs adicionais que não podem ser escolhidos (ex.: comparação com 3 carros). */
  excludeSlugs?: string[];
}

const MAX_RESULTS = 8;

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/**
 * Seletor de veículo com busca (autocomplete por marca/modelo) usado na
 * página /comparar e na troca de lado do confronto.
 */
export default function CarPicker({
  label,
  cars,
  value,
  onChange,
  excludeSlug,
  excludeSlugs,
}: CarPickerProps) {
  const { t } = useTranslation();
  const inputId = useId();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const excluded = useMemo(() => {
    const set = new Set(excludeSlugs ?? []);
    if (excludeSlug) set.add(excludeSlug);
    return set;
  }, [excludeSlug, excludeSlugs]);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    const pool = cars.filter((car) => !excluded.has(carSlug(car)));
    const matched = q
      ? pool.filter((car) => normalize(`${car.brand} ${car.model}`).includes(q))
      : pool;
    return [...matched]
      .sort((a, b) => a.price - b.price || `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`))
      .slice(0, MAX_RESULTS);
  }, [cars, excluded, query]);

  const choose = (car: Car) => {
    onChange(car);
    setQuery('');
    setOpen(false);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setHighlight((h) => Math.min(h + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (event.key === 'Enter' && open && results[highlight]) {
      event.preventDefault();
      choose(results[highlight]);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  if (value) {
    return (
      <div>
        <span className="label-muted mb-2 block">{label}</span>
        <div className="flex min-h-14 items-center gap-3 rounded-pbev border border-pbev-cyan/40 bg-pbev-cyan/[0.06] px-3 py-2">
          <img
            src={resolveCarImageUrl(value.img, 200)}
            alt=""
            className="h-10 w-16 shrink-0 rounded-pbev-sm bg-[linear-gradient(160deg,#f2f6fa_0%,#dbe6f0_55%,#c3d3e2_100%)] object-contain p-1"
            loading="lazy"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-pbev-text">
              {value.brand} {value.model}
            </p>
            <p className="text-xs text-pbev-muted">
              R$ {value.price.toLocaleString('pt-BR')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={t('comparePage.clearSelection', { car: `${value.brand} ${value.model}` })}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pbev-sm text-pbev-muted transition-colors hover:bg-white/5 hover:text-pbev-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <label htmlFor={inputId} className="label-muted mb-2 block">
        {label}
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pbev-faint"
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          placeholder={t('comparePage.searchPlaceholder')}
          onChange={(event) => {
            setQuery(event.target.value);
            setHighlight(0);
            setOpen(true);
          }}
          onFocus={() => {
            if (blurTimer.current) clearTimeout(blurTimer.current);
            setOpen(true);
          }}
          onBlur={() => {
            blurTimer.current = setTimeout(() => setOpen(false), 150);
          }}
          onKeyDown={onKeyDown}
          className="min-h-14 w-full rounded-pbev border border-pbev-border bg-pbev-panel py-3 pl-10 pr-3 text-sm text-pbev-text placeholder:text-pbev-faint focus:border-pbev-cyan/60 focus:outline-none"
        />
      </div>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className="absolute inset-x-0 top-full z-[25] mt-2 max-h-80 overflow-y-auto rounded-pbev border border-pbev-border bg-pbev-panel-2 shadow-[0_16px_48px_rgba(0,0,0,0.6)]"
        >
          {results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-pbev-muted">
              {t('comparePage.noResults')}
            </li>
          ) : (
            results.map((car, index) => (
              <li key={carSlug(car)} role="option" aria-selected={index === highlight}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(car)}
                  onMouseEnter={() => setHighlight(index)}
                  className={`flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left transition-colors ${
                    index === highlight ? 'bg-pbev-cyan/10' : ''
                  }`}
                >
                  <img
                    src={resolveCarImageUrl(car.img, 200)}
                    alt=""
                    className="h-8 w-12 shrink-0 rounded bg-[linear-gradient(160deg,#f2f6fa_0%,#dbe6f0_55%,#c3d3e2_100%)] object-contain p-0.5"
                    loading="lazy"
                  />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-pbev-text">
                    {car.brand} {car.model}
                  </span>
                  <span className="shrink-0 text-xs text-pbev-muted">
                    R$ {car.price.toLocaleString('pt-BR')}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
