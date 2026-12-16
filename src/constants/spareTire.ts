/**
 * Estepe de fábrica dos modelos até R$ 250 mil (ficha informativa,
 * decisão de Fabio em 15/12/2026: sem kit de estepe de afiliado por
 * ora — os kits do mercado reprovaram no diâmetro/declaração).
 *
 * Regra: só entra versão com fonte confiável declarando explicitamente
 * (ficha/manual oficial da montadora no Brasil ou imprensa
 * especializada brasileira). Sem fonte qualificada, a versão fica FORA
 * do mapa e a ficha omite o bloco — nunca chutar nem herdar de outra
 * versão. Medida só quando a fonte a declara.
 *
 * Pesquisa de 15/12/2026 (web pública). Omitidas sem fonte qualificada
 * nesta data: BYD Yuan Plus (só agregador; o AWD acima do teto é kit
 * na ficha oficial), BYD eT3, Farizon F3E, Foton eWonder (comerciais
 * sem ficha pública), Neta Aya, Neta X (só agregador), Hyundai Kona
 * Hybrid (só agregador para a geração atual) e GAC Aion ES (só
 * transcrição de tabela, confiança média).
 */

export type SpareTireType = 'temporario' | 'integral' | 'kit-reparo';

export interface SpareTireEntry {
  tipo: SpareTireType;
  /** Medida declarada pela fonte (ex.: "T125/80 R17"); ausente = não declarada. */
  medida?: string;
  /** Rótulo da fonte exibido na ficha. */
  fonte: string;
  /** URL da fonte (ficha oficial ou matéria). */
  fonteUrl: string;
  /** Ressalva curta exibida na ficha (ano, run-flat, limite etc.). */
  nota?: string;
}

interface SpareTireGroup extends SpareTireEntry {
  slugs: string[];
}

