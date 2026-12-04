import type { AnnouncedCar } from '../types';

// Separados do CAR_DB: preço/autonomia pendentes nunca viram zero ou base de TCO.
// Após oferta oficial e dados suficientes, revisar antes de promover ao catálogo financeiro.
export const ANNOUNCED_CARS: AnnouncedCar[] = [
  {
    model: 'BAO 3', brand: 'DENZA', cat: 'SUV', powertrain: 'BEV',
    price: null, priceStatus: 'unannounced',
    announcedOn: '2026-11-24', presaleStartsOn: '2026-12-01', reviewedOn: '2026-11-25',
    img: '/car-images/denza-bao-3.jpg',
    url: 'https://www.denza.com/br/denza-bao3.html',
    power: 354, torque: 27.5, traction: 'RWD', battery: 86.3, range: 427,
    supportsDcCharging: true,
    specificationNote: '427 km atribuídos ao PBEV e bateria de 86,3 kWh divulgados à imprensa; ficha e etiqueta brasileiras primárias ainda pendentes. Não representa verificação independente da homologação.',
    features: [
      'SUV 100% elétrico; configuração brasileira com motor traseiro de 354 cv',
      'Bateria Blade 2.0; capacidade de 86,3 kWh e autonomia de 427 km informadas à imprensa',
      'Compatibilidade com Flash Charging; pico AC/DC não confirmado e não inferido da estação',
      'Central multimídia DiLINK de 15,6 polegadas, Apple CarPlay e Android Auto',
      'Sistema de amortecimento inteligente DiSus-C, conforme página oficial brasileira',
      'Preço a divulgar; início da pré-venda previsto para 01/12/2026, sujeito a confirmação',
    ],
    sources: [
      { label: 'Página oficial DENZA Brasil', url: 'https://www.denza.com/br/denza-bao3.html', type: 'official_manufacturer' },
      {
        label: 'g1 — apresentação brasileira, 25/11/2026',
        url: 'https://g1.globo.com/carros/noticia/2026/11/25/denza-bao-3-conheca-o-suv-eletrico-de-mais-de-r-400-mil-que-promete-recarga-em-9-minutos.ghtml',
        type: 'specialist_media',
      },
    ],
  },
  {
    model: 'Ora 5 BEV45', brand: 'GWM', cat: 'SUV', powertrain: 'BEV',
    price: 149990, priceStatus: 'announced', range: null,
    announcedOn: '2026-11-27', salesStartMonth: '2027-01', reviewedOn: '2026-12-03',
    img: '/car-images/gwm-ora-5-bev45.png',
    url: 'https://www.gwmmotors.com.br/pt/media-center/news/2026/gwm-amplia-linha-ora-5-com-nova-versao-bev45',
    power: 177, torque: 26.5, battery: 45.3, lengthMm: 4471,
    specificationNote: 'Preço anunciado de R$ 149.990; autonomia Inmetro ainda não divulgada. Vendas previstas para janeiro de 2027, sem dia confirmado. Não usar a autonomia, recarga ou equipamentos da versão BEV58.',
    features: [
      'SUV 100% elétrico com bateria de 45,3 kWh e motor de 177 cv / 260 Nm (aproximadamente 26,5 kgfm)',
      'Aceleração de 0 a 100 km/h em 8,8 segundos, segundo a GWM',
      'Rodas exclusivas de 18 polegadas e nova cor Verde Tijuca com interior Marrom Avelã',
      'Comprimento de 4.471 mm; equipamentos de conforto e assistência diferentes da versão BEV58',
      'Preço anunciado de R$ 149.990; início das vendas previsto para janeiro de 2027',
      'Autonomia Inmetro e lote inicial serão divulgados no início das vendas; fora dos simuladores',
    ],
    sources: [{
      label: 'GWM Brasil — anúncio oficial do ORA 5 BEV45, 27/11/2026',
      url: 'https://www.gwmmotors.com.br/pt/media-center/news/2026/gwm-amplia-linha-ora-5-com-nova-versao-bev45',
      type: 'official_manufacturer',
    }],
  },
];
