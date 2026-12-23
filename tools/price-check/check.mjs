/**
 * Checagem mensal de preços dos produtos afiliados (DRY-RUN).
 *
 * Lê src/constants.ts (PRODUCT_AFFILIATE_LINKS), coleta o preço ao vivo de
 * cada anúncio com link (Mercado Livre via meli.la, Amazon via link.amazon),
 * compara por slot e gera um relatório markdown com:
 *  - preços ao vivo vs priceRef (propostas de atualização de priceRef)
 *  - propostas de troca do pick do box (quando um desafiante do mesmo slot
 *    fica >= 5% mais barato e passa no filtro de qualidade)
 *  - janela dos produtos Compatíveis (regra de dois níveis, 14/12/2026):
 *    leitura intermediária aos 45 dias e decisão aos 90 dias desde
 *    nivelDesde — o relatório lista cada Compatível com dias no nível e
 *    o marco vencendo/perto, para a proposta de destino ir no mesmo PR
 *    (promover/manter/sair, sempre com aprovação de Fabio)
 *
 * NÃO altera src/constants.ts e NÃO abre PR — só relatório.
 * Uso: node tools/price-check/check.mjs [--out <caminho-do-relatorio.md>]
 *
 * Fontes (verificadas em 10/12/2026, a partir da VPS):
 *  - Amazon: página /dp/<ASIN> carrega, mas bloqueia de forma intermitente
 *    (HTTP 503 / página de erro). O preço principal é o hidden input
 *    `customerVisiblePrice`; o bloco `apex-pricetopay-value` traz o preço
 *    COM desconto aplicado (ex.: 699,99 vira 664,99) e NÃO é o preço de
 *    comparação. `priceAmount`/`displayPrice` é o total parcelado.
 *    Avaliação: "N de 5" + "N avaliações globais".
 *  - Mercado Livre: a URL direta do anúncio cai no gate de verificação
 *    (/gz/account-verification); o link curto meli.la resolve para a
 *    página de perfil social do afiliado, que traz o preço do item
 *    compartilhado no og:title ("... - R$ 481,12", às vezes sem centavos).
 *    O preço só é aceito se o og:title contiver um token distintivo do
 *    nome do produto (validação de marca). O `"price":` do JSON da página
 *    NÃO é usado: a página traz um feed com vários itens e o primeiro
 *    `"price":` é arbitrário (gerou 6 preços errados no dry-run de
 *    10/12/2026). Avaliação/vendas não são extraíveis dessa página.
 *    Algumas páginas de share vêm sem os dados do item (shell) — nesses
 *    casos o produto fica "sem preço", nunca com preço errado.
 *    Atenção: a frescura desse preço é média (a página é renderizada
 *    por request, mas não há prova de que o preço não seja cacheado);
 *    cruzar com o Chrome do Fabio quando uma troca for proposta.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CONSTANTS = path.join(ROOT, 'src', 'constants.ts');
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const DELAY_MS = 3000;
const TIMEOUT_MS = 30000;

/** Limiar de troca do pick do box: desafiante >= 5% mais barato que o pick. */
const SWAP_THRESHOLD = 0.05;
/** Limiar de atualização de priceRef: variação >= 2% (ou >= R$ 10). */
const PRICE_UPDATE_THRESHOLD = 0.02;
const PRICE_UPDATE_MIN_BRL = 10;
/** Filtro de qualidade do desafiante (quando o dado existe). */
const MIN_RATING = 4.5;

/**
 * Slots = faixas técnicas do box (selectProductsForCar) + itens só de
 * /acessorios. role: 'box-pick' (pick atual do box), 'challenger'
 * (concorre ao pick) ou 'accessories' (só /acessorios, sem disputa de pick).
 * tier: usado para não comparar produtos de proposta de valor distinta
 * (ex.: Mini EVE é pick de segurança, não de preço).
 */