const GROUPS: SpareTireGroup[] = [
  // BYD
  { slugs: ['byd-dolphin-mini-gl', 'byd-dolphin-mini-gs'], tipo: 'kit-reparo', fonte: 'ficha técnica oficial BYD Brasil (rev. 09/07/2026)', fonteUrl: 'https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_DolphinMini_V2.pdf' },
  { slugs: ['byd-dolphin-gs'], tipo: 'temporario', fonte: 'ficha técnica oficial BYD Brasil (fev/2026)', fonteUrl: 'https://www.byd.com/material/byd-site/br/fichas-tecnicas-2026/356.1575.7802.5 - Ficha Técnica - Dolphin - V2.pdf' },
  { slugs: ['byd-dolphin-plus'], tipo: 'kit-reparo', fonte: 'ficha técnica oficial BYD Brasil (rev. 09/07/2026)', fonteUrl: 'https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_DolphinPlus_V2.pdf' },
  { slugs: ['byd-dolphin-special-edition'], tipo: 'temporario', fonte: 'ficha técnica oficial BYD Brasil (2026)', fonteUrl: 'https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-02-07-2026/BYD_DolphiSE_FichaTecnica_2026.pdf' },
  { slugs: ['byd-king-gl', 'byd-king-gs'], tipo: 'kit-reparo', fonte: 'ficha técnica oficial BYD Brasil (rev. 09/07/2026)', fonteUrl: 'https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_King_V2.pdf' },
  { slugs: ['byd-song-pro-gl', 'byd-song-pro-gs'], tipo: 'kit-reparo', fonte: 'página oficial BYD Song Pro DM-i Flex', fonteUrl: 'https://www.byd.com/br/car/song-pro-flex' },
  { slugs: ['byd-song-plus'], tipo: 'kit-reparo', fonte: 'ficha técnica oficial BYD Brasil (2026)', fonteUrl: 'https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-02-07-2026/BYD_SongPlus1.5T_FichaTecnica_07_2026.pdf' },
  { slugs: ['byd-atto-2-gl', 'byd-atto-2-gs'], tipo: 'kit-reparo', fonte: 'ficha técnica oficial BYD Brasil (Atto 2 DM-i Flex)', fonteUrl: 'https://www.byd.com/material/byd-site/br/product/atto-2-dmi/Ficha Tecnica - BYD Atto 2 DM-i Flex - v1.pdf' },
  { slugs: ['byd-yuan-pro'], tipo: 'temporario', fonte: 'ficha técnica oficial BYD Brasil (rev. 09/07/2026)', fonteUrl: 'https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_YuanPro_V2.pdf' },
  // GWM
  { slugs: ['gwm-haval-h6-hev-one', 'gwm-haval-h6-hev2', 'gwm-haval-h6-phev19'], tipo: 'kit-reparo', fonte: 'Mobiauto', fonteUrl: 'https://www.mobiauto.com.br/revista/vale-a-pena-comprar-um-gwm-veja-pros-e-contras-da-marca/3478', nota: 'Nenhum Haval H6 traz estepe de fábrica; a rede GWM vende temporário à parte.' },
  { slugs: ['gwm-ora-03-skin-bev48', 'gwm-ora-03-skin-bev58'], tipo: 'temporario', fonte: 'Webmotors (linha 2025)', fonteUrl: 'https://www.webmotors.com.br/wm1/carros/gmw-ora-03-e-atualizado-na-linha-2025', nota: 'Estepe de série a partir da linha 2025; o ano 2024 vinha só com kit de reparo.' },
  { slugs: ['gwm-ora-03-gt-bev63'], tipo: 'temporario', medida: 'T125/80 R17', fonte: 'ficha técnica oficial GWM (2025/2026)', fonteUrl: 'https://www.gwmmotors.com.br/content/dam/gwm/pages/br/pt/models/ora-03-gt-bev63/FichaTecnica_Ora_03_GT_2025_2026.pdf', nota: 'Estepe de série a partir da linha 2025; o ano 2024 vinha só com kit de reparo.' },
  { slugs: ['gwm-ora-5'], tipo: 'temporario', medida: '135/90 R17', fonte: 'ficha técnica oficial GWM', fonteUrl: 'https://gwmmotors.com.br/content/dam/gwm/pages/br/pt/models/ora-5/ficha-tecnica-ora-5-gwm.pdf' },
  { slugs: ['gwm-ora-5-bev45'], tipo: 'temporario', fonte: 'Revista FullPower', fonteUrl: 'https://autoforum.com.br/topic/443154-fullpowergwm-ora-5-bev45-quanto-custa-o-que-oferece-e-qual-motor-usa/' },
  // Geely
  { slugs: ['geely-ex2-pro', 'geely-ex2-max'], tipo: 'kit-reparo', fonte: 'Webmotors (primeiras impressões)', fonteUrl: 'https://www.webmotors.com.br/wm1/testes/geely-ex2-teste-e-primeiras-impressoes' },
  { slugs: ['geely-ex5-pro', 'geely-ex5-max'], tipo: 'kit-reparo', fonte: 'ficha técnica oficial Geely Brasil', fonteUrl: 'https://static.autoforce.com/plugins/files/clientes/geely-brasil/produtos/ws/ficha-tecnica-geely-ex5-v2.pdf' },
  { slugs: ['geely-ex5-em-i-pro', 'geely-ex5-em-i-max', 'geely-ex5-em-i-ultra'], tipo: 'temporario', fonte: 'Motor Show (teste rápido)', fonteUrl: 'https://motorshow.com.br/teste-rapido-geely-ex5-em-i-2026' },
  // CAOA Chery / Omoda / Jaecoo
  { slugs: ['caoa-chery-tiggo-7-pro-phev'], tipo: 'kit-reparo', fonte: 'Autoentusiastas (ficha técnica)', fonteUrl: 'https://autoentusiastas.com.br/2025/03/novo-caoa-chery-tiggo-7-pro-hybrid-phev-2025-com-video/' },
  { slugs: ['caoa-chery-tiggo-8-pro-phev'], tipo: 'kit-reparo', fonte: 'Autoentusiastas (ficha técnica 2025)', fonteUrl: 'https://autoentusiastas.com.br/2025/03/tiggo-8-pro-phev-e-atualizado-para-2025-com-video/' },
  { slugs: ['caoa-chery-icar-eq'], tipo: 'kit-reparo', fonte: 'site oficial CAOA Chery', fonteUrl: 'https://novacaoachery.com.br/carros/icar.html' },
  { slugs: ['omoda-omoda-5-shs-h-luxury', 'omoda-omoda-5-shs-h-prestige'], tipo: 'kit-reparo', fonte: 'Motor Show (avaliação)', fonteUrl: 'https://motorshow.com.br/avaliacao-omoda-5-hev' },
  { slugs: ['omoda-omoda-e5', 'omoda-omoda-e5-elite', 'omoda-omoda-e5-prestige'], tipo: 'temporario', medida: '125/80 R17', fonte: 'ficha técnica oficial Omoda & Jaecoo (via Autoentusiastas)', fonteUrl: 'https://autoentusiastas.com.br/2026/11/omoda-e5-2027-eletrico-precos-versoes-alcance/' },
  { slugs: ['jaecoo-jaecoo-5-comfort', 'jaecoo-jaecoo-5-prestige'], tipo: 'kit-reparo', fonte: 'Webmotors (lançamento)', fonteUrl: 'https://www.webmotors.com.br/wm1/carros/eletricos-e-hibridos/impressoes-jaecoo-5-se-destaca-com-potencia-superior' },
  { slugs: ['jaecoo-jaecoo-7-elite', 'jaecoo-jaecoo-7-luxury'], tipo: 'kit-reparo', fonte: 'Motor Show (avaliação)', fonteUrl: 'https://motorshow.com.br/jaecoo-7-phev-2026-avaliacao' },
  // Toyota
  { slugs: ['toyota-corolla-gli-hybrid'], tipo: 'integral', medida: '205/55 R16', fonte: 'ficha técnica Toyota (via rede Saga Toyota)', fonteUrl: 'https://www.sagatoyota.com.br/toyota-go-anapolis/novos/toyota-corolla', nota: 'Mesma medida dos pneus de rodagem, em roda de aço.' },
  { slugs: ['toyota-corolla-altis-hybrid'], tipo: 'temporario', medida: '205/55 R16', fonte: 'ficha técnica Toyota (via rede Saga Toyota)', fonteUrl: 'https://www.sagatoyota.com.br/toyota-go-anapolis/novos/toyota-corolla', nota: 'Uso temporário, limite de 80 km/h (rodagem 215/50 R17).' },
  { slugs: ['toyota-corolla-cross-hybrid'], tipo: 'temporario', medida: '155/70 R17', fonte: 'ficha técnica Toyota (via rede Saga Toyota)', fonteUrl: 'https://www.sagatoyota.com.br/toyota-df-colorado/novos/toyota-corolla-cross', nota: 'Limite de 80 km/h.' },
  { slugs: ['toyota-yaris-cross-xre-hybrid', 'toyota-yaris-cross-xrx-hybrid'], tipo: 'temporario', medida: 'T155/80 R17', fonte: 'ficha técnica oficial Toyota Brasil (MY26)', fonteUrl: 'https://media.toyota.com.br//97936035-1843-46cb-bcde-b800873c9460.pdf', nota: 'Limite de 80 km/h.' },
  // GAC
  { slugs: ['gac-aion-ut-premium', 'gac-aion-ut-elite'], tipo: 'temporario', fonte: 'Autoentusiastas (lançamento no Brasil)', fonteUrl: 'https://autoentusiastas.com.br/2026/06/aion-ut-estreia-apostando-em-espaco-interno-e-tecnologia/' },
  { slugs: ['gac-aion-v-elite'], tipo: 'temporario', medida: 'T125/80 R17', fonte: 'Autoentusiastas; medida no manual brasileiro', fonteUrl: 'https://autoentusiastas.com.br/2026/04/gac-aion-v-equilibrio-tecnico-e-maturidade-no-uso/', nota: 'Limite de 80 km/h.' },
  { slugs: ['gac-aion-y-elite'], tipo: 'kit-reparo', fonte: 'Autoentusiastas (teste no Brasil)', fonteUrl: 'https://autoentusiastas.com.br/2025/10/gac-aion-y-teste-avaliacao-video/' },
  { slugs: ['gac-gs4-premium', 'gac-gs4-elite'], tipo: 'temporario', fonte: 'Autos Segredos (lançamento) e Notícias Automotivas (avaliação)', fonteUrl: 'https://www.noticiasautomotivas.com.br/avaliacao-gac-gs4-hybrid-bate-de-frente-com-toyota-e-byd-e-assusta-a-concorrencia-por-custar-menos-e-entregar-mais/' },
  // MG / Leapmotor
  { slugs: ['mg-motor-mg4-comfort', 'mg-motor-mg4-luxury', 'mg-motor-mg4-xpower'], tipo: 'kit-reparo', fonte: 'ficha técnica oficial MG Motor Brasil (25/26)', fonteUrl: 'https://mgmotoroficial.com.br/Ficha_T%C3%A9cnica_MG4-25_26.pdf' },
  { slugs: ['mg-motor-mg4-urban-comfort', 'mg-motor-mg4-urban-luxury', 'mg-motor-mg4-urban-luxury-54kwh'], tipo: 'kit-reparo', fonte: 'ficha técnica oficial MG Motor Brasil', fonteUrl: 'https://mgmotoroficial.com.br/pdfs/mg4-urban-ficha.pdf' },
  { slugs: ['mg-motor-mgs5-comfort', 'mg-motor-mgs5-luxury'], tipo: 'kit-reparo', fonte: 'ficha técnica oficial MG Motor Brasil', fonteUrl: 'http://mgmotoroficial.com.br/pdfs/mgs5-ficha.pdf' },
  { slugs: ['leapmotor-b10-bev', 'leapmotor-b10-reev'], tipo: 'kit-reparo', fonte: 'configurador oficial Leapmotor Brasil; Notícias Automotivas (REEV)', fonteUrl: 'https://www.leapmotor.com.br/b10/monte.html?openFundingPlans=true' },
  { slugs: ['leapmotor-c10-bev', 'leapmotor-c10-reev'], tipo: 'kit-reparo', fonte: 'Mobiauto (lançamento no Brasil)', fonteUrl: 'https://www.mobiauto.com.br/revista/leapmotor-c10-como-e-o-suv-eletrico-da-stellantis-que-tem-motor-a-gasolina/9641' },
  // Demais marcas
  { slugs: ['baic-arcfox-t1-pro', 'baic-arcfox-t1-max'], tipo: 'temporario', medida: 'T125/80 R17', fonte: 'Autoentusiastas (ficha BAIC Brasil)', fonteUrl: 'https://autoentusiastas.com.br/2026/11/baic-arcfox-t1-eletrico-lancamento-brasil/' },
  { slugs: ['baic-arcfox-t5'], tipo: 'kit-reparo', fonte: 'Quatro Rodas (teste)', fonteUrl: 'https://autoforum.com.br/topic/443053-4rteste-baic-arcfox-t5-tem-252-cv-e-dispensa-quadro-de-instrumentos-por-r-219990/' },
  { slugs: ['caoa-changan-cs55-phev'], tipo: 'kit-reparo', fonte: 'Notícias Automotivas', fonteUrl: 'https://www.noticiasautomotivas.com.br/caoa-changan-cs55-amplia-opcoes-nas-lojas-com-versao-hibrida-plug-in-de-r-189-990-que-ja-pode-ser-vista-de-perto-mas-nao-pode-ser-testada/', nota: 'Só a versão PHEV; as flex do CS55 têm estepe temporário.' },
  { slugs: ['chevrolet-captiva-ev'], tipo: 'temporario', medida: '135/80 R17', fonte: 'Autoentusiastas; pressroom GM', fonteUrl: 'https://autoentusiastas.com.br/2026/02/chevrolet-captiva-ev/' },
  { slugs: ['chevrolet-spark-euv'], tipo: 'kit-reparo', fonte: 'Autoentusiastas', fonteUrl: 'https://autoentusiastas.com.br/2025/09/chevrolet-spark-euv-o-novo-eletrico-acessivel-tera-montagem-no-brasil-e-origem-chinesa/' },
  { slugs: ['dfm-box-urban', 'dfm-vigo-urban-plus'], tipo: 'kit-reparo', fonte: 'ficha técnica oficial DFM (via concessionária DFM Leauto)', fonteUrl: 'https://dfm.grupoleauto.com.br/' },
  { slugs: ['fiat-500e-icon'], tipo: 'kit-reparo', fonte: 'Autoentusiastas (lista de equipamentos)', fonteUrl: 'https://autoentusiastas.com.br/2022/08/fiat-500e-um-eletrico-para-uso-urbano-com-video/', nota: 'Pneus run-flat.' },
  { slugs: ['ford-maverick-hybrid-lariat'], tipo: 'temporario', medida: 'T155/70 D17', fonte: 'ficha técnica oficial Ford Brasil', fonteUrl: 'https://weupreviewimagesprd.blob.core.windows.net/br1001/siteassets/251110-maverick-ficha-tecnica-ford-brasil.pdf', nota: 'A Hybrid 2023/2024 tinha estepe integral; a atual é temporário.' },
  { slugs: ['hyundai-kona-ev'], tipo: 'temporario', fonte: 'ficha técnica CAOA/Hyundai Kona EV', fonteUrl: 'https://painel.caoalocadora.com.br/pdf/catalogos/ficha-tec-kona-ev_1682347574_29 (1).pdf' },
  { slugs: ['jac-e-js1'], tipo: 'kit-reparo', fonte: 'Mobiauto (avaliação)', fonteUrl: 'https://www.mobiauto.com.br/revista/avaliacao-jac-e-js1-eletrico-chines-com-pecas-de-vw-e-toque-de-mercedes/1053' },
  { slugs: ['jetour-s06-advance', 'jetour-s06-premium'], tipo: 'kit-reparo', fonte: 'Automaistv (avaliação)', fonteUrl: 'https://www.automaistv.com.br/avaliacao/jetour-s06-nao-parece-um-estreante-avaliacao/' },
  { slugs: ['jetour-t1-advance'], tipo: 'kit-reparo', fonte: 'Autoentusiastas', fonteUrl: 'https://autoentusiastas.com.br/2026/01/jetour-t1-4x2-um-fora-de-estrada-leve/' },
  { slugs: ['kia-niro-ex', 'kia-niro-sx-prestige'], tipo: 'temporario', medida: 'T125/80 D16', fonte: 'Autoentusiastas (ficha Kia Brasil)', fonteUrl: 'https://autoentusiastas.com.br/2022/10/kia-niro-hibrido-e-apresentado-com-video/' },
  { slugs: ['peugeot-e-208-gt'], tipo: 'kit-reparo', fonte: 'Autoentusiastas', fonteUrl: 'https://autoentusiastas.com.br/2022/10/peugeot-e-208-gt-no-uso-com-video/', nota: 'Pneus run-flat.' },
  { slugs: ['renault-kwid-e-tech'], tipo: 'integral', medida: '175/70 R14', fonte: 'Autoentusiastas; Quatro Rodas (versão atual)', fonteUrl: 'https://autoentusiastas.com.br/2022/05/conhecendo-o-kwid-eletrico/', nota: 'Mesma medida dos pneus de rodagem.' },
  { slugs: ['volvo-ex30-plus'], tipo: 'kit-reparo', fonte: 'Autoentusiastas', fonteUrl: 'https://autoentusiastas.com.br/2024/10/volvo-ex30-core-no-uso-com-video/' },
];

export const SPARE_TIRE_BY_SLUG: Record<string, SpareTireEntry> = Object.fromEntries(
  GROUPS.flatMap(({ slugs, ...entry }) => slugs.map((slug) => [slug, entry])),
);

/** Rótulo curto do tipo, para UI e contexto do consultor. */
export const SPARE_TIRE_LABEL: Record<SpareTireType, string> = {
  temporario: 'Estepe temporário',
  integral: 'Estepe integral',
  'kit-reparo': 'Sem estepe — kit de reparo',
};
