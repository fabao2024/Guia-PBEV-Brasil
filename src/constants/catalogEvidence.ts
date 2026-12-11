export const CATALOG_EVIDENCE = {
  officialSourceLabel: 'PBEV/Inmetro',
  officialReference: 'Tabela PBEV 2026_25_AGO',
  officialSourceUrl: 'https://www.gov.br/inmetro/pt-br/assuntos/regulamentacao/avaliacao-da-conformidade/programa-brasileiro-de-etiquetagem/tabelas-de-eficiencia-energetica/veiculos-automotivos-pbe-veicular',
  marketSourceLabel: 'Pesquisa de mercado do Guia PBEV',
  // Último mês com snapshot registrado no histórico de preços (PRICE_HISTORY).
  marketHistoryThrough: 'outubro/2026',
  /**
   * Mês da última atualização da base do catálogo ('YYYY-MM'), exibido no hero.
   * Campo mantido manualmente: atualizar a cada mudança de catálogo/preços.
   */
  databaseUpdatedMonth: '2026-12',
  priceDisclaimer: 'Preços indicativos, sujeitos a alteração e confirmação com a marca.',
} as const;
