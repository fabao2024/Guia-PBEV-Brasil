import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Plus, Scale, X, Zap } from 'lucide-react';
import type { Car } from '../types';
import { CAR_DB } from '../constants';
import CarPicker from '../components/CarPicker';
import { useIsMobile } from '../hooks/useIsMobile';
import {
  carSlug,
  compareCarsPath,
  comparePath,
  popularComparePairs,
} from '../utils/comparePairs';
import { resolveCarImageUrl } from '../utils/imageUrl';
import { track } from '../utils/analytics';

/**
 * /comparar — página índice de comparação: dois seletores com busca e a
 * grade de confrontos populares automáticos (rivais naturais do catálogo).
 */
export default function ComparePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [carA, setCarA] = useState<Car | null>(null);
  const [carB, setCarB] = useState<Car | null>(null);
  const [carC, setCarC] = useState<Car | null>(null);
  const [showThirdCar, setShowThirdCar] = useState(false);

  const thirdSlotVisible = !isMobile && showThirdCar;

  const selectedCars = useMemo(() => {
    if (!carA || !carB) return [];
    const list = [carA, carB];
    if (thirdSlotVisible && carC) list.push(carC);
    return list;
  }, [carA, carB, carC, thirdSlotVisible]);

  const popular = useMemo(() => popularComparePairs(CAR_DB, 12), []);
  const canCompare =
    selectedCars.length >= 2 && new Set(selectedCars.map(carSlug)).size === selectedCars.length;

  const title = `${t('comparePage.title')} | Guia PBEV Brasil`;
  const description = t('comparePage.metaDescription');
  const canonicalUrl = 'https://guiapbev.cloud/comparar/';

  const startCompare = () => {
    if (!canCompare) return;
    track('compare_start', {
      model: selectedCars.map((car) => `${car.brand} ${car.model}`).join(' vs '),
      source: 'compare_page',
      selected_count: selectedCars.length,
    });
    navigate(compareCarsPath(selectedCars));
  };

  const removeThirdSlot = () => {
    setCarC(null);
    setShowThirdCar(false);
  };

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
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
      </Helmet>

      <div className="relative min-h-screen bg-pbev-bg font-sans text-pbev-text selection:bg-pbev-cyan selection:text-black">
        <nav className="sticky top-0 z-30 border-b border-pbev-border bg-pbev-panel-2/90 px-4 py-3 backdrop-blur-xl md:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <Link
              to="/"
              className="flex min-h-11 items-center gap-2 text-sm font-semibold text-pbev-muted no-underline transition-colors hover:text-pbev-text"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t('methodology.backToCatalog', 'Voltar ao catálogo')}</span>
              <span className="sm:hidden">{t('nav.back', 'Voltar')}</span>
            </Link>
            <Link to="/" className="flex items-center gap-2 no-underline">
              <span className="rounded-lg border border-pbev-cyan/30 bg-pbev-panel p-1.5 text-pbev-cyan">
                <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              <span className="text-sm font-black tracking-tight text-pbev-text">
                Guia PBEV <span className="text-pbev-cyan">Brasil</span>
              </span>
            </Link>
          </div>
        </nav>

        <main className="relative mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
          <header className="mb-8 max-w-3xl">
            <p className="label-eyebrow mb-2 flex items-center gap-2">
              <Scale className="h-4 w-4" aria-hidden="true" />
              {t('comparePage.eyebrow')}
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-pbev-text md:text-4xl">
              {t('comparePage.title')}
            </h1>
            <p className="mt-3 leading-relaxed text-pbev-muted">{t('comparePage.subtitle')}</p>
          </header>

          {/* Seletores */}
          <section
            aria-label={isMobile ? t('comparePage.pickerSection') : t('comparePage.pickerSectionThree')}
            className="mb-12 rounded-pbev-lg border border-pbev-border bg-pbev-panel p-4 md:p-6"
          >
            <div
              className={`grid items-end gap-4 ${
                thirdSlotVisible
                  ? 'md:grid-cols-[1fr_auto_1fr_auto_1fr]'
                  : 'md:grid-cols-[1fr_auto_1fr]'
              }`}
            >
              <CarPicker
                label={t('comparePage.firstCar')}
                cars={CAR_DB}
                value={carA}
                onChange={setCarA}
                excludeSlugs={[
                  ...(carB ? [carSlug(carB)] : []),
                  ...(thirdSlotVisible && carC ? [carSlug(carC)] : []),
                ]}
              />
              <span
                aria-hidden="true"
                className="hidden h-11 w-11 items-center justify-center rounded-full border border-pbev-cyan/40 font-display text-sm font-black text-pbev-cyan md:flex"
              >
                vs
              </span>
              <CarPicker
                label={t('comparePage.secondCar')}
                cars={CAR_DB}
                value={carB}
                onChange={setCarB}
                excludeSlugs={[
                  ...(carA ? [carSlug(carA)] : []),
                  ...(thirdSlotVisible && carC ? [carSlug(carC)] : []),
                ]}
              />
              {thirdSlotVisible && (
                <>
                  <span
                    aria-hidden="true"
                    className="hidden h-11 w-11 items-center justify-center rounded-full border border-pbev-cyan/40 font-display text-sm font-black text-pbev-cyan md:flex"
                  >
                    vs
                  </span>
                  <CarPicker
                    label={t('comparePage.thirdCar')}
                    cars={CAR_DB}
                    value={carC}
                    onChange={setCarC}
                    excludeSlugs={[
                      ...(carA ? [carSlug(carA)] : []),
                      ...(carB ? [carSlug(carB)] : []),
                    ]}
                  />
                </>
              )}
            </div>
            <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
              <button
                type="button"
                onClick={startCompare}
                disabled={!canCompare}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-pbev bg-pbev-cyan px-6 text-sm font-black text-black transition-opacity disabled:cursor-not-allowed disabled:opacity-40 md:w-auto"
              >
                <Scale className="h-4 w-4" aria-hidden="true" />
                {t('comparePage.compareButton')}
              </button>
              {!isMobile && !showThirdCar && (
                <button
                  type="button"
                  onClick={() => setShowThirdCar(true)}
                  className="hidden min-h-12 items-center justify-center gap-2 rounded-pbev border border-pbev-cyan/40 bg-pbev-cyan/10 px-5 text-sm font-bold text-pbev-cyan-soft transition-colors hover:bg-pbev-cyan/20 md:inline-flex"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t('comparePage.addThirdCar')}
                </button>
              )}
              {thirdSlotVisible && (
                <button
                  type="button"
                  onClick={removeThirdSlot}
                  className="hidden min-h-12 items-center justify-center gap-2 rounded-pbev border border-pbev-border px-5 text-sm font-semibold text-pbev-muted transition-colors hover:border-pbev-cyan/40 hover:text-pbev-text md:inline-flex"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  {t('comparePage.removeThirdCar')}
                </button>
              )}
            </div>
            {!canCompare && (
              <p className="mt-3 text-xs text-pbev-faint">{t('comparePage.pickHint')}</p>
            )}
          </section>

          {/* Confrontos populares */}
          <section aria-labelledby="compare-popular">
            <h2 id="compare-popular" className="label-eyebrow mb-2">
              {t('comparePage.popularTitle')}
            </h2>
            <p className="mb-5 max-w-3xl text-sm leading-relaxed text-pbev-muted">
              {t('comparePage.popularSubtitle')}
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {popular.map(({ a, b, cat }) => (
                <Link
                  key={comparePath(a, b)}
                  to={comparePath(a, b)}
                  className="group rounded-pbev-lg border border-pbev-border bg-pbev-panel p-4 no-underline transition-colors hover:border-pbev-cyan/40"
                >
                  <p className="label-muted mb-3">{t(`categories.${cat}`, cat)}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[a, b].map((car) => (
                      <div key={carSlug(car)} className="min-w-0">
                        <div className="aspect-[16/10] overflow-hidden rounded-pbev bg-[linear-gradient(160deg,#f2f6fa_0%,#dbe6f0_55%,#c3d3e2_100%)]">
                          <img
                            src={resolveCarImageUrl(car.img, 400)}
                            alt={`${car.brand} ${car.model}`}
                            loading="lazy"
                            className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-2 truncate text-sm font-bold text-pbev-text">
                          {car.brand} {car.model}
                        </p>
                        <p className="text-xs text-pbev-muted">
                          R$ {car.price.toLocaleString('pt-BR')}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-pbev-cyan-soft">
                    <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('comparePage.seeComparison')}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
