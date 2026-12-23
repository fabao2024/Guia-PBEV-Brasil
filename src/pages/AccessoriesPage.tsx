import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Zap, PlugZap } from 'lucide-react';
import { AFFILIATE_DISCLOSURE, CAR_DB, PRODUCT_AFFILIATE_LINKS, type ProductAffiliateLink } from '../constants';
import CarPicker from '../components/CarPicker';
import { MODEL_ACCESSORY_PRODUCTS, selectProductsForCar } from '../utils/affiliateSelection';
import { carSlug } from '../utils/comparePairs';
import { track } from '../utils/analytics';
import { powertrainOf, type Car } from '../types';
import { useIsCompact } from '../hooks/useIsCompact';
import {
  AffiliateCompativelCaveat,
  AffiliateProductItem,
  ChargingSpNotice,
  sortByAffiliateNivel,
} from '../components/AffiliateProductBox';

const CATEGORY_ORDER: ProductAffiliateLink['category'][] = [
  'carregador-portatil',
  'tomada-recarga',
  'wallbox-fixo',
  'cabo',
  'v2l',
  'kit-porta-malas',
  'tapetes',
  'porta-malas',
  'capas',
  'capa-de-chave',
  'dashcam',
  'protecao-eletrica',
  'conectividade',
  'organizacao',
  'protecao-recarga',
  'protecao-tela',
  'energia-no-carro',
  'limpeza',
  'suporte-celular',
  'protecao-solar',
];

const CATEGORY_TITLES: Record<ProductAffiliateLink['category'], string> = {
  'carregador-portatil': 'accessories.catPortable',
  'wallbox-fixo': 'accessories.catWallbox',
  cabo: 'accessories.catCable',
  v2l: 'accessories.catV2l',
  'kit-porta-malas': 'accessories.catKit',
  tapetes: 'accessories.catTapetes',
  capas: 'accessories.catCapas',
  'capa-de-chave': 'accessories.catCapaDeChave',
  dashcam: 'accessories.catDashcam',
  'protecao-eletrica': 'accessories.catProtecaoEletrica',
  conectividade: 'accessories.catConectividade',
  organizacao: 'accessories.catOrganizacao',
  'protecao-recarga': 'accessories.catProtecaoRecarga',
  'protecao-tela': 'accessories.catProtecaoTela',
  'energia-no-carro': 'accessories.catEnergiaNoCarro',
  limpeza: 'accessories.catLimpeza',
  'suporte-celular': 'accessories.catSuporteCelular',
  'porta-malas': 'accessories.catPortaMalas',
  'tomada-recarga': 'accessories.catTomadaRecarga',
  'protecao-solar': 'accessories.catProtecaoSolar',
};

const CATEGORY_DEFAULTS: Record<ProductAffiliateLink['category'], string> = {
  'carregador-portatil': 'Carregadores portáteis',
  'wallbox-fixo': 'Wallbox fixo',
  cabo: 'Cabos e extensores',
  v2l: 'V2L — energia do carro',
  'kit-porta-malas': 'Kit porta-malas',
  tapetes: 'Tapetes sob medida',
  capas: 'Capas sob medida (garagem coberta)',
  'capa-de-chave': 'Capas de chave',
  dashcam: 'Dashcam',
  'protecao-eletrica': 'Proteção elétrica',
  conectividade: 'Conectividade',
  organizacao: 'Organização da recarga',
  'protecao-recarga': 'Proteção de recarga',
  'protecao-tela': 'Proteção de tela',
  'energia-no-carro': 'Energia no carro',
  limpeza: 'Limpeza',
  'suporte-celular': 'Suporte de celular',
  'porta-malas': 'Porta-malas sob medida',
  'tomada-recarga': 'Tomada para recarga',
  'protecao-solar': 'Proteção solar',
};

/** Categorias que não dependem do modelo; as de recarga só valem para plug-in. */
const GENERAL_CATEGORIES: ProductAffiliateLink['category'][] = [
  'kit-porta-malas', 'dashcam', 'conectividade', 'energia-no-carro', 'limpeza', 'suporte-celular',
  'protecao-solar',
];
const CHARGING_CATEGORIES: ProductAffiliateLink['category'][] = [
  'tomada-recarga', 'cabo', 'protecao-eletrica', 'organizacao', 'protecao-recarga',
];
const MODEL_PINNED_IDS = new Set(Object.values(MODEL_ACCESSORY_PRODUCTS).flat());

function generalProductsFor(car: Car): ProductAffiliateLink[] {
  const allowed = new Set(
    powertrainOf(car) === 'HEV' ? GENERAL_CATEGORIES : [...GENERAL_CATEGORIES, ...CHARGING_CATEGORIES],
  );
  return PRODUCT_AFFILIATE_LINKS.filter((p) => allowed.has(p.category) && !MODEL_PINNED_IDS.has(p.id));
}

