import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, BatteryCharging, Calculator, CheckCircle2, Scale, XCircle, Zap } from 'lucide-react';
import type { Car, LeadInterest } from '../types';
import { CAR_DB } from '../constants';
import { findCarBySlug, toSlug } from '../utils/slug';
import { carSlug, comparePath, parseComparePairSlug } from '../utils/comparePairs';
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
  a: string | number | undefined | null;
  b: string | number | undefined | null;
  higherIsBetter?: boolean;
  suffix?: string;
  neutral?: boolean;
}

function CompareRow({ label, a, b, higherIsBetter = true, suffix = '', neutral = false }: RowProps) {
  const aNum = typeof a === 'number' ? a : null;
  const bNum = typeof b === 'number' ? b : null;

  let aWin = false;
  let bWin = false;
  if (!neutral && aNum != null && bNum != null && aNum !== bNum) {
    aWin = higherIsBetter ? aNum > bNum : aNum < bNum;
    bWin = !aWin;
  }

  const aStr = typeof a === 'number' ? `${a.toLocaleString('pt-BR')}${suffix}` : (a ?? '—');
  const bStr = typeof b === 'number' ? `${b.toLocaleString('pt-BR')}${suffix}` : (b ?? '—');

  return (
    <tr className="border-b border-pbev-border/60">
      <td className="w-[30%] px-2 py-3 text-center text-xs text-pbev-muted sm:px-4">{label}</td>
      <td className={`w-[35%] break-words px-2 py-3 text-center text-sm font-semibold sm:px-4 ${aWin ? 'text-pbev-cyan-soft' : 'text-pbev-text/85'}`}>
        {aWin && <span className="mr-1 text-[10px]" aria-hidden="true">✓</span>}{aStr}
      </td>
      <td className={`w-[35%] break-words px-2 py-3 text-center text-sm font-semibold sm:px-4 ${bWin ? 'text-pbev-cyan-soft' : 'text-pbev-text/85'}`}>
        {bWin && <span className="mr-1 text-[10px]" aria-hidden="true">✓</span>}{bStr}
      </td>
    </tr>
  );
}

/**
 * Confronto compartilhável /comparar/<slugA>-vs-<slugB> (a rota legada
 * /comparar/<slugA>/<slugB> resolve para a mesma página, com canonical no
 * formato "-vs-").
 */
