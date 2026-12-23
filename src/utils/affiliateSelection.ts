/**
 * Seleção de afiliados por carro — módulo puro (sem React/DOM), fonte única
 * da ficha, da comparação e da exportação de contexto do consultor
 * (public/data/consultor-context.json, gerado no build). Não reimplementar
 * esta regra em outro lugar: compatibilidade exata (V2L por marca/modelo,
 * tapete só Dolphin Mini GL/GS, wallbox pela potência AC) mora aqui.
 */
import type { Car } from '../types';
import { powertrainOf } from '../types';
import { toSlug } from './slug';
import { PRODUCT_AFFILIATE_LINKS, type ProductAffiliateLink } from '../constants';

export const AFFILIATE_UTM =
  'utm_source=guiapbev&utm_medium=referral&utm_campaign=affiliate';

/** Monta o URL do afiliado com UTM, preservando query params existentes. */
export function buildAffiliateUrl(product: ProductAffiliateLink): string {
  if (!product.url) return '';
  const separator = product.url.includes('?') ? '&' : '?';
  return `${product.url}${separator}${AFFILIATE_UTM}&utm_content=${encodeURIComponent(product.id)}`;
}

/**
 * Família Fe-yr-ee (VEDO/KINGSTER e o genérico 7 kW): mesmo hardware OEM
 * sob rótulos diferentes — o box mostra no máximo um deles por modelo
 * (shortlist revisada §2). O genérico (ASIN B0H4PYNWK8) é plausivelmente o
 * mesmo hardware; mantido na família por precaução. A seleção abaixo nunca
 * coloca dois deles juntos: cada faixa de AC tem um único slot de portátil,
 * com lista de prioridade própria.
 */
/**
 * Família Fe-yr-ee (VEDO/KINGSTER e o genérico 7 kW): mesmo hardware OEM
 * sob rótulos diferentes — o box mostra no máximo um deles por modelo
 * (shortlist revisada §2). O genérico (ASIN B0H4PYNWK8) é plausivelmente o
 * mesmo hardware; mantido na família por precaução. A seleção abaixo nunca
 * coloca dois deles juntos: cada faixa de AC tem um único slot de portátil,
 * com lista de prioridade própria.
 */
export const FE_YR_EE_IDS = ['vedo-portatil-35kw', 'generico-portatil-7kw', 'vedo-portatil-76kw'];

/**
 * Modelos com suporte a V2L (Vehicle-to-Load), por slug (toSlug de
 * brand+model). O catálogo não tem campo v2l — a lista é curada em duas
 * fontes: 31 modelos confirmados no campo `features` do catálogo e o
 * restante verificado em fontes externas em 09/12/2026 (MG4/MGS5 com V2L
 * de série, Dolphin Mini/Dolphin com V2L, EX5, Ora 5 BEV45/BEV58
 * (Ora 03 NÃO tem V2L — correção de Fabio em 11/12/2026), adaptador
 * oficial Leapmotor para C10/B10) e GAC Aion UT Premium/Elite, Aion Y
 * Elite e BAIC Arcfox T1 Pro/Max (imprensa de lançamento; escopo de
 * entrada aprovado por Fabio em 12/12/2026). Na dúvida, o modelo fica
 * FORA — o box
 * nunca recomenda V2L para um carro sem suporte confirmado.
 */