const SLOTS = {
  'portatil-35kw': {
    label: 'Portátil 3,5 kW (PHEV/REEV AC ≤ 3,7 kW; BEV AC ≤ 3,7 kW)',
    members: {
      'vedo-portatil-35kw': { role: 'box-pick' },
      'mfpower-portatil-35kw': { role: 'challenger' },
      'intelbras-mini-eve-3kw': { role: 'accessories', tier: 'seguranca', note: 'Pick de segurança (marca nacional, corte por aquecimento) — fora da disputa de preço.' },
    },
  },
  'portatil-7kw': {
    label: 'Portátil 7 kW (PHEV AC ≥ 7 kW; BEV)',
    members: {
      'vigomot-portatil-7kw': { role: 'box-pick' },
      'tayniu-portatil-7kw': { role: 'challenger' },
      'bravebull-portatil-7kw': { role: 'challenger' },
      'vedo-portatil-76kw': { role: 'challenger' },
      'generico-portatil-7kw': { role: 'challenger', note: 'Genérico sem marca definida — exige conferência manual de avaliação/vendas antes de qualquer troca.' },
    },
  },
  'wallbox-74kw': {
    label: 'Wallbox fixo 7,4 kW (BEV AC < 11 kW)',
    members: {
      'mfpower-wallbox-7kw': { role: 'box-pick' },
      'intelbras-home-74kw': { role: 'challenger' },
      'weg-wemob-wall-g2': { role: 'challenger', tier: 'premium', note: 'Tier premium/condomínio (Inmetro, OCPP, medição) — só compete se o preço cair para a faixa do pick.' },
      'tramontina-wallbox-74kw': { role: 'challenger' },
    },
  },
  'wallbox-11kw': {
    label: 'Wallbox 11 kW (BEV AC 11–22 kW, trifásica)',
    members: { 'enelx-waybox-t2': { role: 'box-pick' } },
  },
  'wallbox-22kw': {
    label: 'Wallbox fixo 22 kW (BEV AC ≥ 22 kW, trifásica)',
    members: {
      'weg-wemob-parking-g2-22kw': { role: 'box-pick' },
      'livoltek-atom-22kw': { role: 'challenger' },
      'neocharge-nc22b-22kw': { role: 'challenger' },
    },
  },
  // V2L é por marca (11/12/2026): cada versão é pick do seu slot e NUNCA
  // desafia a outra — adaptador V2L de uma montadora não substitui o de
  // outra. Modelo com V2L sem produto compatível fica sem item no box.
  'v2l-geely': {
    label: 'V2L versão Geely (só Geely com suporte)',
    members: {
      'v2l-evsplugs': { role: 'box-pick', note: 'Versão Geely; incompatível com Ora, King GL, Volvo, BMW, Omoda, Jaecoo e Leapmotor.' },
    },
  },
  'v2l-byd-denza-d9': {
    label: 'V2L BYD/DENZA D9 (só BYD e DENZA D9 com suporte)',
    members: {
      'v2l-auxom-4kw': { role: 'box-pick', note: 'Versão BYD (+ DENZA D9); GWM fora até confirmar Ora/Haval; não é universal nem substituto da versão Geely.' },
    },
  },
  'v2l-gwm-ora5': {
    label: 'V2L GWM Ora 5 (só Ora 5 BEV45/BEV58 com suporte)',
    members: {
      'v2l-gwm-ora5': { role: 'box-pick', note: 'Anúncio declara GWM; mapeado só para Ora 5 BEV45/BEV58 por decisão de Fabio em 11/12/2026; não é universal nem substituto das versões Geely/BYD.', },
    },
  },
  'v2l-gac-baic': {
    label: 'V2L GAC/BAIC de entrada (só Aion UT Premium/Elite, Aion Y Elite, Arcfox T1 Pro/Max)',
    members: {
      'v2l-cvlite-gac-baic': { role: 'box-pick', note: 'CVLITE aprovado por Fabio em 12/12/2026; mapeado só para os 5 modelos do escopo; não é universal nem substituto das demais versões V2L.', },
    },
  },
  cabo: {
    label: 'Cabos e adaptadores (só /acessorios)',
    members: {
      'extensor-tipo2-5m': { role: 'accessories' },
      'adaptador-soprano-16a': { role: 'accessories' },
    },
  },
  'kit-porta-malas': {
    label: 'Kit porta-malas (só /acessorios)',
    members: {
      'vonder-cav126': { role: 'accessories' },
      'mini-compressor-usbc': { role: 'accessories' },
    },
  },
  'v2l-mg': {
    label: 'V2L MG (só MG4/MGS5/MG4 Urban com suporte)',
    members: {
      'v2l-mg': { role: 'box-pick', note: 'Compatível desde 15/12/2026; anúncio declara MG4/MGS5/MG4 Urban, tomada NBR não citada — não é universal nem substituto das demais versões V2L.' },
    },
  },
  // Sob medida por modelo (15/12/2026): cada tapete é pick só do seu
  // modelo, sem disputa com tapete de outro carro; janela Compatível
  // 45/90 dias listada no relatório.
  'tapetes-sob-medida': {
    label: 'Tapetes sob medida por modelo (EX2, Song Plus/Pro, Haval H6 PHEV, Dolphin GS)',
    members: {
      'tapete-ex2-grid': { role: 'box-pick' },
      'tapete-song-plus': { role: 'box-pick' },
      'tapete-song-pro': { role: 'box-pick' },
      'tapete-haval-h6-elri': { role: 'box-pick' },
      'tapete-dolphin-gs-grid': { role: 'box-pick' },
    },
  },
  // Shortlist expandida (15/12/2026): genéricos só de /acessorios, sem
  // disputa de pick do box; películas são por modelo exato.
  'acessorios-expandidos': {
    label: 'Acessórios expandidos (dashcam, proteção, conectividade, organização, tela, energia, limpeza, suporte)',
    members: {
      'dashcam-70mai-a800se': { role: 'accessories' },
      'dashcam-ddpai-n1-dual': { role: 'accessories' },
      'clamper-mobi-box-220v': { role: 'accessories', note: 'Proteção 220 V; não é wallbox, instalação por eletricista.' },
      'clamper-mobi-box-380v': { role: 'accessories', note: 'Proteção 380 V trifásica; não é wallbox, instalação por eletricista.' },
      'adaptador-carplay-d-densen': { role: 'accessories' },
      'adaptador-carlinkit-mini-ultra': { role: 'accessories' },
      'bolsa-cabo-tipo2-evsplugs': { role: 'accessories' },
      'suporte-parede-tipo2-asonx': { role: 'accessories' },
      'capa-chuva-porta-recarga': { role: 'accessories' },
      'pelicula-dolphin': { role: 'box-pick', note: 'Só Dolphin GS.' },
      'pelicula-dolphin-mini': { role: 'box-pick', note: 'Só Dolphin Mini GL/GS.' },
      'carregador-usbc-toocki-60w': { role: 'accessories' },
      'aspirador-wap-car': { role: 'accessories' },
      'suporte-magnetico-ugreen': { role: 'accessories' },
    },
  },
  // Leva 1 do mínimo por modelo (15/12/2026): tapetes/capas/capas de
  // chave são picks só do modelo pinado, sem disputa entre modelos;
  // janela Compatível 45/90 dias (nivelDesde 2026-12-15) no relatório.
  'minimo-modelo-leva1': {
    label: 'Mínimo por modelo leva 1 (tapetes, capas, capas de chave — só no modelo pinado)',
    members: {
      'tapete-dolphin': { role: 'box-pick', note: 'Dolphin GS/Plus/Special Edition; Recomendado ordena antes do Grid Compatível do GS.' },
      'tapete-ex5-emi-grid': { role: 'box-pick', note: 'Só EX5 EM-i; EX5 elétrico fora.' },
      'tapete-omoda-e5': { role: 'box-pick', note: 'Só Omoda E5 elétrico; Omoda 5 SHS-H fora.' },
      'tapete-corolla-cross-grid': { role: 'box-pick', note: 'Corolla Cross Hybrid (HEV com box sob medida).' },
      'tapete-yaris-cross-grid': { role: 'box-pick', note: 'Yaris Cross Hybrid XRE/XRX (HEV com box sob medida).' },
      'capa-dolphin-mini': { role: 'box-pick', note: 'Garagem coberta, não impermeável.' },
      'capa-dolphin': { role: 'box-pick', note: 'Garagem coberta, não impermeável.' },
      'capa-song-plus': { role: 'box-pick', note: 'Garagem coberta, não impermeável; Song Plus Premium fora.' },
      'capa-song-pro': { role: 'box-pick', note: 'Garagem coberta, não impermeável.' },
      'capa-king': { role: 'box-pick', note: 'Helanca universal, não sob medida declarada; garagem coberta, não impermeável.' },
      'capa-haval-h6': { role: 'box-pick', note: 'Anúncio PHEV AWD: só H6 PHEV35; garagem coberta, não impermeável.' },
      'capa-ex2': { role: 'box-pick', note: 'Preço com cupom (R$ 465 sem); garagem coberta, não impermeável.' },
      'capa-corolla-cross': { role: 'box-pick', note: 'Garagem coberta, não impermeável.' },
      'capa-yaris-cross': { role: 'box-pick', note: 'Garagem coberta, não impermeável.' },
      'capa-chave-byd': { role: 'box-pick', note: 'Chave BYD 4 botões; conferir formato.' },
      'capa-chave-ex2': { role: 'box-pick', note: 'Chave EX2 formato Y; conferir formato.' },
      'capa-chave-toyota': { role: 'box-pick', note: 'Chave Toyota 3 botões, anúncio Corolla Cross; conferir formato.' },
      'capa-chave-ora03': { role: 'box-pick', note: 'Só Ora 03/GT; conferir formato.' },
    },
  },
  // Sessão A + Ora 5 do mínimo por modelo (15/12/2026): película/capa/
  // capa de chave são picks só do modelo pinado; janela Compatível
  // 45/90 dias (nivelDesde 2026-12-15) no relatório.
  'minimo-modelo-sessao-a': {
    label: 'Mínimo por modelo sessão A + Ora 5 (só no modelo pinado)',
    members: {
      'capa-ora5': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-chave-ora5': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-ora5': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'tapete-king': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-king': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-chave-atto2': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-atto2-25-26': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-atto2-gs-26-27': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-atto2': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-ex2': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-song-plus': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-song-pro': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-chave-haval-h6': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-haval-h6': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-haval-h6-helanca': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-chave-jaecoo7': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-jaecoo7-luxury-prestige': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-jaecoo7-elite': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-jaecoo7': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-chave-mg4-urban': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-mg4-urban': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-chave-aion-ut': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-aion-ut': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'pelicula-yaris-cross': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
      'capa-chave-yaris-cross': { role: 'box-pick', note: 'Sessão A + Ora 5: só no modelo/ano/versão pinado.' },
    },
  },
  // Sessão B do mínimo por modelo (15/12/2026): tapete/película são
  // picks só do modelo pinado; janela Compatível 45/90 dias
  // (nivelDesde 2026-12-15) no relatório.
  'minimo-modelo-sessao-b': {
    label: 'Mínimo por modelo sessão B (só no modelo pinado)',
    members: {
      'tapete-ex5-eletrico': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'tapete-yuan-plus': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'tapete-yuan-pro': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'tapete-omoda-5-shs-h': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'tapete-corolla-hybrid-grid': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'tapete-tiggo8-pro-max': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-ex5-eletrico': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-ex5-emi': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-tiggo7-phev': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-tiggo8-pro-hybrid': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-aion-v': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-aion-y': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-gs4-hybrid': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-leapmotor-b10': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-leapmotor-c10': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-spark-euv': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-ora03-skin': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-e208': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-corolla-hybrid': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
      'pelicula-corolla-cross-xrx': { role: 'box-pick', note: 'Sessão B: só no modelo/ano/versão pinado.' },
    },
  },
  // Sessão C do mínimo por modelo (15/12/2026): capa/capa de chave
  // são picks só do modelo pinado; janela Compatível 45/90 dias
  // (nivelDesde 2026-12-15) no relatório.
  'minimo-modelo-sessao-c': {
    label: 'Mínimo por modelo sessão C (só no modelo pinado)',
    members: {
      'capa-yuan-plus': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-yuan-pro': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-ora03': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-corolla-hybrid': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-tiggo7': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-tiggo8': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-ex30': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-e208': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-omoda-5': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-yuan': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-corolla-hybrid': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-tiggo': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-e208': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-aion-v': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-aion-y': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-gs4': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-leapmotor': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-jetour-s06': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-spark-euv': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-ex5': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
      'capa-chave-omoda-5': { role: 'box-pick', note: 'Sessão C: só no modelo/versão pinado.' },
    },
  },
  // Sessão E do mínimo por modelo (15/12/2026): cauda longa, picks só
  // do modelo pinado; janela Compatível 45/90 dias (nivelDesde
  // 2026-12-15) no relatório.
  'minimo-modelo-sessao-e': {
    label: 'Mínimo por modelo sessão E (só no modelo pinado)',
    members: {
      'tapete-haval-h6-hev': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'tapete-ora03': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'tapete-omoda-e5-eletrico': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'tapete-maverick-hybrid': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-dolphin-plus': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-yuan-plus': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-yuan-pro': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-omoda-5-e5': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-ex30': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-kwid-e-tech': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-maverick': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-kona-hybrid': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-mg4': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-jetour-s06': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'pelicula-arcfox-t1': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'capa-dolphin-plus': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'capa-chave-dolphin-plus': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'capa-chave-maverick': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'capa-chave-kona': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'capa-chave-jaecoo5': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
      'capa-chave-arcfox-t1': { role: 'box-pick', note: 'Sessão E: só no modelo/versão pinado.' },
    },
  },
  // Leva de 23/12/2026: lacunas dos modelos mais vendidos + itens gerais.
  'leva-2026-12-23': {
    label: 'Leva 23/12/2026 (modelos mais vendidos, tomada de recarga e quebra-sol)',
    members: {
      'tapete-atto2': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tapete-jaecoo7': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tapete-ora5': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tapete-aion-ut': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tapete-c10': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tapete-spark-euv': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tapete-jaecoo5': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tapete-gs4': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tapete-mg4-urban': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tapete-b10': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tapete-haval-h7': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'porta-malas-jaecoo7': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'porta-malas-atto2': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'porta-malas-c10': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'porta-malas-jaecoo5': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'capa-c10': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'capa-b10': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'capa-jaecoo5': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'capa-ex5-eletrico': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'pelicula-haval-h7': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'pelicula-aion-ut': { role: 'box-pick', note: 'Só no modelo pinado.' },
      'tomada-industrial-32a': { role: 'accessories', note: 'Item geral de /acessorios.' },
      'kit-tomada-plugue-32a': { role: 'accessories', note: 'Item geral de /acessorios.' },
      'quebra-sol-parabrisa': { role: 'accessories', note: 'Item geral de /acessorios.' },
    },
  },
  // Tapete sob medida é por modelo (13/12/2026): pick só do Dolphin Mini
  // GL/GS, sem disputa com tapete de outro carro.
  'tapete-dolphin-mini': {
    label: 'Tapete sob medida Dolphin Mini (só Dolphin Mini GL/GS)',
    members: {
      'tapete-dolphin-mini': { role: 'box-pick', note: 'Piloto aprovado por Fabio em 13/12/2026 (+100 vendidos, 4,9, MercadoLíder Platinum); Dolphin e Song Pro fora por vendas baixas.' },
    },
  },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseBRL(text) {
  // "1.506" | "1.505,75" | "481,12" -> número
  const clean = String(text).replace(/\./g, '').replace(',', '.');
  const n = Number.parseFloat(clean);
  return Number.isFinite(n) ? n : null;
}

function parsePriceRef(text) {
  const m = String(text).match(/R\$\s*([\d.]+)/);
  return m ? parseBRL(m[1]) : null;
}

function fmtBRL(n) {
  return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function readProducts() {
  const src = readFileSync(CONSTANTS, 'utf8');
  const re =
    /\{\s*id:\s*'([^']+)',\s*name:\s*'([^']*)',\s*category:\s*'([^']+)',\s*priceRef:\s*'([^']*)',\s*priceRefDate:\s*'([^']*)',\s*url:\s*'([^']*)',\s*imageUrl:\s*'([^']*)',\s*note:\s*'([^']*)',\s*fixedWallbox:\s*(true|false),\s*nivel:\s*'(recomendado|compativel)',\s*nivelDesde:\s*'(\d{4}-\d{2}-\d{2})'\s*\}/g;
  const products = [];
  for (const m of src.matchAll(re)) {
    products.push({
      id: m[1],
      name: m[2],
      category: m[3],
      priceRef: m[4],
      priceRefDate: m[5],
      url: m[6],
      imageUrl: m[7],
      note: m[8],
      fixedWallbox: m[9] === 'true',
      nivel: m[10],
      nivelDesde: m[11],
    });
  }
  if (products.length === 0) throw new Error('nenhum produto lido de src/constants.ts');
  return products;
}

/** Marcos da janela de avaliação do nível Compatível (dias desde nivelDesde). */
export const COMPATIVEL_MILESTONES = [45, 90];
/** "Perto" de um marco = faltam no máximo estes dias (cadência mensal). */
export const COMPATIVEL_NEAR_DAYS = 15;

/**
 * Janela dos Compatíveis (regra de dois níveis, 14/12/2026): para cada
 * produto 'compativel', dias no nível e o marco de 45/90 dias
 * vencendo/perto. Status:
 * - 'vencida-90': janela de 90 dias vencida — propor destino no PR
 *   (promover a Recomendado / manter mais um ciclo / sair), Fabio aprova;
 * - 'perto-90': faltam ≤15 dias para os 90;
 * - 'leitura-45': leitura intermediária de 45 dias devida;
 * - 'perto-45': faltam ≤15 dias para os 45;
 * - 'em-janela': ainda longe do primeiro marco.
 * Função pura (todayISO injetável) para teste sem rede.
 */
export function compativelWindow(products, todayISO) {
  const today = Date.parse(`${todayISO}T00:00:00Z`);
  return products
    .filter((product) => product.nivel === 'compativel')
    .map((product) => {
      const dias = Math.floor(
        (today - Date.parse(`${product.nivelDesde}T00:00:00Z`)) / 86_400_000,
      );
      let status;
      let marco;
      if (dias >= 90) {
        status = 'vencida-90';
        marco = 'janela de 90 dias VENCIDA — propor destino (promover/manter/sair) neste PR';
      } else if (90 - dias <= COMPATIVEL_NEAR_DAYS) {
        status = 'perto-90';
        marco = `perto dos 90 dias (faltam ${90 - dias}) — preparar proposta de destino`;
      } else if (dias >= 45) {
        status = 'leitura-45';
        marco = 'leitura intermediária de 45 dias devida (cliques/vendas/reclamações)';
      } else if (45 - dias <= COMPATIVEL_NEAR_DAYS) {
        status = 'perto-45';
        marco = `perto da leitura de 45 dias (faltam ${45 - dias})`;
      } else {
        status = 'em-janela';
        marco = `em janela (leitura de 45 dias em ${45 - dias} dias)`;
      }
      return { id: product.id, name: product.name, nivelDesde: product.nivelDesde, dias, status, marco };
    })
    .sort((a, b) => b.dias - a.dias);
}

async function fetchHtml(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': UA,
        'Accept-Language': 'pt-BR,pt;q=0.9',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
    });
    const html = await res.text();
    return { status: res.status, finalUrl: res.url, html };
  } finally {
    clearTimeout(timer);
  }
}

