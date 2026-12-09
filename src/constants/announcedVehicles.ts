import type { AnnouncedCar } from '../types';

// Separados do CAR_DB: preço/autonomia pendentes nunca viram zero ou base de TCO.
// Após oferta oficial e dados suficientes, revisar antes de promover ao catálogo financeiro.
export const ANNOUNCED_CARS: AnnouncedCar[] = [
  {
    model: 'BAO 3', brand: 'DENZA', cat: 'SUV', powertrain: 'BEV',
    price: null, priceStatus: 'unannounced',
    announcedOn: '2026-11-24', presaleStartsOn: '2026-12-01', presaleStatus: 'open', reviewedOn: '2026-12-09',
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
      'Pré-venda aberta na rede autorizada; preço oficial ainda não localizado na revisão de 09/12/2026',
    ],
    sources: [
      { label: 'Página oficial DENZA Brasil', url: 'https://www.denza.com/br/denza-bao3.html', type: 'official_manufacturer' },
      {
        label: 'DENZA Grand Brasil — pré-venda aberta e preço oficial em breve, consulta em 09/12/2026',
        url: 'https://grandbrasil.com.br/denza/denza-bao-3/',
        type: 'official_manufacturer',
      },
      {
        label: 'g1 — apresentação brasileira, 25/11/2026',
        url: 'https://g1.globo.com/carros/noticia/2026/11/25/denza-bao-3-conheca-o-suv-eletrico-de-mais-de-r-400-mil-que-promete-recarga-em-9-minutos.ghtml',
        type: 'specialist_media',
      },
    ],
  },
];