export const V2L_SUPPORTED_MODELS = new Set<string>([
  // Confirmados no campo `features` do catálogo.
  'gwm-haval-h7-phev',
  'gwm-tank-400-hi4-t',
  'byd-dolphin-plus',
  'omoda-omoda-e5-elite',
  'omoda-omoda-e5-prestige',
  'geely-ex5-em-i-pro',
  'geely-ex5-em-i-max',
  'geely-ex5-em-i-ultra',
  'hyundai-kona-ev',
  'byd-song-pro-gl',
  'byd-song-pro-gs',
  'byd-song-plus-premium',
  'byd-atto-2-gs',
  'denza-b5-gl',
  'denza-b5-gs',
  'denza-d9-ev',
  'byd-sealion-7',
  'volvo-ex90-twin',
  'kia-ev5-land',
  'hyundai-ioniq-5',
  'zeekr-x-flagship',
  'caoa-chery-tiggo-7-pro-phev',
  'caoa-chery-tiggo-8-pro-phev',
  'caoa-chery-tiggo-9-phev',
  'jetour-t2-4x4',
  'byd-seal-awd',
  'byd-tan-ev',
  'kia-ev9-gt-line',
  'farizon-f3e',
  'dfm-box-urban',
  'dfm-vigo-urban-plus',
  // Verificado em fontes externas (09/12/2026): BYD e-Platform 3.0, V2L de
  // série na linha MG, Geely EX5, GWM Ora 5 BEV45/BEV58 (Ora 03 fora:
  // sem V2L — correção de Fabio em 11/12/2026) e adaptador Leapmotor.
  'byd-dolphin-mini-gs',
  'byd-dolphin-mini-gl',
  'byd-dolphin-gs',
  'byd-dolphin-special-edition',
  'byd-han-ev',
  'byd-yuan-plus',
  'byd-yuan-plus-awd',
  'byd-song-plus',
  'byd-shark',
  'mg-motor-mg4-urban-comfort',
  'mg-motor-mg4-urban-luxury',
  'mg-motor-mg4-urban-luxury-54kwh',
  'mg-motor-mg4-comfort',
  'mg-motor-mg4-luxury',
  'mg-motor-mg4-xpower',
  'mg-motor-mgs5-comfort',
  'mg-motor-mgs5-luxury',
  'mg-motor-cyberster',
  'mg-motor-im6-signature',
  'mg-motor-im6-performance-signature',
  'geely-ex5-max',
  'geely-ex5-pro',
  'gwm-ora-5-bev45',
  // Ora 5 BEV58: slug canônico 'gwm-ora-5' preservado em toSlug
  // (src/utils/slug.ts) — não é desencontro com o catálogo.
  'gwm-ora-5',
  'leapmotor-c10-bev',
  'leapmotor-c10-reev',
  'leapmotor-b10-bev',
  'leapmotor-b10-reev',
  'omoda-omoda-e5',
  // Escopo de entrada (12/12/2026): V2L na imprensa de lançamento.
  'gac-aion-ut-premium',
  'gac-aion-ut-elite',
  'gac-aion-y-elite',
  'baic-arcfox-t1-pro',
  'baic-arcfox-t1-max',
]);

/** O modelo tem suporte a V2L confirmado (lista curada — ver acima). */
export function supportsV2L(car: Car): boolean {
  return V2L_SUPPORTED_MODELS.has(toSlug(car.brand, car.model));
}

/**
 * Compatibilidade de cada produto V2L por marca (bug reportado por Fabio
 * em 11/12/2026: o plugue versão Geely aparecia para qualquer carro).
 * Adaptador V2L NÃO é universal — cada versão sinaliza para uma montadora,
 * e a versão errada pode simplesmente não funcionar. Só entra marca com
 * compatibilidade registrada nos dados:
 * - v2l-evsplugs: o anúncio linkado (meli.la/14xrJoP) é a versão Geely; o
 *   próprio anúncio declara incompatibilidade com GWM Ora, BYD King GL,
 *   Volvo, BMW, Omoda, Jaecoo e Leapmotor (pesquisa de 09/12/2026). Sem
 *   registro de compatibilidade com outras marcas, só Geely.
 * - v2l-auxom-4kw: o anúncio linkado (meli.la/1RskXZR) é a versão BYD
 *   (Dolphin). GWM saiu do mapa em 11/12/2026 (decisão de Fabio): a
 *   cobertura Ora/Haval não foi confirmada — evidência fraca/conflitante
 *   (guia diz "BYD e GWM" mas alerta que Ora pede modelo específico;
 *   outra página do produto lista só BYD). Volta só com confirmação.
 *   DENZA entra só no modelo D9 (loja TOP BYD lista o adaptador BYD na
 *   coleção DENZA D9 — pesquisa de 11/12/2026); B5 já traz função e
 *   cabo V2L de série no Brasil (sem item afiliado) e Z9 não tem
 *   confirmação. Universalidade NÃO comprovada — fora do registrado,
 *   não recomenda.
 * Modelo com V2L mas sem produto compatível registrado (MG, Omoda,
 * Leapmotor, Volvo, Kia, Hyundai, CAOA Chery, DENZA B5/Z9, Zeekr
 * etc.) fica SEM item V2L no box — nunca a versão de outra montadora.
 * Compatibilidade pode ser por marca inteira ou por modelo específico
 * (slug) — o caso DENZA D9 é por modelo, não pela marca.
 */
export const V2L_PRODUCT_COMPATIBILITY: Record<
  string,
  {
    brands: readonly string[];
    modelSlugs?: readonly string[];
    /** Nota exibida no box só para estes slugs (substitui a do produto). */
    modelNotes?: Readonly<Record<string, string>>;
  }
