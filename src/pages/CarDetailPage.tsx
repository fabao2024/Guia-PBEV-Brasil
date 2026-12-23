import { useMemo, useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { CAR_DB, BRAND_URLS, INSURANCE_AFFILIATE_URL, isCarNew } from '../constants';
import { findCarBySlug, toSlug } from '../utils/slug';
import { comparePath } from '../utils/comparePairs';
import { useJsonLd } from '../hooks/useJsonLd';
import {
  BatteryCharging, Zap, CheckCircle2, ArrowLeft, ArrowUpRight,
  Scale, Heart, Share2, ChevronDown, Award, Shield, Check, Calculator, PlugZap
} from 'lucide-react';
import { IPVA_BY_STATE } from '../constants/ipvaByState';
import IpvaEstimate from '../components/IpvaEstimate';
import FipeValueBox from '../components/FipeValueBox';
import MarketSalesBox from '../components/MarketSalesBox';
import { useSelectedState } from '../hooks/useSelectedState';
import { getPriceDelta, getLastSnapshot } from '../constants/priceHistory';
import { track } from '../utils/analytics';
import { resolveCarImageUrl } from '../utils/imageUrl';
import { hasDimensions, dimensionProperties } from '../utils/dimensions';
import { carMetaDescription, combinedRangeOf, powertrainLabel, powertrainOf, primaryCarMetric } from '../utils/powertrain';
import DimensionsSpec from '../components/DimensionsSpec';
import AffiliateProductBox, { selectProductsForCar } from '../components/AffiliateProductBox';
import { LEAD_CAPTURE_ENABLED } from '../config/leadCapture';
import type { LeadInterest } from '../types';
import SpareTireSpec from '../components/SpareTireSpec';
import DataEvidence from '../components/DataEvidence';
import MotorPowerDetails from '../components/MotorPowerDetails';
import { powerLabelKey, powerProperties } from '../utils/power';

import { LazyPanel } from '../components/ErrorBoundary';
import { lazyWithRetry } from '../utils/lazyWithRetry';
const SavingsSimulatorModal = lazyWithRetry(() => import('../components/SavingsSimulatorModal'));

const TRACTION_LABEL_KEY: Record<string, string> = {
  AWD: 'card.tractionAWD',
  RWD: 'card.tractionRWD',
  FWD: 'card.tractionFWD',
};
const TRACTION_FALLBACK: Record<string, string> = {
  AWD: 'Integral (AWD)',
  RWD: 'Traseira (RWD)',
  FWD: 'Dianteira (FWD)',
};

const PBE_COLORS: Record<string, string> = {
  A: '#00a651', B: '#8dc63f', C: '#f9e400', D: '#f7941e', E: '#ed1c24',
};

function calcChargeTime(battery: number, chargeAC?: number, chargeDC?: number | null) {
  let acLabel = '';
  let dcLabel = '';
  if (chargeAC) {
    const totalHours = battery / chargeAC / 0.88;
    const h = Math.floor(totalHours);
    const rawMin = (totalHours - h) * 60;
    const m = Math.round(rawMin / 15) * 15;
    if (m === 60) acLabel = `~${h + 1}h`;
    else if (m === 0) acLabel = `~${h}h`;
    else acLabel = `~${h}h${m}`;
  }
  if (chargeDC) {
    const rawMin = (battery * 0.7 / chargeDC / 0.65) * 60;
    const rounded = Math.max(5, Math.round(rawMin / 5) * 5);
    dcLabel = `~${rounded}min`;
  }
  return { acLabel, dcLabel };
}

export interface CarDetailPageProps {
  isSelectedForCompare?: boolean;
  onToggleCompare?: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export default function CarDetailPage({
  isSelectedForCompare = false,
  onToggleCompare,
  isFavorite = false,
  onToggleFavorite,
}: CarDetailPageProps = {}) {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const car = useMemo(() => slug ? findCarBySlug(slug, CAR_DB) : undefined, [slug]);

  const [selectedState, setSelectedState] = useSelectedState();
  const [copied, setCopied] = useState(false);
  // Guarda o carro em que o simulador foi aberto: ao trocar de ficha, fecha.
  const [simulatorSlug, setSimulatorSlug] = useState<string | null>(null);

  // Track page view
  useEffect(() => {
    if (car) {
      track('Car Details Open', { model: car.model, brand: car.brand, category: car.cat });
    }
  }, [car]);

  // Scroll to top on mount
  useEffect(() => { window.scrollTo(0, 0); }, [slug]);

  // Voltar ao catálogo: history back quando viemos dele (preserva filtros e
  // scroll restaurados pelo App); acesso direto cai na home do catálogo.
  const fromCatalog = Boolean((location.state as { fromCatalog?: boolean } | null)?.fromCatalog);
  const goBackToCatalog = () => {
    if (fromCatalog) navigate(-1);
    else navigate('/');
  };

  const canonicalUrl = car ? `https://guiapbev.cloud/carro/${toSlug(car.brand, car.model)}` : 'https://guiapbev.cloud/';

  const similarCars = useMemo(() => {
    if (!car) return [];
    return CAR_DB
      .filter(c => c.cat === car.cat && toSlug(c.brand, c.model) !== slug)
      .sort((a, b) => Math.abs(a.price - car.price) - Math.abs(b.price - car.price))
      .slice(0, 4);
  }, [car, slug]);

  const imgSrc = car ? resolveCarImageUrl(car.img, 800) : '';

  const productSchema = useMemo(() => {
    if (!car) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: `${car.brand} ${car.model}`,
      description: carMetaDescription(car),
      brand: { '@type': 'Brand', name: car.brand },
      image: imgSrc,
      url: canonicalUrl,
      offers: {
        '@type': 'Offer',
        price: car.price,
        priceCurrency: 'BRL',
        availability: 'https://schema.org/InStock',
        priceValidUntil: new Date(new Date().getFullYear() + 1, 0, 1).toISOString().split('T')[0],
      },
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Propulsão', value: powertrainLabel(car) },
        { '@type': 'PropertyValue', name: primaryCarMetric(car).label, value: `${primaryCarMetric(car).value} ${primaryCarMetric(car).unit}` },
        ...(combinedRangeOf(car) ? [{ '@type': 'PropertyValue', name: 'Autonomia total combinada', value: `${combinedRangeOf(car)} km`, unitCode: 'KMT' }] : []),
        ...(car.fuelConsumptionKml ? [{ '@type': 'PropertyValue', name: 'Consumo de combustível', value: `${car.fuelConsumptionKml} km/l` }] : []),
        ...powerProperties(car),
        ...(car.battery ? [{ '@type': 'PropertyValue', name: 'Bateria', value: `${car.battery} kWh` }] : []),
        ...(car.traction ? [{ '@type': 'PropertyValue', name: 'Tração', value: car.traction }] : []),
        ...(hasDimensions(car) ? dimensionProperties(car) : []),
      ],
    };
  }, [car, imgSrc, canonicalUrl]);
  useJsonLd(productSchema);

  // ── 404: car not found ──
  if (!car) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-pbev-bg p-8 font-sans text-pbev-text">
        <Helmet>
          <title>Veículo não encontrado | Guia PBEV Brasil</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <Zap className="mb-6 h-16 w-16 text-pbev-cyan/40" aria-hidden="true" />
        <h1 className="mb-3 text-3xl font-black">Veículo não encontrado</h1>
        <p className="mb-8 text-pbev-muted">O modelo que você procura não está no catálogo.</p>
        <Link
          to="/"
          className="rounded-pbev-sm bg-pbev-cyan px-6 py-3 text-sm font-black uppercase tracking-wider text-black no-underline transition-colors hover:bg-pbev-cyan-strong"
        >
          ← Voltar ao catálogo
        </Link>
      </div>
    );
  }

  // ── Car data ──
  const estimatedPower = car.power ?? Math.round(car.price / 3000);
  const powertrain = powertrainOf(car);
  const primaryMetric = primaryCarMetric(car);
  const combinedRange = combinedRangeOf(car);
  const rangePercent = primaryMetric.progressValue;
  const priceDelta = getPriceDelta(car.model, car.price);
  const lastSnapshot = getLastSnapshot(car.model);
  const isNew = isCarNew(car);
  const { acLabel, dcLabel } = car.battery
    ? calcChargeTime(car.battery, car.chargeAC, car.chargeDC)
    : { acLabel: '', dcLabel: '' };

  const getFallbackFeatures = (cat: string): string[] => {
    const key = cat === 'Compacto' ? 'compact' : cat === 'SUV' ? 'suv' : cat === 'Luxo' ? 'luxury' : cat === 'Comercial' ? 'commercial' : 'default';
    return t(`details.features.${key}`, { returnObjects: true }) as string[];
  };
  const features = (car.features && car.features.length > 0) ? car.features : getFallbackFeatures(car.cat);

  const brandUrlBase = car.url ?? BRAND_URLS[car.brand] ?? `https://www.google.com/search?q=${encodeURIComponent(car.brand + ' ' + car.model + ' comprar')}`;
  const utmParams = `utm_source=guiapbev&utm_medium=referral&utm_campaign=lead&utm_content=${encodeURIComponent(car.model.toLowerCase().replace(/\s+/g, '-'))}`;
  const brandUrl = `${brandUrlBase}${brandUrlBase.includes('?') ? '&' : '?'}${utmParams}`;

  const handleShare = async () => {
    const price = car.price.toLocaleString('pt-BR');
    const payload = {
      title: `${car.brand} ${car.model}`,
      text: `${car.brand} ${car.model} – R$ ${price} – ${primaryMetric.value} ${primaryMetric.unit} | ${powertrainLabel(car)} | Guia PBEV Brasil`,
      url: canonicalUrl,
    };
    if (navigator.share) {
      try { await navigator.share(payload); } catch { /* user cancelled */ }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 3500);
    }
  };

  const helmetTitle = `${car.brand} ${car.model} — R$ ${car.price.toLocaleString('pt-BR')} | ${primaryMetric.value} ${primaryMetric.unit} | Guia PBEV Brasil`;
  const helmetDesc = `${carMetaDescription(car)}. Compare com outros veículos eletrificados no Guia PBEV Brasil.`;
  const helmetImage = car.img.startsWith('/car-images/')
    ? `https://guiapbev.cloud${car.img}`
    : imgSrc;

  // Os 4 dados decisivos, em destaque logo no topo da ficha.
  const decisiveStats: { label: string; value: string; detail?: string }[] = [
    {
      label: primaryMetric.label,
      value: `${primaryMetric.value} ${primaryMetric.unit}`,
      detail: combinedRange ? `${t('card.combinedRange', 'Autonomia total combinada')}: ${combinedRange} km` : undefined,
    },
    {
      label: t('details.estimatedPrice'),
      value: `R$ ${car.price.toLocaleString('pt-BR')}`,
      detail: priceDelta !== null
        ? `${priceDelta < 0 ? '↓' : '↑'} R$ ${Math.abs(priceDelta).toLocaleString('pt-BR')}${lastSnapshot ? ` · ${t('details.since', 'desde')} ${lastSnapshot.date}` : ''}`
        : undefined,
    },
    {
      label: t(powerLabelKey(car)),
      value: `${estimatedPower} cv`,
      detail: car.torque ? `${t('details.torque', 'Torque')}: ${car.torque} kgfm` : undefined,
    },
    car.battery
      ? {
          label: t('details.battery', 'Bateria'),
          value: `${car.battery} kWh`,
          detail: [
            car.chargeAC ? `AC ${car.chargeAC} kW${acLabel ? ` (${acLabel})` : ''}` : null,
            car.chargeDC ? `DC ${car.chargeDC} kW${dcLabel ? ` (${dcLabel})` : ''}` : null,
          ].filter(Boolean).join(' · ') || undefined,
        }
      : {
          label: t('card.fuelLabel', 'Consumo'),
          value: car.fuelConsumptionKml ? `${car.fuelConsumptionKml} km/l` : '—',
          detail: car.fuelType2 === 'flex' && car.fuelConsumptionKmlEthanol != null
            ? `${t('simulator.gasoline')}: ${car.fuelConsumptionKml} · ${t('simulator.ethanol')}: ${car.fuelConsumptionKmlEthanol} km/l`
            : undefined,
        },
  ];

  // Especificações em lista com hierarquia (rótulo → valor), sem tiles iguais.
  const specRows: { label: string; value: string }[] = [
    { label: t('details.powertrain', 'Propulsão'), value: t(`powertrain.${powertrain.toLowerCase()}`, powertrain) },
    { label: t('card.categoryLabel', 'Categoria'), value: t(`categories.${car.cat}`) },
    ...(car.traction ? [{ label: t('card.traction', 'Tração'), value: t(TRACTION_LABEL_KEY[car.traction] ?? 'card.traction', TRACTION_FALLBACK[car.traction] ?? car.traction) }] : []),
    ...(car.torque ? [{ label: t('details.torque', 'Torque'), value: `${car.torque} kgfm` }] : []),
    ...(combinedRange ? [{ label: t('card.combinedRange', 'Autonomia total combinada'), value: `${combinedRange} km` }] : []),
    ...(car.fuelConsumptionKml ? [{
      label: `${t('card.fuelLabel', 'Consumo')} (Inmetro cidade)`,
      value: car.fuelType2 === 'flex' && car.fuelConsumptionKmlEthanol != null
        ? `${t('simulator.gasoline')}: ${car.fuelConsumptionKml} km/l · ${t('simulator.ethanol')}: ${car.fuelConsumptionKmlEthanol} km/l`
        : `${car.fuelConsumptionKml} km/l`,
    }] : []),
    ...(car.warrantyYears ? [{
      label: t('details.warrantyVehicle'),
      value: `${car.warrantyYears} ${t('details.years')}${car.warrantyBatteryYears ? ` · ${t('details.warrantyBattery')}: ${car.warrantyBatteryYears} ${t('details.years')}` : ''}`,
    }] : []),
    ...(car.chargeAC ? [{ label: t('details.chargeAC', 'Carregamento AC (casa)'), value: `${car.chargeAC} kW${acLabel ? ` · ${acLabel} (0→100%)` : ''}` }] : []),
    ...(car.chargeDC !== undefined ? [{
      label: t('details.chargeDC', 'Carregamento DC (rápido)'),
      value: car.chargeDC === null ? t('details.noFastCharge') : `${car.chargeDC} kW${dcLabel ? ` · ${dcLabel} (10→80%)` : ''}`,
    }] : []),
  ];

  return (
    <>
      <Helmet>
        <title>{helmetTitle}</title>
        <meta name="description" content={helmetDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="product" />
        <meta property="og:title" content={helmetTitle} />
        <meta property="og:description" content={helmetDesc} />
        <meta property="og:image" content={helmetImage} />
        <meta property="og:url" content={canonicalUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={helmetTitle} />
        <meta name="twitter:description" content={helmetDesc} />
        <meta name="twitter:image" content={helmetImage} />
      </Helmet>

      <div className="relative min-h-screen bg-pbev-bg font-sans text-pbev-text selection:bg-pbev-cyan selection:text-black">
        {/* Top navigation bar */}
        <nav className="sticky top-0 z-30 border-b border-pbev-border bg-pbev-panel-2/90 px-4 py-3 backdrop-blur-xl md:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <button
              type="button"
              onClick={goBackToCatalog}
              className="flex min-h-11 items-center gap-2 text-sm font-semibold text-pbev-muted transition-colors hover:text-pbev-text"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t('nav.backToCatalog', 'Voltar ao catálogo')}</span>
              <span className="sm:hidden">{t('nav.back', 'Voltar')}</span>
            </button>
            <Link to="/" className="flex items-center gap-2 no-underline">
              <span className="rounded-lg border border-pbev-cyan/30 bg-pbev-panel p-1.5 text-pbev-cyan">
                <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              <span className="text-sm font-black tracking-tight text-pbev-text">Guia PBEV <span className="text-pbev-cyan">Brasil</span></span>
            </Link>
          </div>
        </nav>

        <main className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
          {/* Hero: foto grande + identidade + dados decisivos */}
          <div className="mb-10 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
            <div className="relative aspect-[16/10] overflow-hidden rounded-pbev-lg border border-pbev-border bg-[linear-gradient(160deg,#f2f6fa_0%,#dbe6f0_55%,#c3d3e2_100%)]">
              <img
                src={imgSrc}
                alt={`${car.brand} ${car.model}`}
                loading="eager"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-contain p-6 sm:p-10"
              />
            </div>

            <div className="flex flex-col">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-pbev-cyan-soft">{car.brand}</span>
                <span className="rounded-full border border-pbev-border px-2.5 py-1 text-xs font-semibold text-pbev-muted">
                  {t(`categories.${car.cat}`)}
                </span>
                <span className="rounded-full border border-pbev-cyan/30 bg-pbev-cyan/10 px-2.5 py-1 text-xs font-semibold text-pbev-cyan-soft">
                  {t(`powertrain.${powertrain.toLowerCase()}`, powertrain)}
                </span>
                {car.discontinued && (
                  <span className="rounded-full border border-pbev-red/50 bg-pbev-red/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[#fca5a5]">
                    {t('card.discontinued', 'Fora de linha')}
                  </span>
                )}
                {isNew && (
                  <span className="rounded-full border border-pbev-yellow/50 bg-pbev-yellow/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-pbev-yellow">
                    {t('card.newBadge', 'Novidade')}
                  </span>
                )}
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-pbev-text sm:text-5xl">
                {car.model}
              </h1>

              {/* Barra da métrica principal */}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-pbev-faint">
                    <BatteryCharging className="h-4 w-4" aria-hidden="true" />
                    {primaryMetric.label}
                  </span>
                  <span className="font-display text-lg font-bold leading-none text-pbev-text">
                    {primaryMetric.value}
                    <span className="ml-1 text-xs font-normal text-pbev-muted">{primaryMetric.unit}</span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,rgba(0,180,255,0.45),var(--color-pbev-cyan))]"
                    style={{ width: `${rangePercent}%` }}
                  />
                </div>
              </div>

              {/* 4 dados decisivos */}
              <dl className="mt-6 grid grid-cols-2 gap-3">
                {decisiveStats.map((stat) => (
                  <div key={stat.label} className="rounded-pbev border border-pbev-border bg-pbev-panel px-4 py-3">
                    <dt className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-pbev-faint">{stat.label}</dt>
                    <dd className="font-display text-xl font-bold leading-tight text-pbev-text sm:text-2xl">{stat.value}</dd>
                    {stat.detail && <dd className="mt-1 text-xs leading-relaxed text-pbev-muted">{stat.detail}</dd>}
                  </div>
                ))}
              </dl>

              {/* Atalhos: simulador e acessórios, sem precisar rolar a ficha */}
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setSimulatorSlug(slug ?? null);
                    track('car_simulator_open', { vehicle: `${car.brand} ${car.model}` });
                  }}
                  className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-pbev-sm border border-pbev-cyan bg-pbev-cyan/10 px-3 text-sm font-black text-pbev-cyan-soft transition-colors hover:bg-pbev-cyan/20"
                >
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  {t('details.simulateShortcut', 'Simular economia')}
                </button>
                {selectProductsForCar(car).length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      track('car_accessories_shortcut', { vehicle: `${car.brand} ${car.model}` });
                      document.getElementById('car-accessories')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-pbev-sm border border-pbev-border bg-white/[0.03] px-3 text-sm font-bold text-pbev-text transition-colors hover:border-pbev-cyan/40"
                  >
                    <PlugZap className="h-4 w-4" aria-hidden="true" />
                    {t('details.accessoriesShortcut', 'Acessórios para este carro')}
                  </button>
                )}
              </div>

              <div className="mt-4">
                <DataEvidence compact />
              </div>

              {/* Ações */}
              <div className="mt-5 flex flex-wrap gap-2.5">
                {onToggleCompare && (
                  <button
                    type="button"
                    onClick={onToggleCompare}
                    aria-label={isSelectedForCompare ? t('card.removeCompare') : t('card.compare')}
                    aria-pressed={isSelectedForCompare}
                    className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-pbev-sm border px-3 text-sm font-bold transition-colors ${
                      isSelectedForCompare
                        ? 'border-pbev-cyan bg-pbev-cyan text-black'
                        : 'border-pbev-cyan/40 bg-pbev-cyan/10 text-pbev-cyan-soft hover:bg-pbev-cyan/20'
                    }`}
                  >
                    {isSelectedForCompare
                      ? <Check className="h-4 w-4" aria-hidden="true" />
                      : <Scale className="h-4 w-4" aria-hidden="true" />}
                    {isSelectedForCompare ? t('details.comparing', 'Comparando') : t('card.compare')}
                  </button>
                )}
                {onToggleFavorite && (
                  <button
                    type="button"
                    onClick={onToggleFavorite}
                    aria-label={isFavorite ? t('card.removeFavorite') : t('card.addFavorite')}
                    aria-pressed={isFavorite}
                    className={`flex min-h-11 items-center justify-center gap-2 rounded-pbev-sm border px-3 text-sm font-bold transition-colors ${
                      isFavorite
                        ? 'border-pbev-red/50 bg-pbev-red/10 text-[#fca5a5]'
                        : 'border-pbev-border bg-white/[0.03] text-pbev-muted hover:text-pbev-text'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
                    {t('details.addFavorite', 'Favoritar')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleShare}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-pbev-sm border border-pbev-border bg-white/[0.03] px-3 text-sm font-bold text-pbev-muted transition-colors hover:text-pbev-text"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  {copied ? t('card.shareCopied') : t('card.share')}
                </button>
              </div>
              <a
                href={brandUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('Lead Click', { model: car.model, brand: car.brand })}
                className="mt-2.5 flex min-h-12 items-center justify-center gap-1.5 rounded-pbev-sm bg-pbev-cyan px-4 text-sm font-black text-black no-underline transition-colors hover:bg-pbev-cyan-strong"
              >
                <span>{t('card.buyBtn')}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Especificações */}
          <section className="mb-10" aria-labelledby="car-specs">
            <h2 id="car-specs" className="label-eyebrow mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4" aria-hidden="true" />
              {t('details.specs', 'Especificações')}
            </h2>
            <dl className="grid gap-x-10 sm:grid-cols-2">
              {specRows.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-4 border-b border-pbev-border py-3">
                  <dt className="text-sm text-pbev-muted">{row.label}</dt>
                  <dd className="text-right text-base font-bold text-pbev-text">{row.value}</dd>
                </div>
              ))}
            </dl>
            {(acLabel || dcLabel) && (
              <p className="mt-2 text-xs text-pbev-faint">
                {t('details.chargeTimeNote', 'AC 0→100% · DC 10→80% (estimativa)')}
              </p>
            )}
            {/* Estepe de fábrica (só versões ≤ R$ 250 mil com fonte) */}
            <SpareTireSpec car={car} />
          </section>

          <MotorPowerDetails car={car} />

          {/* Dimensões e peso */}
          <DimensionsSpec car={car} accent="#00b4ff" headingLevel={2} className="mb-10" />

          {/* PBE Certification */}
          {car.pbeRating && (
            <section className="mb-10">
              <h2 className="label-eyebrow mb-3 flex items-center gap-2">
                <Award className="h-4 w-4" aria-hidden="true" />
                {t('pbe.title')}
              </h2>
              <div className="flex items-center gap-4 rounded-pbev border border-pbev-border bg-pbev-panel px-4 py-3">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-pbev-sm text-2xl font-black text-white"
                  style={{ background: PBE_COLORS[car.pbeRating] ?? '#666' }}
                >
                  {car.pbeRating}
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-bold text-pbev-text">{t('pbe.rating')}: {car.pbeRating}</span>
                  {car.energyMJkm && (
                    <span className="text-sm text-pbev-muted">
                      {t('pbe.energy')}: <strong className="text-pbev-text">{car.energyMJkm} {t('pbe.energyUnit')}</strong>
                    </span>
                  )}
                  {car.conpetSeal !== undefined && (
                    <span className="text-sm text-pbev-muted">
                      {t('pbe.conpet')}: <strong className={car.conpetSeal ? 'text-pbev-green' : 'text-pbev-muted'}>
                        {car.conpetSeal ? t('pbe.conpetYes') : t('pbe.conpetNo')}
                      </strong>
                    </span>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* IPVA 2026 */}
          <section className="mb-10">
            <h2 className="label-eyebrow mb-3">{t('ipva.title')}</h2>
            <div className="relative mb-2 max-w-md">
              <select
                aria-label={t('ipva.selectState')}
                value={selectedState}
                onChange={e => setSelectedState(e.target.value)}
                className="min-h-11 w-full appearance-none rounded-pbev-sm border border-pbev-border bg-pbev-panel px-4 py-2.5 pr-8 text-sm font-medium text-pbev-text transition-colors focus:outline-none"
              >
                {IPVA_BY_STATE.map(s => (
                  <option key={s.abbr} value={s.abbr} style={{ background: '#1c1e26' }}>
                    {s.abbr} — {s.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pbev-muted" aria-hidden="true" />
            </div>
            <IpvaEstimate car={car} state={selectedState} />
          </section>

          {/* Mercado (só modelos nos rankings ABVE), logo acima do FIPE */}
          <MarketSalesBox car={car} />

          {/* Tabela FIPE (só versões com correspondência inequívoca) */}
          <FipeValueBox car={car} />

          {/* Features list */}
          <section className="mb-10">
            <h2 className="label-eyebrow mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4" aria-hidden="true" />
              {t('details.featuresTitle', 'Equipamentos & Tecnologia')}
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {features.map((feature, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-pbev-sm border border-pbev-border bg-pbev-panel px-3 py-2.5 text-sm text-pbev-muted"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-pbev-cyan" aria-hidden="true" />
                  <span className="leading-relaxed">{feature}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Bottom CTAs */}
          <div className="mb-10 flex max-w-3xl flex-col gap-3">
            <a
              href={brandUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('Lead Click', { model: car.model, brand: car.brand })}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-pbev-sm bg-pbev-cyan px-4 text-sm font-black text-black no-underline transition-colors hover:bg-pbev-cyan-strong"
            >
              {t('card.buyBtn')} <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href={`${INSURANCE_AFFILIATE_URL}?utm_source=guiapbev&utm_medium=referral&utm_campaign=insurance&utm_content=${encodeURIComponent(car.model.toLowerCase().replace(/\s+/g, '-'))}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('Insurance Quote Click', { model: car.model, brand: car.brand })}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-pbev-sm border border-pbev-cyan/40 bg-pbev-cyan/10 px-4 text-sm font-bold text-pbev-cyan-soft no-underline transition-colors hover:bg-pbev-cyan/20"
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              {t('details.insuranceBtn')} <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </a>
            <div id="car-accessories" className="scroll-mt-24">
              <AffiliateProductBox car={car} placement="vehicle-page" />
            </div>
            <p className="text-center text-xs text-pbev-faint">
              ℹ️ {t('details.notASeller')}
            </p>
          </div>

          {/* Compare with similar */}
          {similarCars.length > 0 && (
            <section className="mb-10" aria-labelledby="car-similar">
              <h2 id="car-similar" className="label-eyebrow mb-3 flex items-center gap-2">
                <Scale className="h-4 w-4" aria-hidden="true" /> {t('details.compareSimilar', 'Compare com similares')}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {similarCars.map(similar => (
                  <Link
                    key={toSlug(similar.brand, similar.model)}
                    to={comparePath(car, similar)}
                    className="group flex items-center gap-3 rounded-pbev border border-pbev-border bg-pbev-panel p-3 no-underline transition-colors hover:border-pbev-cyan/40"
                  >
                    <span className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-pbev-sm bg-[linear-gradient(160deg,#f2f6fa,#c3d3e2)]">
                      <img
                        src={similar.img.startsWith('/car-images/')
                          ? `${import.meta.env.BASE_URL}${similar.img.substring(1)}`
                          : `https://images.weserv.nl/?url=${encodeURIComponent(similar.img.replace(/^https?:\/\//, ''))}&w=200&q=70&output=webp`}
                        alt={`${similar.brand} ${similar.model}`}
                        className="h-full w-full object-contain p-1"
                        loading="lazy"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-pbev-text transition-colors group-hover:text-pbev-cyan-soft">
                        {similar.brand} {similar.model}
                      </span>
                      <span className="block text-xs text-pbev-muted">
                        {primaryCarMetric(similar).value} {primaryCarMetric(similar).unit} · R$ {(similar.price / 1000).toFixed(0)}k
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Back to catalog */}
          <div className="pb-8 text-center">
            <button
              type="button"
              onClick={goBackToCatalog}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-pbev-cyan-soft transition-colors hover:text-pbev-text"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t('nav.backToCatalog', 'Voltar ao catálogo')}
            </button>
          </div>
        </main>

        {simulatorSlug !== null && simulatorSlug === slug && (
          <LazyPanel area="simulador" onClose={() => setSimulatorSlug(null)}>
            <SavingsSimulatorModal
              initialCars={[car]}
              onClose={() => setSimulatorSlug(null)}
              onLeadRequest={LEAD_CAPTURE_ENABLED
                ? (interest: LeadInterest) => {
                    const vehicle = `${car.brand} ${car.model}`;
                    track('lead_cta_click', { source: 'simulator_result', interest, vehicle });
                    navigate(`/interesse/?servico=${interest}&origem=simulator_result&carro=${toSlug(car.brand, car.model)}`);
                  }
                : undefined}
            />
          </LazyPanel>
        )}
      </div>
    </>
  );
}
