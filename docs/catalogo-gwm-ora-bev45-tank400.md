# GWM ORA 5 BEV45 e Tank 400 Hi4-T

Revisão do ORA 5 BEV45 em **09/12/2026**; Tank 400 preservado da revisão de 03/12/2026. Cadastro local; não confirma publicação.

## ORA 5 BEV45 — vendas iniciadas, promovido ao catálogo

- [Comunicado oficial de 27/11/2026](https://www.gwmmotors.com.br/pt/media-center/news/2026/gwm-amplia-linha-ora-5-com-nova-versao-bev45): R$ 149.990, bateria de 45,3 kWh, motor de 177 cv / 260 Nm (aproximadamente 26,5 kgfm), 0–100 km/h em 8,8 s e comprimento de 4.471 mm.
- [Comunicado de início das vendas, 07/12/2026](https://www.gwmmotors.com.br/pt/media-center/news/2026/gwm-inicia-vendas-do-ora-5-bev45-que-tem-autonomia-de-ate-345-km): comercialização antecipada de janeiro/2027 para **07/12/2026**, com preço sugerido de **R$ 149.990**. Isso não garante estoque local ou prazo individual de entrega.
- [Ficha brasileira oficial](https://www.gwmmotors.com.br/content/dam/gwm/pages/br/pt/models/ora-5-bev45/ora-5-bev-45-ficha-tecnica.pdf), consultada diretamente em 09/12/2026: **293 km Inmetro** e **345 km WLTP**. Adotados 293 km; não houve conferência independente da etiqueta do regulador.
- Ficha confirma bateria nominal LFP de 45,3 kWh, 177 cv / 26,5 kgfm, tração dianteira, dimensões 4.471 × 1.833 × 1.641 mm, entre-eixos de 2.720 mm, vão livre de 175 mm e massa em ordem de marcha de 1.556 kg. Porta-malas de 362 L declarados, sem método informado.
- Conector CCS Tipo 2 confirmado; potências máximas AC/DC, consumo homologado, classificação energética e garantias continuam omitidos. Não inferir potência do carregador de bordo a partir de carregador portátil ou copiar dados/equipamentos do BEV58.
- Movido de `ANNOUNCED_CARS` para `CAR_DB`, sem duplicar slug ou mudar a rota `/carro/gwm-ora-5-bev45`. Passa a integrar comparação e simuladores com o contrato numérico de preço/autonomia; ausência de consumo homologado permanece explícita na proveniência.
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

`announced_cars` continua separado de `cars`. O BEV45 agora pertence somente a `cars`, com preço de 149990 e `range_km: 293`, sem previsão comercial obsoleta. O BAO 3 permanece em `announced_cars` com preço `null`; o campo aditivo `presale_status: "open"` registra confirmação editorial da pré-venda na rede, não oferta em estoque. Nenhum anúncio gera `Offer`/`InStock` no schema ou comparação financeira.

Proveniência por campo em `.github/data/catalog-provenance.json`; exceções de autonomia, bagagem e peso do BEV45 resolvidas pela ficha. Consumo e potências de recarga permanecem pendentes.