const STORAGE_KEY = 'pbev.accessories.car';
const readStoredSlug = () => {
  try { return window.localStorage.getItem(STORAGE_KEY); } catch { return null; }
};
const storeSlug = (slug: string | null) => {
  try {
    if (slug) window.localStorage.setItem(STORAGE_KEY, slug);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch { /* armazenamento indisponível: a URL basta */ }
};
const findCar = (slug: string | null) => (slug ? CAR_DB.find((c) => carSlug(c) === slug) ?? null : null);

/** Visíveis antes de expandir, para não sobrar item órfão: 2 no celular, 4 em duas colunas, 3 em três. */
const collapsedClass = (index: number) =>
  ['', '', 'hidden sm:block', 'hidden sm:block xl:hidden'][index] ?? 'hidden';

interface CategorySectionProps {
  category: ProductAffiliateLink['category'];
  products: ProductAffiliateLink[];
  vehicle: string;
  collapsible: boolean;
  compact: boolean;
}

function CategorySection({ category, products, vehicle, collapsible, compact }: CategorySectionProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const canCollapse = collapsible && products.length > 2;

  return (
    <section className="mb-10 flex min-w-0 flex-col scroll-mt-36 lg:scroll-mt-24" aria-labelledby={`accessories-${category}`}>
      <h2 id={`accessories-${category}`} className="label-eyebrow mb-4 scroll-mt-36 lg:scroll-mt-24">
        {t(CATEGORY_TITLES[category], CATEGORY_DEFAULTS[category])}
      </h2>
      <div id={`accessories-list-${category}`} className={collapsible ? 'grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3' : 'grid gap-3'}>
        {products.map((product, index) => (
          <div
            key={product.id}
            data-product={product.id}
            className={canCollapse && !expanded ? collapsedClass(index) : ''}
          >
            <AffiliateProductItem
              product={product}
              vehicle={vehicle}
              placement="accessories"
              figureSize={compact ? 'thumb' : 'large'}
              variant={compact ? 'row' : 'card'}
            />
          </div>
        ))}
      </div>
      {canCollapse && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={`accessories-list-${category}`}
          onClick={() => setExpanded((value) => !value)}
          className={`mt-3 min-h-11 w-full rounded-pbev-sm border border-pbev-border text-sm font-bold text-pbev-cyan-soft transition-colors hover:border-pbev-cyan/40 ${products.length <= 3 ? 'sm:hidden' : products.length === 4 ? 'sm:hidden xl:block' : ''}`}
        >
          {expanded
            ? t('accessories.showLess', 'Ver menos')
            : t('accessories.showAll', 'Ver todos ({{count}})', { count: products.length })}
        </button>
      )}
      {(category === 'carregador-portatil' || category === 'wallbox-fixo') && (
        <ChargingSpNotice
          className="mt-4"
          showPortable={category === 'carregador-portatil'}
          showWallbox={category === 'wallbox-fixo'}
        />
      )}
      {products.some((product) => product.nivel === 'compativel') && (
        <AffiliateCompativelCaveat className="mt-4" />
      )}
    </section>
  );
}

function groupByCategory(products: ProductAffiliateLink[]) {
  return CATEGORY_ORDER
    .map((category) => ({
      category,
      products: sortByAffiliateNivel(products.filter((p) => p.category === category)),
    }))
    .filter((group) => group.products.length > 0);
}

