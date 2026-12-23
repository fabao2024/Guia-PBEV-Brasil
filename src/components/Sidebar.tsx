import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, X } from 'lucide-react';
import { FilterState, ALL_POWERTRAINS, DEFAULT_MIN_RANGE, MIN_RANGE_FLOOR } from '../types';
import { track } from '../utils/analytics';

interface SidebarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  allBrands: string[];
  powertrainCounts?: Record<'BEV' | 'PHEV' | 'HEV' | 'REEV', number>;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ filters, setFilters, allBrands, powertrainCounts, isOpen, onClose }: SidebarProps) {
  const { t } = useTranslation();

  // Gaveta mobile: Esc fecha (desktop a sidebar é fixa e ignora).
  useEffect(() => {
    if (!isOpen) return;
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [isOpen, onClose]);

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, maxPrice: Number(e.target.value) }));
  };

  const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, minRange: Number(e.target.value) }));
  };

  const handleCategoryChange = (cat: string) => {
    setFilters(prev => {
      const adding = !prev.categories.includes(cat);
      const newCats = adding ? [...prev.categories, cat] : prev.categories.filter(c => c !== cat);
      if (adding) track('Filter Applied', { filter_type: 'category', value: cat });
      return { ...prev, categories: newCats };
    });
  };

  const handleBrandChange = (brand: string) => {
    setFilters(prev => {
      const adding = !prev.brands.includes(brand);
      const newBrands = adding ? [...prev.brands, brand] : prev.brands.filter(b => b !== brand);
      if (adding) track('Filter Applied', { filter_type: 'brand', value: brand });
      return { ...prev, brands: newBrands };
    });
  };

  const clearFilters = () => {
    setFilters({
      maxPrice: 1500000,
      minRange: DEFAULT_MIN_RANGE,
      categories: [],
      brands: [],
      showNew: false,
      fastChargeOnly: false,
      bestSellersScope: null,
      powertrains: [...ALL_POWERTRAINS],
    });
  };

  const handlePowertrainChange = (pt: 'BEV' | 'PHEV' | 'HEV' | 'REEV') => {
    setFilters(prev => {
      const adding = !prev.powertrains.includes(pt);
      const next = adding ? [...prev.powertrains, pt] : prev.powertrains.filter(p => p !== pt);
      if (adding) track('Filter Applied', { filter_type: 'powertrain', value: pt });
      return { ...prev, powertrains: next };
    });
  };

  const formatPrice = (val: number) => {
    return val >= 1500000 ? t('sidebar.noLimit') : `R$ ${(val / 1000).toLocaleString('pt-BR')} mil`;
  };

  // Mobile: gaveta inferior com teto de altura. Desktop: coluna que acompanha
  // a lista, com rolagem própria.
  const baseClasses = "overflow-y-auto bg-pbev-bg px-5 pt-3 md:bg-transparent md:p-0 md:pr-2 custom-scrollbar-dark";
  const desktopClasses = "md:sticky md:top-4 md:z-auto md:block md:w-60 md:shrink-0 md:max-h-[calc(100dvh-7rem)] md:rounded-none md:border-0";
  const responsiveClasses = isOpen
    ? `fixed inset-x-0 bottom-0 z-[60] max-h-[88dvh] w-full rounded-t-3xl border-t border-white/15 ${desktopClasses}`
    : `hidden ${desktopClasses}`;
  const hasMoreFilters = filters.brands.length > 0 || filters.categories.length > 0
    || filters.showNew || filters.fastChargeOnly || filters.bestSellersScope !== null;
  const [moreOpen, setMoreOpen] = useState(hasMoreFilters);

  const categories = ["Urbano", "Compacto", "SUV", "Sedan", "Luxo", "Comercial"];

  return (
    <>
    {isOpen && (
      <div className="fixed inset-0 z-[55] bg-black/60 backdrop-blur-sm md:hidden" onClick={onClose} aria-hidden="true" />
    )}
    <aside aria-label={t('sidebar.filters')} className={`${baseClasses} ${responsiveClasses}`}>
      <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/20 md:hidden" aria-hidden="true" />

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">
          {t('home.filters')}
        </h2>
        <div className="flex items-center gap-2">
          <button onClick={clearFilters} className="min-h-11 px-1 text-sm font-semibold text-pbev-cyan-soft hover:text-white">
            {t('sidebar.clear')}
          </button>
          <button onClick={onClose} aria-label={t('sidebar.closeFilters', 'Fechar filtros')} className="md:hidden flex min-h-11 min-w-11 items-center justify-center text-pbev-muted hover:text-[#00b4ff] transition-colors bg-white/5 rounded-lg border border-white/10">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Price Filter */}
      <div className="mb-7">
        <label htmlFor="filter-max-price" className="block text-sm text-pbev-muted mb-2">{t('sidebar.maxPrice')}</label>
        <div className="mb-2 flex items-baseline gap-1">
          <span className="text-base font-bold text-white">{formatPrice(filters.maxPrice)}</span>
        </div>
        <input
          id="filter-max-price"
          type="range"
          min="100000"
          max="1500000"
          step="50000"
          value={filters.maxPrice}
          onChange={handlePriceChange}
          onMouseUp={(e) => track('Filter Applied', { filter_type: 'price', value: Number((e.target as HTMLInputElement).value) })}
          onTouchEnd={(e) => track('Filter Applied', { filter_type: 'price', value: Number((e.target as HTMLInputElement).value) })}
          className="ev-slider"
        />
        <div className="flex justify-between mt-2 text-xs text-pbev-muted">
          <span>R$ 100k</span>
          <span>R$ 1.5M</span>
        </div>
      </div>

      {/* Range Filter */}
      <div className="mb-7">
        <label htmlFor="filter-min-range" className="block text-sm text-pbev-muted mb-2">{t('sidebar.range')}</label>
        <div className="mb-2 flex items-baseline gap-1">
          <span className="text-base font-bold text-white">{filters.minRange} km</span>
        </div>
        <input
          id="filter-min-range"
          type="range"
          min={MIN_RANGE_FLOOR}
          max="600"
          step="10"
          value={filters.minRange}
          onChange={handleRangeChange}
          onMouseUp={(e) => track('Filter Applied', { filter_type: 'range', value: Number((e.target as HTMLInputElement).value) })}
          onTouchEnd={(e) => track('Filter Applied', { filter_type: 'range', value: Number((e.target as HTMLInputElement).value) })}
          className="ev-slider"
        />
        <div className="flex justify-between mt-2 text-xs text-pbev-muted">
          <span>{MIN_RANGE_FLOOR} km</span>
          <span>600 km+</span>
        </div>
      </div>

      {/* Powertrain Filter */}
      <div className="mb-7">
        <label className="block text-sm text-pbev-muted mb-2">{t('sidebar.powertrain', 'Propulsão')}</label>
        <div className="space-y-0">
          {(['BEV', 'PHEV', 'HEV', 'REEV'] as const).map(pt => (
            <label key={pt} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg hover:bg-white/5">
              <input
                type="checkbox"
                checked={filters.powertrains.includes(pt)}
                onChange={() => handlePowertrainChange(pt)}
                className="h-[18px] w-[18px] shrink-0 cursor-pointer accent-[#00b4ff]"
              />
              <span className={`flex-1 text-[15px] ${filters.powertrains.includes(pt) ? 'font-semibold text-white' : 'text-pbev-text'}`}>
                {t(`powertrain.${pt.toLowerCase()}`, pt)}
              </span>
              {powertrainCounts && <span className="text-sm text-pbev-muted">{powertrainCounts[pt]}</span>}
            </label>
          ))}
        </div>
      </div>

      <details open={moreOpen} onToggle={event => setMoreOpen(event.currentTarget.open)} className="group mb-6">
        <summary className="mb-4 flex min-h-11 cursor-pointer list-none items-center justify-between rounded-xl border border-white/20 px-4 text-sm font-semibold text-white [&::-webkit-details-marker]:hidden">
          {t('sidebar.more')}
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>

      {/* New Models Toggle */}
      <div className="mb-4">
        <button
          onClick={() => setFilters(prev => ({ ...prev, showNew: !prev.showNew }))}
          title={t('sidebar.newOnlyTooltip')}
          className="w-full min-h-11 py-3 px-4 rounded-xl font-semibold text-sm transition-all border"
          style={filters.showNew
            ? { background: 'rgba(0,180,255,0.12)', borderColor: 'rgba(0,180,255,0.4)', color: '#00b4ff' }
            : { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: '#f4f8fb' }
          }
        >
          {t('sidebar.newOnly')}
        </button>
      </div>

      {/* Fast Charge Toggle */}
      <div className="mb-7">
        <button
          onClick={() => setFilters(prev => ({ ...prev, fastChargeOnly: !prev.fastChargeOnly }))}
          title={t('sidebar.fastChargeOnlyTooltip')}
          className="w-full min-h-11 py-3 px-4 rounded-xl font-semibold text-sm transition-all border"
          style={filters.fastChargeOnly
            ? { background: 'rgba(0,180,255,0.12)', borderColor: 'rgba(0,180,255,0.4)', color: '#00b4ff' }
            : { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: '#f4f8fb' }
          }
        >
          {t('sidebar.fastChargeOnly')}
        </button>
      </div>

      {/* Best Sellers — ranking geral ou por propulsão, cards na ordem */}
      <div className="mb-7">
        <p className="mb-2 text-sm text-pbev-muted" title={t('sidebar.bestSellersTooltip')}>{t('sidebar.bestSellers')}</p>
        <div className="grid grid-cols-5 gap-1.5 mt-1.5" role="group" aria-label={t('sidebar.bestSellers')}>
          {(['geral', 'BEV', 'PHEV', 'HEV', 'REEV'] as const).map(scope => {
            const active = filters.bestSellersScope === scope;
            return (
              <button
                key={scope}
                onClick={() => setFilters(prev => ({
                  ...prev,
                  bestSellersScope: prev.bestSellersScope === scope ? null : scope,
                }))}
                aria-pressed={active}
                title={t('sidebar.bestSellersTooltip')}
                className="min-h-11 py-2 px-1 rounded-lg font-semibold text-xs transition-all border"
                style={active
                  ? { background: 'rgba(0,180,255,0.16)', borderColor: 'rgba(0,180,255,0.55)', color: '#00b4ff' }
                  : { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: '#f4f8fb' }
                }
              >
                {scope === 'geral' ? t('sidebar.bestSellersGeneral') : scope}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-7">
        <label className="block text-sm text-pbev-muted mb-2">{t('sidebar.category')}</label>
        <div className="space-y-0">
          {categories.map(cat => (
            <label key={cat} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg hover:bg-white/5">
              <input
                type="checkbox"
                checked={filters.categories.includes(cat)}
                onChange={() => handleCategoryChange(cat)}
                className="h-[18px] w-[18px] shrink-0 cursor-pointer accent-[#00b4ff]"
              />
              <span className={`flex-1 text-[15px] ${filters.categories.includes(cat) ? 'font-semibold text-white' : 'text-pbev-text'}`}>
                {cat === "Urbano" ? t('sidebar.catUrban') :
                  cat === "Compacto" ? t('sidebar.catCompact') :
                    cat === "SUV" ? t('sidebar.catSUV') :
                      cat === "Luxo" ? t('sidebar.catLuxury') :
                        cat === "Comercial" ? t('sidebar.catCommercial') : cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Brands Filter */}
      <div className="mb-6">
        <label className="block text-sm text-pbev-muted mb-2">{t('sidebar.brands')}</label>
        <div className="max-h-80 overflow-y-auto pr-2 custom-scrollbar-dark">
          {allBrands.map(brand => (
            <label key={brand} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg hover:bg-white/5">
              <input
                type="checkbox"
                checked={filters.brands.includes(brand)}
                onChange={() => handleBrandChange(brand)}
                className="h-[18px] w-[18px] shrink-0 cursor-pointer accent-[#00b4ff]"
              />
              <span className={`flex-1 text-[15px] ${filters.brands.includes(brand) ? 'font-semibold text-white' : 'text-pbev-text'}`}>
                {brand}
              </span>
            </label>
          ))}
        </div>
      </div>
      </details>

      {/* Rodapé da gaveta mobile: limpar / aplicar (filtros já aplicam ao vivo) */}
      <div className="sticky bottom-0 -mx-5 mt-4 flex gap-2 border-t border-white/10 bg-pbev-bg px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <button onClick={clearFilters} className="min-h-11 flex-1 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-bold text-white active:scale-[0.98]">
          {t('sidebar.clear')}
        </button>
        <button onClick={onClose} className="min-h-11 flex-[2] rounded-xl bg-pbev-cyan px-4 text-sm font-bold text-black active:scale-[0.98]">
          {t('sidebar.apply', 'Aplicar filtros')}
        </button>
      </div>
    </aside>
    </>
  );
}
