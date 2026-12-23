import type { ProductAffiliateLink } from '../constants';

/**
 * Ilustração inline (SVG) do produto afiliado — figura de fallback enquanto
 * não há foto real (as imagens autorizadas da Amazon/SiteStripe estão
 * adiadas; fotos de vendedor/fabricante não podem ser baixadas nem
 * hotlinkadas sem autorização). Quando imageUrl existir, a foto real vence
 * e a figura não é renderizada (ver AffiliateProductItem).
 *
 * Uma figura por tipo de produto (8): portátil, wallbox, extensor,
 * adaptador, plugue V2L, cabo V2L, compressor e mini compressor. O traço é
 * o mesmo nos dois usos — miniatura 72×72 no box e visual maior na página
 * /acessorios — só muda o tamanho do elemento.
 */
export type AffiliateFigureKind =
  | 'portatil'
  | 'wallbox'
  | 'extensor'
  | 'adaptador'
  | 'v2l-plugue'
  | 'v2l-cabo'
  | 'compressor'
  | 'mini-compressor';

/** Produtos cuja figura difere da figura padrão da categoria. */
const FIGURE_BY_ID: Partial<Record<string, AffiliateFigureKind>> = {
  'extensor-tipo2-5m': 'extensor',
  'adaptador-soprano-16a': 'adaptador',
  'v2l-evsplugs': 'v2l-plugue',
  'v2l-auxom-4kw': 'v2l-cabo',
  'vonder-cav126': 'compressor',
  'mini-compressor-usbc': 'mini-compressor',
};

const FIGURE_BY_CATEGORY: Record<
  ProductAffiliateLink['category'],
  AffiliateFigureKind
> = {
  'carregador-portatil': 'portatil',
  'wallbox-fixo': 'wallbox',
  cabo: 'extensor',
  v2l: 'v2l-plugue',
  'kit-porta-malas': 'compressor',
  // Tapetes têm foto real do anúncio; a figura é só fallback.
  tapetes: 'compressor',
  // Capas/capas de chave têm foto real do anúncio; figura é só fallback.
  capas: 'compressor',
  'capa-de-chave': 'adaptador',
  dashcam: 'compressor',
  'protecao-eletrica': 'wallbox',
  conectividade: 'adaptador',
  organizacao: 'extensor',
  'protecao-recarga': 'adaptador',
  'protecao-tela': 'compressor',
  'energia-no-carro': 'adaptador',
  limpeza: 'compressor',
  'suporte-celular': 'adaptador',
  'porta-malas': 'compressor',
  'tomada-recarga': 'adaptador',
  'protecao-solar': 'compressor',
};

/** Figura a desenhar para o produto: por id, com fallback pela categoria. */
export function figureKindForProduct(
  product: ProductAffiliateLink,
): AffiliateFigureKind {
  return FIGURE_BY_ID[product.id] ?? FIGURE_BY_CATEGORY[product.category];
}

const GREEN = '#00e5a0';
const CYAN = '#00b4ff';
const LIGHT = 'rgba(255,255,255,0.75)';

function PortatilArt() {
  return (
    <g>
      <rect x="24" y="30" width="48" height="26" rx="7" stroke={GREEN} fill="rgba(0,229,160,0.08)" />
      <line x1="34" y1="40" x2="46" y2="40" stroke={CYAN} />
      <circle cx="62" cy="40" r="2.5" fill={CYAN} stroke="none" />
      <path d="M48 56 C48 68 36 66 34 74" stroke={CYAN} />
      <rect x="29" y="74" width="10" height="12" rx="2" stroke={LIGHT} />
      <line x1="32" y1="74" x2="32" y2="69" stroke={LIGHT} />
      <line x1="36" y1="74" x2="36" y2="69" stroke={LIGHT} />
      <path d="M70 16 l-7 10 h5 l-4 8" stroke={GREEN} />
    </g>
  );
}

function WallboxArt() {
  return (
    <g>
      <rect x="26" y="22" width="44" height="36" rx="8" stroke={GREEN} fill="rgba(0,229,160,0.08)" />
      <circle cx="62" cy="31" r="2.5" fill={GREEN} stroke="none" />
      <line x1="34" y1="40" x2="48" y2="40" stroke={CYAN} />
      <line x1="34" y1="47" x2="56" y2="47" stroke={LIGHT} />
      <path d="M40 58 C40 70 30 70 30 78" stroke={CYAN} />
      <rect x="25" y="78" width="10" height="11" rx="2" stroke={LIGHT} />
      <line x1="28" y1="78" x2="28" y2="73" stroke={LIGHT} />
      <line x1="32" y1="78" x2="32" y2="73" stroke={LIGHT} />
    </g>
  );
}

function ExtensorArt() {
  return (
    <g>
      <rect x="12" y="40" width="12" height="16" rx="2" stroke={LIGHT} />
      <line x1="15" y1="40" x2="15" y2="34" stroke={LIGHT} />
      <line x1="21" y1="40" x2="21" y2="34" stroke={LIGHT} />
      <path d="M24 48 C38 34 58 62 72 48" stroke={CYAN} />
      <rect x="72" y="40" width="12" height="16" rx="2" stroke={GREEN} />
      <line x1="75" y1="40" x2="75" y2="34" stroke={GREEN} />
      <line x1="81" y1="40" x2="81" y2="34" stroke={GREEN} />
      <path d="M44 66 C48 72 52 72 56 66" stroke={GREEN} />
    </g>
  );
}

