import React, { useMemo, useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import CarDetailPage from './pages/CatalogCarDetailPage';
import CompareDetailPage from './pages/CompareDetailPage';
import ComparePage from './pages/ComparePage';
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
const ComparisonModal = lazy(() => import('./components/ComparisonModal'));
const SavingsSimulatorModal = lazy(() => import('./components/SavingsSimulatorModal'));
const ChargingMapModal = lazy(() => import('./components/ChargingMapModal').then(m => ({ default: m.ChargingMapModal })));
const RoutePlannerModal = lazy(() => import('./components/RoutePlannerModal').then(m => ({ default: m.RoutePlannerModal })));
import { isLeadCapturePath, LEAD_CAPTURE_ENABLED } from './config/leadCapture';
import { Zap, Printer, Search, SlidersHorizontal, X, Heart, BarChart2, Lightbulb, XCircle, MapPin, Route as RouteIcon, ArrowDownUp, PlugZap, Handshake } from 'lucide-react';
import { useCarFilter } from './hooks/useCarFilter';
import { useFavorites } from './hooks/useFavorites';
import { useCompare } from './hooks/useCompare';
import { useSearch } from './hooks/useSearch';
import { useJsonLd } from './hooks/useJsonLd';
import { Car, LeadInterest, ALL_POWERTRAINS, DEFAULT_MIN_RANGE } from './types';
import { track } from './utils/analytics';
import { findCarBySlug, toSlug } from './utils/slug';
import { sortCars, type RankMode } from './utils/ranking';
import { bestSellerPosition } from './constants/bestSellers';
import { carMetaDescription, electricRangeOf, powertrainOf } from './utils/powertrain';
import DataEvidence from './components/DataEvidence';
import { CATALOG_EVIDENCE } from './constants/catalogEvidence';
import { countPowertrainFacets } from './utils/powertrainFacetCounts';

const CATALOG_ENTRIES = [...CAR_DB, ...ANNOUNCED_CARS];

export default function App() {
  const { t, i18n } = useTranslation();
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
    // Vindo da ficha, o formulário chega com o veículo preenchido.
    const carParam = params.get('carro');
    setLeadCar(carParam ? findCarBySlug(carParam, CAR_DB) ?? null : null);
    setLeadInitialInterest(interest);
    setLeadModalOpen(true);
    track('lead_funnel_open', { source, interest });
  }, [location.pathname, location.search]);

  const closeLeadModal = () => {
    setLeadModalOpen(false);
    if (isLeadCapturePath(location.pathname)) navigate('/', { replace: true });
  };

  // Fase 2: clicar no card abre a ficha como página (/carro/:slug), não o
  // modal. Filtros vivem no App (persistem entre rotas); o scroll do
  // catálogo é salvo aqui e restaurado na volta (history back).
  const catalogScrollRef = useRef<number | null>(null);
  const handleVehicleView = (car: Car) => {
    catalogScrollRef.current = window.scrollY;
    setLastViewedCar(car);
    navigate(`/carro/${toSlug(car.brand, car.model)}`, { state: { fromCatalog: true } });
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

  useEffect(() => {
    if ((location.pathname === '/' || location.pathname === '/interesse') && catalogScrollRef.current !== null) {
      const y = catalogScrollRef.current;
      catalogScrollRef.current = null;
      requestAnimationFrame(() => window.scrollTo(0, y));
    }
  }, [location.pathname]);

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

  // Base facetada dos chips: demais filtros aplicados, propulsão ignorada.
  const facetBaseCars = useMemo(() => {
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
      if (filters.bestSellersScope && bestSellerPosition(toSlug(car.brand, car.model), filters.bestSellersScope) === null) return false;
      return true;
    });
  }, [filters, showFavoritesOnly, favorites, searchResults]);

  const filteredCars = useMemo(
    () => facetBaseCars.filter(car =>
      filters.powertrains.length === 0 || filters.powertrains.includes(car.powertrain ?? 'BEV')),
    [facetBaseCars, filters.powertrains],
  );

  const rankedCars = useMemo(() => {
    const sorted = sortCars(filteredCars, rankMode);
    if (!filters.bestSellersScope) return sorted;
    // Mais vendidos: ordem do ranking do recorte (posição, depois preço).
    const scope = filters.bestSellersScope;
    return [...sorted].sort((a, b) =>
      (bestSellerPosition(toSlug(a.brand, a.model), scope) ?? 99) - (bestSellerPosition(toSlug(b.brand, b.model), scope) ?? 99)
      || a.price - b.price);
  }, [filteredCars, rankMode, filters.bestSellersScope]);
  // Pré-lançamentos na mesma semântica facetada: base sem propulsão, depois
  // aplica a seleção (equivale a selectAnnouncedCars com os filtros cheios).
  const announcedFacetBase = useMemo(
    () => selectAnnouncedCars(
      ANNOUNCED_CARS,
      { ...filters, powertrains: [...ALL_POWERTRAINS] },
      query, showFavoritesOnly, favorites,
    ),
    [filters, query, showFavoritesOnly, favorites],
  );
  const announcedCars = useMemo(
    () => announcedFacetBase.filter(car =>
      filters.powertrains.length === 0 || filters.powertrains.includes(car.powertrain ?? 'BEV')),
    [announcedFacetBase, filters.powertrains],
  );
  // Contagens dos chips: catálogo exibido (em linha + pré-lançamentos que
  // passam nos demais filtros), sem considerar a seleção de propulsão.
  const powertrainCounts = useMemo(
    () => countPowertrainFacets([...facetBaseCars, ...announcedFacetBase]),
    [facetBaseCars, announcedFacetBase],
  );
  const resultCount = filteredCars.length + announcedCars.length;

  // Combined reset for filters, favorites mode and search
  const handleResetFilters = () => {
    resetFilters();
    setShowFavoritesOnly(false);
    clearSearch();
  };

  // Redesign Fase 1 — hero/editorial home helpers
  const catalogRef = useRef<HTMLElement | null>(null);
  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const handleNavCompare = () => {
    if (compareList.length > 0) {
      setIsCompareModalOpen(true);
      track('Comparison Start', { models: compareList.map(c => c.model).join(','), count: compareList.length });
    } else {
      navigate('/comparar');
    }
  };
  // Chips multi-select sincronizados com a sidebar (mesmo estado
  // filters.powertrains): a partir de "Todos", o primeiro clique isola a
  // propulsão; cliques seguintes somam/removem (ex.: BEV+PHEV+REEV = carro
  // com tomada, sem HEV). Desmarcar a última volta para "Todos" — o conjunto
  // nunca fica vazio. "Todos" limpa a seleção.
  const togglePowertrainChip = (pt: 'BEV' | 'PHEV' | 'HEV' | 'REEV' | null) => {
    if (pt === null) {
      setFilters(prev => ({ ...prev, powertrains: [...ALL_POWERTRAINS] }));
      return;
    }
    const adding = filters.powertrains.length === ALL_POWERTRAINS.length
      || !filters.powertrains.includes(pt);
    setFilters(prev => {
      if (prev.powertrains.length === ALL_POWERTRAINS.length) {
        return { ...prev, powertrains: [pt] };
      }
      const next = prev.powertrains.includes(pt)
        ? prev.powertrains.filter(p => p !== pt)
        : ALL_POWERTRAINS.filter(p => p === pt || prev.powertrains.includes(p));
      return { ...prev, powertrains: next.length > 0 ? next : [...ALL_POWERTRAINS] };
    });
    if (adding) track('Filter Applied', { filter_type: 'powertrain', value: pt, source: 'hero_chip' });
  };
  // Freshness stat from the manually maintained catalog update month
  // (CATALOG_EVIDENCE.databaseUpdatedMonth), formatted short per locale:
  // dez/2026 · Dec 2026.
  const [databaseYear, databaseMonth] = CATALOG_EVIDENCE.databaseUpdatedMonth.split('-').map(Number);
  const heroLanguage = i18n.language ?? 'pt-BR';
  const databaseMonthShort = new Intl.DateTimeFormat(heroLanguage, { month: 'short' })
    .format(new Date(databaseYear, databaseMonth - 1, 1))
    .replace('.', '');
  const heroStats = [
    { value: String(CAR_DB.length), label: t('home.statsVehicles') },
    { value: String(allBrands.length), label: t('home.statsBrands') },
    {
      value: heroLanguage.startsWith('en')
        ? `${databaseMonthShort} ${databaseYear}`
        : `${databaseMonthShort.toLowerCase()}/${databaseYear}`,
      label: t('home.statsUpdated'),
    },
  ];

  // True when any filter (besides defaults) is active
  const hasActiveFilters =
    filters.brands.length > 0 ||
    filters.categories.length > 0 ||
    filters.maxPrice < 1500000 ||
    filters.minRange > DEFAULT_MIN_RANGE ||
    filters.showNew ||
    filters.fastChargeOnly ||
    filters.bestSellersScope ||
    filters.powertrains.length !== ALL_POWERTRAINS.length ||
    isSearching;

  const helmetTitle = 'Guia PBEV Brasil — Veículos Eletrificados Homologados';

  const helmetDesc = `Catálogo público com ${CAR_DB.length} veículos eletrificados e ${ANNOUNCED_CARS.length} pré-lançamentos com dados pendentes. Compare dados disponíveis, com fontes e previsões identificadas.`;

  const helmetImage = 'https://guiapbev.cloud/og-cover.jpg';

  // Carro da rota /carro/:slug — liga comparar/favoritar da ficha ao mesmo
  // estado do catálogo.
  const detailSlug = location.pathname.startsWith('/carro/')
    ? decodeURIComponent(location.pathname.slice('/carro/'.length).split('/')[0])
    : null;
  const detailCar = detailSlug ? findCarBySlug(detailSlug, CAR_DB) : undefined;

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
          <div className="flex items-center gap-2 md:gap-3 min-w-0">
            <div className="bg-pbev-panel border border-pbev-cyan/30 text-pbev-cyan p-2 md:p-2.5 rounded-pbev-sm shadow-[0_0_15px_rgba(0,180,255,0.2)] flex-shrink-0">
              <Zap className="w-5 h-5 md:w-6 md:h-6 fill-current" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-base md:text-2xl font-bold text-white tracking-tight leading-tight whitespace-nowrap">Guia PBEV <span className="text-pbev-cyan">{t('header.titleSuffix')}</span></p>
              <p className="hidden md:block label-muted mt-1">{t('header.subtitle')}</p>
            </div>
          </div>

          {/* Navegação principal (desktop) */}
          <nav aria-label={t('header.mainNav')} className="hidden lg:flex items-center gap-1 text-sm font-semibold">
            <button
              onClick={scrollToCatalog}
              className="px-3 py-2 rounded-lg text-white hover:text-pbev-cyan hover:bg-pbev-cyan/10 transition-colors"
              aria-current="page"
            >
              {t('header.catalog')}
            </button>
            <button
              onClick={handleNavCompare}
              className="px-3 py-2 rounded-lg text-pbev-muted hover:text-pbev-cyan hover:bg-pbev-cyan/10 transition-colors"
            >
              {t('header.compare')}
              {compareList.length > 0 && (
                <span className="ml-1.5 bg-pbev-cyan text-black text-[10px] font-black px-1.5 py-0.5 rounded-full">{compareList.length}</span>
              )}
            </button>
            <a
              href="/acessorios"
              className="px-3 py-2 rounded-lg text-pbev-muted hover:text-pbev-cyan hover:bg-pbev-cyan/10 transition-colors"
              title="Acessórios para carro elétrico — carregadores, cabos e V2L"
            >
              {t('header.accessories')}
            </a>
            <a
              href="/parceiros/"
              className="px-3 py-2 rounded-lg text-pbev-muted hover:text-pbev-cyan hover:bg-pbev-cyan/10 transition-colors"
              title="Programa de parceiros do Guia PBEV"
            >
              {t('header.partnersNav')}
            </a>
            <a
              href="/metodologia"
              className="px-3 py-2 rounded-lg text-pbev-muted hover:text-pbev-cyan hover:bg-pbev-cyan/10 transition-colors"
              title="Metodologia de cálculo do Guia PBEV"
            >
              {t('header.methodology')}
            </a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">

            {/* Secondary tools — grouped icon rail (desktop only) */}
            <div className="hidden md:flex items-center bg-white/5 border border-pbev-border rounded-xl p-1 gap-0.5">
              <button
                onClick={() => setIsChargingMapOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-pbev-muted hover:text-pbev-cyan hover:bg-pbev-cyan/10 transition-all text-xs font-bold"
                title={t('chargingMap.title')}
                aria-label={t('chargingMap.title')}
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span className="hidden 2xl:inline">{t('chargingMap.mapBtn')}</span>
              </button>
              <div className="w-px h-5 bg-white/10" aria-hidden="true" />
              <button
                onClick={() => setIsRoutePlannerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-pbev-muted hover:text-pbev-cyan hover:bg-pbev-cyan/10 transition-all text-xs font-bold"
                title={t('header.routeEvTitle')}
                aria-label={t('header.routeEvTitle')}
              >
                <RouteIcon className="w-4 h-4" aria-hidden="true" />
                <span className="hidden 2xl:inline">{t('header.routeEv')}</span>
              </button>
              <div className="w-px h-5 bg-white/10" aria-hidden="true" />
              <a
                href="https://instagram.com/guiapbevbrasil"
                target="_blank"
                rel="noopener noreferrer"
                title={t('header.instagram')}
                aria-label={t('header.instagram')}
                className="flex items-center px-3 py-2 rounded-lg text-pbev-muted hover:text-[#E1306C] hover:bg-[#E1306C]/10 transition-all"
              >
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <circle cx="12" cy="12" r="4"/>
                  <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
                </svg>
              </a>
              <div className="w-px h-5 bg-white/10" aria-hidden="true" />
              <button
                onClick={() => window.print()}
                className="flex items-center px-3 py-2 rounded-lg text-pbev-muted hover:text-white hover:bg-white/10 transition-all"
                title={t('header.print')}
                aria-label={t('header.print')}
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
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
              <span className="text-sm font-bold hidden 2xl:inline">{t('header.favorites')}</span>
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
              className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-pbev-cyan hover:bg-pbev-cyan-strong hover:-translate-y-0.5 text-black rounded-xl font-black transition-all shadow-[0_0_20px_rgba(0,180,255,0.3)] text-sm"
            >
              <BarChart2 className="w-4 h-4" aria-hidden="true" />
              {t('header.simulatorTco')}
            </button>

            {/* Suggest EV — secondary mobile actions live in the compact menu */}
            <MobileHeaderMenu onSuggestChat={() => setTriggerSuggestChat(true)} onCompare={handleNavCompare} />
            <div className="relative hidden md:block">
              <button
                onClick={() => setShowSuggestMenu(prev => !prev)}
                className="flex items-center gap-1.5 bg-[#00b4ff]/10 hover:bg-[#00b4ff]/20 text-[#00b4ff] border border-[#00b4ff]/30 px-3 md:px-4 py-2 md:py-2.5 rounded-xl font-black transition-all"
                title={t('addVehicle.headerBtn')}
              >
                <Lightbulb className="w-4 h-4 md:w-5 md:h-5" />
                <span className="hidden 2xl:inline uppercase text-sm tracking-wide">{t('addVehicle.headerBtn')}</span>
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
        <main className="flex-1 min-w-0 overflow-y-auto p-4 md:p-8 scroll-smooth relative w-full pb-40 md:pb-36">

          {/* Mobile Action Row: Filter + Simulator + Mapa + Acessórios */}
          <div className="md:hidden sticky top-0 z-30 grid grid-cols-5 gap-1.5 -mx-4 px-3 py-2 mb-2 bg-[#0a0a0a]/95 backdrop-blur border-b border-white/5">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="min-w-0 min-h-11 bg-[#0e0f1a]/95 border border-white/10 text-white font-bold py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 hover:bg-[#1a1a1a] active:scale-95 transition-all"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#00b4ff]" />
              <span className="text-[10px] leading-tight text-center">{t('filterMobile.filterVehicles')}</span>
            </button>
            <button
              onClick={() => setIsSimulatorModalOpen(true)}
              className="min-w-0 min-h-11 bg-[#00b4ff]/10 border border-[#00b4ff]/30 text-[#00b4ff] font-black py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 hover:bg-[#00b4ff]/20 active:scale-95 transition-all"
            >
              <BarChart2 className="w-4 h-4" />
              <span className="text-[10px] leading-tight text-center font-black">{t('simulator.headerBtn', 'Simulador')}</span>
            </button>
            <button
              onClick={() => setIsRoutePlannerOpen(true)}
              className="min-w-0 min-h-11 bg-white/5 border border-white/10 text-white/70 font-black py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 hover:bg-[#00b4ff]/10 hover:border-[#00b4ff]/30 hover:text-[#00b4ff] active:scale-95 transition-all"
              title="Planejar rota EV"
            >
              <RouteIcon className="w-4 h-4" />
              <span className="text-[10px] leading-tight text-center font-black">Rota</span>
            </button>
            <button
              onClick={() => setIsChargingMapOpen(true)}
              className="min-w-0 min-h-11 bg-white/5 border border-white/10 text-white/70 font-black py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 hover:bg-[#00b4ff]/10 hover:border-[#00b4ff]/30 hover:text-[#00b4ff] active:scale-95 transition-all"
              title={t('chargingMap.title')}
            >
              <MapPin className="w-4 h-4" />
              <span className="text-[10px] leading-tight text-center font-black">{t('chargingMap.mapBtn')}</span>
            </button>
            <a
              href="/acessorios"
              className="min-w-0 min-h-11 bg-pbev-cyan/10 border border-pbev-cyan/30 text-pbev-cyan font-black py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 hover:bg-pbev-cyan/20 active:scale-95 transition-all"
              title="Acessórios para carro elétrico — carregadores, cabos e V2L"
            >
              <PlugZap className="w-4 h-4" />
              <span className="text-[10px] leading-tight text-center font-black">Acessórios</span>
            </a>
          </div>

          {/* HERO editorial — proposta de valor, busca, chips e estatísticas reais */}
          <section aria-labelledby="home-headline" className="relative mb-8 mt-2 md:mt-6">
            <div className="absolute -top-10 left-0 w-[560px] max-w-full h-[260px] bg-pbev-cyan/10 rounded-full blur-[120px] pointer-events-none" aria-hidden="true" />
            <div className="relative">
              <p className="label-eyebrow">{t('home.eyebrow')}</p>
              <h1 id="home-headline" className="font-display text-[2rem] sm:text-4xl md:text-6xl font-bold leading-[1.08] tracking-tight text-white mt-3 max-w-3xl">
                {t('home.headline')}
              </h1>
              <p className="text-pbev-muted text-base md:text-lg leading-relaxed mt-4 max-w-2xl">
                {t('home.subheadline')}
              </p>

              {/* Search — ligada ao estado de busca existente */}
              <div className="mt-6 max-w-2xl relative">
                <div className="relative flex items-center">
                  <Search className={`absolute left-5 w-5 h-5 transition-colors pointer-events-none ${query.length > 0 ? 'text-pbev-cyan' : 'text-pbev-faint'}`} aria-hidden="true" />
                  <input
                    type="search"
                    autoComplete="off"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={t('search.placeholder')}
                    aria-label={t('search.placeholder')}
                    className="w-full bg-pbev-panel/90 backdrop-blur-xl border border-pbev-border rounded-full pl-12 pr-12 py-3.5 text-white placeholder-pbev-faint text-base focus:outline-none focus:border-pbev-cyan/60 focus:ring-2 focus:ring-pbev-cyan/30 transition-all"
                  />
                  {query.length > 0 && (
                    <button
                      onClick={clearSearch}
                      className="absolute right-4 text-pbev-faint hover:text-white transition-colors"
                      title={t('search.clearSearch')}
                      aria-label={t('search.clearSearch')}
                    >
                      <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {isSearching && (
                  <p className="text-sm text-pbev-muted mt-2 ml-2">
                    {resultCount > 0
                      ? t('search.resultsFor', { count: resultCount, query: query.trim() })
                      : t('search.noResults', { query: query.trim() })}
                  </p>
                )}
              </div>

              {/* Chips de propulsão — ligados aos filtros existentes */}
              <div className="mt-4 flex gap-2 overflow-x-auto -mx-4 px-4 pb-1 md:mx-0 md:px-0 md:pb-0 md:flex-wrap md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label={t('home.chipsLabel')}>
                {([
                  { pt: null, label: t('home.chipsAll'), count: powertrainCounts.total },
                  { pt: 'BEV' as const, label: t('home.chipBev'), count: powertrainCounts.BEV },
                  { pt: 'PHEV' as const, label: t('home.chipPhev'), count: powertrainCounts.PHEV },
                  { pt: 'REEV' as const, label: t('home.chipReev'), count: powertrainCounts.REEV },
                  { pt: 'HEV' as const, label: t('home.chipHev'), count: powertrainCounts.HEV },
                ]).map(chip => {
                  const active = chip.pt === null
                    ? filters.powertrains.length === ALL_POWERTRAINS.length
                    : filters.powertrains.length !== ALL_POWERTRAINS.length
                      && filters.powertrains.includes(chip.pt);
                  return (
                    <button
                      key={chip.label}
                      onClick={() => togglePowertrainChip(chip.pt)}
                      aria-pressed={active}
                      aria-label={t('home.chipWithCount', { label: chip.label, count: chip.count })}
                      className={`min-h-11 shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-sm font-semibold border transition-all inline-flex items-center gap-1.5 ${active
                        ? 'bg-pbev-cyan text-black border-pbev-cyan shadow-[0_0_18px_rgba(0,180,255,0.35)]'
                        : 'bg-white/5 text-pbev-muted border-pbev-border hover:text-white hover:border-pbev-cyan/50'}`}
                    >
                      {chip.label}
                      <span aria-hidden="true" className={`text-xs font-bold tabular-nums ${active ? 'text-black/60' : 'text-pbev-faint'}`}>
                        {chip.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Estatísticas reais computadas dos dados */}
              <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                {heroStats.map(stat => (
                  <div key={stat.label}>
                    <p className="font-display text-3xl md:text-4xl font-bold leading-none text-white">
                      {stat.value}
                    </p>
                    <p className="label-muted mt-1.5">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 max-w-3xl">
                <DataEvidence compact />
              </div>
            </div>
          </section>

          {/* Faixa Ecossistema compacta — serviços logo após o hero */}
          <section aria-labelledby="ecosystem-title" className="mb-8 rounded-pbev-lg border border-pbev-cyan/25 bg-gradient-to-r from-[#07111f] via-pbev-panel to-[#002b44] p-4 md:p-5 shadow-[0_0_35px_rgba(0,180,255,0.08)]">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="min-w-0 xl:max-w-md">
                <h2 id="ecosystem-title" className="font-display text-xl md:text-2xl font-bold text-white tracking-tight">{t('home.ecosystemTitle')}</h2>
                <p className="text-sm text-pbev-muted mt-1 leading-relaxed">{t('home.ecosystemSubtitle')}</p>
                {LEAD_CAPTURE_ENABLED && (
                  <p className="text-xs text-pbev-faint mt-1.5">{t('home.ecosystemNote')}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 md:flex md:flex-wrap xl:max-w-2xl xl:justify-end">
                {LEAD_CAPTURE_ENABLED && (
                  <>
                    <button
                      onClick={() => openLeadModal('catalog_banner_solar', null, 'energia_solar_recarga')}
                      className="min-h-11 bg-pbev-cyan hover:bg-pbev-cyan-strong text-black text-sm font-black px-3 md:px-4 py-2.5 rounded-xl transition active:scale-[0.98] shadow-[0_0_24px_rgba(0,180,255,0.25)]"
                    >
                      {t('home.leadSolar')}
                    </button>
                    <button
                      onClick={() => openLeadModal('catalog_banner_wallbox', null, 'wallbox')}
                      className="min-h-11 border border-pbev-cyan/40 hover:bg-pbev-cyan/10 text-pbev-cyan-soft text-sm font-black px-3 md:px-4 py-2.5 rounded-xl transition active:scale-[0.98]"
                    >
                      {t('home.leadWallbox')}
                    </button>
                    <button
                      onClick={() => openLeadModal('catalog_banner_cleaning', null, 'limpeza_sistema_solar')}
                      className="min-h-11 border border-pbev-cyan/40 hover:bg-pbev-cyan/10 text-pbev-cyan-soft text-sm font-black px-3 md:px-4 py-2.5 rounded-xl transition active:scale-[0.98]"
                    >
                      {t('home.leadCleaning')}
                    </button>
                  </>
                )}
                <WhatsAppCta
                  placement={isLeadCapturePath(location.pathname) ? 'interest' : 'home'}
                  className="min-h-11 w-full md:w-auto border border-pbev-green/40 bg-pbev-green/10 px-3 md:px-4 py-2.5 text-sm text-pbev-green hover:bg-pbev-green/20"
                />
                <a
                  href="/acessorios"
                  className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-pbev-border bg-white/[0.03] hover:border-pbev-cyan/50 hover:bg-pbev-cyan/5 px-3 md:px-4 py-2.5 text-sm font-black text-white transition-all no-underline"
                  title={t('home.accessoriesDesc')}
                >
                  <PlugZap className="w-4 h-4 text-pbev-cyan" aria-hidden="true" />
                  <span>{t('header.accessories')}</span>
                </a>
                <a
                  href="/parceiros/"
                  className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-pbev-border bg-white/[0.03] hover:border-pbev-cyan/50 hover:bg-pbev-cyan/5 px-3 md:px-4 py-2.5 text-sm font-black text-white transition-all no-underline"
                  title={t('home.partnersDesc')}
                >
                  <Handshake className="w-4 h-4 text-pbev-cyan" aria-hidden="true" />
                  <span>{t('header.partnersNav')}</span>
                </a>
              </div>
            </div>
          </section>

          {/* Cabeçalho do catálogo + ordenação */}
          <section ref={catalogRef} aria-labelledby="catalog-title" className="scroll-mt-4 mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="catalog-title" className="font-display text-2xl md:text-3xl font-bold text-white tracking-tight">{t('home.catalogTitle')}</h2>
              <p className="text-sm text-pbev-faint mt-1">{t('home.resultsCount', { count: resultCount })}</p>
            </div>
            <div className="flex items-center gap-2">
              <ArrowDownUp className="h-4 w-4 text-pbev-cyan" aria-hidden="true" />
              <label htmlFor="catalog-rank" className="text-sm font-semibold text-pbev-muted">{t('home.sortLabel')}</label>
              <select
                id="catalog-rank"
                value={rankMode}
                onChange={event => setRankMode(event.target.value as RankMode)}
                className="rounded-xl border border-pbev-border bg-pbev-panel px-3 py-2.5 text-sm font-semibold text-white focus:border-pbev-cyan/60 focus:outline-none"
              >
                <option value="catalog">Ordem do catálogo</option>
                <option value="best-sellers">🏆 Mais vendidos (família/modelo)</option>
                <option value="price-asc">Menor preço</option>
                <option value="range-desc">Maior autonomia</option>
                <option value="efficiency-asc">Menor consumo PBE</option>
                <option value="power-desc">Maior potência</option>
              </select>
            </div>
          </section>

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
                {filters.bestSellersScope && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#00b4ff]/10 border border-[#00b4ff]/30 text-[#00b4ff] whitespace-nowrap">🏆 {t('filterMobile.bestSellers')}{filters.bestSellersScope !== 'geral' ? ` · ${filters.bestSellersScope}` : ''}</span>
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
                  bestSellersScope={filters.bestSellersScope}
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

          {/* Pré-lançamentos — depois do catálogo (conteúdo preservado) */}
          {announcedCars.length > 0 && (
            <section aria-labelledby="announced-catalog" className="mb-6">
              <h2 id="announced-catalog" className="font-display text-lg font-bold text-[#ff8c52]">{t('announced.section')}</h2>
              <p className="mb-4 mt-1 text-xs leading-relaxed text-white/60">{t('announced.sectionNote')}</p>
              <div className="grid gap-4">
                {announcedCars.map(car => <AnnouncedCarCard key={`${car.brand}-${car.model}`} car={car} />)}
              </div>
            </section>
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
                className="text-[#333333] hover:text-pbev-cyan transition-colors"
                title="Programa de parceiros do Guia PBEV"
              >
                Parceiros
              </a>
              <span className="text-[#222222]">·</span>
              <a
                href="/acessorios"
                className="text-[#333333] hover:text-pbev-cyan transition-colors"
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
                openLeadModal('simulator_result', null, interest);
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
      <Route
        path="/carro/:slug"
        element={(
          <CarDetailPage
            isSelectedForCompare={detailCar ? !!compareList.find(c => c.model === detailCar.model) : false}
            onToggleCompare={detailCar ? () => handleToggleCompare(detailCar) : undefined}
            isFavorite={detailCar ? favorites.includes(detailCar.model) : false}
            onToggleFavorite={detailCar ? () => handleToggleFavorite(detailCar) : undefined}
          />
        )}
      />
      <Route path="/comparar" element={<ComparePage />} />
      <Route path="/comparar/:pair" element={<CompareDetailPage />} />
      {/* Rota legada do confronto; canonical aponta para o formato -vs- */}
      <Route path="/comparar/:slugA/:slugB" element={<CompareDetailPage />} />
      <Route path="/parceiros/*" element={<PartnerApplicationsPage />} />
      <Route path="/metodologia" element={<MethodologyPage />} />
      <Route path="/acessorios" element={<AccessoriesPage />} />
      <Route path="/interesse" element={catalogContent} />
      <Route path="*" element={catalogContent} />
    </Routes>
  );
}