> = {
  'v2l-evsplugs': { brands: ['Geely'] },
  'v2l-auxom-4kw': { brands: ['BYD'], modelSlugs: ['denza-d9-ev'] },
  // Decisão de Fabio em 11/12/2026: produto do anúncio meli.la/2xqft93
  // (título declara GWM) só para Ora 5 BEV45/BEV58 — nível de modelo,
  // não GWM inteira (Haval H7 e Tank 400 ficam sem item).
  'v2l-gwm-ora5': { brands: [], modelSlugs: ['gwm-ora-5', 'gwm-ora-5-bev45'] },
  // Aprovado por Fabio em 12/12/2026 após verificar o anúncio CVLITE
  // (MLB7514967710) no Chrome logado dele e gerar o link meli.la/2A9V6mZ:
  // só os 5 modelos do escopo de entrada, nível de modelo — nenhum outro
  // GAC/BAIC. O T1 entrega ~218 V/50 Hz (teste em vídeo): o aviso de
  // 50 Hz aparece só no box do T1, sem afirmar 50 Hz para os GAC.
  // Leva de 15/12/2026 (Compatível): anúncio declara MG4/MGS5/MG4 Urban;
  // nível de modelo, só versões com suporte V2L confirmado na lista acima.
  // Tomada de 3 pinos nas fotos, norma NBR não citada — aviso na nota.
  'v2l-mg': {
    brands: [],
    modelSlugs: [
      'mg-motor-mg4-urban-comfort',
      'mg-motor-mg4-urban-luxury',
      'mg-motor-mg4-urban-luxury-54kwh',
      'mg-motor-mg4-comfort',
      'mg-motor-mg4-luxury',
      'mg-motor-mg4-xpower',
      'mg-motor-mgs5-comfort',
      'mg-motor-mgs5-luxury',
    ],
  },
  'v2l-cvlite-gac-baic': {
    brands: [],
    modelSlugs: [
      'gac-aion-ut-premium',
      'gac-aion-ut-elite',
      'gac-aion-y-elite',
      'baic-arcfox-t1-pro',
      'baic-arcfox-t1-max',
    ],
    modelNotes: {
      'baic-arcfox-t1-pro':
        'Usa a bateria do carro como tomada. Atenção: no Arcfox T1 a saída V2L medida é de ~218 V/50 Hz — aparelhos com motor feitos para 60 Hz podem não funcionar direito; confira antes de comprar.',
      'baic-arcfox-t1-max':
        'Usa a bateria do carro como tomada. Atenção: no Arcfox T1 a saída V2L medida é de ~218 V/50 Hz — aparelhos com motor feitos para 60 Hz podem não funcionar direito; confira antes de comprar.',
    },
  },
};

/**
 * Produto V2L do box: só para modelo com suporte confirmado E produto
 * comprovadamente compatível com a marca/modelo do carro; senão, nenhum
 * item.
 */
export function v2lProductForCar(car: Car): ProductAffiliateLink | undefined {
  if (!supportsV2L(car)) return undefined;
  const slug = toSlug(car.brand, car.model);
  const entry = Object.entries(V2L_PRODUCT_COMPATIBILITY).find(
    ([, compat]) =>
      compat.brands.includes(car.brand) ||
      (compat.modelSlugs?.includes(slug) ?? false),
  );
  if (!entry) return undefined;
  const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === entry[0]);
  if (!product) return undefined;
  const modelNote = entry[1].modelNotes?.[slug];
  return modelNote ? { ...product, note: modelNote } : product;
}

/**
 * Acessórios sob medida por modelo (slug): produto desenhado para um carro
 * específico só aparece na ficha desse carro — nunca em outro modelo, nem
 * da mesma marca/família (piloto aprovado por Fabio em 13/12/2026: tapete
 * bandeja só Dolphin Mini GL/GS; Dolphin e Song Pro ficaram fora por
 * vendas baixas e não recebem item).
 */
