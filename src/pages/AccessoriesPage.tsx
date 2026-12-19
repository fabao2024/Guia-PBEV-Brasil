import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Zap, PlugZap } from 'lucide-react';
import { AFFILIATE_DISCLOSURE, PRODUCT_AFFILIATE_LINKS, type ProductAffiliateLink } from '../constants';
import {
  AffiliateCompativelCaveat,
  AffiliateProductItem,
  ChargingSpNotice,
  sortByAffiliateNivel,
} from '../components/AffiliateProductBox';

const CATEGORY_ORDER: ProductAffiliateLink['category'][] = [
  'carregador-portatil',
  'wallbox-fixo',
  'cabo',
  'v2l',
  'kit-porta-malas',
  'tapetes',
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
};

export default function AccessoriesPage() {
  const { t } = useTranslation();
  const helmetTitle = `${t('accessories.title', 'Acessórios para carro elétrico')} | Guia PBEV Brasil`;
  const helmetDesc = t(
    'accessories.subtitle',
    'Carregadores, cabos e equipamentos que recomendamos para o seu elétrico — curadoria do Guia PBEV.',
  );
  const canonicalUrl = 'https://guiapbev.cloud/acessorios/';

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
          <header className="mb-10 max-w-3xl">
            <p className="label-eyebrow mb-2 flex items-center gap-2">
              <PlugZap className="h-4 w-4" aria-hidden="true" />
              {t('accessories.eyebrow', 'Curadoria Guia PBEV')}
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-pbev-text md:text-4xl">
              {t('accessories.title', 'Acessórios para carro elétrico')}
            </h1>
            <p className="mt-3 leading-relaxed text-pbev-muted">{helmetDesc}</p>
            <p className="mt-4 rounded-pbev border border-pbev-border bg-pbev-panel px-4 py-3 text-sm leading-relaxed text-pbev-muted">
              {t('details.affiliateDisclosure', AFFILIATE_DISCLOSURE)}
            </p>
          </header>

          {CATEGORY_ORDER.map((category) => {
            // Dois níveis: Recomendado antes de Compatível na categoria
            // (sem teto aqui — /acessorios lista o catálogo inteiro).
            const products = sortByAffiliateNivel(
              PRODUCT_AFFILIATE_LINKS.filter((p) => p.category === category),
            );
            if (products.length === 0) return null;
            return (
              <section key={category} className="mb-12" aria-labelledby={`accessories-${category}`}>
                <h2 id={`accessories-${category}`} className="label-eyebrow mb-4">
                  {t(CATEGORY_TITLES[category], CATEGORY_DEFAULTS[category])}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {products.map((product) => (
                    <AffiliateProductItem
                      key={product.id}
                      product={product}
                      vehicle="none"
                      placement="accessories"
                      figureSize="large"
                      variant="card"
                    />
                  ))}
                </div>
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
          })}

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
