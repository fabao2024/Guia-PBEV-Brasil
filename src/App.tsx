import React, { Fragment, useMemo, useState, useEffect, useRef } from 'react';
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
import { LazyPanel } from './components/ErrorBoundary';
import { lazyWithRetry } from './utils/lazyWithRetry';

// Componentes interaction-gated carregados sob demanda para reduzir o bundle
// crítico (chat IA, mapa/rota com leaflet, simulador e modais de detalhe).
const ChatWidget = lazyWithRetry(() => import('./components/ChatWidget'));
const LeadCaptureModal = lazyWithRetry(() => import('./components/LeadCaptureModal'));
const ComparisonModal = lazyWithRetry(() => import('./components/ComparisonModal'));
const SavingsSimulatorModal = lazyWithRetry(() => import('./components/SavingsSimulatorModal'));
const ChargingMapModal = lazyWithRetry(() => import('./components/ChargingMapModal').then(m => ({ default: m.ChargingMapModal })));
const RoutePlannerModal = lazyWithRetry(() => import('./components/RoutePlannerModal').then(m => ({ default: m.RoutePlannerModal })));
import { isLeadCapturePath, LEAD_CAPTURE_ENABLED } from './config/leadCapture';
import { Zap, Search, X, Heart, Calculator, XCircle, MapPin, PlugZap, CarFront, MessageSquare } from 'lucide-react';
import { useCarFilter } from './hooks/useCarFilter';
import { useFavorites } from './hooks/useFavorites';
import { useCompare } from './hooks/useCompare';
import { useSearch } from './hooks/useSearch';
import { useJsonLd } from './hooks/useJsonLd';
import { Car, LeadInterest, ALL_POWERTRAINS, DEFAULT_MIN_RANGE } from './types';
import { track } from './utils/analytics';
import { findCarBySlug, toSlug } from './utils/slug';
import { sortCars, topSellerHighlights, type RankMode } from './utils/ranking';
import { BEST_SELLERS_REFERENCE, bestSellerPosition } from './constants/bestSellers';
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

  // Link do consultor para o simulador: /?abrir=economia.
  useEffect(() => {
    if (location.pathname !== '/' || new URLSearchParams(location.search).get('abrir') !== 'economia') return;
    setIsSimulatorModalOpen(true);
    navigate('/', { replace: true });
  }, [location.pathname, location.search, navigate]);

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
  const [triggerSuggestChat, setTriggerSuggestChat] = useState(false);
  const [rankMode, setRankMode] = useState<RankMode>('best-sellers');
  const [showAllCars, setShowAllCars] = useState(false);
  const [chatRequested, setChatRequested] = useState(false);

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
  const databaseMonthLabel = heroLanguage.startsWith('en')
    ? `${databaseMonthShort} ${databaseYear}`
    : `${databaseMonthShort.toLowerCase()}/${databaseYear}`;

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

  // Home sem busca nem filtros: uma versão por modelo mais vendido. O catálogo
  // completo entra em "Ver os N veículos", na busca, nos filtros e nas ordens.
  const highlights = useMemo(() => topSellerHighlights(CAR_DB), []);
  const showHighlights = rankMode === 'best-sellers' && !showAllCars && !hasActiveFilters
    && !showFavoritesOnly && highlights.length > 0;
  const visibleCars = showHighlights ? highlights : rankedCars;

  const openSimulator = () => setIsSimulatorModalOpen(true);
  const openIntent = (intent: 'choose' | 'savings' | 'equip') => {
    track('home_intent_click', { intent });
    if (intent === 'savings') openSimulator();
    if (intent === 'choose') {
      if (window.matchMedia?.('(max-width: 767px)').matches) setIsSidebarOpen(true);
      else scrollToCatalog();
    }
  };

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
    <div className="text-white h-dvh flex flex-col overflow-hidden bg-pbev-bg font-sans relative selection:bg-[#00b4ff] selection:text-black">

      <header className="relative z-[35] flex-shrink-0 border-b border-white/10 bg-pbev-bg">
        <div className="mx-auto flex w-full max-w-[1600px] items-center gap-7 px-4 py-2.5 md:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Zap className="h-6 w-6 flex-shrink-0 fill-current text-pbev-cyan" aria-hidden="true" />
            <p className="whitespace-nowrap text-base font-bold leading-tight text-white md:text-lg">Guia PBEV <span className="text-pbev-cyan-strong">{t('header.titleSuffix')}</span></p>
          </div>

          <nav aria-label={t('header.mainNav')} className="hidden flex-1 items-center gap-5 text-[15px] font-semibold xl:flex 2xl:gap-7">
            <button type="button" onClick={scrollToCatalog} aria-current="page" className="inline-flex min-h-11 items-center whitespace-nowrap text-pbev-cyan-strong transition-colors hover:text-pbev-cyan-soft">{t('header.cars')}</button>
            <button type="button" onClick={handleNavCompare} className="inline-flex min-h-11 items-center whitespace-nowrap text-pbev-text transition-colors hover:text-pbev-cyan-soft">
              {t('header.compare')}{compareList.length > 0 && ` (${compareList.length})`}
            </button>
            <button type="button" onClick={openSimulator} className="inline-flex min-h-11 items-center whitespace-nowrap text-pbev-text transition-colors hover:text-pbev-cyan-soft">{t('header.savings')}</button>
            <button type="button" onClick={() => setIsChargingMapOpen(true)} className="inline-flex min-h-11 items-center whitespace-nowrap text-pbev-text transition-colors hover:text-pbev-cyan-soft">{t('header.chargingMap')}</button>
            <button type="button" onClick={() => setIsRoutePlannerOpen(true)} className="inline-flex min-h-11 items-center whitespace-nowrap text-pbev-text transition-colors hover:text-pbev-cyan-soft">{t('header.planRoute')}</button>
            <a href="/acessorios" className="inline-flex min-h-11 items-center whitespace-nowrap text-pbev-text transition-colors hover:text-pbev-cyan-soft">{t('header.accessories')}</a>
            <button type="button" onClick={() => setChatRequested(true)} className="inline-flex min-h-11 items-center whitespace-nowrap text-pbev-text transition-colors hover:text-pbev-cyan-soft">{t('header.consultant')}</button>
          </nav>

          <div className="ml-auto flex flex-shrink-0 items-center gap-1 xl:gap-4">
            <button
              type="button"
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              className={`flex min-h-11 min-w-11 items-center justify-center gap-2 text-[15px] font-semibold transition-colors ${showFavoritesOnly ? 'text-pbev-cyan-strong' : 'text-pbev-text hover:text-pbev-cyan-soft'}`}
              aria-label={t('header.viewFavorites')}
              aria-pressed={showFavoritesOnly}
            >
              <Heart className={`h-5 w-5 ${showFavoritesOnly ? 'fill-current' : ''}`} aria-hidden="true" />
              <span className="hidden xl:inline">{t('header.favorites')}</span>
              {favorites.length > 0 && <span className="text-sm">{favorites.length}</span>}
            </button>
            <div className="hidden xl:block"><LanguageToggle /></div>
            <MobileHeaderMenu
              onSuggestChat={() => setTriggerSuggestChat(true)}
              onCompare={handleNavCompare}
              onRoute={() => setIsRoutePlannerOpen(true)}
            />
          </div>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <main className="min-h-0 w-full flex-1 overflow-y-auto scroll-smooth">
          <div className={`mx-auto w-full max-w-[1600px] px-4 pt-5 md:px-6 md:pt-10 ${compareList.length > 0 ? 'pb-52 xl:pb-32' : 'pb-24'}`}>

          {/* Topo: busca e três intenções, para os carros aparecerem cedo */}
          <section aria-labelledby="home-headline" className="mb-6 flex flex-col gap-5 md:mb-10 xl:flex-row xl:items-stretch xl:gap-14">
            <div className="flex min-w-0 flex-1 flex-col gap-4 md:gap-5">
              <h1 id="home-headline" className="font-display text-[1.75rem] font-bold leading-[1.1] text-white [text-wrap:balance] md:text-5xl">
                {t('home.headline')}
              </h1>
              <div className="flex gap-2">
                <div className="relative flex min-w-0 flex-1 items-center">
                  <Search className="pointer-events-none absolute left-4 h-5 w-5 text-pbev-muted" aria-hidden="true" />
                  <input
                    type="search"
                    autoComplete="off"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={t('search.short')}
                    aria-label={t('search.placeholder')}
                    className="h-12 w-full min-w-0 text-ellipsis rounded-xl border border-white/20 bg-pbev-panel pl-11 pr-11 text-base text-white placeholder-pbev-muted focus:border-pbev-cyan focus:outline-none focus:ring-2 focus:ring-pbev-cyan/30 md:h-14 [&::-webkit-search-cancel-button]:hidden"
                  />
                  {query.length > 0 && (
                    <button type="button" onClick={clearSearch} className="absolute right-0 flex h-11 w-11 items-center justify-center text-pbev-muted hover:text-white" aria-label={t('search.clearSearch')}>
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <button type="button" onClick={() => setIsSidebarOpen(true)} className="h-12 rounded-xl border border-white/20 bg-pbev-panel px-4 text-[15px] font-semibold text-white md:hidden">
                  {t('home.filters')}
                </button>
              </div>
              {isSearching && (
                <p className="text-sm text-pbev-muted" aria-live="polite">
                  {resultCount > 0
                    ? t('search.resultsFor', { count: resultCount, query: query.trim() })
                    : t('search.noResults', { query: query.trim() })}
                </p>
              )}
              <p className="hidden text-[15px] text-pbev-muted md:block">
                {t('home.dataLine', { vehicles: CAR_DB.length, brands: allBrands.length, month: databaseMonthLabel })}{' '}
                <a href="/metodologia" className="font-semibold text-pbev-cyan-soft underline underline-offset-4 hover:text-white">{t('header.methodology')}</a>
              </p>
            </div>

            <nav aria-label={t('home.intents')} className="grid grid-cols-3 gap-2 md:gap-3 xl:flex-1">
              {([
                { id: 'choose', icon: CarFront, title: t('home.intentChoose'), desc: t('home.intentChooseDesc') },
                { id: 'savings', icon: Calculator, title: t('home.intentSavings'), desc: t('home.intentSavingsDesc') },
                { id: 'equip', icon: PlugZap, title: t('home.intentEquip'), desc: t('home.intentEquipDesc') },
              ] as const).map(({ id, icon: Icon, title, desc }) => {
                const primary = id === 'choose';
                const className = `flex min-h-[92px] flex-col justify-between gap-2.5 rounded-xl p-3 text-left transition-colors md:gap-6 md:rounded-2xl md:p-5 ${primary ? 'bg-pbev-cyan text-black hover:bg-pbev-cyan-strong' : 'bg-[#0f1a26] text-white hover:bg-[#16273a]'}`;
                const body = (
                  <>
                    <Icon className={`h-6 w-6 md:h-7 md:w-7 ${primary ? '' : 'text-pbev-cyan-strong'}`} aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-bold leading-tight md:text-lg">{title}</span>
                      <span className={`mt-1.5 hidden text-sm leading-snug md:block ${primary ? '' : 'text-pbev-muted'}`}>{desc}</span>
                    </span>
                  </>
                );
                return id === 'equip'
                  ? <a key={id} href="/acessorios" onClick={() => openIntent(id)} className={className}>{body}</a>
                  : <button key={id} type="button" onClick={() => openIntent(id)} className={className}>{body}</button>;
              })}
            </nav>
          </section>

          <div className="md:flex md:items-start md:gap-8">
          <Sidebar
            filters={filters}
            setFilters={setFilters}
            allBrands={allBrands}
            powertrainCounts={powertrainCounts}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
          />
          <div className="min-w-0 flex-1">

          <section ref={catalogRef} aria-labelledby="catalog-title" className="mb-3 flex scroll-mt-4 items-center justify-between gap-4 md:mb-4">
            <div className="min-w-0">
              <h2 id="catalog-title" className="font-display text-[1.375rem] font-bold leading-tight text-white md:text-[1.75rem]">
                {showHighlights ? t('home.bestSellersTitle') : t('home.catalogTitle')}
              </h2>
              <p className="mt-1 text-sm text-pbev-muted">
                {showHighlights
                  ? t('home.bestSellersNote', { reference: BEST_SELLERS_REFERENCE })
                  : t('home.resultsCount', { count: resultCount })}
              </p>
            </div>
            <div className="shrink-0">
              <label htmlFor="catalog-rank" className="sr-only">{t('home.sortLabel')}</label>
              <select
                id="catalog-rank"
                value={rankMode}
                onChange={event => setRankMode(event.target.value as RankMode)}
                className="min-h-11 w-36 rounded-xl border border-white/20 bg-pbev-panel px-3 text-sm font-semibold text-white focus:border-pbev-cyan focus:outline-none md:w-auto"
              >
                <option value="best-sellers">Mais vendidos</option>
                <option value="price-asc">Menor preço</option>
                <option value="range-desc">Maior autonomia</option>
                <option value="efficiency-asc">Menor consumo PBE</option>
                <option value="power-desc">Maior potência</option>
                <option value="catalog">Ordem do catálogo</option>
              </select>
            </div>
          </section>

          {/* Chips de propulsão — ligados aos filtros existentes */}
          <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 md:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label={t('home.chipsLabel')}>
            {([
              { pt: null, label: t('home.chipsAll'), full: t('home.chipsAll'), count: powertrainCounts.total },
              { pt: 'BEV' as const, label: t('home.shortBev'), full: t('home.chipBev'), count: powertrainCounts.BEV },
              { pt: 'PHEV' as const, label: t('home.shortPhev'), full: t('home.chipPhev'), count: powertrainCounts.PHEV },
              { pt: 'REEV' as const, label: t('home.shortReev'), full: t('home.chipReev'), count: powertrainCounts.REEV },
              { pt: 'HEV' as const, label: t('home.shortHev'), full: t('home.chipHev'), count: powertrainCounts.HEV },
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
                  aria-label={t('home.chipWithCount', { label: chip.full, count: chip.count })}
                  className={`min-h-11 shrink-0 whitespace-nowrap px-3.5 py-2 rounded-full text-sm font-semibold border transition-all inline-flex items-center gap-1.5 ${active
                    ? 'border-pbev-text bg-pbev-text text-black'
                    : 'border-white/20 text-pbev-text'}`}
                >
                  {chip.label}
                  <span aria-hidden="true" className={`tabular-nums`}>
                    {chip.count}
                  </span>
                </button>
              );
            })}
          </div>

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
          <div className="grid grid-cols-1 gap-3.5 pb-6 sm:grid-cols-2 md:gap-5 xl:grid-cols-3 2xl:grid-cols-4">
            {visibleCars.map((car, index) => (
              <Fragment key={toSlug(car.brand, car.model)}>
                <div className={index < 5 ? 'xl:order-1' : 'xl:order-3'}>
                  <CarCard
                    car={car}
                    compact={index > 1}
                    onClick={() => handleVehicleView(car)}
                    isSelectedForCompare={!!compareList.find(c => c.model === car.model)}
                    onToggleCompare={(e) => { e.stopPropagation(); handleToggleCompare(car); }}
                    isFavorite={favorites.includes(car.model)}
                    onToggleFavorite={(e) => { e.stopPropagation(); handleToggleFavorite(car); }}
                    bestSellersScope={filters.bestSellersScope}
                  />
                </div>
                {index === Math.min(1, visibleCars.length - 1) && !showFavoritesOnly && (
                  <section aria-labelledby="services-title" className="flex flex-col gap-3 rounded-2xl bg-[#0d2b22] p-4 xl:order-2 xl:p-5">
                    <h2 id="services-title" className="font-display text-xl font-bold leading-tight text-white xl:text-[1.6rem]">{t('home.servicesTitle')}</h2>
                    <p className="text-sm leading-relaxed text-[#c4d6ce] xl:text-[15px]">{t('home.servicesText')}</p>
                    {LEAD_CAPTURE_ENABLED && (
                      <div className="flex flex-col">
                        {([
                          ['catalog_banner_wallbox', 'wallbox', 'home.leadWallbox'],
                          ['catalog_banner_solar', 'energia_solar_recarga', 'home.leadSolar'],
                          ['catalog_banner_cleaning', 'limpeza_sistema_solar', 'home.leadCleaning'],
                        ] as const).map(([source, interest, label]) => (
                          <button key={source} type="button" onClick={() => openLeadModal(source, null, interest)}
                            className="flex min-h-11 items-center justify-between border-t border-white/15 text-left text-[15px] font-semibold text-white hover:text-pbev-green">
                            {t(label)} <span aria-hidden="true">→</span>
                          </button>
                        ))}
                      </div>
                    )}
                    <WhatsAppCta
                      placement={isLeadCapturePath(location.pathname) ? 'interest' : 'home'}
                      className="mt-auto min-h-12 bg-pbev-green px-2 text-[15px] !font-bold text-black hover:brightness-110"
                    >
                      {t('home.servicesWhatsapp')}
                    </WhatsAppCta>
                  </section>
                )}
              </Fragment>
            ))}
          </div>
          {showHighlights && (
            <button type="button" onClick={() => setShowAllCars(true)} className="mb-10 min-h-12 w-full rounded-xl border border-white/20 px-4 text-[15px] font-semibold text-white transition-colors hover:border-pbev-cyan">
              {t('home.showAll', { count: resultCount })}
            </button>
          )}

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

          </div>
          </div>

          <footer aria-label={t('home.footer')} className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 text-sm">
            <p className="text-pbev-muted md:hidden">{t('home.dataLine', { vehicles: CAR_DB.length, brands: allBrands.length, month: databaseMonthLabel })}</p>
            <DataEvidence compact />
            <p className="text-pbev-muted">{t('footer.disclaimer')}</p>
            <div className="flex flex-wrap gap-x-6 font-semibold">
              <a href="/parceiros/" className="inline-flex min-h-11 items-center text-pbev-cyan-soft hover:text-white">{t('header.partnersNav')}</a>
              <a href="https://instagram.com/guiapbevbrasil" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-pbev-cyan-soft hover:text-white">Instagram</a>
              <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center text-pbev-cyan-soft hover:text-white">{t('header.print')}</button>
              <button type="button" onClick={() => setTriggerSuggestChat(true)} className="inline-flex min-h-11 items-center text-pbev-cyan-soft hover:text-white">{t('header.suggestChat')}</button>
              <a href="https://github.com/fabao2024/Guia-PBEV-Brasil/issues/new?template=sugestao-ev.yml" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-pbev-cyan-soft hover:text-white">{t('header.suggestGithub')}</a>
              <a href={`${import.meta.env.BASE_URL}privacy.html`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-pbev-cyan-soft hover:text-white">{t('footer.privacy')}</a>
            </div>
          </footer>
          </div>
        </main>

        {/* Barra do celular: ocupa espaço próprio, não cobre os cards */}
        <nav aria-label={t('header.moreOptions')} className="z-30 grid shrink-0 grid-cols-5 border-t border-white/15 bg-pbev-panel px-1 pb-[env(safe-area-inset-bottom)] text-pbev-text xl:hidden">
          <button type="button" onClick={scrollToCatalog} aria-current="page" className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold text-pbev-cyan-strong"><CarFront className="h-5 w-5" aria-hidden="true" />{t('header.cars')}</button>
          <button type="button" onClick={openSimulator} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold"><Calculator className="h-5 w-5" aria-hidden="true" />{t('header.savings')}</button>
          <button type="button" onClick={() => setIsChargingMapOpen(true)} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold"><MapPin className="h-5 w-5" aria-hidden="true" />{t('header.charging')}</button>
          <a href="/acessorios" className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold"><PlugZap className="h-5 w-5" aria-hidden="true" />{t('header.accessories')}</a>
          <button type="button" onClick={() => setChatRequested(true)} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold"><MessageSquare className="h-5 w-5" aria-hidden="true" />{t('header.consultant')}</button>
        </nav>

        {/* COMPARISON BAR (Bottom Fixed) */}
        {compareList.length > 0 && (
          <CompareBar cars={compareList} onRemove={removeFromCompare} onClear={clearCompare}
            onCompare={() => {
              setIsCompareModalOpen(true);
              track('Comparison Start', { models: compareList.map(c => c.model).join(','), count: compareList.length });
            }} />
        )}

        {/* Modais e chat sob demanda */}
        {/* Comparison Modal */}
        {isCompareModalOpen && (
          <LazyPanel area="comparar" onClose={() => setIsCompareModalOpen(false)}>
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
          </LazyPanel>
        )}

        {/* Simulator Modal */}
        {isSimulatorModalOpen && (
          <LazyPanel area="simulador" onClose={() => setIsSimulatorModalOpen(false)}>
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
          </LazyPanel>
        )}

        {/* Charging Map Modal */}
        {isChargingMapOpen && (
          <LazyPanel area="mapa" onClose={() => setIsChargingMapOpen(false)}>
            <ChargingMapModal onClose={() => setIsChargingMapOpen(false)} />
          </LazyPanel>
        )}

        {/* Route Planner Modal */}
        {isRoutePlannerOpen && (
          <LazyPanel area="rota" onClose={() => setIsRoutePlannerOpen(false)}>
            <RoutePlannerModal onClose={() => setIsRoutePlannerOpen(false)} />
          </LazyPanel>
        )}

        {/* AI CHAT */}
        <LazyPanel area="consultor" silent={!chatRequested && !triggerSuggestChat} onClose={() => { setChatRequested(false); setTriggerSuggestChat(false); }}>
          <ChatWidget
            compareBarVisible={compareList.length > 0}
            triggerSuggest={triggerSuggestChat}
            onTriggerSuggestHandled={() => setTriggerSuggestChat(false)}
            openRequested={chatRequested}
            onOpenHandled={() => setChatRequested(false)}
            onOpenSimulator={openSimulator}
          />
        </LazyPanel>

        {LEAD_CAPTURE_ENABLED && (
          <LazyPanel area="pedido" silent={!leadModalOpen} onClose={closeLeadModal}>
            <LeadCaptureModal
              isOpen={leadModalOpen}
              selectedCar={leadCar}
              source={leadSource}
              initialInterest={leadInitialInterest}
              onClose={closeLeadModal}
            />
          </LazyPanel>
        )}

        {/* Favorite toast */}
        {toast && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[200] xl:bottom-6 animate-in fade-in slide-in-from-bottom-4 duration-300 pointer-events-none">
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