export const MODEL_ACCESSORY_PRODUCTS: Readonly<Record<string, readonly string[]>> = {
  // Leva 1 do mínimo por modelo (15/12/2026): tapete, capa e capa de
  // chave são slots distintos (categoria), pinados só no modelo exato do
  // anúncio — irmão de família fora até confirmar molde/formato.
  'byd-dolphin-mini-gl': ['tapete-dolphin-mini', 'capa-dolphin-mini', 'capa-chave-byd', 'pelicula-dolphin-mini'],
  'byd-dolphin-mini-gs': ['tapete-dolphin-mini', 'capa-dolphin-mini', 'capa-chave-byd', 'pelicula-dolphin-mini'],
  // Tapete Dolphin (anúncio cobre todas as versões) é Recomendado e
  // ordena antes do Grid Compatível do GS no mesmo slot de tapetes.
  'byd-dolphin-gs': ['tapete-dolphin', 'tapete-dolphin-gs-grid', 'capa-dolphin', 'capa-chave-byd', 'pelicula-dolphin'],
  'byd-dolphin-plus': ['tapete-dolphin', 'capa-dolphin-plus', 'capa-dolphin', 'capa-chave-byd', 'capa-chave-dolphin-plus', 'pelicula-dolphin-plus'],
  'byd-dolphin-special-edition': ['tapete-dolphin', 'capa-dolphin', 'capa-chave-byd'],
  'geely-ex2-pro': ['tapete-ex2-grid', 'capa-ex2', 'capa-chave-ex2', 'pelicula-ex2'],
  'geely-ex2-max': ['tapete-ex2-grid', 'capa-ex2', 'capa-chave-ex2', 'pelicula-ex2'],
  'geely-ex5-em-i-pro': ['tapete-ex5-emi-grid', 'pelicula-ex5-emi', 'capa-chave-ex5'],
  'geely-ex5-em-i-max': ['tapete-ex5-emi-grid', 'pelicula-ex5-emi', 'capa-chave-ex5'],
  'geely-ex5-em-i-ultra': ['tapete-ex5-emi-grid', 'pelicula-ex5-emi', 'capa-chave-ex5'],
  // Omoda E5 só elétrico; Omoda 5 SHS-H (HEV) fora.
  'omoda-omoda-e5': ['tapete-omoda-e5', 'tapete-omoda-e5-eletrico', 'capa-omoda-5', 'capa-chave-omoda-5', 'pelicula-omoda-5-e5'],
  'omoda-omoda-e5-elite': ['tapete-omoda-e5', 'tapete-omoda-e5-eletrico', 'capa-omoda-5', 'capa-chave-omoda-5', 'pelicula-omoda-5-e5'],
  'omoda-omoda-e5-prestige': ['tapete-omoda-e5', 'tapete-omoda-e5-eletrico', 'capa-omoda-5', 'capa-chave-omoda-5', 'pelicula-omoda-5-e5'],
  // Song Plus Premium fora (molde/formato não confirmado), como no tapete.
  'byd-song-plus': ['tapete-song-plus', 'capa-song-plus', 'capa-chave-byd', 'pelicula-song-plus'],
  'byd-song-pro-gl': ['tapete-song-pro', 'capa-song-pro', 'capa-chave-byd', 'pelicula-song-pro'],
  'byd-song-pro-gs': ['tapete-song-pro', 'capa-song-pro', 'capa-chave-byd', 'pelicula-song-pro'],
  'byd-king-gl': ['tapete-king', 'capa-king', 'capa-chave-byd', 'pelicula-king'],
  'byd-king-gs': ['tapete-king', 'capa-king', 'capa-chave-byd', 'pelicula-king'],
  // Capa H6 PHEV AWD (leva 1) só PHEV35; sessão A: capa helanca
  // variação "Haval 6" cobre HEV/PHEV19/PHEV35 (Recomendado ordena
  // antes da Compatível no PHEV35), chave H6 e película 2026 (GT fora
  // da película até confirmar a tela). Tapete Elri segue PHEV19/PHEV35.
  'gwm-haval-h6-hev-one': ['tapete-haval-h6-hev', 'capa-haval-h6-helanca', 'capa-chave-haval-h6', 'pelicula-haval-h6'],
  'gwm-haval-h6-hev2': ['tapete-haval-h6-hev', 'capa-haval-h6-helanca', 'capa-chave-haval-h6', 'pelicula-haval-h6'],
  'gwm-haval-h6-phev19': ['tapete-haval-h6-elri', 'capa-haval-h6-helanca', 'capa-chave-haval-h6', 'pelicula-haval-h6'],
  'gwm-haval-h6-phev35': ['tapete-haval-h6-elri', 'capa-haval-h6-helanca', 'capa-haval-h6', 'capa-chave-haval-h6', 'pelicula-haval-h6'],
  'gwm-haval-h6-gt': ['capa-chave-haval-h6'],
  'gwm-ora-03-skin-bev48': ['tapete-ora03', 'capa-ora03', 'capa-chave-ora03', 'pelicula-ora03-skin'],
  'gwm-ora-03-skin-bev58': ['tapete-ora03', 'capa-ora03', 'capa-chave-ora03', 'pelicula-ora03-skin'],
  'gwm-ora-03-gt-bev63': ['tapete-ora03', 'capa-chave-ora03'],
  // HEV com box sob medida (regra aprovada por Fabio em 15/12/2026):
  // tapete/capa/capa de chave, zero item de recarga.
  'toyota-corolla-cross-hybrid': ['tapete-corolla-cross-grid', 'capa-corolla-cross', 'capa-chave-toyota', 'pelicula-corolla-cross-xrx'],
  // Capa de chave Toyota: anúncio é do Corolla Cross — Yaris Cross fora
  // até confirmar o formato da chave.
  'toyota-yaris-cross-xre-hybrid': ['tapete-yaris-cross-grid', 'capa-yaris-cross', 'capa-chave-yaris-cross', 'pelicula-yaris-cross'],
  'toyota-yaris-cross-xrx-hybrid': ['tapete-yaris-cross-grid', 'capa-yaris-cross', 'capa-chave-yaris-cross', 'pelicula-yaris-cross'],
  // Sessão A + Ora 5 (15/12/2026): película/capa/capa de chave pinados
  // no modelo/ano/versão exatos; película Jaecoo 7 separada por versão
  // (Elite ≠ Luxury/Prestige), Atto 2 com duas películas por ano/tela
  // (Recomendado GS 26-27 ordena antes; máx. 1 Compatível no slot).
  'gwm-ora-5-bev45': ['tapete-ora5', 'capa-ora5', 'capa-chave-ora5', 'pelicula-ora5'],
  'gwm-ora-5': ['tapete-ora5', 'capa-ora5', 'capa-chave-ora5', 'pelicula-ora5'],
  'byd-atto-2-gs': ['tapete-atto2', 'capa-atto2', 'capa-chave-atto2', 'pelicula-atto2-gs-26-27', 'pelicula-atto2-25-26', 'porta-malas-atto2'],
  'jaecoo-jaecoo-7-elite': ['tapete-jaecoo7', 'capa-jaecoo7', 'capa-chave-jaecoo7', 'pelicula-jaecoo7-elite', 'porta-malas-jaecoo7'],
  'jaecoo-jaecoo-7-luxury': ['tapete-jaecoo7', 'capa-jaecoo7', 'capa-chave-jaecoo7', 'pelicula-jaecoo7-luxury-prestige', 'porta-malas-jaecoo7'],
  'jaecoo-jaecoo-7-prestige': ['tapete-jaecoo7', 'capa-jaecoo7', 'capa-chave-jaecoo7', 'pelicula-jaecoo7-luxury-prestige', 'porta-malas-jaecoo7'],
  'mg-motor-mg4-urban-comfort': ['tapete-mg4-urban', 'capa-mg4-urban', 'capa-chave-mg4-urban'],
  'mg-motor-mg4-urban-luxury': ['tapete-mg4-urban', 'capa-mg4-urban', 'capa-chave-mg4-urban'],
  'mg-motor-mg4-urban-luxury-54kwh': ['tapete-mg4-urban', 'capa-mg4-urban', 'capa-chave-mg4-urban'],
  'gac-aion-ut-premium': ['tapete-aion-ut', 'capa-aion-ut', 'capa-chave-aion-ut', 'pelicula-aion-ut'],
  'gac-aion-ut-elite': ['tapete-aion-ut', 'capa-aion-ut', 'capa-chave-aion-ut', 'pelicula-aion-ut'],
  // Sessão B do mínimo por modelo (15/12/2026): tapetes e películas
  // pinados no modelo/ano/versão exatos. EX5 elétrico ≠ EM-i (molde e
  // telas separados); Yuan Plus AWD fora do tapete; tapete Tiggo 8
  // Pro/Max sem pinagem (anúncio não declara PHEV e o catálogo só tem o
  // Pro PHEV); película Aion V sem pinar o UT; Ora 03 GT fora da
  // película Skin; Corolla Cross com ressalva de versão XRX na nota.
  'geely-ex5-pro': ['tapete-ex5-eletrico', 'pelicula-ex5-eletrico', 'capa-chave-ex5', 'capa-ex5-eletrico'],
  'geely-ex5-max': ['tapete-ex5-eletrico', 'pelicula-ex5-eletrico', 'capa-chave-ex5', 'capa-ex5-eletrico'],
  'byd-yuan-plus': ['tapete-yuan-plus', 'capa-yuan-plus', 'capa-chave-yuan', 'pelicula-yuan-plus'],
  'byd-yuan-pro': ['tapete-yuan-pro', 'capa-yuan-pro', 'capa-chave-yuan', 'pelicula-yuan-pro'],
  'omoda-omoda-5-shs-h-luxury': ['tapete-omoda-5-shs-h', 'capa-omoda-5', 'capa-chave-omoda-5', 'pelicula-omoda-5-e5'],
  'omoda-omoda-5-shs-h-prestige': ['tapete-omoda-5-shs-h', 'capa-omoda-5', 'capa-chave-omoda-5', 'pelicula-omoda-5-e5'],
  'toyota-corolla-gli-hybrid': ['tapete-corolla-hybrid-grid', 'capa-corolla-hybrid', 'capa-chave-corolla-hybrid', 'pelicula-corolla-hybrid'],
  'toyota-corolla-altis-hybrid': ['tapete-corolla-hybrid-grid', 'capa-corolla-hybrid', 'capa-chave-corolla-hybrid', 'pelicula-corolla-hybrid'],
  'caoa-chery-tiggo-7-pro-phev': ['capa-tiggo7', 'capa-chave-tiggo', 'pelicula-tiggo7-phev'],
  'caoa-chery-tiggo-8-pro-phev': ['capa-tiggo8', 'capa-chave-tiggo', 'pelicula-tiggo8-pro-hybrid'],
  'gac-aion-v-elite': ['capa-chave-aion-v', 'pelicula-aion-v'],
  'gac-aion-y-elite': ['capa-chave-aion-y', 'pelicula-aion-y'],
  'gac-gs4-premium': ['tapete-gs4', 'capa-chave-gs4', 'pelicula-gs4-hybrid'],
  'gac-gs4-elite': ['tapete-gs4', 'capa-chave-gs4', 'pelicula-gs4-hybrid'],
  'leapmotor-b10-bev': ['tapete-b10', 'capa-chave-leapmotor', 'pelicula-leapmotor-b10', 'capa-b10'],
  'leapmotor-b10-reev': ['tapete-b10', 'capa-chave-leapmotor', 'pelicula-leapmotor-b10', 'capa-b10'],
  'leapmotor-c10-bev': ['tapete-c10', 'capa-chave-leapmotor', 'pelicula-leapmotor-c10', 'porta-malas-c10', 'capa-c10'],
  'leapmotor-c10-reev': ['tapete-c10', 'capa-chave-leapmotor', 'pelicula-leapmotor-c10', 'porta-malas-c10', 'capa-c10'],
  'chevrolet-spark-euv': ['tapete-spark-euv', 'capa-chave-spark-euv', 'pelicula-spark-euv'],
  'peugeot-e-208-gt': ['capa-e208', 'capa-chave-e208', 'pelicula-e208'],
  // Sessão C do mínimo por modelo (15/12/2026): capas/capas de chave
  // pinadas no modelo exato. Yuan Plus AWD fora (capa/chave do Plus);
  // Ora 03 GT fora da capa Skin; EX30 Ultra fora do escopo ≤R$ 250 mil;
  // capa de chave EX5 é um produto só (EM-i + elétrico, mesmo formato,
  // selo Compatível); MGS5 usa o mesmo anúncio do MG4 Urban.
  'volvo-ex30-plus': ['capa-ex30', 'pelicula-ex30'],
  'jetour-s06-advance': ['capa-chave-jetour-s06', 'pelicula-jetour-s06'],
  'jetour-s06-premium': ['capa-chave-jetour-s06', 'pelicula-jetour-s06'],
  'mg-motor-mgs5-comfort': ['capa-chave-mg4-urban'],
  'mg-motor-mgs5-luxury': ['capa-chave-mg4-urban'],
  // Sessão E do mínimo por modelo (15/12/2026): cauda longa pinada no
  // modelo exato. Tapete H6 só HEV; MG4 comum ≠ Urban; Kona Hybrid ≠
  // Kona EV; Jaecoo 5 ≠ Jaecoo 7; EX30 Ultra fora do escopo ≤R$ 250 mil.
  'ford-maverick-hybrid-lariat': ['tapete-maverick-hybrid', 'capa-chave-maverick', 'pelicula-maverick'],
  'hyundai-kona-hybrid': ['capa-chave-kona', 'pelicula-kona-hybrid'],
  'renault-kwid-e-tech': ['pelicula-kwid-e-tech'],
  'mg-motor-mg4-comfort': ['pelicula-mg4'],
  'mg-motor-mg4-luxury': ['pelicula-mg4'],
  'mg-motor-mg4-xpower': ['pelicula-mg4'],
  'baic-arcfox-t1-pro': ['capa-chave-arcfox-t1', 'pelicula-arcfox-t1'],
  'baic-arcfox-t1-max': ['capa-chave-arcfox-t1', 'pelicula-arcfox-t1'],
  'jaecoo-jaecoo-5-comfort': ['tapete-jaecoo5', 'capa-chave-jaecoo5', 'porta-malas-jaecoo5', 'capa-jaecoo5'],
  'jaecoo-jaecoo-5-prestige': ['tapete-jaecoo5', 'capa-chave-jaecoo5', 'porta-malas-jaecoo5', 'capa-jaecoo5'],
  // Leva de 23/12/2026: Atto 2 GL só com o que o anúncio declara para toda
  // a linha; capa, chave e película seguem só no GS.
  'byd-atto-2-gl': ['tapete-atto2', 'porta-malas-atto2'],
  'gwm-haval-h7-phev': ['tapete-haval-h7', 'pelicula-haval-h7'],
};