function extractAmazon(html) {
  // Preço principal (buy box): hidden input customerVisiblePrice — é o
  // preço que o comprador vê. O bloco apex-pricetopay-value traz o preço
  // COM desconto aplicado (ex.: 5% de cupom): 699,99 vira 664,99. Usar o
  // principal para comparação; registrar o com-desconto como info.
  const main = html.match(
    /customerVisiblePrice\]\[displayString\]" value="R\$\s*([\d.]+,\d{2})"/,
  );
  const apex = html.match(
    /apex-pricetopay-value[\s\S]{0,600}?<span class="a-offscreen">R\$([\d.]+,\d{2})<\/span>/,
  );
  let price = main ? parseBRL(main[1]) : null;
  let priceSource = main ? 'customerVisiblePrice' : null;
  const discountedPrice = apex ? parseBRL(apex[1]) : null;
  if (price === null && discountedPrice !== null) {
    price = discountedPrice;
    priceSource = 'apex-pricetopay-value (com desconto aplicado)';
  }
  if (price === null) {
    const disp = html.match(/"displayPrice":"R\$\s*([\d.]+,\d{2})"/);
    if (disp) {
      price = parseBRL(disp[1]);
      priceSource = 'displayPrice (total parcelado — verificar)';
    }
  }
  const ratingMatch = html.match(/([\d,]+) de 5<\/span>/);
  const reviewsMatch = html.match(/([\d.]+)\s+avaliações globais/);
  return {
    price,
    priceSource,
    discountedPrice: discountedPrice !== null && discountedPrice !== price ? discountedPrice : null,
    rating: ratingMatch ? parseBRL(ratingMatch[1]) : null,
    reviews: reviewsMatch ? Number.parseInt(reviewsMatch[1].replace(/\./g, ''), 10) : null,
    sold: null, // Amazon BR não expõe unidades vendidas de forma confiável
  };
}

