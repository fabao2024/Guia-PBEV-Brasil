import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, BatteryCharging, Calculator, CheckCircle2, Plus, Scale, X, XCircle, Zap } from 'lucide-react';
import type { Car, LeadInterest } from '../types';
import { CAR_DB } from '../constants';
import { useIsMobile } from '../hooks/useIsMobile';
import { findCarBySlug, toSlug } from '../utils/slug';
import {
  carSlug,
  compareCarsPath,
  comparePath,
  MAX_COMPARE_CARS_DESKTOP,
  MAX_COMPARE_CARS_MOBILE,
  parseCompareSlugs,
} from '../utils/comparePairs';
import { resolveCarImageUrl } from '../utils/imageUrl';
import { combinedRangeOf, electricRangeOf, powertrainLabel, powertrainOf } from '../utils/powertrain';
import { hasPowerBreakdown, powerLabelKey } from '../utils/power';
import { LEAD_CAPTURE_ENABLED } from '../config/leadCapture';
import { track } from '../utils/analytics';
import DataEvidence from '../components/DataEvidence';
import CarPicker from '../components/CarPicker';
import AffiliateProductBox, { selectProductsForCar } from '../components/AffiliateProductBox';

import { LazyPanel } from '../components/ErrorBoundary';
import { lazyWithRetry } from '../utils/lazyWithRetry';
const SavingsSimulatorModal = lazyWithRetry(() => import('../components/SavingsSimulatorModal'));
const LeadCaptureModal = lazyWithRetry(() => import('../components/LeadCaptureModal'));

function imgSrc(car: Car): string {
  return resolveCarImageUrl(car.img, 800);
}

interface RowProps {
  label: string;
  values: Array<string | number | undefined | null>;
  higherIsBetter?: boolean;
  suffix?: string;
  neutral?: boolean;
}

function CompareRow({ label, values, higherIsBetter = true, suffix = '', neutral = false }: RowProps) {
  const numericValues = values.filter((v): v is number => typeof v === 'number');
  const canCompare = !neutral && numericValues.length >= 2;
  const bestValue = canCompare
    ? (higherIsBetter ? Math.max(...numericValues) : Math.min(...numericValues))
    : null;
  const hasSpread = canCompare && numericValues.some((v) => v !== numericValues[0]);

  const isThree = values.length === 3;
  const labelWidth = isThree ? 'w-[22%]' : 'w-[30%]';
  const valueWidth = isThree ? 'w-[26%]' : 'w-[35%]';

  return (
    <tr className="border-b border-pbev-border/60">
      <td className={`${labelWidth} px-2 py-3 text-center text-xs text-pbev-muted sm:px-4`}>{label}</td>
      {values.map((val, idx) => {
        const isWin = hasSpread && typeof val === 'number' && val === bestValue;
        const display = typeof val === 'number' ? `${val.toLocaleString('pt-BR')}${suffix}` : (val ?? '—');
        return (
          <td
            key={idx}
            className={`${valueWidth} break-words px-2 py-3 text-center text-sm font-semibold sm:px-4 ${isWin ? 'text-pbev-cyan-soft' : 'text-pbev-text/85'}`}
          >
            {isWin && <span className="mr-1 text-[10px]" aria-hidden="true">✓</span>}{display}
          </td>
        );
      })}
    </tr>
  );
}

/**
 * Confronto compartilhável /comparar/<slugA>-vs-<slugB> (no desktop suporta
 * até 3 carros: /comparar/<slugA>-vs-<slugB>-vs-<slugC>; a rota legada
 * /comparar/<slugA>/<slugB> resolve para a mesma página, com canonical no
 * formato "-vs-").
 */