/** Acessórios sob medida do modelo exato (slug), se houver. */
export function modelAccessoriesForCar(car: Car): ProductAffiliateLink[] {
  const ids = MODEL_ACCESSORY_PRODUCTS[toSlug(car.brand, car.model)] ?? [];
  return ids
    .map((id) => PRODUCT_AFFILIATE_LINKS.find((product) => product.id === id))
    .filter((product): product is ProductAffiliateLink => Boolean(product?.url));
}

/** Slot do box = categoria do produto (portátil, wallbox, V2L, tapetes…). */
export function affiliateSlotOf(product: ProductAffiliateLink): string {
  return product.category;
}

/**
 * Ordenação por nível, estável: Recomendado antes de Compatível,
 * preservando a ordem de prioridade dentro de cada nível. Usada na lista
 * de uma categoria em /acessorios (sem teto — lá o catálogo inteiro é
 * exibido, inclusive Compatíveis de modelos diferentes).
 */
export function sortByAffiliateNivel(
  products: ProductAffiliateLink[],
): ProductAffiliateLink[] {
  return [...products].sort(
    (a, b) =>
      (a.nivel === 'compativel' ? 1 : 0) - (b.nivel === 'compativel' ? 1 : 0),
  );
}

/**
 * Regra de dois níveis na seleção de um carro (14/12/2026): dentro de
 * cada slot, Recomendado antes de Compatível; no máximo UM Compatível
 * por slot/modelo (o primeiro na ordem de prioridade) — o box não vira
 * vitrine de opções ainda não provadas. A ordem dos slots é a da
 * primeira aparição na seleção (portátil → wallbox → V2L → sob medida).
 */
