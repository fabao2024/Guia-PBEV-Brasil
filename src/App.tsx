import React, { useMemo, useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import CarDetailPage from './pages/CatalogCarDetailPage';
import CompareDetailPage from './pages/CompareDetailPage';
import PartnerApplicationsPage from './pages/PartnerApplicationsPage';
import MethodologyPage from './pages/MethodologyPage';
import AccessoriesPage from './pages/AccessoriesPage';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { CAR_DB, isCarNew, BRAND_URLS } from './constants';
import Sidebar from './components/Sidebar';
import CarCard from './components/CarCard';
import AnnouncedCarCard from './components/AnnouncedCarCard';
import { ANNOUNCED_CARS } from './constants/announcedVehicles';
import { selectAnnouncedCars } from './utils/announcedVehicles';
import WhatsAppCta from './components/WhatsAppCta';
import LanguageToggle from './components/LanguageToggle';
import MobileHeaderMenu from './components/MobileHeaderMenu';
import CompareBar from './components/CompareBar';

// Componentes interaction-gated carregados sob demanda para reduzir o bundle
// crítico (chat IA, mapa/rota com leaflet, simulador e modais de detalhe).
const ChatWidget = lazy(() => import('./components/ChatWidget'));
const LeadCaptureModal = lazy(() => import('./components/LeadCaptureModal'));
const CarDetailsModal = lazy(() => import('./components/CarDetailsModal'));
const ComparisonModal = lazy(() => import('./components/ComparisonModal'));
const SavingsSimulatorModal = lazy(() => import('./components/SavingsSimulatorModal'));
const ChargingMapModal = lazy(() => import('./components/ChargingMapModal').then(m => ({ default: m.ChargingMapModal })));
const RoutePlannerModal = lazy(() => import('./components/RoutePlannerModal').then(m => ({ default: m.RoutePlannerModal })));
import { isLeadCapturePath, LEAD_CAPTURE_ENABLED } from './config/leadCapture';
import { Zap, Printer, Search, SlidersHorizontal, X, Heart, BarChart2, Lightbulb, XCircle, MapPin, Route as RouteIcon, ArrowDownUp, PlugZap } from 'lucide-react';
import { useCarFilter } from './hooks/useCarFilter';
import { useFavorites } from './hooks/useFavorites';
import { useCompare } from './hooks/useCompare';
import { useSearch } from './hooks/useSearch';
import { useJsonLd } from './hooks/useJsonLd';
import { Car, LeadInterest, ALL_POWERTRAINS, DEFAULT_MIN_RANGE } from './types';
import { track } from './utils/analytics';
import { toSlug } from './utils/slug';
import { sortCars, type RankMode } from './utils/ranking';
import { carMetaDescription, electricRangeOf, powertrainOf } from './utils/powertrain';
import DataEvidence from './components/DataEvidence';

const CATALOG_ENTRIES = [...CAR_DB, ...ANNOUNCED_CARS];

export default function App() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { filters, setFilters, allBrands, resetFilters } = useCarFilter(CATALOG_ENTRIES);
  const { favorites, showFavoritesOnly, setShowFavoritesOnly, toggleFavorite } = useFavorites();
  const {
    compareList,
    setCompareList,
    isCompareModalOpen,
    setIsCompareModalOpen,
    toggleCompare,
    removeFromCompare,
    clearCompare
  } = useCompare();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadCar, setLeadCar] = useState<Car | null>(null);
  const [leadSource, setLeadSource] = useState('catalog_banner');
  const [leadInitialInterest, setLeadInitialInterest] = useState<LeadInterest>('');
  const [lastViewedCar, setLastViewedCar] = useState<Car | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  const openLeadModal = (source: string, car: Car | null = null, interest: LeadInterest = '') => {
    if (!LEAD_CAPTURE_ENABLED) return;
    setLeadSource(source);
    setLeadCar(car);
    setLeadInitialInterest(interest);
    setLeadModalOpen(true);
    track('lead_cta_click', {
      source,
      interest,
      vehicle: car ? `${car.brand} ${car.model}` : 'not_selected',
    });
  };

  useEffect(() => {
    if (!LEAD_CAPTURE_ENABLED || !isLeadCapturePath(location.pathname)) return;
    const params = new URLSearchParams(location.search);
    const serviceParam = params.get('servico');
    const interest: LeadInterest = serviceParam === 'wallbox'
      || serviceParam === 'energia_solar_recarga'
      || serviceParam === 'limpeza_sistema_solar'
      ? serviceParam
      : '';
    const rawSource = params.get('origem') || 'interest_page';
    const source = rawSource.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || 'interest_page';
    setLeadSource(source);
    setLeadCar(null);
    setLeadInitialInterest(interest);
    setLeadModalOpen(true);
    track('lead_funnel_open', { source, interest });
  }, [location.pathname, location.search]);

  const closeLeadModal = () => {
    setLeadModalOpen(false);
    if (isLeadCapturePath(location.pathname)) navigate('/', { replace: true });
  };

  const handleVehicleView = (car: Car) => {
    setSelectedCar(car);
    setLastViewedCar(car);
    track('vehicle_view', {
      model: car.model,
      brand: car.brand,
      category: car.cat,
      price: car.price,
      range: car.range,
      electric_range_km: electricRangeOf(car),
      powertrain: powertrainOf(car),
    });
  };

  const handleToggleCompare = (car: Car) => {
    toggleCompare(car);
    track('compare_start', {
      model: car.model,
      brand: car.brand,
      selected_count: compareList.length,
    });
  };

  const handleToggleFavorite = (car: Car) => {
    const wasFav = favorites.includes(car.model);
    toggleFavorite(car);
    track('favorite_add', {
      model: car.model,
      brand: car.brand,
      action: wasFav ? 'remove' : 'add',
    });
    showToast(wasFav ? t('card.toastRemoved') : t('card.toastAdded'));
  };

  const [isSimulatorModalOpen, setIsSimulatorModalOpen] = useState(false);
  const [isChargingMapOpen, setIsChargingMapOpen] = useState(false);
  const [isRoutePlannerOpen, setIsRoutePlannerOpen] = useState(false);
  const [showSuggestMenu, setShowSuggestMenu] = useState(false);
  const [triggerSuggestChat, setTriggerSuggestChat] = useState(false);
  const [rankMode, setRankMode] = useState<RankMode>('catalog');

  const { query, setQuery, searchResults, clearSearch, isSearching } = useSearch(CAR_DB);

  const catalogSchema = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Catálogo de Veículos Eletrificados PBEV Brasil',
    description: `${CATALOG_ENTRIES.length} veículos eletrificados no catálogo, incluindo pré-lançamentos identificados separadamente`,
    numberOfItems: CATALOG_ENTRIES.length,
    url: 'https://guiapbev.cloud/',
    itemListElement: [...CAR_DB.map((car, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: `${car.brand} ${car.model}`,
        brand: { '@type': 'Brand', name: car.brand },
        description: carMetaDescription(car),
        offers: {
          '@type': 'Offer',
          priceCurrency: 'BRL',
          price: car.price,
          availability: 'https://schema.org/InStock',
          url: BRAND_URLS[car.brand] ?? 'https://guiapbev.cloud/',
        },
      },
    })), ...ANNOUNCED_CARS.map((car, i) => ({
      '@type': 'ListItem', position: CAR_DB.length + i + 1,
      item: {
        '@type': 'Car', name: `${car.brand} ${car.model}`,
        brand: { '@type': 'Brand', name: car.brand },
        description: `Pré-lançamento; ${car.price === null ? 'preço a divulgar' : `preço anunciado R$ ${car.price.toLocaleString('pt-BR')}`}; disponibilidade sujeita a confirmação`,
        url: `https://guiapbev.cloud/carro/${toSlug(car.brand, car.model)}`,
      },
    }))],
  }), []);
  useJsonLd(catalogSchema);

  const filteredCars = useMemo(() => {
    let cars = searchResults;

    // First filter by favorites if enabled
    if (showFavoritesOnly) {
      cars = cars.filter(c => favorites.includes(c.model));
    }

    return cars.filter(car => {
      if (car.price > filters.maxPrice) return false;
      // minRange é autonomia elétrica; HEV não tem autonomia de tomada e passa sem filtrar.
      const electricRange = electricRangeOf(car);
      if (filters.minRange > DEFAULT_MIN_RANGE && (powertrainOf(car) === 'HEV' || (electricRange ?? 0) < filters.minRange)) return false;
      if (filters.brands.length > 0 && !filters.brands.includes(car.brand)) return false;
      if (filters.categories.length > 0 && !filters.categories.includes(car.cat)) return false;
      if (filters.showNew && !isCarNew(car)) return false;
      if (filters.fastChargeOnly && !car.chargeDC) return false;
      if (filters.powertrains.length > 0 && !filters.powertrains.includes(car.powertrain ?? 'BEV')) return false;
      return true;
    });
  }, [filters, showFavoritesOnly, favorites, searchResults]);

  const rankedCars = useMemo(() => sortCars(filteredCars, rankMode), [filteredCars, rankMode]);
  const announcedCars = useMemo(
    () => selectAnnouncedCars(ANNOUNCED_CARS, filters, query, showFavoritesOnly, favorites),
    [filters, query, showFavoritesOnly, favorites],
  );
  const resultCount = filteredCars.length + announcedCars.length;

  // Combined reset for filters, favorites mode and search
  const handleResetFilters = () => {
    resetFilters();
    setShowFavoritesOnly(false);
    clearSearch();
  };

  // True when any filter (besides defaults) is active
  const hasActiveFilters =
    filters.brands.length > 0 ||
    filters.categories.length > 0 ||
    filters.maxPrice < 1500000 ||
    filters.minRange > DEFAULT_MIN_RANGE ||
    filters.showNew ||
    filters.fastChargeOnly ||
    filters.powertrains.length !== ALL_POWERTRAINS.length ||
    isSearching;

  const helmetTitle = selectedCar
    ? `${selectedCar.brand} ${selectedCar.model} — ${carMetaDescription(selectedCar)}`
    : 'Guia PBEV Brasil — Veículos Eletrificados Homologados';

  const helmetDesc = selectedCar
    ? `${carMetaDescription(selectedCar)}. Compare com outros veículos eletrificados no Guia PBEV Brasil.`
    : `Catálogo público com ${CAR_DB.length} veículos eletrificados e ${ANNOUNCED_CARS.length} pré-lançamentos com dados pendentes. Compare dados disponíveis, com fontes e previsões identificadas.`;

  const helmetImage = selectedCar && selectedCar.img.startsWith('/car-images/')
    ? `https://guiapbev.cloud${selectedCar.img}`
    : 'https://guiapbev.cloud/og-cover.jpg';

  // Inline catalog JSX — all state is available here in App()
  const catalogContent = (
    <>
    <Helmet>
      <title>{helmetTitle}</title>
      <meta name="description" content={helmetDesc} />
      <meta property="og:title" content={helmetTitle} />
      <meta property="og:description" content={helmetDesc} />
      <meta property="og:image" content={helmetImage} />
      <meta property="og:url" content="https://guiapbev.cloud/" />
      <meta name="twitter:title" content={helmetTitle} />
      <meta name="twitter:description" content={helmetDesc} />
      <meta name="twitter:image" content={helmetImage} />
    </Helmet>
    <div className="text-white h-screen flex flex-col overflow-hidden bg-black font-sans relative selection:bg-[#00b4ff] selection:text-black">

      {/* Background ambient light */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#00b4ff]/10 rounded-full blur-[150px] pointer-events-none opacity-50"></div>

      {/* Blueprint grid texture */}
      <div className="absolute inset-0 bg-blueprint pointer-events-none" aria-hidden="true"></div>

      {/* HEADER — compact mobile navigation; secondary actions remain available */}
      <header className="bg-[#0a0b12]/80 backdrop-blur-xl border-b border-white/10 px-4 md:px-6 py-3 md:py-4 flex-shrink-0 z-[35] shadow-lg relative">
        <div className="max-w-[1600px] mx-auto w-full flex flex-wrap items-center justify-between gap-3">

          {/* Logo */}
          <div className="flex items-center gap-2 md:gap-4 min-w-0">
            <div className="bg-[#1a1a1a] border border-[#00b4ff]/30 text-[#00b4ff] p-2 md:p-3 rounded-xl shadow-[0_0_15px_rgba(0,180,255,0.2)] flex-shrink-0">
              <Zap className="w-5 h-5 md:w-6 md:h-6 fill-current animate-pulse opacity-90" />
            </div>
            <div>
              <h1 className="font-display text-base md:text-2xl font-bold text-white tracking-tight leading-tight whitespace-nowrap">Guia PBEV <span className="block sm:inline text-[#00b4ff]">{t('header.titleSuffix')}</span></h1>
              <p className="hidden md:block text-[11px] text-[#a0a0a0] font-semibold uppercase tracking-[0.2em] mt-1">{t('header.subtitle')}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">

            {/* Secondary tools — grouped icon rail (desktop only) */}
            <div className="hidden md:flex items-center bg-white/5 border border-white/10 rounded-xl p-1 gap-0.5">
              <button
                onClick={() => setIsChargingMapOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white/60 hover:text-[#00b4ff] hover:bg-[#00b4ff]/10 transition-all text-xs font-bold"
                title={t('chargingMap.title')}
              >
                <MapPin className="w-4 h-4" />
                <span className="hidden xl:inline">{t('chargingMap.mapBtn')}</span>
              </button>
              <div className="w-px h-5 bg-white/10" />
              <button
                onClick={() => setIsRoutePlannerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white/60 hover:text-[#00b4ff] hover:bg-[#00b4ff]/10 transition-all text-xs font-bold"
                title="Planejar rota EV"
              >
                <RouteIcon className="w-4 h-4" />
                <span className="hidden xl:inline">Rota EV</span>
              </button>
              <div className="w-px h-5 bg-white/10" />
              <a
                href="/parceiros/"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[#37f29b]/80 hover:text-[#37f29b] hover:bg-[#37f29b]/10 transition-all text-xs font-bold"
                title="Programa de parceiros do Guia PBEV"
              >
                <span aria-hidden="true">🤝</span>
                <span className="hidden xl:inline">Parceiros</span>
              </a>
              <div className="w-px h-5 bg-white/10" />
              <a
                href="/acessorios"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white/60 hover:text-[#00e5a0] hover:bg-[#00e5a0]/10 transition-all text-xs font-bold"
                title="Acessórios para carro elétrico — carregadores, cabos e V2L"
              >
                <span aria-hidden="true">🔌</span>
                <span className="hidden md:inline">Acessórios</span>
              </a>
              <div className="w-px h-5 bg-white/10" />
              <a
                href="https://instagram.com/guiapbevbrasil"
                target="_blank"
                rel="noopener noreferrer"
                title="@guiapbevbrasil no Instagram"
                className="flex items-center px-3 py-2 rounded-lg text-white/60 hover:text-[#E1306C] hover:bg-[#E1306C]/10 transition-all"
              >
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <circle cx="12" cy="12" r="4"/>
                  <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
                </svg>
              </a>
              <div className="w-px h-5 bg-white/10" />
              <button
                onClick={() => window.print()}
                className="flex items-center px-3 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all"
                title={t('header.print')}
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>

            {/* Favorites */}
            <button
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              className={`flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-3 md:px-4 py-2 md:py-2.5 rounded-xl transition-all border ${showFavoritesOnly ? 'bg-[#00b4ff]/10 border-[#00b4ff]/50 text-[#00b4ff]' : 'bg-white/5 border-white/10 text-[#a0a0a0] hover:text-white hover:bg-white/10'}`}
              title={t('header.viewFavorites')}
              aria-label={t('header.viewFavorites')}
              aria-pressed={showFavoritesOnly}
            >
              <Heart className={`w-4 h-4 md:w-5 md:h-5 ${showFavoritesOnly ? 'fill-current' : ''}`} />
              <span className="text-sm font-bold hidden lg:inline">{t('header.favorites')}</span>
              {favorites.length > 0 && (
                <span className="bg-[#00b4ff] text-black text-[10px] font-black px-1.5 py-0.5 rounded-full">{favorites.length}</span>
              )}
            </button>

            {/* Language toggle */}
            <div className="hidden md:block bg-white/5 border border-white/10 rounded-xl p-0.5">
              <LanguageToggle />
            </div>

            {/* Simulator — desktop only (mobile has it in the sticky bar below) */}
            <button
              onClick={() => setIsSimulatorModalOpen(true)}
              className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-[#00b4ff] hover:bg-[#33c9ff] hover:-translate-y-0.5 text-black rounded-xl font-black transition-all shadow-[0_0_20px_rgba(0,180,255,0.3)] uppercase tracking-widest text-xs"
            >
              <BarChart2 className="w-4 h-4" />
              {t('simulator.headerBtn', 'Simulador')}
            </button>

            {/* Suggest EV — secondary mobile actions live in the compact menu */}
            <MobileHeaderMenu onSuggestChat={() => setTriggerSuggestChat(true)} />
            <div className="relative hidden md:block">
              <button
                onClick={() => setShowSuggestMenu(prev => !prev)}
                className="flex items-center gap-1.5 bg-[#00b4ff]/10 hover:bg-[#00b4ff]/20 text-[#00b4ff] border border-[#00b4ff]/30 px-3 md:px-4 py-2 md:py-2.5 rounded-xl font-black transition-all"
                title={t('addVehicle.headerBtn')}
              >
                <Lightbulb className="w-4 h-4 md:w-5 md:h-5" />
                <span className="hidden xl:inline uppercase text-sm tracking-wide">{t('addVehicle.headerBtn')}</span>
              </button>

              {showSuggestMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowSuggestMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 z-50 bg-[#1a1a1a] border border-white/10 rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6)] p-4 w-64 flex flex-col gap-3">
                    <p className="text-white/70 text-xs leading-relaxed">{t('addVehicle.menuPrompt', 'Tem conta no GitHub?')}</p>
                    <a
                      href="https://github.com/fabao2024/Guia-PBEV-Brasil/issues/new?template=sugestao-ev.yml"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShowSuggestMenu(false)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-sm font-semibold transition-all"
                    >
                      <span>✅</span>
                      <span>{t('addVehicle.menuGithub', 'Sim — abrir formulário GitHub')}</span>
                    </a>
                    <button
                      onClick={() => { setShowSuggestMenu(false); setTriggerSuggestChat(true); }}
                      className="flex items-center gap-2 px-4 py-2.5 bg-[#00b4ff]/10 hover:bg-[#00b4ff]/20 border border-[#00b4ff]/30 rounded-xl text-[#00b4ff] text-sm font-semibold transition-all"
                    >
                      <span>💬</span>
                      <span>{t('addVehicle.menuChat', 'Não — usar o Consultor IA')}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden max-w-[1600px] mx-auto w-full relative">

        {/* SIDEBAR */}
        <Sidebar
          filters={filters}
          setFilters={setFilters}
          allBrands={allBrands}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* MAIN CONTENT */}
        <main className="flex-1 min-w-0 overflow-y-auto p-4 md:p-8 scroll-smooth relative w-full pb-36">

          {/* Mobile Action Row: Filter + Simulator + Mapa + Acessórios */}
          <div className="md:hidden sticky top-0 z-30 grid grid-cols-2 sm:grid-cols-5 gap-2 -mx-4 px-4 py-2 mb-2 bg-[#0a0a0a] border-b border-white/5">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="min-w-0 min-h-11 bg-[#0e0f1a]/95 backdrop-blur-xl border border-white/10 text-white font-bold py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 hover:bg-[#1a1a1a] active:scale-95 transition-all"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#00b4ff]" />
              <span className="text-sm">{t('filterMobile.filterVehicles')}</span>
            </button>
            <button
              onClick={() => setIsSimulatorModalOpen(true)}
              className="min-w-0 min-h-11 bg-[#00b4ff]/10 border border-[#00b4ff]/30 text-[#00b4ff] font-black py-3 px-3 rounded-xl shadow-lg flex items-center justify-center gap-1.5 hover:bg-[#00b4ff]/20 active:scale-95 transition-all whitespace-nowrap"
            >
              <BarChart2 className="w-4 h-4" />
              <span className="text-[11px] uppercase tracking-wide font-black">{t('simulator.headerBtn', 'Simulador')}</span>
            </button>
            <button
              onClick={() => setIsRoutePlannerOpen(true)}
              className="min-w-0 min-h-11 bg-white/5 border border-white/10 text-white/70 font-black py-3 px-3 rounded-xl shadow-lg flex items-center justify-center gap-1.5 hover:bg-[#00b4ff]/10 hover:border-[#00b4ff]/30 hover:text-[#00b4ff] active:scale-95 transition-all whitespace-nowrap"
              title="Planejar rota EV"
            >
              <RouteIcon className="w-4 h-4" />
              <span className="text-[11px] uppercase tracking-wide font-black">Rota</span>
            </button>
            <button
              onClick={() => setIsChargingMapOpen(true)}
              className="min-w-0 min-h-11 bg-white/5 border border-white/10 text-white/70 font-black py-3 px-3 rounded-xl shadow-lg flex items-center justify-center gap-1.5 hover:bg-[#00b4ff]/10 hover:border-[#00b4ff]/30 hover:text-[#00b4ff] active:scale-95 transition-all whitespace-nowrap"
              title={t('chargingMap.title')}
            >
              <MapPin className="w-4 h-4" />
              <span className="text-[11px] uppercase tracking-wide font-black">{t('chargingMap.mapBtn')}</span>
            </button>
            <a
              href="/acessorios"
              className="col-span-2 sm:col-span-1 min-w-0 min-h-11 bg-[#00e5a0]/10 border border-[#00e5a0]/30 text-[#00e5a0] font-black py-3 px-3 rounded-xl shadow-lg flex items-center justify-center gap-1.5 hover:bg-[#00e5a0]/20 active:scale-95 transition-all whitespace-nowrap"
              title="Acessórios para carro elétrico — carregadores, cabos e V2L"
            >
              <PlugZap className="w-4 h-4" />
              <span className="text-[11px] uppercase tracking-wide font-black">Acessórios</span>
            </a>
          </div>

          {/* Dashboard stats strip + partners CTA */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 mt-1">
            {[
              { value: resultCount, total: CATALOG_ENTRIES.length, label: t('header.vehiclesInDb'), accent: true },
              { value: new Set([...filteredCars, ...announcedCars].map(c => c.brand)).size, total: allBrands.length, label: t('sidebar.brands'), accent: false },
            ].map((stat, i) => (
              <div
                key={i}
                className="rounded-xl border border-white/8 bg-[#0a0b12]/70 backdrop-blur-sm px-3 sm:px-4 py-2.5 sm:py-3 relative overflow-hidden"
              >
                <div className={`absolute top-0 left-0 h-[2px] w-8 ${stat.accent ? 'bg-[#00b4ff]' : 'bg-white/20'}`} />
                <div className="font-display text-lg sm:text-2xl font-bold leading-none text-white">
                  {stat.value.toLocaleString('pt-BR')}
                  {stat.total !== undefined && stat.value !== stat.total && (
                    <span className="text-[11px] sm:text-sm font-medium text-white/30">/{stat.total}</span>
                  )}
                </div>
                <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-white/35 font-semibold mt-1 truncate">{stat.label}</div>
              </div>
            ))}
            <a
              href="/parceiros/"
              title="Programa de parceiros do Guia PBEV"
              className="rounded-xl border border-[#37f29b]/30 bg-[#37f29b]/8 hover:bg-[#37f29b]/15 hover:border-[#37f29b]/50 backdrop-blur-sm px-3 sm:px-4 py-2.5 sm:py-3 relative overflow-hidden flex flex-col justify-center transition-all group"
            >
              <div className="absolute top-0 left-0 h-[2px] w-8 bg-[#37f29b]" />
              <div className="font-display text-sm sm:text-lg font-bold leading-none text-[#37f29b] flex items-center gap-1.5">
                <span aria-hidden="true">🤝</span>
                <span>Parceiros</span>
              </div>
              <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-[#37f29b]/50 font-semibold mt-1 truncate group-hover:text-[#37f29b]/80 transition-colors">Seja um parceiro</div>
            </a>
          </div>

          {/* Accessories CTA — catálogo de afiliados */}
          <a
            href="/acessorios"
            className="mb-4 flex items-center gap-3 rounded-xl border border-[#00e5a0]/30 bg-[#00e5a0]/8 hover:bg-[#00e5a0]/15 hover:border-[#00e5a0]/50 backdrop-blur-sm px-4 py-3 transition-all group no-underline"
            title="Acessórios para carro elétrico — carregadores, cabos e V2L"
          >
            <span className="shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-[#00e5a0]/15 text-[#00e5a0]">
              <PlugZap className="w-5 h-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-white leading-snug">Acessórios para carro elétrico</span>
              <span className="block text-xs text-white/50 leading-snug mt-0.5">Carregadores, cabos, V2L e kit porta-malas — curadoria do Guia PBEV</span>
            </span>
            <span className="shrink-0 text-xs font-black uppercase tracking-wide text-[#00e5a0] group-hover:translate-x-0.5 transition-transform">Ver →</span>
          </a>

          <DataEvidence />

          {/* Search Bar */}
          <div className="mb-4 relative">
            <div className="relative flex items-center">
              <Search className={`absolute left-4 w-4 h-4 transition-colors pointer-events-none ${query.length > 0 ? 'text-[#00b4ff]' : 'text-[#888]'}`} />
              <input
                type="search"
                autoComplete="off"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={t('search.placeholder')}
                className="w-full bg-[#0a0b12]/80 backdrop-blur-xl border border-white/10 rounded-xl pl-11 pr-10 py-3 text-white placeholder-[#888] text-sm focus:outline-none focus:border-[#00b4ff]/50 focus:ring-1 focus:ring-[#00b4ff]/30 transition-all"
              />
              {query.length > 0 && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 text-[#666] hover:text-white transition-colors"
                  title={t('search.clearSearch')}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {isSearching && (
              <p className="text-xs text-[#a0a0a0] mt-1.5 ml-1">
                {resultCount > 0
                  ? t('search.resultsFor', { count: resultCount, query: query.trim() })
                  : t('search.noResults', { query: query.trim() })}
              </p>
            )}
          </div>

          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-white/45">
              <ArrowDownUp className="h-3.5 w-3.5 text-[#00b4ff]" aria-hidden="true" />
              <label htmlFor="catalog-rank" className="font-semibold">Ordenar catálogo</label>
            </div>
            <select
              id="catalog-rank"
              value={rankMode}
              onChange={event => setRankMode(event.target.value as RankMode)}
              className="w-full sm:w-auto rounded-xl border border-white/10 bg-[#0a0b12]/80 px-3 py-2 text-sm font-semibold text-white/75 focus:border-[#00b4ff]/50 focus:outline-none"
            >
              <option value="catalog">Ordem do catálogo</option>
              <option value="price-asc">Menor preço</option>
              <option value="range-desc">Maior autonomia</option>
              <option value="efficiency-asc">Menor consumo PBE</option>
              <option value="power-desc">Maior potência</option>
            </select>
          </div>

          <section className="mb-4 rounded-2xl border border-[#37f29b]/20 bg-gradient-to-r from-[#071f18] via-[#0a0b12] to-[#003a2b] p-4 md:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 flex-wrap">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[#37f29b] mb-1">Atendimento humano</p>
              <p className="text-sm text-white/70">Prefere conversar antes de preencher? Fale com a Guia PBEV pelo WhatsApp.</p>
            </div>
            <WhatsAppCta
              placement={isLeadCapturePath(location.pathname) ? 'interest' : 'home'}
              className="border border-[#37f29b]/40 bg-[#37f29b]/10 px-4 py-2.5 text-[#8affc7] hover:bg-[#37f29b]/20 whitespace-nowrap"
            />
          </section>

          {LEAD_CAPTURE_ENABLED && (
            <section className="mb-4 rounded-2xl border border-[#00b4ff]/20 bg-gradient-to-r from-[#07111f] via-[#0a0b12] to-[#002b44] p-5 md:p-6 shadow-[0_0_35px_rgba(0,180,255,0.10)] flex flex-col md:flex-row md:items-center md:justify-between gap-4 flex-wrap">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-[#00b4ff] mb-2">Ecossistema para seu EV</p>
                <h2 className="font-display text-xl md:text-2xl font-bold leading-tight text-white">Energia solar, wallbox e limpeza de placas com atendimento qualificado</h2>
                <p className="text-sm text-white/60 mt-1">Piloto regional com revisão humana antes do encaminhamento ao parceiro.</p>
              </div>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
                <button
                  onClick={() => openLeadModal('catalog_banner_solar', null, 'energia_solar_recarga')}
                  className="bg-[#00b4ff] hover:bg-[#33c9ff] text-black font-black px-5 py-3 rounded-xl transition active:scale-[0.98] whitespace-nowrap shadow-[0_0_24px_rgba(0,180,255,0.25)]"
                >
                  Quero energia solar
                </button>
                <button
                  onClick={() => openLeadModal('catalog_banner_wallbox', null, 'wallbox')}
                  className="border border-[#00b4ff]/40 hover:bg-[#00b4ff]/10 text-[#72d7ff] font-black px-5 py-3 rounded-xl transition active:scale-[0.98] whitespace-nowrap"
                >
                  Quero wallbox
                </button>
                <button
                  onClick={() => openLeadModal('catalog_banner_cleaning', null, 'limpeza_sistema_solar')}
                  className="border border-emerald-400/40 hover:bg-emerald-400/10 text-emerald-300 font-black px-5 py-3 rounded-xl transition active:scale-[0.98] whitespace-nowrap"
                >
                  Quero limpeza de placas
                </button>
              </div>
            </section>
          )}

          {/* Active Filters Bar */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap flex-1 min-w-0">
                {filters.brands.map(b => (
                  <span key={b} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#00b4ff]/10 border border-[#00b4ff]/30 text-[#00b4ff] whitespace-nowrap">{b}</span>
                ))}
                {filters.categories.map(c => (
                  <span key={c} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/8 border border-white/15 text-white/70 whitespace-nowrap">{t(`categories.${c}`)}</span>
                ))}
                {filters.maxPrice < 1500000 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/8 border border-white/15 text-white/70 whitespace-nowrap">
                    {t('filterMobile.upToPrice', { value: Math.round(filters.maxPrice / 1000) })}
                  </span>
                )}
                {filters.minRange > DEFAULT_MIN_RANGE && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/8 border border-white/15 text-white/70 whitespace-nowrap">
                    {t('filterMobile.minRange', { value: filters.minRange })}
                  </span>
                )}
                {filters.showNew && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/8 border border-white/15 text-white/70 whitespace-nowrap">{t('filterMobile.newOnly')}</span>
                )}
                {filters.fastChargeOnly && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#00b4ff]/10 border border-[#00b4ff]/30 text-[#00b4ff] whitespace-nowrap">⚡ {t('filterMobile.fastChargeOnly')}</span>
                )}
                {isSearching && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/8 border border-white/15 text-white/70 whitespace-nowrap">"{query}"</span>
                )}
              </div>
              <button
                onClick={handleResetFilters}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider text-[#ef4444] bg-[#ef4444]/8 border border-[#ef4444]/25 hover:bg-[#ef4444]/15 hover:border-[#ef4444]/40 transition-all whitespace-nowrap flex-shrink-0"
              >
                <XCircle className="w-3.5 h-3.5" />
                {t('filterMobile.clearAll')}
              </button>
            </div>
          )}

          {/* Favorites Header Info */}
          {showFavoritesOnly && (
            <div className="mb-6 flex items-center justify-between bg-[#00b4ff]/5 border border-[#00b4ff]/20 p-5 rounded-2xl backdrop-blur-md">
              <div className="flex items-center gap-4">
                <div className="bg-[#00b4ff]/10 p-3 rounded-xl border border-[#00b4ff]/30">
                  <Heart className="w-6 h-6 text-[#00b4ff] fill-current drop-shadow-[0_0_8px_rgba(0,180,255,0.5)]" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">{t('empty.myFavorites')}</h3>
                  <p className="text-sm text-[#a0a0a0]">{t('empty.showingSaved')}</p>
                </div>
              </div>
              <button
                onClick={() => setShowFavoritesOnly(false)}
                className="text-sm font-bold text-[#00b4ff] hover:text-white transition-colors uppercase tracking-wider bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg"
              >
                {t('empty.viewAll')}
              </button>
            </div>
          )}

          {announcedCars.length > 0 && (
            <section aria-labelledby="announced-catalog" className="mb-6">
              <h2 id="announced-catalog" className="font-display text-lg font-bold text-[#ff8c52]">{t('announced.section')}</h2>
              <p className="mb-4 mt-1 text-xs leading-relaxed text-white/60">{t('announced.sectionNote')}</p>
              <div className="grid gap-4">
                {announcedCars.map(car => <AnnouncedCarCard key={`${car.brand}-${car.model}`} car={car} />)}
              </div>
            </section>
          )}

          {/* Grid — apenas modelos com preço participam do ranking e da comparação. */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-6 pb-20">
            {rankedCars.map((car, index) => (
              <div
                key={`${car.model}-${index}`}
                className="card-enter h-full"
                style={{ animationDelay: `${Math.min(index, 11) * 45}ms` }}
              >
                <CarCard
                  car={car}
                  onClick={() => handleVehicleView(car)}
                  isSelectedForCompare={!!compareList.find(c => c.model === car.model)}
                  onToggleCompare={(e) => { e.stopPropagation(); handleToggleCompare(car); }}
                  isFavorite={favorites.includes(car.model)}
                  onToggleFavorite={(e) => { e.stopPropagation(); handleToggleFavorite(car); }}
                />
              </div>
            ))}
          </div>

          {/* Empty State */}
          {resultCount === 0 && (
            <div className="flex flex-col items-center justify-center py-32 text-center animate-in fade-in zoom-in duration-300">
              <div className="bg-[#121212] p-8 rounded-full mb-6 shadow-[0_0_30px_rgba(0,180,255,0.1)] border border-white/5 relative">
                <div className="absolute inset-0 bg-[#00b4ff]/10 rounded-full blur-xl"></div>
                {showFavoritesOnly ? (
                  <Heart className="w-12 h-12 text-[#00b4ff]/40 fill-[#00b4ff]/10 relative z-10" />
                ) : (
                  <Search className="w-12 h-12 text-[#00b4ff]/50 relative z-10" />
                )}
              </div>
              <h3 className="font-display text-3xl font-bold text-white mb-3 tracking-tight">
                {showFavoritesOnly ? t('empty.noFavorites') : t('empty.noVehicles')}
              </h3>
              <p className="text-[#a0a0a0] max-w-md mx-auto text-lg">
                {showFavoritesOnly
                  ? t('empty.noFavoritesDesc')
                  : isSearching
                    ? t('search.noResultsWithFilters')
                    : t('empty.noVehiclesDesc')}
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-8 text-black bg-white hover:bg-gray-200 px-6 py-3 rounded-xl font-bold transition-all hover:scale-105 uppercase tracking-wide text-sm"
              >
                {showFavoritesOnly ? t('empty.backToCatalog') : t('empty.clearFilters')}
              </button>
            </div>
          )}

          <footer className="mt-auto text-center text-xs text-[#444444] border-t border-white/10 pt-8 pb-8">
            <p><strong className="text-[#666666]">{t('footer.dataSource')}</strong> {t('footer.dataDesc')}</p>
            <p className="mt-2 text-[#333333]">{t('footer.disclaimer')}</p>

            {/* Instagram CTA */}
            <div className="mt-6 flex justify-center">
              <a
                href="https://instagram.com/guiapbevbrasil"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl border border-white/10 bg-white/5 hover:border-[#E1306C]/50 hover:bg-[#E1306C]/10 transition-all group"
              >
                <svg className="w-5 h-5 text-[#E1306C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <circle cx="12" cy="12" r="4"/>
                  <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
                </svg>
                <div className="text-left">
                  <div className="text-white font-semibold text-sm leading-none">@guiapbevbrasil</div>
                  <div className="text-[#666666] text-[11px] mt-0.5 group-hover:text-[#a0a0a0] transition-colors">Siga no Instagram</div>
                </div>
              </a>
            </div>

            <p className="mt-4 flex items-center justify-center gap-4">
              <a
                href={`${import.meta.env.BASE_URL}privacy.html`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#333333] hover:text-[#00b4ff] transition-colors"
              >
                {t('footer.privacy')}
              </a>
              <span className="text-[#222222]">·</span>
              <a
                href="/parceiros/"
                className="text-[#333333] hover:text-[#37f29b] transition-colors"
                title="Programa de parceiros do Guia PBEV"
              >
                Parceiros
              </a>
              <span className="text-[#222222]">·</span>
              <a
                href="/acessorios"
                className="text-[#333333] hover:text-[#00e5a0] transition-colors"
                title="Acessórios para carro elétrico — carregadores, cabos e V2L"
              >
                Acessórios
              </a>
              <span className="text-[#222222]">·</span>
              <a
                href="/metodologia"
                className="text-[#333333] hover:text-[#00b4ff] transition-colors"
                title="Metodologia de cálculo do Guia PBEV"
              >
                {t('footer.methodology', 'Metodologia')}
              </a>
            </p>
          </footer>
        </main>

        {/* COMPARISON BAR (Bottom Fixed) */}
        {compareList.length > 0 && (
          <CompareBar cars={compareList} onRemove={removeFromCompare} onClear={clearCompare}
            onCompare={() => {
              setIsCompareModalOpen(true);
              track('Comparison Start', { models: compareList.map(c => c.model).join(','), count: compareList.length });
            }} />
        )}

        {/* Modais e chat sob demanda */}
        <Suspense fallback={null}>
          {/* Details Modal */}
          {selectedCar && (
            <CarDetailsModal
              car={selectedCar}
              onClose={() => setSelectedCar(null)}
              isSelectedForCompare={!!compareList.find(c => c.model === selectedCar.model)}
              onToggleCompare={() => handleToggleCompare(selectedCar)}
              isFavorite={favorites.includes(selectedCar.model)}
              onToggleFavorite={() => handleToggleFavorite(selectedCar)}
              onLeadRequest={LEAD_CAPTURE_ENABLED ? () => openLeadModal('vehicle_detail', selectedCar, 'wallbox') : undefined}
            />
          )}

          {/* Comparison Modal */}
          {isCompareModalOpen && (
            <ComparisonModal
              cars={compareList}
              allCars={CAR_DB}
              onClose={() => setIsCompareModalOpen(false)}
              onRemove={(car) => {
                removeFromCompare(car);
                if (compareList.length <= 1) setIsCompareModalOpen(false);
              }}
              onAdd={(car) => toggleCompare(car)}
            />
          )}

          {/* Simulator Modal */}
          {isSimulatorModalOpen && (
            <SavingsSimulatorModal
              onClose={() => setIsSimulatorModalOpen(false)}
              onLeadRequest={(interest) => {
                setIsSimulatorModalOpen(false);
                openLeadModal('tco_result', null, interest);
              }}
              initialCars={
                compareList.length > 0
                  ? compareList
                  : lastViewedCar
                    ? [lastViewedCar]
                    : []
              }
            />
          )}

          {/* Charging Map Modal */}
          {isChargingMapOpen && (
            <ChargingMapModal onClose={() => setIsChargingMapOpen(false)} />
          )}

          {/* Route Planner Modal */}
          {isRoutePlannerOpen && (
            <RoutePlannerModal onClose={() => setIsRoutePlannerOpen(false)} />
          )}

          {/* AI CHAT */}
          <ChatWidget
            compareBarVisible={compareList.length > 0}
            triggerSuggest={triggerSuggestChat}
            onTriggerSuggestHandled={() => setTriggerSuggestChat(false)}
          />

          {LEAD_CAPTURE_ENABLED && (
            <LeadCaptureModal
              isOpen={leadModalOpen}
              selectedCar={leadCar}
              source={leadSource}
              initialInterest={leadInitialInterest}
              onClose={closeLeadModal}
            />
          )}
        </Suspense>

        {/* Favorite toast */}
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-bottom-4 duration-300 pointer-events-none">
            <div className="bg-[#1a1a1a] border border-white/10 text-white text-sm font-medium px-5 py-3 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.6)] backdrop-blur-md whitespace-nowrap">
              {toast}
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );

  return (
    <Routes>
      <Route path="/carro/:slug" element={<CarDetailPage />} />
      <Route path="/comparar/:slugA/:slugB" element={<CompareDetailPage />} />
      <Route path="/parceiros/*" element={<PartnerApplicationsPage />} />
      <Route path="/metodologia" element={<MethodologyPage />} />
      <Route path="/acessorios" element={<AccessoriesPage />} />
      <Route path="/interesse" element={catalogContent} />
      <Route path="*" element={catalogContent} />
    </Routes>
  );
}