function AdaptadorArt() {
  return (
    <g>
      <rect x="14" y="38" width="12" height="18" rx="2" stroke={LIGHT} />
      <line x1="17" y1="38" x2="17" y2="32" stroke={LIGHT} />
      <line x1="23" y1="38" x2="23" y2="32" stroke={LIGHT} />
      <line x1="26" y1="47" x2="51" y2="47" stroke={CYAN} />
      <circle cx="64" cy="47" r="13" stroke={GREEN} fill="rgba(0,229,160,0.08)" />
      <circle cx="59" cy="47" r="1.8" fill={LIGHT} stroke="none" />
      <circle cx="69" cy="47" r="1.8" fill={LIGHT} stroke="none" />
      <path d="M64 66 v6" stroke={GREEN} />
    </g>
  );
}

function V2lPlugueArt() {
  return (
    <g>
      <circle cx="38" cy="40" r="15" stroke={GREEN} fill="rgba(0,229,160,0.08)" />
      <circle cx="32" cy="35" r="2" fill={CYAN} stroke="none" />
      <circle cx="44" cy="35" r="2" fill={CYAN} stroke="none" />
      <circle cx="32" cy="45" r="2" fill={CYAN} stroke="none" />
      <circle cx="44" cy="45" r="2" fill={CYAN} stroke="none" />
      <rect x="53" y="34" width="18" height="12" rx="4" stroke={CYAN} />
      <path d="M54 50 l-5 9 h5 l-4 8" stroke={GREEN} />
      <rect x="58" y="62" width="24" height="18" rx="4" stroke={CYAN} />
      <line x1="66" y1="68" x2="66" y2="74" stroke={LIGHT} />
      <line x1="74" y1="68" x2="74" y2="74" stroke={LIGHT} />
    </g>
  );
}

function V2lCaboArt() {
  return (
    <g>
      <circle cx="26" cy="48" r="11" stroke={GREEN} fill="rgba(0,229,160,0.08)" />
      <circle cx="22" cy="45" r="1.8" fill={CYAN} stroke="none" />
      <circle cx="30" cy="45" r="1.8" fill={CYAN} stroke="none" />
      <circle cx="22" cy="51" r="1.8" fill={CYAN} stroke="none" />
      <circle cx="30" cy="51" r="1.8" fill={CYAN} stroke="none" />
      <path d="M37 48 C48 36 60 60 72 48" stroke={CYAN} />
      <rect x="72" y="40" width="14" height="16" rx="3" stroke={CYAN} />
      <line x1="77" y1="44" x2="77" y2="52" stroke={LIGHT} />
      <line x1="81" y1="44" x2="81" y2="52" stroke={LIGHT} />
      <path d="M40 70 C48 76 56 76 62 70" stroke={GREEN} />
    </g>
  );
}

function CompressorArt() {
  return (
    <g>
      <path d="M34 44 v-8 a6 6 0 0 1 6-6 h16 a6 6 0 0 1 6 6 v8" stroke={CYAN} />
      <rect x="22" y="44" width="52" height="28" rx="8" stroke={GREEN} fill="rgba(0,229,160,0.08)" />
      <circle cx="48" cy="58" r="9" stroke={LIGHT} />
      <line x1="48" y1="58" x2="53" y2="53" stroke={GREEN} />
      <circle cx="48" cy="58" r="1.5" fill={GREEN} stroke="none" />
      <path d="M74 58 C84 58 84 72 78 76" stroke={CYAN} />
      <rect x="74" y="76" width="8" height="5" rx="2" stroke={LIGHT} />
    </g>
  );
}

function MiniCompressorArt() {
  return (
    <g>
      <rect x="42" y="20" width="12" height="10" rx="3" stroke={CYAN} />
      <rect x="34" y="30" width="28" height="40" rx="10" stroke={GREEN} fill="rgba(0,229,160,0.08)" />
      <circle cx="48" cy="46" r="7" stroke={LIGHT} />
      <line x1="48" y1="46" x2="52" y2="42" stroke={GREEN} />
      <circle cx="48" cy="60" r="2.5" fill={CYAN} stroke="none" />
      <path d="M62 66 C72 66 74 74 70 78" stroke={CYAN} />
    </g>
  );
}

const ART: Record<AffiliateFigureKind, () => React.JSX.Element> = {
  portatil: PortatilArt,
  wallbox: WallboxArt,
  extensor: ExtensorArt,
  adaptador: AdaptadorArt,
  'v2l-plugue': V2lPlugueArt,
  'v2l-cabo': V2lCaboArt,
  compressor: CompressorArt,
  'mini-compressor': MiniCompressorArt,
};

interface AffiliateProductFigureProps {
  product: ProductAffiliateLink;
  className?: string;
}

/** Figura ilustrativa do produto (fallback quando não há foto real). */
export default function AffiliateProductFigure({
  product,
  className,
}: AffiliateProductFigureProps) {
  const kind = figureKindForProduct(product);
  const Art = ART[kind];
  return (
    <svg
      role="img"
      aria-label={product.name}
      data-figure-kind={kind}
      viewBox="0 0 96 96"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="1.5"
        y="1.5"
        width="93"
        height="93"
        rx="14"
        fill="#0e1420"
        stroke="rgba(255,255,255,0.08)"
      />
      <g fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <Art />
      </g>
    </svg>
  );
}