/** Palavras genéricas demais para validar a marca no og:title do ML. */
const ML_TOKEN_STOPLIST = new Set([
  'carregador', 'portatil', 'portátil', 'wallbox', 'fixo', 'cabo', 'mini',
  'compressor', 'plugue', 'adaptador', 'eletrico', 'elétrico', 'eletrica',
  'elétrica', 'tipo', 'para', 'carro', 'veiculo', 'veículo', 'recarregavel',
  'recarregável', 'digital', 'usbc', 'usb-c', 'psi', 'preto', 'estacao',
  'estação', 'recarga', 'ar', 'automotivo', 'com', 'sem', 'mais', 'kW',
]);

function mlBrandTokens(name) {
  // Junta número + letra solta ("16 A" -> "16a") para tokens como 16a/20a.
  const normalized = name
    .toLowerCase()
    .replace(/[–—()]/g, ' ')
    .replace(/(\d+)\s+([a-z])\b/g, '$1$2');
  return normalized
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3 && !ML_TOKEN_STOPLIST.has(t));
}

function mlTitleMatches(title, tokens) {
  const titleLow = title.toLowerCase();
  return tokens.some((t) => {
    if (titleLow.includes(t)) return true;
    // Tolerância a flexão: "extensor" casa com "extensão" via prefixo.
    if (t.length >= 6 && titleLow.includes(t.slice(0, 6))) return true;
    return false;
  });
}

