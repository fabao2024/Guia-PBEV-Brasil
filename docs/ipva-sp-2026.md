# Revisão de IPVA SP por versão · 06/11/2026

Escopo: triagem dos 74 híbridos HEV/PHEV/REEV do catálogo e extração de evidências técnicas brasileiras dos 16 flex. **Não é auditoria concluída das 27 UFs**, laudo de homologação ou confirmação individual de benefício. Os 58 híbridos a gasolina não satisfazem o requisito etanol/flex; duas picapes da categoria comercial continuam sem classe fiscal comprovada. O combustível do Wey 07 foi preenchido como gasolina após consulta ao manual brasileiro, p. 366.

## Teto oficial de 2027 · 01/01/2027

A [Sefaz-SP publicou em 24/12/2026](https://www.sfp.sp.gov.br/sefaz/noticias/veiculos_hibridos_e_a_hidrogenio_terao_aliquota_reduzida_de_ipva_em_2027) o teto de **R$ 273.732,36** e a alíquota de **1%** para 2027, com os mesmos requisitos técnicos. `SP_CEILINGS` e `SP_CEILING_YEAR` passam a 2027, e as versões enquadradas saem de previsão para estimativa. O teto de 2028 segue desconhecido.

## Atualização para o exercício 2027 · 22/12/2026

O exercício de referência passou a 2027. Pelo calendário da Lei 18.065/2024, híbridos elegíveis pagam 1%. O teto de valor de 2027, corrigido pelo IPCA, não foi localizado até esta data: `SP_CEILING_YEAR` segue em 2026. As versões enquadradas em 2026 mostram a previsão de 1%, sem tratá-la como enquadramento confirmado. Só valores mais de 10% acima do teto de 2026 são tratados como fora do benefício. Quando o teto oficial sair, cadastrar em `SP_CEILINGS` e avançar `SP_CEILING_YEAR`.

## Critério legal

[Lei 18.065/2024](https://www.al.sp.gov.br/repositorio/legislacao/lei/2024/lei-18065-18.12.2024.html), [Portaria SRE 94/2024, arts. 1–4](https://legislacao.fazenda.sp.gov.br/Paginas/Portaria-SRE-94-de-2024.aspx) e [SIPET/Sefaz-SP](https://www3.fazenda.sp.gov.br/SIPET/ServicosInstrucao/Instrucao/321): etanol/flex, potência elétrica total ≥40 kW, sistema elétrico ≥150 V, recuperação de energia, classe do art. 9º III e teto anual. Teto de referência de 2026: R$ 261.154,45.

Preço de catálogo/depreciação não é nota fiscal nem valor venal oficial. Pintura, acessórios de fábrica e tributos podem alterar o enquadramento. O H7 está apenas R$ 154,45 abaixo do teto pelo preço cadastrado: **não tratar como isenção garantida**. Versões antigas a gasolina não herdam os dados da linha Flex MY27.

## Resultado da triagem dos flex

Valores de potência abaixo são elétricos de tração (ou soma dos motores), nunca potência combinada. Tensões são das baterias de tração, não da tomada ou do V2L. Páginas são as impressas nos manuais; o índice de página do PDF pode ser diferente.

| Versão brasileira do catálogo | Motor elétrico | Tensão | Recuperação | Estimativa SP 2026 |
|---|---:|---:|---|---|
| Corolla GLi Hybrid / Altis Hybrid | 53 kW | 201,6 V | Sim | 0%, sujeito ao valor fiscal/cadastro |
| Corolla Cross Hybrid MY26 | 53 kW | 201,6 V | Sim | 0%, sujeito ao valor fiscal/cadastro |
| Yaris Cross XRE / XRX Hybrid | 59 kW | 177,6 V | Sim | 0%, sujeito ao valor fiscal/cadastro |
| Haval H6 HEV ONE / HEV2 Flex MY27 | Pendente: unidade inconsistente | 306,6 V | Sim | Pendente, não 4% determinado |
| Haval H6 PHEV19 Flex MY27, 2WD | 130 kW | 313 V | Sim | 0%, sujeito ao valor fiscal/cadastro |
| Haval H6 PHEV35 Flex MY27, AWD | 80 + 135 kW | 310,8 V | Sim | Base estimada acima do teto |
| Haval H6 GT Flex MY27 | 80 + 135 kW | 310,8 V | Sim | Base estimada acima do teto |
| Haval H7 PHEV Flex MY27 | 80 + 150 kW | 313 V | Sim | 0%, sujeito ao valor fiscal/cadastro |
| Tank 300 Flex MY27 | 120 kW | 325,6 V | Sim | Base estimada acima do teto |
| Song Pro GL / GS DM-i Flex | 120 kW | Pendente | Sim | Pendente, não 4% determinado |
| Atto 2 GS DM-i Flex | Pendente | Pendente | Freio regenerativo declarado | Pendente, não 4% determinado |
| CS55 Ultra-Hybrid PHEV Flex | 172 kW | 341 V | Sim | 0%, sujeito ao valor fiscal/cadastro |

Resumo pelo preço atual: **8 versões com isenção estimada, 3 acima do teto e 5 com evidência pendente**. As pendências não declaram os modelos inelegíveis.

## Evidência e limitações por família

- **Corolla**: [manual 01999-98734-RP](https://media.toyota.com.br//5dadfd9c-cfa9-4452-a735-8619b5139465.pdf), motor flex híbrido 2ZR-FXB: 53 kW p. 456, bateria 201,6 V p. 459, regeneração p. 65. Não é necessário converter a potência combinada em cv.
- **Corolla Cross**: [manual brasileiro Hybrid MY26, 01999-98B40](https://media.toyota.com.br/39017a3b-e8be-46a9-8671-8788607dbc4c.pdf), 53 kW p. 424, 201,6 V p. 425, regeneração p. 65.
- **Yaris Cross**: [manual OM9AK-42BRAb](https://media.toyota.com.br/b7ef5677-9835-4cc2-8ec8-96072011548f.pdf), motores brasileiros flex 2NR-VD/VDX: 59 kW e 177,6 V p. 615, regeneração p. 74. Não foi usada a ficha de resgate de Yaris Cross estrangeiro presente no ERG geral da Toyota.
- **H6 HEV Flex MY27**: [manual](https://www.gwmmotors.com.br/content/dam/gwm/pages/br/pt/models/haval-hev2-my25/manual-do-proprietario-h6-hev-my-27-flex-2.pdf), 306,6 V p. 330 e regeneração p. 108. A tabela p. 329 traz literalmente “Potência máxima [N·m] 130” e “Torque máximo [kW] 295”; as unidades não foram corrigidas por inferência. A potência elétrica continua pendente de confirmação inequívoca da fabricante, inclusive na ONE. Não usar o manual MY26 a gasolina como prova contra a linha atual Flex.
- **H6 PHEV Flex MY27**: [manual](https://www.gwmmotors.com.br/content/dam/gwm/pages/br/pt/models/phev-35/manual-do-proprietario-h6-phev-my-27-flex.pdf), motores p. 354, baterias p. 355. PHEV19: 2WD TZ220XS016 e PB313061B (313 V/61 Ah); PHEV35: AWD 80 + 135 kW e PE311114E (310,8 V/114 Ah). O manual também descreve regeneração.
- **H6 GT Flex MY27**: [manual](https://www.gwmmotors.com.br/content/dam/gwm/pages/br/pt/models/haval-h6-gt-my25/manual-do-proprietario-h6-gt-phev-my-27-flex.pdf), motores p. 349 e bateria p. 350; regeneração descrita no capítulo de condução.
- **H7 Flex MY27**: [manual](https://www.gwmmotors.com.br/content/dam/gwm/pages/br/pt/models/haval-h7/manual-do-proprietario-haval-h7-phev-my27gwm.pdf), motores/bateria p. 374, regeneração p. 198.
- **Tank 300 Flex MY27**: [manual](https://www.gwmmotors.com.br/content/dam/gwm/pages/br/pt/models/tank-300/manual-do-proprietario-tank300flex-my27-1.pdf), motor/bateria p. 386, recuperação p. 130.
- **Song Pro Flex GL/GS**: [manual 26061](https://www.byd.com/material/__CN/byd-site/br/manuais-p%C3%B3s-vendas/updates-19-08-2026/SONG_PRO_FLEX_MP_26061_Site.pdf), motor de tração TZ210XYB de 120 kW p. 194. [Ficha Flex Rev3](https://www.byd.com/material/__CN/byd-site/br/product/songpro-flex/BYD_SongProFlex_Rev3_05_08_2026.pdf) confirma combustível e CRBS. A tensão nominal de tração não foi localizada nesses documentos; 220 V do carregamento/V2L não supre essa prova. Não importar tensão do Song Pro anterior a gasolina.
- **Atto 2 GS Flex**: [ficha brasileira V2](https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_Atto2_V2.pdf) confirma flex e freio regenerativo, mas não comprova potência elétrica separada e tensão de tração. Manual europeu DM-i e Atto 2 BEV não foram usados como evidência da versão Flex brasileira.
- **CS55 Flex**: [manual brasileiro](https://cloudfront.alpes.one/public/6aa/9c4/827/6aa9c4827acd0592549197.pdf), 172 kW p. 208, 341 V p. 209 e RBS p. 70; [ficha Ultra-Hybrid Flex](https://cloudfront.alpes.one/public/6aa/9c4/833/6aa9c48332118490733693.pdf) confirma a versão.
- **Wey 07**: [manual brasileiro](https://www.gwmmotors.com.br/content/dam/gwm/pages/br/pt/models/wey/manual-do-proprietario/manual-do-proprietario-wey-07.pdf), p. 366: motor E15BM turbo a gasolina; não atende ao requisito etanol/flex.

## Comportamento das estimativas

Evidências versionadas em `src/constants/taxProfiles.ts`, vinculadas explicitamente em `CAR_DB`. A validação existente de proveniência do catálogo não cobre os novos campos fiscais: testes específicos verificam escopo, fontes e resultados dos modelos reais.

O resolvedor fiscal estrito mantém alíquota e valor indeterminados nas pendências, não 4%. A ausência de teto futuro não confirma enquadramento nem isenção.

### Projeção anual no TCO · revisão de 07/11/2026

O TCO oferece a opção **“Projetar continuidade do benefício de IPVA”**, ativada inicialmente. Somente modelos com enquadramento estimado pelos dados de referência de SP/2026 podem usá-la. Para esses modelos, a tabela aplica 0% em 2026, 1% em 2027, 2% em 2028 e 3% em 2029; desde 2030 aplica a alíquota regular de 4%, sem perpetuar o benefício. A alíquota é mostrada ao lado do valor anual, também no PNG.

Os exercícios com teto futuro ausente usam uma hipótese explícita de **continuidade do enquadramento**: não é divulgação de um teto legal, congelamento do teto de 2026 nem confirmação da Sefaz. A avaliação estrita permanece separada da projeção no resultado de cálculo. Alíquotas projetadas levam `*`, e totais, economia, custo/km e resultado líquido que dependem delas são identificados como condicionais. O valor anual projetado usa a base depreciada daquele exercício, não o preço integral repetido nos quatro anos.

Desmarcar a opção remove as projeções. Nesse modo, ou quando não há projeção aplicável, o imposto é excluído dos dois lados **somente nos exercícios pendentes**. A soma de IPVA do horizonte fica indeterminada se faltar algum ano, e os resultados são parciais. Modelos com requisitos técnicos ausentes ou preço de referência acima do teto não ganham benefício presumido após depreciação. Outras UFs não herdam o calendário de SP. A exportação usa exatamente a opção selecionada na tela.

A comparação com o teto preserva centavos: o TCO não arredonda uma base imediatamente acima do limite para dentro do benefício. O arredondamento monetário acontece depois da decisão de enquadramento.

Cards da home continuam sem IPVA e sem seletor fiscal. As fontes e o escopo técnico ficam na ficha aberta e no TCO.