export default function CompareDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pair, slugA, slugB } = useParams<{ pair?: string; slugA?: string; slugB?: string }>();
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadInterest, setLeadInterest] = useState<LeadInterest>('');

  const cars = useMemo(() => {
    if (pair) return parseComparePairSlug(pair, CAR_DB);
    if (slugA && slugB) {
      const a = findCarBySlug(slugA, CAR_DB);
      const b = findCarBySlug(slugB, CAR_DB);
      if (a && b && carSlug(a) !== carSlug(b)) return { a, b };
    }
    return undefined;
  }, [pair, slugA, slugB]);

  useEffect(() => { window.scrollTo(0, 0); }, [pair, slugA, slugB]);

  const carA = cars?.a;
  const carB = cars?.b;

  // Outros confrontos do carro A (mesma categoria), para continuar navegando.
  const similar = useMemo(() => {
    if (!carA || !carB) return [];
    return CAR_DB
      .filter((c) => c.cat === carA.cat && carSlug(c) !== carSlug(carA) && carSlug(c) !== carSlug(carB))
      .sort((x, y) => Math.abs(x.price - carA.price) - Math.abs(y.price - carA.price))
      .slice(0, 6);
  }, [carA, carB]);

  if (!carA || !carB) {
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
  const nameB = `${carB.brand} ${carB.model}`;
  const title = `${nameA} vs ${nameB}: ${t('comparePage.detailTitleSuffix')} | Guia PBEV Brasil`;
  const description = t('comparePage.detailDescription', {
    a: `${nameA} (${powertrainLabel(carA)})`,
    b: `${nameB} (${powertrainLabel(carB)})`,
  });
  const canonicalUrl = `https://guiapbev.cloud${comparePath(carA, carB)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    url: canonicalUrl,
    itemListElement: [carA, carB].map((car, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${car.brand} ${car.model}`,
      url: `https://guiapbev.cloud/carro/${toSlug(car.brand, car.model)}`,
    })),
  };

  const swapSide = (side: 'a' | 'b', car: Car | null) => {
    if (!car) return;
    navigate(side === 'a' ? comparePath(car, carB) : comparePath(carA, car));
  };

  const openSimulator = () => {
    track('compare_simulator_open', { a: nameA, b: nameB });
    setSimulatorOpen(true);
  };

  const row = (key: string) => t(`comparePage.rows.${key}`);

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
        <meta property="og:image" content={imgSrc(carA)} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="min-h-screen bg-pbev-bg font-sans text-pbev-text selection:bg-pbev-cyan selection:text-black">
        <div className="mx-auto max-w-4xl px-4 py-8">
          <Link
            to="/comparar"
            className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-pbev-muted no-underline transition-colors hover:text-pbev-text"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('comparePage.backToCompare')}
          </Link>

          <h1 className="mb-1 font-display text-2xl font-bold leading-tight tracking-tight md:text-3xl">
            {nameA} <span className="text-pbev-cyan">vs</span> {nameB}
          </h1>
          <p className="mb-4 text-sm text-pbev-muted">{t('comparePage.detailSubtitle')}</p>
          <DataEvidence compact />

          {/* Fotos */}
          <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4">
            {[carA, carB].map((car) => (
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

          {/* Trocar um dos lados */}
          <section
            aria-label={t('comparePage.swapSection')}
            className="mb-8 grid gap-4 rounded-pbev-lg border border-pbev-border bg-pbev-panel p-4 sm:grid-cols-2"
          >
            <CarPicker
              label={t('comparePage.swapFirst')}
              cars={CAR_DB}
              value={carA}
              onChange={(car) => swapSide('a', car)}
              excludeSlug={carSlug(carB)}
            />
            <CarPicker
              label={t('comparePage.swapSecond')}
              cars={CAR_DB}
              value={carB}
              onChange={(car) => swapSide('b', car)}
              excludeSlug={carSlug(carA)}
            />
          </section>

          {/* Tabela comparativa */}
          <div className="mb-8 overflow-hidden rounded-pbev-lg border border-pbev-border bg-pbev-panel">
            <table className="w-full">
              <thead>
                <tr className="border-b border-pbev-border">
                  <th className="px-2 py-3 text-center text-xs font-normal text-pbev-faint sm:px-4" aria-label={t('comparePage.rows.spec')} />
                  <th className="break-words px-2 py-3 text-center text-sm font-bold text-pbev-text sm:px-4">{nameA}</th>
                  <th className="break-words px-2 py-3 text-center text-sm font-bold text-pbev-text sm:px-4">{nameB}</th>
                </tr>
              </thead>
              <tbody>
                <CompareRow label={row('price')} a={carA.price} b={carB.price} higherIsBetter={false} suffix=" R$" />
                <CompareRow label={row('powertrain')} a={powertrainOf(carA)} b={powertrainOf(carB)} neutral />
                {(carA.fuelConsumptionKml !== undefined || carB.fuelConsumptionKml !== undefined) && (
                  <CompareRow label={row('fuelCity')} a={carA.fuelConsumptionKml} b={carB.fuelConsumptionKml} suffix=" km/l" />
                )}
                {(carA.fuelConsumptionKmlEthanol !== undefined || carB.fuelConsumptionKmlEthanol !== undefined) && (
                  <CompareRow label={row('ethanolCity')} a={carA.fuelConsumptionKmlEthanol} b={carB.fuelConsumptionKmlEthanol} suffix=" km/l" />
                )}
                <CompareRow label={row('electricRange')} a={electricRangeOf(carA)} b={electricRangeOf(carB)} suffix=" km" />
                <CompareRow label={row('combinedRange')} a={combinedRangeOf(carA)} b={combinedRangeOf(carB)} suffix=" km" />
                <CompareRow
                  label={row('power')}
                  a={carA.power}
                  b={carB.power}
                  suffix=" cv"
                  neutral={carA.powerBasis !== carB.powerBasis}
                />
                {(hasPowerBreakdown(carA) || hasPowerBreakdown(carB)) && (
                  <>
                    <CompareRow label={t('details.powerBasis')} a={t(powerLabelKey(carA))} b={t(powerLabelKey(carB))} neutral />
                    <CompareRow label={t('details.electricPower')} a={carA.electricMotorPowerCv} b={carB.electricMotorPowerCv} suffix=" cv" />
                    <CompareRow label={t('details.combustionPower')} a={carA.combustionPowerCv} b={carB.combustionPowerCv} suffix=" cv" />
                    <CompareRow
                      label={t('details.combinedPower')}
                      a={carA.combinedPowerCv === null ? t('details.powerUnconfirmed') : carA.combinedPowerCv}
                      b={carB.combinedPowerCv === null ? t('details.powerUnconfirmed') : carB.combinedPowerCv}
                      suffix=" cv"
                    />
                  </>
                )}
                <CompareRow label={row('torque')} a={carA.torque} b={carB.torque} suffix=" kgfm" />
                <CompareRow label={row('battery')} a={carA.battery} b={carB.battery} suffix=" kWh" />
                <CompareRow label={row('chargeAc')} a={carA.chargeAC} b={carB.chargeAC} suffix=" kW" />
                <CompareRow label={row('chargeDc')} a={carA.chargeDC ?? undefined} b={carB.chargeDC ?? undefined} suffix=" kW" />
                {(carA.trunkLiters !== undefined || carB.trunkLiters !== undefined) && (
                  <CompareRow label={row('trunk')} a={carA.trunkLiters} b={carB.trunkLiters} suffix=" L" />
                )}
                {(carA.lengthMm !== undefined || carB.lengthMm !== undefined) && (
                  <CompareRow label={row('length')} a={carA.lengthMm} b={carB.lengthMm} suffix=" mm" neutral />
                )}
                {(carA.widthMm !== undefined || carB.widthMm !== undefined) && (
                  <CompareRow label={row('width')} a={carA.widthMm} b={carB.widthMm} suffix=" mm" neutral />
                )}
                {(carA.heightMm !== undefined || carB.heightMm !== undefined) && (
                  <CompareRow label={row('height')} a={carA.heightMm} b={carB.heightMm} suffix=" mm" neutral />
                )}
                {(carA.wheelbaseMm !== undefined || carB.wheelbaseMm !== undefined) && (
                  <CompareRow label={row('wheelbase')} a={carA.wheelbaseMm} b={carB.wheelbaseMm} suffix=" mm" neutral />
                )}
                {(carA.groundClearanceMm !== undefined || carB.groundClearanceMm !== undefined) && (
                  <CompareRow label={row('groundClearance')} a={carA.groundClearanceMm} b={carB.groundClearanceMm} suffix=" mm" neutral />
                )}
                {(carA.weightKg !== undefined || carB.weightKg !== undefined) && (
                  <CompareRow label={row('weight')} a={carA.weightKg} b={carB.weightKg} suffix=" kg" neutral />
                )}
                <CompareRow label={row('warranty')} a={carA.warrantyYears} b={carB.warrantyYears} suffix={` ${row('years')}`} />
                <CompareRow label={row('warrantyBattery')} a={carA.warrantyBatteryYears} b={carB.warrantyBatteryYears} suffix={` ${row('years')}`} />
                <tr className="border-b border-pbev-border/60">
                  <td className="px-2 py-3 text-center text-xs text-pbev-muted sm:px-4">{row('traction')}</td>
                  <td className="px-2 py-3 text-center text-sm text-pbev-text/85 sm:px-4">{carA.traction ?? '—'}</td>
                  <td className="px-2 py-3 text-center text-sm text-pbev-text/85 sm:px-4">{carB.traction ?? '—'}</td>
                </tr>
                <tr className="border-b border-pbev-border/60">
                  <td className="px-2 py-3 text-center text-xs text-pbev-muted sm:px-4">{row('fastCharge')}</td>
                  <td className="px-2 py-3 text-center sm:px-4">
                    {carA.chargeDC
                      ? <CheckCircle2 className="mx-auto h-4 w-4 text-pbev-cyan" aria-label={row('yes')} />
                      : <XCircle className="mx-auto h-4 w-4 text-pbev-faint" aria-label={row('no')} />}
                  </td>
                  <td className="px-2 py-3 text-center sm:px-4">
                    {carB.chargeDC
                      ? <CheckCircle2 className="mx-auto h-4 w-4 text-pbev-cyan" aria-label={row('yes')} />
                      : <XCircle className="mx-auto h-4 w-4 text-pbev-faint" aria-label={row('no')} />}
                  </td>
                </tr>
                <tr>
                  <td className="px-2 py-3 text-center text-xs text-pbev-muted sm:px-4">{row('pbe')}</td>
                  {[carA, carB].map((car) => (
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
          <div className="mb-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[carA, carB].map((car) => (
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
              const carsWithAccessories = [carA, carB].filter(
                (car) => selectProductsForCar(car).length > 0,
              );
              if (carsWithAccessories.length === 0) return null;
              return (
                <div
                  className={`mt-5 grid grid-cols-1 items-start gap-3 ${
                    carsWithAccessories.length > 1 ? 'lg:grid-cols-2' : ''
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
              initialCars={[carA, carB]}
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