function extractML(html, productName) {
  // Página de perfil social do afiliado (destino do meli.la): o preço do
  // item compartilhado está no og:title ("... - R$ 481,12"). O og:title
  // às vezes traz o preço sem centavos ("R$ 2.919").
  // NÃO usar o `"price":` do JSON da página: a página traz um feed com
  // vários itens e o primeiro `"price":` é arbitrário (gerou preços
  // errados no dry-run de 10/12/2026).
  const og = html.match(/og:title","content":"[^"]*?R\$\s*([\d.]+(?:,\d{2})?)/);
  if (!og) return { price: null, priceSource: null, rating: null, reviews: null, sold: null };
  const titleMatch = html.match(/og:title","content":"([^"]*)"/);
  const title = titleMatch ? titleMatch[1] : '';
  const tokens = mlBrandTokens(productName);
  const validated = tokens.length === 0 || mlTitleMatches(title, tokens);
  if (!validated) {
    return {
      price: null,
      priceSource: null,
      rating: null,
      reviews: null,
      sold: null,
      mismatch: `og:title não corresponde ao produto (tokens esperados: ${tokens.join(', ')})`,
    };
  }
  const sharedId = html.match(/shared_item":\{"id":"(MLB\d+)"/);
  return {
    price: parseBRL(og[1]),
    priceSource: 'og:title (share page)',
    rating: null,
    reviews: null,
    sold: null,
    sharedItemId: sharedId ? sharedId[1] : null,
  };
}

function slotOf(productId) {
  for (const [slotId, slot] of Object.entries(SLOTS)) {
    if (slot.members[productId]) return { slotId, ...slot.members[productId], slotLabel: slot.label };
  }
  return { slotId: 'sem-slot', role: 'accessories', slotLabel: 'Sem slot mapeado' };
}

async function main() {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const today = new Date().toISOString().slice(0, 10);
  const outPath =
    outIdx >= 0 && args[outIdx + 1]
      ? args[outIdx + 1]
      : path.join(ROOT, 'tools', 'price-check', 'reports', `report-${today}.md`);

  const products = readProducts();
  const withLink = products.filter((p) => p.url);
  console.log(`Produtos no catálogo: ${products.length} (${withLink.length} com link)`);

  const results = [];
  const blockedSources = new Set();
  for (const p of withLink) {
    const slot = slotOf(p.id);
    const source = p.url.includes('amazon') ? 'amazon' : 'mercado-livre';
    const rec = {
      ...p,
      priceRefNum: parsePriceRef(p.priceRef),
      slotId: slot.slotId,
      slotLabel: slot.slotLabel,
      role: slot.role,
      tier: slot.tier ?? null,
      slotNote: slot.note ?? null,
      live: null,
      error: null,
    };
    if (blockedSources.has(source)) {
      rec.error = 'não tentado (fonte bloqueada nesta rodada)';
      results.push(rec);
      continue;
    }
    let attempt = 0;
    let fetched = null;
    while (attempt < 2 && !fetched) {
      attempt += 1;
      try {
        fetched = await fetchHtml(p.url);
      } catch (e) {
        rec.error = `fetch: ${e.name === 'AbortError' ? 'timeout' : e.message}`;
        if (attempt < 2) await sleep(5000);
      }
    }
    if (fetched) {
      if (fetched.status === 403 || fetched.status === 429 || fetched.status === 503) {
        rec.error = `bloqueado (HTTP ${fetched.status}) — fonte pausada nesta rodada para não forçar o bloqueio`;
        blockedSources.add(source);
        results.push(rec);
        continue;
      }
      if (fetched.status >= 400) {
        rec.error = `HTTP ${fetched.status} em ${fetched.finalUrl}`;
      } else {
        const isAmazon = p.url.includes('amazon');
        const data = isAmazon ? extractAmazon(fetched.html) : extractML(fetched.html, p.name);
        rec.live = { ...data, finalUrl: fetched.finalUrl, status: fetched.status };
        if (data.price === null) rec.error = data.mismatch ?? 'preço não extraído da página';
      }
    }
    results.push(rec);
    console.log(
      `  ${p.id}: ${rec.live?.price ? fmtBRL(rec.live.price) : 'SEM PREÇO'}${rec.error ? ` [${rec.error}]` : ''}`,
    );
    await sleep(DELAY_MS);
  }

  // ---- Propostas ----
  const priceUpdates = [];
  const swapProposals = [];
  const needsManualCheck = [];
  for (const r of results) {
    if (!r.live?.price || !r.priceRefNum) continue;
    const delta = (r.live.price - r.priceRefNum) / r.priceRefNum;
    if (Math.abs(delta) >= PRICE_UPDATE_THRESHOLD || Math.abs(r.live.price - r.priceRefNum) >= PRICE_UPDATE_MIN_BRL) {
      priceUpdates.push({ ...r, delta });
    }
  }
  for (const [slotId, slot] of Object.entries(SLOTS)) {
    const members = results.filter((r) => r.slotId === slotId);
    const pick = members.find((m) => m.role === 'box-pick');
    if (!pick || !pick.live?.price) continue;
    for (const ch of members.filter((m) => m.role === 'challenger')) {
      if (!ch.live?.price) continue;
      if (ch.tier && ch.tier !== pick.tier) continue; // tier distinto não compete
      const cheaperBy = (pick.live.price - ch.live.price) / pick.live.price;
      if (cheaperBy < SWAP_THRESHOLD) continue;
      const quality =
        ch.live.rating === null
          ? 'sem-dados'
          : ch.live.rating >= MIN_RATING
            ? 'ok'
            : 'abaixo';
      const proposal = { slotId, slotLabel: slot.label, pick, challenger: ch, cheaperBy, quality };
      if (quality === 'abaixo') continue; // avaliação abaixo do piso: não propõe
      if (quality === 'sem-dados') needsManualCheck.push(proposal);
      else swapProposals.push(proposal);
    }
  }

  // ---- Relatório ----
  const okCount = results.filter((r) => r.live?.price).length;
  const failCount = results.length - okCount;
  const bySource = (pred) => {
    const rs = results.filter(pred);
    return { ok: rs.filter((r) => r.live?.price).length, total: rs.length };
  };
  const ml = bySource((r) => r.url.includes('meli.la'));
  const amz = bySource((r) => r.url.includes('amazon'));
  const lines = [];
  const d = new Date().toLocaleDateString('pt-BR');
  lines.push(`# Checagem de preços — afiliados Guia PBEV (dry-run)`);
  lines.push('');
  lines.push(`**Data:** ${d} · **Fonte:** \`src/constants.ts\` (${products.length} produtos, ${withLink.length} com link) · **Modo:** dry-run — nada foi alterado, nenhum PR aberto.`);
  lines.push('');
  lines.push(`## Resumo da coleta`);
  lines.push('');
  lines.push(`| Fonte | Coletados | Total | Taxa |`);
  lines.push(`|---|---|---|---|`);
  lines.push(`| Mercado Livre (meli.la) | ${ml.ok} | ${ml.total} | ${ml.total ? Math.round((ml.ok / ml.total) * 100) : 0}% |`);
  lines.push(`| Amazon (link.amazon) | ${amz.ok} | ${amz.total} | ${amz.total ? Math.round((amz.ok / amz.total) * 100) : 0}% |`);
  lines.push(`| **Total** | **${okCount}** | **${results.length}** | **${Math.round((okCount / results.length) * 100)}%** |`);
  lines.push('');
  const blockedNote = results.some((r) => r.error?.includes('fonte pausada'))
    ? '> ⚠️ Uma fonte foi bloqueada nesta rodada (HTTP 403/429/503) e pausada — os itens restantes dessa fonte não foram tentados.'
    : null;
  if (blockedNote) lines.push(blockedNote);
  lines.push('');
  lines.push('## Preços por slot');
  lines.push('');
  for (const [slotId, slot] of Object.entries(SLOTS)) {
    const members = results.filter((r) => r.slotId === slotId);
    if (members.length === 0) continue;
    lines.push(`### ${slot.label}`);
    lines.push('');
    lines.push('| Produto | Nível | Papel | priceRef | Ao vivo | Variação | Avaliação | Obs |');
    lines.push('|---|---|---|---|---|---|---|---|');
    for (const m of members) {
      const live = m.live?.price ? fmtBRL(m.live.price) : '—';
      const delta =
        m.live?.price && m.priceRefNum
          ? `${m.live.price >= m.priceRefNum ? '+' : ''}${(((m.live.price - m.priceRefNum) / m.priceRefNum) * 100).toFixed(1)}%`
          : '—';
      const rating = m.live?.rating ? `${String(m.live.rating).replace('.', ',')}★ (${m.live.reviews ?? '?'} aval.)` : '—';
      const obs = [
        m.error ?? '',
        m.live?.discountedPrice ? `com desconto aplicado: ${fmtBRL(m.live.discountedPrice)}` : '',
        m.live?.sharedItemId ? `item ${m.live.sharedItemId}` : '',
        m.slotNote ?? '',
      ]
        .filter(Boolean)
        .join(' ');
      lines.push(`| ${m.name} | ${m.nivel} (desde ${m.nivelDesde}) | ${m.role} | ${m.priceRef} (${m.priceRefDate}) | ${live} | ${delta} | ${rating} | ${obs} |`);
    }
    lines.push('');
  }
  lines.push('## Propostas de atualização de priceRef');
  lines.push('');
  lines.push('> Atualizar só o preço exibido (e a data) — não muda o pick do box.');
  lines.push('');
  if (priceUpdates.length === 0) lines.push('Nenhuma variação acima do limiar (≥ 2% ou ≥ R$ 10).');
  else {
    lines.push('| Produto | priceRef | Ao vivo | Variação | Alerta |');
    lines.push('|---|---|---|---|---|');
    for (const u of priceUpdates) {
      // Queda de ~5% na Amazon costuma ser promoção temporária ("5% OFF"),
      // não mudança estrutural de preço — confirmar no Chrome antes de
      // atualizar o priceRef.
      const promoFlag =
        u.url.includes('amazon') && u.delta <= -0.045 && u.delta >= -0.055
          ? 'queda de ~5% — pode ser promoção temporária; confirmar no Chrome'
          : '';
      lines.push(
        `| ${u.name} | ${u.priceRef} (${u.priceRefDate}) | ${fmtBRL(u.live.price)} | ${(u.delta * 100).toFixed(1)}% | ${promoFlag} |`,
      );
    }
  }
  lines.push('');
  lines.push('## Propostas de troca do pick do box');
  lines.push('');
  lines.push(`> Regra: desafiante do mesmo slot, com link ativo, ≥ ${(SWAP_THRESHOLD * 100).toFixed(0)}% mais barato que o pick atual, avaliação ≥ ${MIN_RATING}★ (quando disponível), mesmo requisito técnico (potência, Tipo 2) e sem anúncio internacional. Troca de prioridade em \`selectProductsForCar\` — vai para PR, Fabio aprova antes de publicar.`);
  lines.push('');
  if (swapProposals.length === 0) lines.push('Nenhuma troca proposta nesta rodada.');
  else {
    for (const s of swapProposals) {
      lines.push(
        `- **${s.slotLabel}**: trocar pick \`${s.pick.id}\` (${fmtBRL(s.pick.live.price)}) por \`${s.challenger.id}\` (${fmtBRL(s.challenger.live.price)}) — ${(s.cheaperBy * 100).toFixed(1)}% mais barato, avaliação ${String(s.challenger.live.rating).replace('.', ',')}★ (${s.challenger.live.reviews} avaliações).`,
      );
    }
  }
  lines.push('');
  lines.push('## Candidatos a verificação manual');
  lines.push('');
  lines.push('> Mais barato que o pick, mas sem avaliação/vendas extraíveis — não vira proposta automática; decidir com conferência manual.');
  lines.push('');
  if (needsManualCheck.length === 0) lines.push('Nenhum.');
  else {
    for (const s of needsManualCheck) {
      lines.push(
        `- **${s.slotLabel}**: \`${s.challenger.id}\` (${fmtBRL(s.challenger.live.price)}) é ${(s.cheaperBy * 100).toFixed(1)}% mais barato que o pick \`${s.pick.id}\` (${fmtBRL(s.pick.live.price)}), mas não há avaliação/vendas extraíveis na página.`,
      );
    }
  }
  lines.push('');
  const window = compativelWindow(products, today);
  lines.push('## Janela dos Compatíveis (45/90 dias)');
  lines.push('');
  lines.push('> Regra de dois níveis (14/12/2026): Compatível tem leitura intermediária aos 45 dias e decisão aos 90 dias desde `nivelDesde`, com cliques (Plausible), vendas (CSV importado) e reclamações do período. Promover/manter/sair vai como proposta neste PR — nada muda automaticamente, Fabio aprova.');
  lines.push('');
  if (window.length === 0) lines.push('Nenhum produto Compatível no catálogo.');
  else {
    lines.push('| Produto | nivelDesde | Dias no nível | Marco |');
    lines.push('|---|---|---|---|');
    for (const w of window) {
      lines.push(`| ${w.name} (\`${w.id}\`) | ${w.nivelDesde} | ${w.dias} | ${w.marco} |`);
    }
  }
  lines.push('');
  lines.push('## Falhas de coleta');
  lines.push('');
  const failed = results.filter((r) => !r.live?.price);
  if (failed.length === 0) lines.push('Nenhuma.');
  else {
    for (const f of failed) lines.push(`- \`${f.id}\` (${f.name}): ${f.error ?? 'sem preço'} — link: ${f.url || '(sem link)'}`);
  }
  lines.push('');
  lines.push('## Notas');
  lines.push('');
  lines.push('- Preço de comparação = menor preço à vista (Pix/à vista); na Amazon, o `priceAmount` é o total parcelado e não é usado.');
  lines.push('- ML: preço extraído da página de perfil social do afiliado (destino do meli.la); a URL direta do anúncio é bloqueada pelo gate de verificação. Frescura média — cruzar no Chrome do Fabio antes de propor troca com base só em ML. O og:title pode trazer o "melhor preço" do anúncio (ex.: WEG Wall G2: R$ 4.074, que era o melhor preço na página em 09/12, vs. R$ 4.399,90 do preço principal) — variações pequenas no ML podem refletir isso, não uma queda real.');
  lines.push('- Queda de exatamente ~5% em vários produtos Amazon no mesmo dia costuma ser promoção temporária ("5% OFF") — confirmar no Chrome antes de atualizar o priceRef.');
  lines.push('- Produtos sem link (ex.: `mfpower-portatil-35kw`) não entram na coleta — seguem com figura SVG e EM BREVE.');
  lines.push('- Os 15 produtos novos da shortlist expandida (09/12/2026) ainda não estão em `src/constants.ts` — entram na checagem quando forem implementados.');

  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, lines.join('\n'), 'utf8');
  const jsonPath = outPath.replace(/\.md$/, '.json');
  writeFileSync(
    jsonPath,
    JSON.stringify({ date: today, okCount, failCount, results, priceUpdates: priceUpdates.map((u) => u.id), swapProposals, needsManualCheck, compativelWindow: window }, null, 2),
    'utf8',
  );
  console.log(`\nRelatório: ${outPath}`);
  console.log(`JSON: ${jsonPath}`);
  console.log(`Coletados: ${okCount}/${results.length} · priceRef a atualizar: ${priceUpdates.length} · trocas propostas: ${swapProposals.length} · verificação manual: ${needsManualCheck.length}`);
}

// Só roda a coleta quando executado direto (import em teste não dispara rede).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