export function applyAffiliateNivelRules(
  products: ProductAffiliateLink[],
): ProductAffiliateLink[] {
  const slotOrder: string[] = [];
  const bySlot = new Map<string, ProductAffiliateLink[]>();
  for (const product of products) {
    const slot = affiliateSlotOf(product);
    if (!bySlot.has(slot)) {
      bySlot.set(slot, []);
      slotOrder.push(slot);
    }
    bySlot.get(slot)!.push(product);
  }
  const result: ProductAffiliateLink[] = [];
  for (const slot of slotOrder) {
    let compativelKept = false;
    for (const product of sortByAffiliateNivel(bySlot.get(slot)!)) {
      if (product.nivel === 'compativel') {
        if (compativelKept) continue;
        compativelKept = true;
      }
      result.push(product);
    }
  }
  return result;
}

/** Primeiro da lista de prioridade que já tem link de afiliado. */
function firstWithUrl(ids: string[]): ProductAffiliateLink | undefined {
  return ids
    .map((id) => PRODUCT_AFFILIATE_LINKS.find((product) => product.id === id))
    .find((product): product is ProductAffiliateLink => Boolean(product?.url));
}

/**
 * Teto de preço da frente de acurácia de acessórios (decisão de Fabio em
 * 14/12/2026: "deixar de fora os de mais de 250.000"). As regras novas da
 * fase 1 (BEV 11 kW com wallbox padrão + upgrade trifásica; PHEV/REEV
 * ≥6,6 kW com wallbox opcional) valem só até este preço; acima dele o box
 * segue exatamente a regra anterior.
 */