export default function CompareDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { pair, slugA, slugB } = useParams<{ pair?: string; slugA?: string; slugB?: string }>();
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadInterest, setLeadInterest] = useState<LeadInterest>('');
  const [addThirdOpen, setAddThirdOpen] = useState(false);

  const parsedCars = useMemo(() => {
    if (pair) return parseCompareSlugs(pair, CAR_DB, MAX_COMPARE_CARS_DESKTOP);
    if (slugA && slugB) {
      const a = findCarBySlug(slugA, CAR_DB);
      const b = findCarBySlug(slugB, CAR_DB);
      if (a && b && carSlug(a) !== carSlug(b)) return [a, b];
    }
    return undefined;
  }, [pair, slugA, slugB]);

  useEffect(() => { window.scrollTo(0, 0); }, [pair, slugA, slugB]);
  useEffect(() => { setAddThirdOpen(false); }, [pair, slugA, slugB, isMobile]);

  const visibleCars = useMemo(() => {
    if (!parsedCars) return [];
    return isMobile ? parsedCars.slice(0, MAX_COMPARE_CARS_MOBILE) : parsedCars;
  }, [parsedCars, isMobile]);

  const carA = visibleCars[0];
  const carB = visibleCars[1];
  const isThreeCarUrl = (parsedCars?.length ?? 0) === 3;
  const isThreeVisible = visibleCars.length === 3;

  // Outros confrontos do carro A (mesma categoria), para continuar navegando.
  const similar = useMemo(() => {
    if (!carA || visibleCars.length < 2) return [];
    const excluded = new Set(visibleCars.map(carSlug));
    return CAR_DB
      .filter((c) => c.cat === carA.cat && !excluded.has(carSlug(c)))
      .sort((x, y) => Math.abs(x.price - carA.price) - Math.abs(y.price - carA.price))
      .slice(0, 6);
  }, [carA, visibleCars]);

  if (!parsedCars || !carA || !carB) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-pbev-bg px-4 text-center font-sans text-pbev-text">
        <Scale className="h-8 w-8 text-pbev-cyan" aria-hidden="true" />
        <h1 className="font-display text-xl font-bold">{t('comparePage.notFoundTitle')}</h1>
        <p className="max-w-md text-sm leading-relaxed text-pbev-muted">
          {t('comparePage.notFoundText')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/comparar"
            className="flex min-h-11 items-center gap-2 rounded-pbev bg-pbev-cyan px-5 text-sm font-black text-black no-underline"
          >
            <Scale className="h-4 w-4" aria-hidden="true" />
            {t('comparePage.notFoundCta')}
          </Link>
          <Link
            to="/"
            className="flex min-h-11 items-center rounded-pbev border border-pbev-border px-5 text-sm font-bold text-pbev-muted no-underline transition-colors hover:text-pbev-text"
          >
            {t('methodology.backToCatalog', 'Voltar ao catálogo')}
          </Link>
        </div>
      </div>
    );
  }

  const nameA = `${carA.brand} ${carA.model}`;
  const canonicalNames = parsedCars.map((car) => `${car.brand} ${car.model}`);
  const title = `${canonicalNames.join(' vs ')}: ${t('comparePage.detailTitleSuffix')} | Guia PBEV Brasil`;
  const description = parsedCars.length === 3
    ? t('comparePage.detailDescriptionThree', {
      a: `${canonicalNames[0]} (${powertrainLabel(parsedCars[0])})`,
      b: `${canonicalNames[1]} (${powertrainLabel(parsedCars[1])})`,
      c: `${canonicalNames[2]} (${powertrainLabel(parsedCars[2])})`,
    })
    : t('comparePage.detailDescription', {
      a: `${canonicalNames[0]} (${powertrainLabel(parsedCars[0])})`,
      b: `${canonicalNames[1]} (${powertrainLabel(parsedCars[1])})`,
    });
  const canonicalUrl = `https://guiapbev.cloud${compareCarsPath(parsedCars)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    url: canonicalUrl,
    itemListElement: parsedCars.map((car, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${car.brand} ${car.model}`,
      url: `https://guiapbev.cloud/carro/${toSlug(car.brand, car.model)}`,
    })),
  };

  const swapCarAt = (index: number, car: Car | null) => {
    if (!car) {
      if (isThreeVisible) {
        const remaining = visibleCars.filter((_, i) => i !== index);
        if (remaining.length >= 2) navigate(compareCarsPath(remaining));
      }
      return;
    }
    const next = visibleCars.map((current, i) => (i === index ? car : current));
    navigate(compareCarsPath(next));
  };

  const addThirdCar = (car: Car | null) => {
    if (!car || isMobile || visibleCars.length >= MAX_COMPARE_CARS_DESKTOP) return;
    navigate(compareCarsPath([...visibleCars, car]));
  };

  const openSimulator = () => {
    track('compare_simulator_open', {
      a: canonicalNames[0],
      b: canonicalNames[1],
      ...(canonicalNames[2] ? { c: canonicalNames[2] } : {}),
    });
    setSimulatorOpen(true);
  };

  const row = (key: string) => t(`comparePage.rows.${key}`);
  const powerNeutral = new Set(visibleCars.map((car) => car.powerBasis)).size > 1;
  const swapLabel = (index: number) =>
    index === 0
      ? t('comparePage.swapFirst')
      : index === 1
        ? t('comparePage.swapSecond')
        : t('comparePage.thirdCar');

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={imgSrc(parsedCars[0])} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="min-h-screen bg-pbev-bg font-sans text-pbev-text selection:bg-pbev-cyan selection:text-black">
        <div className={`mx-auto px-4 py-8 ${isThreeVisible ? 'max-w-6xl' : 'max-w-4xl'}`}>
          <Link
            to="/comparar"
            className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-pbev-muted no-underline transition-colors hover:text-pbev-text"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('comparePage.backToCompare')}
          </Link>

          <h1 className="mb-1 font-display text-2xl font-bold leading-tight tracking-tight md:text-3xl">
            {visibleCars.map((car, index) => (
              <span key={carSlug(car)}>
                {index > 0 && <span className="text-pbev-cyan"> vs </span>}
                {car.brand} {car.model}
              </span>
            ))}
          </h1>
          <p className="mb-4 text-sm text-pbev-muted">{t('comparePage.detailSubtitle')}</p>
          {isMobile && isThreeCarUrl && (
            <p className="mb-4 rounded-pbev border border-pbev-border bg-pbev-panel px-3 py-2 text-xs leading-relaxed text-pbev-muted">
              {t('comparePage.mobileTwoCarsNotice')}
            </p>
          )}
          <DataEvidence compact />

          {/* Fotos */}
          <div className={`mb-6 grid gap-3 sm:gap-4 ${isThreeVisible ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {visibleCars.map((car) => (
              <Link
                key={carSlug(car)}
                to={`/carro/${carSlug(car)}`}
                className="group overflow-hidden rounded-pbev-lg border border-pbev-border bg-pbev-panel no-underline transition-colors hover:border-pbev-cyan/40"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[linear-gradient(160deg,#f2f6fa_0%,#dbe6f0_55%,#c3d3e2_100%)]">
                  <img
                    src={imgSrc(car)}
                    alt={`${car.brand} ${car.model}`}
                    className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-bold text-pbev-text">{car.brand} {car.model}</p>
                  <p className="text-xs text-pbev-muted">
                    {t(`categories.${car.cat}`, car.cat)} · {powertrainOf(car)} · R$ {car.price.toLocaleString('pt-BR')}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Trocar um dos lados (e adicionar 3º carro no desktop) */}
          <section
            aria-label={t('comparePage.swapSection')}
            className="mb-8 rounded-pbev-lg border border-pbev-border bg-pbev-panel p-4"
          >
            <div className={`grid gap-4 ${isThreeVisible ? 'md:grid-cols-3' : 'sm:grid-cols-2'}`}>
              {visibleCars.map((car, index) => (
                <CarPicker
                  key={carSlug(car)}
                  label={swapLabel(index)}
                  cars={CAR_DB}
                  value={car}
                  onChange={(nextCar) => swapCarAt(index, nextCar)}
                  excludeSlugs={visibleCars.filter((_, i) => i !== index).map(carSlug)}
                />
              ))}
            </div>
            {!isMobile && visibleCars.length < MAX_COMPARE_CARS_DESKTOP && (
              <div className="mt-4 hidden border-t border-pbev-border/60 pt-4 md:block">
                {addThirdOpen ? (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="min-w-0 flex-1">
                      <CarPicker
                        label={t('comparePage.thirdCar')}
                        cars={CAR_DB}
                        value={null}
                        onChange={addThirdCar}
                        excludeSlugs={visibleCars.map(carSlug)}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setAddThirdOpen(false)}
                      className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-pbev border border-pbev-border px-4 text-sm font-semibold text-pbev-muted transition-colors hover:border-pbev-cyan/40 hover:text-pbev-text"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                      {t('comparePage.removeThirdCar')}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddThirdOpen(true)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pbev border border-pbev-cyan/40 bg-pbev-cyan/10 px-4 text-sm font-bold text-pbev-cyan-soft transition-colors hover:bg-pbev-cyan/20"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {t('comparePage.addThirdCar')}
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Tabela comparativa */}
          <div className="mb-8 overflow-hidden rounded-pbev-lg border border-pbev-border bg-pbev-panel">
            <table className="w-full">
              <thead>
                <tr className="border-b border-pbev-border">
                  <th className="px-2 py-3 text-center text-xs font-normal text-pbev-faint sm:px-4" aria-label={t('comparePage.rows.spec')} />
                  {visibleCars.map((car) => (
                    <th key={carSlug(car)} className="break-words px-2 py-3 text-center text-sm font-bold text-pbev-text sm:px-4">
                      {car.brand} {car.model}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <CompareRow label={row('price')} values={visibleCars.map((c) => c.price)} higherIsBetter={false} suffix=" R$" />
                <CompareRow label={row('powertrain')} values={visibleCars.map((c) => powertrainOf(c))} neutral />
                {visibleCars.some((c) => c.fuelConsumptionKml !== undefined) && (
                  <CompareRow label={row('fuelCity')} values={visibleCars.map((c) => c.fuelConsumptionKml)} suffix=" km/l" />
                )}
                {visibleCars.some((c) => c.fuelConsumptionKmlEthanol !== undefined) && (
                  <CompareRow label={row('ethanolCity')} values={visibleCars.map((c) => c.fuelConsumptionKmlEthanol)} suffix=" km/l" />
                )}
                <CompareRow label={row('electricRange')} values={visibleCars.map((c) => electricRangeOf(c))} suffix=" km" />
                <CompareRow label={row('combinedRange')} values={visibleCars.map((c) => combinedRangeOf(c))} suffix=" km" />
                <CompareRow
                  label={row('power')}
                  values={visibleCars.map((c) => c.power)}
                  suffix=" cv"
                  neutral={powerNeutral}
                />
                {visibleCars.some(hasPowerBreakdown) && (
                  <>
                    <CompareRow label={t('details.powerBasis')} values={visibleCars.map((c) => t(powerLabelKey(c)))} neutral />
                    <CompareRow label={t('details.electricPower')} values={visibleCars.map((c) => c.electricMotorPowerCv)} suffix=" cv" />
                    <CompareRow label={t('details.combustionPower')} values={visibleCars.map((c) => c.combustionPowerCv)} suffix=" cv" />
                    <CompareRow
                      label={t('details.combinedPower')}
                      values={visibleCars.map((c) => (c.combinedPowerCv === null ? t('details.powerUnconfirmed') : c.combinedPowerCv))}
                      suffix=" cv"
                    />
                  </>
                )}
                <CompareRow label={row('torque')} values={visibleCars.map((c) => c.torque)} suffix=" kgfm" />
                <CompareRow label={row('battery')} values={visibleCars.map((c) => c.battery)} suffix=" kWh" />
                <CompareRow label={row('chargeAc')} values={visibleCars.map((c) => c.chargeAC)} suffix=" kW" />
                <CompareRow label={row('chargeDc')} values={visibleCars.map((c) => c.chargeDC ?? undefined)} suffix=" kW" />
                {visibleCars.some((c) => c.trunkLiters !== undefined) && (
                  <CompareRow label={row('trunk')} values={visibleCars.map((c) => c.trunkLiters)} suffix=" L" />
                )}
                {visibleCars.some((c) => c.lengthMm !== undefined) && (
                  <CompareRow label={row('length')} values={visibleCars.map((c) => c.lengthMm)} suffix=" mm" neutral />
                )}
                {visibleCars.some((c) => c.widthMm !== undefined) && (
                  <CompareRow label={row('width')} values={visibleCars.map((c) => c.widthMm)} suffix=" mm" neutral />
                )}
                {visibleCars.some((c) => c.heightMm !== undefined) && (
                  <CompareRow label={row('height')} values={visibleCars.map((c) => c.heightMm)} suffix=" mm" neutral />
                )}
                {visibleCars.some((c) => c.wheelbaseMm !== undefined) && (
                  <CompareRow label={row('wheelbase')} values={visibleCars.map((c) => c.wheelbaseMm)} suffix=" mm" neutral />
                )}
                {visibleCars.some((c) => c.groundClearanceMm !== undefined) && (
                  <CompareRow label={row('groundClearance')} values={visibleCars.map((c) => c.groundClearanceMm)} suffix=" mm" neutral />
                )}
                {visibleCars.some((c) => c.weightKg !== undefined) && (
                  <CompareRow label={row('weight')} values={visibleCars.map((c) => c.weightKg)} suffix=" kg" neutral />
                )}
                <CompareRow label={row('warranty')} values={visibleCars.map((c) => c.warrantyYears)} suffix={` ${row('years')}`} />
                <CompareRow label={row('warrantyBattery')} values={visibleCars.map((c) => c.warrantyBatteryYears)} suffix={` ${row('years')}`} />
                <tr className="border-b border-pbev-border/60">
                  <td className="px-2 py-3 text-center text-xs text-pbev-muted sm:px-4">{row('traction')}</td>
                  {visibleCars.map((car) => (
                    <td key={carSlug(car)} className="px-2 py-3 text-center text-sm text-pbev-text/85 sm:px-4">{car.traction ?? '—'}</td>
                  ))}
                </tr>
                <tr className="border-b border-pbev-border/60">
                  <td className="px-2 py-3 text-center text-xs text-pbev-muted sm:px-4">{row('fastCharge')}</td>
                  {visibleCars.map((car) => (
                    <td key={carSlug(car)} className="px-2 py-3 text-center sm:px-4">
                      {car.chargeDC
                        ? <CheckCircle2 className="mx-auto h-4 w-4 text-pbev-cyan" aria-label={row('yes')} />
                        : <XCircle className="mx-auto h-4 w-4 text-pbev-faint" aria-label={row('no')} />}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-2 py-3 text-center text-xs text-pbev-muted sm:px-4">{row('pbe')}</td>
                  {visibleCars.map((car) => (
                    <td key={carSlug(car)} className="px-2 py-3 text-center sm:px-4">
                      {car.pbeRating ? (
                        <span
                          className="inline-block rounded px-2 py-0.5 text-xs font-bold text-black"
                          style={{ background: { A: '#00a651', B: '#8dc63f', C: '#f9e400', D: '#f7941e', E: '#ed1c24' }[car.pbeRating] ?? '#888' }}
                        >
                          {car.pbeRating}
                        </span>
                      ) : (
                        <span className="text-sm text-pbev-faint">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Fichas completas */}
          <div className={`mb-10 grid grid-cols-1 gap-3 ${isThreeVisible ? 'md:grid-cols-3' : 'sm:grid-cols-2'}`}>
            {visibleCars.map((car) => (
              <Link
                key={carSlug(car)}
                to={`/carro/${carSlug(car)}`}
                className="flex min-h-12 items-center justify-center gap-2 rounded-pbev border border-pbev-border px-4 py-3 text-center text-sm font-bold text-pbev-muted no-underline transition-colors hover:border-pbev-cyan/40 hover:text-pbev-text"
              >
                <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t('comparePage.fullSheet', { car: `${car.brand} ${car.model}` })}
              </Link>
            ))}
          </div>

          {/* CTA: simulador + acessórios */}
          <section
            aria-labelledby="compare-next-steps"
            className="mb-10 rounded-pbev-lg border border-pbev-cyan/25 bg-pbev-cyan/[0.04] p-4 md:p-6"
          >
            <h2 id="compare-next-steps" className="font-display text-lg font-bold text-pbev-text">
              {t('comparePage.nextStepsTitle')}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-pbev-muted">
              {t('comparePage.nextStepsText')}
            </p>
            <button
              type="button"
              onClick={openSimulator}
              className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-pbev bg-pbev-cyan px-6 text-sm font-black text-black sm:w-auto"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              {t('comparePage.simulatorCta')}
            </button>
            {/*
              Acessórios compatíveis por carro (ideia aprovada por Fabio em
              13/12/2026): cada lado mostra só o que serve para o seu
              modelo exato — mesma seleção da ficha (propulsão+AC, V2L por
              compatibilidade exata, acessório sob medida; HEV só sob
              medida, sem recarga). Carro sem item fica sem box; nunca o
              item do outro
              carro nem genérico. O selo de afiliado vai em cada box.
            */}
            {(() => {
              const carsWithAccessories = visibleCars.filter(
                (car) => selectProductsForCar(car).length > 0,
              );
              if (carsWithAccessories.length === 0) return null;
              return (
                <div
                  className={`mt-5 grid grid-cols-1 items-start gap-3 ${
                    carsWithAccessories.length >= 3
                      ? 'lg:grid-cols-3'
                      : carsWithAccessories.length > 1
                        ? 'lg:grid-cols-2'
                        : ''
                  }`}
                >
                  {carsWithAccessories.map((car) => (
                    <AffiliateProductBox
                      key={carSlug(car)}
                      car={car}
                      placement="compare"
                      title={t('comparePage.accessoriesForCar', {
                        car: `${car.brand} ${car.model}`,
                      })}
                    />
                  ))}
                </div>
              );
            })()}
          </section>

          {/* Outros confrontos */}
          {similar.length > 0 && (
            <div className="pb-4">
              <h2 className="label-eyebrow mb-3 flex items-center gap-2">
                <BatteryCharging className="h-3.5 w-3.5" aria-hidden="true" />
                {t('comparePage.moreComparisons', { car: nameA })}
              </h2>
              <div className="flex flex-wrap gap-2">
                {similar.map((car) => (
                  <Link
                    key={carSlug(car)}
                    to={comparePath(carA, car)}
                    className="flex min-h-11 items-center rounded-pbev-sm border border-pbev-border bg-pbev-panel px-3 py-1.5 text-xs font-semibold text-pbev-muted no-underline transition-colors hover:border-pbev-cyan/40 hover:text-pbev-text"
                  >
                    vs {car.brand} {car.model}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <LazyPanel area="comparacao" onClose={() => { setSimulatorOpen(false); setLeadOpen(false); }}>
          {simulatorOpen && (
            <SavingsSimulatorModal
              onClose={() => setSimulatorOpen(false)}
              initialCars={visibleCars}
              onLeadRequest={(interest) => {
                setSimulatorOpen(false);
                if (LEAD_CAPTURE_ENABLED) {
                  setLeadInterest(interest);
                  setLeadOpen(true);
                }
              }}
            />
          )}
          {LEAD_CAPTURE_ENABLED && leadOpen && (
            <LeadCaptureModal
              isOpen={leadOpen}
              selectedCar={carA}
              source="simulator_result"
              initialInterest={leadInterest}
              onClose={() => setLeadOpen(false)}
            />
          )}
        </LazyPanel>
      </div>
    </>
  );
}
