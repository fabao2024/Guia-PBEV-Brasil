import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Zap, PlugZap } from 'lucide-react';
import { AFFILIATE_DISCLOSURE, PRODUCT_AFFILIATE_LINKS, type ProductAffiliateLink } from '../constants';
import { AffiliateProductItem } from '../components/AffiliateProductBox';

const CATEGORY_ORDER: ProductAffiliateLink['category'][] = [
  'carregador-portatil',
  'wallbox-fixo',
  'cabo',
  'v2l',
  'kit-porta-malas',
];

const CATEGORY_TITLES: Record<ProductAffiliateLink['category'], string> = {
  'carregador-portatil': 'accessories.catPortable',
  'wallbox-fixo': 'accessories.catWallbox',
  cabo: 'accessories.catCable',
  v2l: 'accessories.catV2l',
  'kit-porta-malas': 'accessories.catKit',
};

const CATEGORY_DEFAULTS: Record<ProductAffiliateLink['category'], string> = {
  'carregador-portatil': 'Carregadores portáteis',
  'wallbox-fixo': 'Wallbox fixo',
  cabo: 'Cabos e extensores',
  v2l: 'V2L — energia do carro',
  'kit-porta-malas': 'Kit porta-malas',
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

      <div className="text-white min-h-screen bg-black font-sans relative selection:bg-[#00b4ff] selection:text-black">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full blur-[150px] pointer-events-none opacity-30"
          style={{ background: '#00b4ff' }}
        />

        <nav className="bg-[#0a0b12]/80 backdrop-blur-xl border-b border-white/10 px-4 md:px-6 py-3 sticky top-0 z-30">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <Link
              to="/"
              className="flex items-center gap-2 text-[#a0a0a0] hover:text-white transition-colors no-underline text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{t('methodology.backToCatalog', 'Voltar ao catálogo')}</span>
              <span className="sm:hidden">{t('nav.back', 'Voltar')}</span>
            </Link>
            <Link to="/" className="flex items-center gap-2 no-underline">
              <div className="bg-[#1a1a1a] border border-[#00b4ff]/30 text-[#00b4ff] p-1.5 rounded-lg">
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <span className="text-sm font-black text-white tracking-tight">Guia PBEV <span className="text-[#00b4ff]">Brasil</span></span>
            </Link>
          </div>
        </nav>

        <main className="relative max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12">
          <header className="mb-8">
            <h1 className="text-2xl md:text-3xl font-black text-white leading-tight flex items-center gap-2">
              <PlugZap className="w-6 h-6 shrink-0" style={{ color: '#00e5a0' }} />
              {t('accessories.title', 'Acessórios para carro elétrico')}
            </h1>
            <p className="text-white/60 leading-relaxed mt-2">{helmetDesc}</p>
            <p className="text-[11px] leading-relaxed mt-3" style={{ color: 'rgba(255,255,255,0.35)' }}>
              {t('details.affiliateDisclosure', AFFILIATE_DISCLOSURE)}
            </p>
          </header>

          {CATEGORY_ORDER.map((category) => {
            const products = PRODUCT_AFFILIATE_LINKS.filter((p) => p.category === category);
            if (products.length === 0) return null;
            return (
              <section key={category} className="mb-8">
                <h2 className="text-white/40 text-xs uppercase tracking-widest mb-3">
                  {t(CATEGORY_TITLES[category], CATEGORY_DEFAULTS[category])}
                </h2>
                <div className="flex flex-col gap-3">
                  {products.map((product) => (
                    <AffiliateProductItem
                      key={product.id}
                      product={product}
                      vehicle="none"
                      placement="accessories"
                      figureSize="large"
                    />
                  ))}
                </div>
              </section>
            );
          })}

          <p className="text-center text-[11px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {t('details.affiliateDisclosure', AFFILIATE_DISCLOSURE)}
          </p>
        </main>
      </div>
    </>
  );
}