export default function AccessoriesPage() {
  const { t } = useTranslation();
  const helmetTitle = `${t('accessories.title', 'Acessórios para carro elétrico')} | Guia PBEV Brasil`;
  const helmetDesc = t(
    'accessories.subtitle',
    'Carregadores, cabos e equipamentos que recomendamos para o seu elétrico — curadoria do Guia PBEV.',
  );
  const canonicalUrl = 'https://guiapbev.cloud/acessorios/';

  const compact = useIsCompact();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSlug = searchParams.get('carro');
  const [car, setCar] = useState<Car | null>(() => findCar(urlSlug ?? readStoredSlug()));

  useEffect(() => {
    const fromUrl = findCar(urlSlug);
    if (fromUrl) setCar(fromUrl);
  }, [urlSlug]);
  useEffect(() => {
    if (car) storeSlug(carSlug(car));
  }, [car]);

  const selectCar = (next: Car | null) => {
    setCar(next);
    storeSlug(next ? carSlug(next) : null);
    setSearchParams(next ? { carro: carSlug(next) } : {}, { replace: true });
    if (next) track('accessories_car_select', { vehicle: `${next.brand} ${next.model}` });
  };

  const vehicle = car ? `${car.brand} ${car.model}` : 'none';
  const mainGroups = groupByCategory(car ? selectProductsForCar(car) : PRODUCT_AFFILIATE_LINKS);
  const generalGroups = car ? groupByCategory(generalProductsFor(car)) : [];
  const allGroups = [...mainGroups, ...generalGroups];

  const jumpTo = (category: string) =>
    document.getElementById(`accessories-${category}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const renderSection = (
    group: { category: ProductAffiliateLink['category']; products: ProductAffiliateLink[] },
    collapsible: boolean,
  ) => (
    <CategorySection
      key={`${vehicle}-${group.category}`}
      category={group.category}
      products={group.products}
      vehicle={vehicle}
      collapsible={collapsible}
      compact={compact}
    />
  );

  return (
    <>
      <Helmet>
        <title>{helmetTitle}</title>
        <meta name="description" content={helmetDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={helmetTitle} />
        <meta property="og:description" content={helmetDesc} />
        <meta property="og:url" content={canonicalUrl} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={helmetTitle} />
        <meta name="twitter:description" content={helmetDesc} />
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
              <span className="text-sm font-black tracking-tight text-pbev-text">Guia PBEV <span className="text-pbev-cyan">Brasil</span></span>
            </Link>
          </div>
        </nav>

        <main className="relative mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
          <header className="mb-5 max-w-3xl">
            <p className="label-eyebrow mb-2 flex items-center gap-2">
              <PlugZap className="h-4 w-4" aria-hidden="true" />
              {t('accessories.eyebrow', 'Curadoria Guia PBEV')}
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-pbev-text md:text-4xl">
              {t('accessories.title', 'Acessórios para carro elétrico')}
            </h1>
            <p className="mt-3 hidden leading-relaxed text-pbev-muted sm:block">{helmetDesc}</p>
          </header>

          <div className="mb-6 max-w-xl">
            <CarPicker
              label={t('accessories.pickerLabel', 'Qual é o seu carro?')}
              cars={CAR_DB}
              value={car}
              onChange={selectCar}
            />
            {car && (
              <button
                type="button"
                onClick={() => selectCar(null)}
                className="mt-2 min-h-11 text-sm font-bold text-pbev-cyan-soft hover:text-pbev-text"
              >
                {t('accessories.clearCar', 'Limpar e ver o catálogo completo')}
              </button>
            )}
          </div>

          <p className="mb-6 max-w-3xl text-xs leading-relaxed text-pbev-faint">
            {t('details.affiliateDisclosure', AFFILIATE_DISCLOSURE)}
          </p>

          <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-8">
            <nav
              aria-label={t('accessories.categories', 'Categorias')}
              className="sticky top-[69px] z-20 -mx-4 mb-6 flex gap-2 overflow-x-auto border-b border-pbev-border bg-pbev-bg px-4 py-2 md:-mx-6 md:px-6 lg:top-24 lg:mx-0 lg:mb-0 lg:max-h-[calc(100vh-7rem)] lg:flex-col lg:gap-1 lg:overflow-y-auto lg:border-b-0 lg:p-0"
            >
              {allGroups.map(({ category, products }) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => jumpTo(category)}
                  className="min-h-11 shrink-0 whitespace-nowrap rounded-full border border-pbev-border bg-pbev-panel px-4 text-sm font-semibold text-pbev-muted transition-colors hover:border-pbev-cyan/40 hover:text-pbev-text lg:flex lg:items-center lg:justify-between lg:gap-2 lg:whitespace-normal lg:rounded-pbev-sm lg:text-left"
                >
                  {t(CATEGORY_TITLES[category], CATEGORY_DEFAULTS[category])}
                  <span className="ml-1.5 text-xs text-pbev-faint">{products.length}</span>
                </button>
              ))}
            </nav>

            <div>
              {car ? (
                <>
                  <div data-testid="accessories-for-car">
                    <p className="mb-5 text-lg font-bold text-pbev-text">
                      {t('accessories.forCar', 'Para o seu {{car}}', { car: vehicle })}
                    </p>
                    {mainGroups.length > 0
                      ? (
                        <div className="grid sm:grid-cols-2 sm:gap-x-4 xl:grid-cols-3">
                          {mainGroups.map((group) => renderSection(group, false))}
                        </div>
                      )
                      : <p className="mb-10 text-sm text-pbev-muted">{t('accessories.noneForCar', 'Ainda não temos acessório específico para este modelo.')}</p>}
                  </div>
                  {generalGroups.length > 0 && (
                    <div className="border-t border-pbev-border pt-8">
                      <p className="mb-1 text-lg font-bold text-pbev-text">{t('accessories.general', 'Outros acessórios')}</p>
                      <p className="mb-5 text-sm text-pbev-muted">{t('accessories.generalHint', 'Não são específicos do modelo: confira a compatibilidade na descrição antes de comprar.')}</p>
                      {generalGroups.map((group) => renderSection(group, true))}
                    </div>
                  )}
                </>
              ) : (
                mainGroups.map((group) => renderSection(group, true))
              )}
            </div>
          </div>

          <p className="mx-auto max-w-3xl text-center text-sm leading-relaxed text-pbev-faint">
            {t('details.affiliateDisclosure', AFFILIATE_DISCLOSURE)}
          </p>
          <div className="mt-6 pb-8 text-center">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-pbev-cyan-soft no-underline transition-colors hover:text-pbev-text"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t('methodology.backToCatalog', 'Voltar ao catálogo')}
            </Link>
          </div>
        </main>
      </div>
    </>
  );
}
