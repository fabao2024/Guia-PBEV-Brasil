# GWM ORA 5 BEV45 e Tank 400 Hi4-T

Revisão de fontes brasileiras em 03/12/2026. Cadastro local; não confirma publicação.

## ORA 5 BEV45 — anúncio, não veículo elegível para simulação

- [Comunicado oficial de 27/11/2026](https://www.gwmmotors.com.br/pt/media-center/news/2026/gwm-amplia-linha-ora-5-com-nova-versao-bev45): R$ 149.990, bateria de 45,3 kWh, motor de 177 cv / 260 Nm (aproximadamente 26,5 kgfm), 0–100 km/h em 8,8 s e comprimento de 4.471 mm.
- Vendas previstas para **janeiro de 2027**, sem dia confirmado; não tratar como pré-venda nem estoque disponível.
- O fabricante informa que a autonomia Inmetro e o lote inicial serão divulgados no início das vendas. `range: null`, nunca zero, estimativa proporcional da bateria ou autonomia de outro ciclo.
- Não copiar autonomia, química da bateria, recarga, peso, dimensões restantes, tração ou equipamentos da versão BEV58. O comunicado ressalta diferenças de conforto e assistência à condução.
- Registro em `ANNOUNCED_CARS`, fora de `CAR_DB`: sem comparação financeira, quiz, IPVA, TCO ou economia. O preço anunciado pode orientar o filtro de descoberta; um limite de autonomia escolhido não é satisfeito por autonomia desconhecida.
- Foto original disponibilizada pelo próprio comunicado: `https://www.gwmmotors.com.br/content/dam/gwm/pages/br/pt/media-center/news/2025/ora-5-bev45/ora-5-release-1.png`. Caminho do CMS contém 2025, mas a data editorial da página é 27/11/2026. Não inferir a data pelo diretório.

## Tank 400 Hi4-T — PHEV flex brasileiro

- [Comunicado de lançamento de 12/11/2026](https://www.gwmmotors.com.br/pt/media-center/news/2026/gwm-apresenta-tank-400-um-suv-que-combina-alto-luxo-design-unico-e-tecnologia-plug-in-flex): R$ 389.000 e disponibilidade declarada na rede e loja oficial. Preço indicativo, sujeito a confirmação.
- [Ficha técnica oficial](https://www.gwmmotors.com.br/content/dam/gwm/pages/br/pt/media-center/modelos/tank-400/fichatecnica-tank400.pdf), página 9: 394 cv / 290 kW **combinados**, 750 Nm / 76,4 kgfm; bateria de 37,1 kWh; recarga AC 6,6 kW / DC 50 kW.
- Autonomia elétrica: **71 km Inmetro**, segundo a ficha e o comunicado; os 105 km são WLTP, não PBEV. Não houve conferência independente da etiqueta do regulador nesta inclusão.
- Consumo híbrido na ficha: gasolina 7,1/7,4 km/l e etanol 4,8/5,2 km/l, cidade/estrada. Usados os urbanos em sustentação; não confundir com os equivalentes elétricos 16,7/16,3 e 11,4/11,5.
- Página 10: tanque de 70 L; autonomia total **estimada** de 568 km = 71 + 70 × 7,1, coerente com a convenção do catálogo, não homologação de alcance combinado.
- Dimensões declaradas: 4.964 × 1.970 × 1.905 mm, entre-eixos 2.850 mm, vão livre de 255 mm e peso em ordem de marcha de 2.780 kg.
- Porta-malas declarado de 789 L com cinco lugares; não chamar de VDA, pois o método não é informado.
- Sem inferir garantia, MJ/km, classe energética ou elegibilidade fiscal SP a partir dos 290 kW combinados. Perfil fiscal registra apenas a regeneração confirmada na página 11, com potência elétrica e tensão pendentes. Nenhuma regra tributária alterada.
- [Fotografia oficial](https://www.gwmmotors.com.br/pt/media-center/modelos/tank-400): `alta-externa-1.jpg`, JPEG original de 7.728 × 5.152, veículo inteiro em três quartos dianteiros, sem pessoas, cortes ou ampliação. Variantes WebP geradas pelo pipeline.

## Contrato público de anúncios

`announced_cars` continua separado de `cars`. O anúncio BEV45 adiciona `price_status: "announced"`, preço numérico, `range_km: null` e `sales_start_month: "2027-01"`; não inclui `presale_starts_on`. O BAO 3 preserva o contrato anterior, com preço `null` e previsão de pré-venda datada. Nenhum anúncio gera `Offer`/`InStock` no schema ou comparação financeira.

Proveniência por campo em `.github/data/catalog-provenance.json`; campos pendentes do BEV45 têm exceções explícitas, não confirmação artificial.