export const ACCESSORY_ACCURACY_PRICE_CAP_BRL = 250_000;

/**
 * Produtos para a ficha do veículo, conforme a ficha técnica do carro
 * (propulsão + carregador AC onboard) — estratégia revisada por Fabio em
 * 09/12/2026 e fase 1 de acurácia em 14/12/2026 (só ≤ R$ 250 mil, ver
 * ACCESSORY_ACCURACY_PRICE_CAP_BRL). HEV não tem plugue: box só com
 * acessórios sob medida (tapete/capa/capa de chave/estepe quando houver),
 * zero item de recarga (regra aprovada por Fabio em 15/12/2026). O
 * wallbox acompanha o AC do carro (7,4 / 11 / 22 kW); V2L só para modelos
 * com suporte confirmado E produto compatível com a marca/modelo (ver
 * V2L_PRODUCT_COMPATIBILITY). AC ausente no dado: PHEV/REEV assume
 * 3,5 kW (conservador, a maioria é 3,3 kW); BEV assume a banda de 7 kW
 * (o wallbox 7,4 kW carrega qualquer BEV, só mais devagar que o máximo
 * do carro). Wallbox fixo sempre junto ao CTA de instalação (regra da
 * UI) e com o selo de afiliado do box.
 */
export function selectProductsForCar(car: Car): ProductAffiliateLink[] {
  const byId = (id: string) =>
    PRODUCT_AFFILIATE_LINKS.find((product) => product.id === id);
  const powertrain = powertrainOf(car);
  if (powertrain === 'HEV') {
    // HEV: sem tomada, portátil/wallbox/V2L são N/A — só sob medida.
    return applyAffiliateNivelRules(modelAccessoriesForCar(car));
  }
  const ac = car.chargeAC;

  // Portátil 7 kW: o mais vendido (VIGOMOT, só no ML) quando já tiver link;
  // antes disso, o TAYNIU (Amazon). Sem link em nenhum dos dois, exibe o
  // TAYNIU como "Em breve" — o box nunca fica vazio antes dos links existirem.
  // Portátil de entrada: VEDO 3,5 kW (decisão de Fabio em 10/12/2026 —
  // substitui a Feyree 3,5 kW; o MF Power 3,5 kW saiu da shortlist em
  // 10/12/2026 por não ter link Amazon). Sem link, exibe o VEDO como
  // "Em breve" — o box nunca fica vazio.
  const portable7kw =
    firstWithUrl(['vigomot-portatil-7kw', 'tayniu-portatil-7kw']) ??
    byId('tayniu-portatil-7kw');
  const portable35kw =
    firstWithUrl(['vedo-portatil-35kw']) ?? byId('vedo-portatil-35kw');

  const inAccuracyScope = car.price <= ACCESSORY_ACCURACY_PRICE_CAP_BRL;
  const mfWallbox = byId('mfpower-wallbox-7kw');
  const withNote = (
    product: ProductAffiliateLink | undefined,
    note: string,
  ): ProductAffiliateLink | undefined =>
    product ? { ...product, note } : undefined;

  let portable: ProductAffiliateLink | undefined;
  let wallboxes: ProductAffiliateLink[] = [];
  if (powertrain === 'PHEV' || powertrain === 'REEV') {
    // PHEV/REEV: o onboard limita (3,3 kW típico em tomada 20 A).
    portable = (ac ?? 0) <= 3.7 ? portable35kw : portable7kw;
    if (inAccuracyScope && (ac ?? 0) >= 6.6) {
      // Fase 1 (14/12/2026): quem carrega toda noite em casa ganha o
      // wallbox fixo como opção além do portátil — vale também para o
      // Tiggo 8 Pro (7 kW), que era o único PHEV com wallbox e destoava
      // dos 6,6 kW por 0,4 kW de ficha.
      wallboxes = [
        withNote(
          mfWallbox,
          'Opcional para quem carrega toda noite em casa: fixo 7 kW com app e RFID; +1.000 vendidos. O portátil já resolve — o wallbox é conveniência, fica instalado sem montar cabo. Requer instalação.',
        ),
      ].filter((p): p is ProductAffiliateLink => p !== undefined);
    } else if (!inAccuracyScope && (ac ?? 0) >= 7) {
      // Acima de R$ 250 mil: regra anterior, sem mudança.
      wallboxes = mfWallbox ? [mfWallbox] : [];
    }
  } else {
    // BEV: o wallbox acompanha o AC do carro.
    if ((ac ?? 7) <= 3.7) {
      portable = portable35kw;
    } else {
      portable = portable7kw;
      if (ac === undefined || ac < 11) {
        wallboxes = mfWallbox ? [mfWallbox] : [];
      } else if (ac < 22) {
        if (inAccuracyScope) {
          // Fase 1 (14/12/2026): 11 kW só aparece em rede trifásica
          // 380 V. Em casa monofásica 220 V o padrão é o wallbox 7 kW
          // (bem mais barato, mesmo ritmo prático); o Waybox entra como
          // upgrade rotulado para quem tem trifásica.
          wallboxes = [
            withNote(
              mfWallbox,
              'Padrão para casa monofásica 220 V: fixo 7 kW com app e RFID; +1.000 vendidos. Seu carro aceita 11 kW, mas isso só aparece em rede trifásica — em monofásica este carrega no mesmo ritmo prático, por bem menos. Requer instalação.',
            ),
            withNote(
              byId('enelx-waybox-t2'),
              'Upgrade para rede trifásica 380 V: entrega os 11 kW que seu carro aceita; em 220 V monofásico fica em 7,2 kW. App, agendamento, IP66, cabo 7,2 m. Requer instalação.',
            ),
          ].filter((p): p is ProductAffiliateLink => p !== undefined);
        } else {
          // Acima de R$ 250 mil: regra anterior (só o Waybox flexível).
          const waybox = byId('enelx-waybox-t2');
          wallboxes = waybox ? [waybox] : [];
        }
      } else {
        const weg = byId('weg-wemob-parking-g2-22kw');
        wallboxes = weg ? [weg] : [];
      }
    }
  }
  const v2l = v2lProductForCar(car);
  const modelAccessories = modelAccessoriesForCar(car);
  // Dois níveis: o nível viaja com o produto (campo do catálogo) e a
  // seleção final aplica ordenação Recomendado→Compatível por slot e o
  // teto de um Compatível por slot/modelo.
  return applyAffiliateNivelRules(
    [portable, ...wallboxes, v2l, ...modelAccessories].filter(
      (product): product is ProductAffiliateLink => product !== undefined,
    ),
  );
}
