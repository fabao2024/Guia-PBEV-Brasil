import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SlidersHorizontal, X } from 'lucide-react';
import { FilterState, ALL_POWERTRAINS, DEFAULT_MIN_RANGE, MIN_RANGE_FLOOR } from '../types';
import { track } from '../utils/analytics';

interface SidebarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  allBrands: string[];
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ filters, setFilters, allBrands, isOpen, onClose }: SidebarProps) {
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
    return val >= 1500000 ? "R$ 1.5M+" : `R$ ${(val / 1000).toFixed(0)}k`;
  };

  const baseClasses = "bg-[#0a0b12]/95 backdrop-blur-xl border-t border-[#00b4ff]/20 md:border-t-0 md:border-r md:border-[#00b4ff]/10 overflow-y-auto px-5 pt-3 pb-6 md:p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.6)] md:shadow-[10px_0_30px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-in-out custom-scrollbar-dark";
  // Mobile: bottom sheet (gaveta inferior) com teto de altura; desktop: coluna fixa.
  const responsiveClasses = isOpen
    ? "fixed inset-x-0 bottom-0 z-[60] max-h-[88dvh] w-full rounded-t-3xl translate-y-0 md:static md:z-40 md:max-h-none md:w-80 md:rounded-none"
    : "hidden md:block md:static md:z-40 md:w-80";

  const categories = ["Urbano", "Compacto", "SUV", "Sedan", "Luxo", "Comercial"];

  return (
    <>
    {isOpen && (
      <div className="fixed inset-0 z-[55] bg-black/60 backdrop-blur-sm md:hidden" onClick={onClose} aria-hidden="true" />
    )}
    <aside aria-label={t('sidebar.filters')} className={`${baseClasses} ${responsiveClasses}`}>
      <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/20 md:hidden" aria-hidden="true" />

      <div className="flex justify-between items-center mb-8">
        <h2 className="font-black text-white flex items-center gap-3 text-lg tracking-wide uppercase">
          <SlidersHorizontal className="text-[#00b4ff] w-5 h-5 drop-shadow-[0_0_5px_rgba(0,180,255,0.5)]" /> {t('sidebar.filters')}
        </h2>
        <div className="flex items-center gap-2">
          <button onClick={clearFilters} className="min-h-11 text-xs font-black text-[#00b4ff] hover:bg-[#00b4ff] hover:text-black uppercase bg-[#00b4ff]/10 px-4 py-1.5 rounded-full transition-all border border-[#00b4ff]/30 tracking-wider">
            {t('sidebar.clear')}
          </button>
          <button onClick={onClose} aria-label={t('sidebar.closeFilters', 'Fechar filtros')} className="md:hidden flex min-h-11 min-w-11 items-center justify-center text-pbev-muted hover:text-[#00b4ff] transition-colors bg-white/5 rounded-lg border border-white/10">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Price Filter */}
      <div className="mb-10">
        <label htmlFor="filter-max-price" className="block text-xs font-black text-[#a0a0a0] uppercase mb-4 tracking-widest">{t('sidebar.maxPrice')}</label>
        <div className="flex items-baseline gap-1 mb-4">
          <span className="font-display text-3xl font-bold text-white tracking-tight drop-shadow-md">{formatPrice(filters.maxPrice)}</span>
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
        <div className="flex justify-between text-[10px] text-[#666666] mt-3 font-black tracking-wider uppercase">
          <span>R$ 100k</span>
          <span>R$ 1.5M</span>
        </div>
      </div>

      {/* Range Filter */}
      <div className="mb-10">
        <label htmlFor="filter-min-range" className="block text-xs font-black text-[#a0a0a0] uppercase mb-4 tracking-widest">{t('sidebar.range')}</label>
        <div className="flex items-baseline gap-1 mb-4">
          <span className="font-display text-3xl font-bold text-white tracking-tight drop-shadow-md">{filters.minRange} <span className="text-lg text-[#00b4ff]">km</span></span>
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
        <div className="flex justify-between text-[10px] text-[#666666] mt-3 font-black tracking-wider uppercase">
          <span>{MIN_RANGE_FLOOR} km</span>
          <span>600 km+</span>
        </div>
      </div>

      {/* New Models Toggle */}
      <div className="mb-4">
        <button
          onClick={() => setFilters(prev => ({ ...prev, showNew: !prev.showNew }))}
          title={t('sidebar.newOnlyTooltip')}
          className="w-full min-h-11 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all border"
          style={filters.showNew
            ? { background: 'rgba(0,180,255,0.12)', borderColor: 'rgba(0,180,255,0.4)', color: '#00b4ff' }
            : { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }
          }
        >
          {t('sidebar.newOnly')}
        </button>
      </div>

      {/* Fast Charge Toggle */}
      <div className="mb-10">
        <button
          onClick={() => setFilters(prev => ({ ...prev, fastChargeOnly: !prev.fastChargeOnly }))}
          title={t('sidebar.fastChargeOnlyTooltip')}
          className="w-full min-h-11 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all border"
          style={filters.fastChargeOnly
            ? { background: 'rgba(0,180,255,0.12)', borderColor: 'rgba(0,180,255,0.4)', color: '#00b4ff' }
            : { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }
          }
        >
          ⚡ {t('sidebar.fastChargeOnly')}
        </button>
      </div>

      {/* Best Sellers — ranking geral ou por propulsão, cards na ordem */}
      <div className="mb-10 -mt-6">
        <div
          className="w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-widest border text-center"
          style={filters.bestSellersScope
            ? { background: 'rgba(0,180,255,0.12)', borderColor: 'rgba(0,180,255,0.4)', color: '#00b4ff' }
            : { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }
          }
          title={t('sidebar.bestSellersTooltip')}
        >
          🏆 {t('sidebar.bestSellers')}
        </div>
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
                className="min-h-11 py-2 px-1 rounded-lg font-bold text-[11px] uppercase tracking-wide transition-all border"
                style={active
                  ? { background: 'rgba(0,180,255,0.16)', borderColor: 'rgba(0,180,255,0.55)', color: '#00b4ff' }
                  : { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }
                }
              >
                {scope === 'geral' ? t('sidebar.bestSellersGeneral') : scope}
              </button>
            );
          })}
        </div>
      </div>

      {/* Powertrain Filter */}
      <div className="mb-10">
        <label className="block text-xs font-black text-[#a0a0a0] uppercase mb-4 tracking-widest">{t('sidebar.powertrain', 'Propulsão')}</label>
        <div className="space-y-3">
          {(['BEV', 'PHEV', 'HEV', 'REEV'] as const).map(pt => (
            <label key={pt} className={`flex min-h-11 items-center gap-3 cursor-pointer group hover:bg-white/5 p-3 -ml-3 rounded-xl transition-all border border-transparent hover:border-white/10 ${filters.powertrains.includes(pt) ? 'bg-[#00b4ff]/5 border-[#00b4ff]/20' : ''}`}>
              <input
                type="checkbox"
                checked={filters.powertrains.includes(pt)}
                onChange={() => handlePowertrainChange(pt)}
                className="w-5 h-5 rounded text-[#00b4ff] focus:ring-[#00b4ff] bg-black/50 border-white/20 transition cursor-pointer checked:bg-[#00b4ff] checked:border-[#00b4ff]"
              />
              <span className={`text-sm font-bold tracking-wide transition-colors ${filters.powertrains.includes(pt) ? 'text-[#00b4ff]' : 'text-white/70 group-hover:text-white'}`}>
                {t(`powertrain.${pt.toLowerCase()}`, pt)}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-10">
        <label className="block text-xs font-black text-[#a0a0a0] uppercase mb-4 tracking-widest">{t('sidebar.category')}</label>
        <div className="space-y-3">
          {categories.map(cat => (
            <label key={cat} className={`flex min-h-11 items-center gap-3 cursor-pointer group hover:bg-white/5 p-3 -ml-3 rounded-xl transition-all border border-transparent hover:border-white/10 ${filters.categories.includes(cat) ? 'bg-[#00b4ff]/5 border-[#00b4ff]/20 shadow-[0_0_10px_rgba(0,180,255,0.05)]' : ''}`}>
              <input
                type="checkbox"
                checked={filters.categories.includes(cat)}
                onChange={() => handleCategoryChange(cat)}
                className="w-5 h-5 rounded text-[#00b4ff] focus:ring-[#00b4ff] bg-black/50 border-white/20 transition cursor-pointer checked:bg-[#00b4ff] checked:border-[#00b4ff]"
              />
              <span className={`text-sm font-bold tracking-wide transition-colors ${filters.categories.includes(cat) ? 'text-[#00b4ff] drop-shadow-[0_0_5px_rgba(0,180,255,0.3)]' : 'text-white/70 group-hover:text-white'}`}>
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
        <label className="block text-xs font-black text-[#a0a0a0] uppercase mb-4 tracking-widest">{t('sidebar.brands')}</label>
        <div className="space-y-2 max-h-80 overflow-y-auto pr-2 custom-scrollbar-dark">
          {allBrands.map(brand => (
            <label key={brand} className={`flex min-h-11 items-center gap-3 cursor-pointer group px-2 py-2 -ml-2 rounded-xl transition-all border border-transparent hover:border-white/10 ${filters.brands.includes(brand) ? 'bg-[#00b4ff]/5 border-[#00b4ff]/20 shadow-[0_0_10px_rgba(0,180,255,0.05)]' : 'hover:bg-white/5'}`}>
              <input
                type="checkbox"
                checked={filters.brands.includes(brand)}
                onChange={() => handleBrandChange(brand)}
                className="w-4.5 h-4.5 rounded text-[#00b4ff] focus:ring-[#00b4ff] bg-black/50 border-white/20 transition cursor-pointer checked:bg-[#00b4ff] checked:border-[#00b4ff]"
              />
              <span className={`text-sm font-bold tracking-wide transition-colors ${filters.brands.includes(brand) ? 'text-[#00b4ff]' : 'text-white/70 group-hover:text-white'}`}>
                {brand}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Rodapé da gaveta mobile: limpar / aplicar (filtros já aplicam ao vivo) */}
      <div className="sticky bottom-0 -mx-5 mt-4 flex gap-2 border-t border-white/10 bg-[#0a0b12] px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <button onClick={clearFilters} className="min-h-11 flex-1 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-black text-white active:scale-[0.98]">
          {t('sidebar.clear')}
        </button>
        <button onClick={onClose} className="min-h-11 flex-[2] rounded-xl bg-pbev-cyan px-4 text-sm font-black text-black active:scale-[0.98]">
          {t('sidebar.apply', 'Aplicar filtros')}
        </button>
      </div>
    </aside>
    </>
  );
}
