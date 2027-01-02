# Guia PBEV Brasil · Devlog público

Notas técnicas selecionadas do produto público. Este documento não registra infraestrutura privada, dashboards administrativos, parceiros individuais, credenciais, dados pessoais ou runbooks operacionais.

## 02/01/2027 — Preços de combustível de novembro de 2026

- Gasolina e etanol dos 27 estados atualizados com a média de revenda da ANP de novembro de 2026 (antes, julho).

## 02/01/2027 — Bandeja de porta-malas do Jaecoo 7 com outro anúncio

- O anúncio anterior subiu de R$ 301 para R$ 425. O site passa a apontar para outro anúncio da mesma bandeja Carbag, a R$ 284, com foto atualizada.
- Com nota 4,2 no anúncio, o item passa de Recomendado para Compatível. A ressalva sobre o material aparece na descrição.

## 01/01/2027 — Teto oficial do IPVA de São Paulo para 2027

- A Sefaz-SP fixou em R$ 273.732,36 o valor máximo do híbrido com alíquota reduzida em 2027. O site deixa de tratar esse teto como pendente.
- Híbridos flex dentro do teto e dos requisitos mostram "Alíquota reduzida estimada", com 1% e o valor em reais. A palavra "isenção" fica só para alíquota zero.
- Continua sendo estimativa pelo preço do catálogo, não lançamento da Sefaz. O teto de 2028 em diante não é presumido.

## 01/01/2027 — FIPE referência janeiro de 2027

- Valores da Tabela FIPE das 60 versões mapeadas atualizados para a referência jan/2027 (via API Parallelum, fonte rotulada na UI), com o ponto de jan/2027 acrescentado à série mensal de cada ano-modelo e zero km.
- Geely EX5 EM-i (Max, Pro e Ultra) ganhou ano-modelo 2027 na tabela: passa a ter retenção observada de 1 ano no TCO.
- A linha do GWM Ora 5 na tabela agora se chama "Ora 5 BEV58" (segue valendo só para o BEV58; BEV45 sem linha própria).

## 27/12/2026 — Comparativos entre categorias com rota direta

- Os confrontos Geely EX2 Pro × BYD Dolphin Mini GS e GWM Ora 5 BEV45 × BYD Dolphin GS, de categorias diferentes, ganham página estática própria de comparativo direto (nos dois sentidos), respondendo HTTP 200 em vez de cair no fallback da SPA.
- A geração estática mantém os pares da mesma categoria e soma uma lista explícita de pares entre categorias ligados de conteúdo publicado/agendado.

## 26/12/2026 — Cliente escolhe um ou até dois parceiros

- O formulário de energia solar, wallbox e limpeza pergunta quantos parceiros podem fazer contato. Nenhuma opção vem marcada.
- Cada opção tem o próprio texto de consentimento (`pilot-v4-exclusivo-2026-12-26` e `pilot-v4-ate-2-2026-12-26`), publicado na Política de Privacidade. Trocar a opção pede a autorização de novo.
- `/parceiros/` mostra o preço exclusivo e o compartilhado; termos `2026-12-26-parceiros-cpl-v2`.
- Pedidos enviados antes desta versão continuam limitados a um parceiro.

## 26/12/2026 — Wallbox Intelar 32 A no catálogo

- Novo item em Acessórios: wallbox fixo Intelar 32 A (~7 kW, RFID e app no telefone conforme a foto do anúncio; o display em 16 A da foto é ajuste de corrente), R$ 1.785 no Mercado Livre em 26/12/2026.
- Entra como Compatível em avaliação: ainda sem histórico de vendas no Guia nem garantia comprovada no anúncio — não é Recomendado e não substitui o MF Power recomendado do box das fichas.
- Wallbox fixo sempre junto ao CTA de instalação.

## 26/12/2026 — Fim do lead gratuito para novos parceiros

- `/parceiros/` deixa de oferecer 1 lead sem custo. Novos cadastros pagam só pelo lead que aceitarem, pelos preços que já estavam publicados.
- O formulário envia a versão de termos `2026-12-26-parceiros-cpl-v1`. Quem aceitou uma versão anterior mantém as condições dela.
- Continua valendo: nenhum lead antes de homologação, contrato e concordância formal, e nenhum contato sem consentimento do consumidor.

## 26/12/2026 — Carregador portátil Feyree 32 A no catálogo

- Novo item em Acessórios: portátil Feyree 32 A (~7 kW, Tipo 2, display, plugue industrial + adaptador e bolsa), R$ 1.318 no Mercado Livre em 26/12/2026.
- Entra como Compatível em avaliação: ainda sem histórico de vendas no Guia nem garantia comprovada no anúncio — não é Recomendado e não substitui os portáteis recomendados do box das fichas.
- É carregador portátil, não wallbox fixo: em prédio vale o aviso de recarga fixa (IT 41).

## 23/12/2026 — Preço da capa de chave BYD

- A capa de silicone para a chave BYD de 4 botões passa de R$ 44 para R$ 35, conforme o anúncio em 23/12/2026.

## 23/12/2026 — FIPE com todos os anos-modelo

- O bloco FIPE da ficha passa a listar o zero km e todos os anos-modelo que a tabela publica para a versão, desde 2023 onde existe, com o percentual do zero km e a variação desde outubro.
- Ao escolher um ano, o gráfico mostra o mês a mês daquele ano. No computador, lista e gráfico ficam lado a lado.
- A FIPE passa de 15 para 60 versões: os modelos dos rankings de emplacamento, geral e por propulsão. Fora, por falta de correspondência exata: Ora 5 BEV45 e Corolla Cross Hybrid.
- Nas versões novas com ano anterior na tabela, o simulador troca a desvalorização padrão de 9,5%/ano pela observada, limitada a 3–20%/ano.
- A checagem mensal confere também os anos mais antigos e avisa quando a tabela traz um ano que falta no Guia.

## 23/12/2026 — Busca de carro em Acessórios

- A lista de carros abria atrás das categorias, no celular e no computador. Agora fica na frente delas e abaixo do cabeçalho.

## 23/12/2026 — Acessórios para os modelos mais vendidos

- 24 produtos novos no catálogo de acessórios (149 → 173), com preço, vendas, nota e vendedor conferidos no anúncio em 23/12/2026.
- Tapetes para Atto 2, Jaecoo 7, Ora 5, Aion UT, C10, B10, Spark EUV, Jaecoo 5, GS4, MG4 Urban e Haval H7. Capas para C10, B10, Jaecoo 5 e EX5 elétrico. Películas para Haval H7 e Aion UT.
- Categorias novas: porta-malas sob medida, tomada para recarga (industrial 32 A) e proteção solar.
- Cada item sob medida aparece só nos modelos que o anúncio declara. Quando o anúncio não separa versões, a nota avisa.
- Textos do adaptador de 16 A e do mini compressor reescritos para dizer para que servem.

## 23/12/2026 — Ranking de emplacamentos em arquivo público

- O ranking mensal que o site já mostra passa a sair também em `/data/market-ranking.json`, com mês, fonte e emplacamentos por modelo. É gerado no build a partir de `src/constants/bestSellers.ts`.
- Teste novo barra a publicação se o mês de referência e o mês da fonte forem atualizados separadamente.

## 23/12/2026 — Fim da tela em branco

- Se um arquivo carregado sob demanda (chat, simulador, mapa, rota, comparação, formulário) falhasse ao baixar, a página inteira ficava em branco. Agora o download é repetido e, se continuar falhando, só aquela parte deixa de abrir, com aviso e botão de recarregar.
- Erro inesperado no restante da página mostra uma tela com botão de recarregar.
- Medição: evento `screen_error` com `area`.

## 23/12/2026 — Consultor: quiz, perguntas prontas e memória da conversa

- Quiz: "60–120 km" e "mais de 120 km" davam o mesmo resultado. Corrigido. O orçamento vira teto, carro fora de linha sai, o tipo escolhido é respeitado e cada modelo aparece uma vez. "Marca conhecida" vira "Mais vendidos", com base nos emplacamentos.
- O resultado do quiz traz a ficha dos três carros e a comparação dos dois primeiros. O motivo de cada indicação cita só dado do catálogo.
- "Simular minha economia" abre o simulador direto. O endereço `/?abrir=economia` faz o mesmo.
- "Sugerir EV fora do catálogo" volta a funcionar: pergunta modelo e fonte e oferece envio por WhatsApp ou GitHub. Se o carro já existe, mostra a ficha.
- O consultor recebe a conversa anterior em um formato que ele lê, e o idioma da página.
- O contexto público do consultor ganha consumo oficial (kWh/100 km), porta-malas e garantia.
- O botão flutuante do consultor volta ao canto inferior direito da home, no celular e no computador. O item do menu continua.
- Ao abrir, o chat mostra a saudação e as perguntas prontas desde o início.
- Medição: `chat_chip_click`, `chat_quiz_complete` e `chat_suggest_send`.

## 23/12/2026 — Formulários avisam quando falta o DDD

- Pedido de serviço e cadastro de parceiro conferem o WhatsApp com DDD antes de enviar. Antes, número sem DDD era recusado e a tela pedia para tentar de novo, sem dizer o motivo.
- Mensagens de erro claras no lugar da resposta técnica.

## 23/12/2026 — Nova home

- Topo mais curto: busca, filtros e três entradas (escolher um carro, calcular economia, equipar meu carro). No celular, os carros aparecem na primeira tela.
- A lista abre com os modelos mais vendidos, uma versão por modelo (a de entrada, em linha). Busca, filtros, ordenação e "Ver os N veículos" mostram todas as versões.
- Celular e tablet ganham barra de navegação própria, no lugar dos cinco botões do topo e da bolha do consultor. No computador, mapa, rota e consultor têm nome no cabeçalho.
- Serviços de recarga em casa aparecem entre os carros. Números do catálogo, fonte e links secundários vão para o fim da página.
- Card com menos informação: potência, tração, link do fabricante e rival ficam na ficha.
- Medição: evento `home_intent_click` (`choose`, `savings`, `equip`).

## 22/12/2026 — Consumo dos híbridos no simulador

- Ajuste manual de km/l em híbridos passa a valer só para o próprio carro; o combustão de comparação mantém a média da categoria. Nos elétricos, o ajuste segue no carro de comparação.
- BMW 330e: consumo a gasolina corrigido para 9,2 km/l (o valor anterior, 20,6, é km/l equivalente na tabela PBEV) e autonomia combinada recalculada.
- CAOA Chery Tiggo 9 PHEV: 28 e 25,3 km/l da ficha rotulados como consumo equivalente; sem consumo em sustentação confirmado, o simulador usa a média da categoria.

## 22/12/2026 — Atalhos na ficha do carro

- Logo após os dados principais, a ficha ganha "Simular economia" (abre o simulador com o carro já escolhido) e "Acessórios para este carro" (leva ao box do modelo).
- Pedido de instalação feito a partir desse simulador abre o formulário de interesse com o veículo preenchido.
- Medição: eventos `car_simulator_open` e `car_accessories_shortcut`.

## 22/12/2026 — Acessórios segmentados por carro

- `/acessorios` ganha "Qual é o seu carro?": mostra primeiro a seleção do modelo (mesma regra da ficha) e, abaixo, os acessórios que não são específicos, com aviso para conferir a compatibilidade; híbridos sem tomada não recebem itens de recarga. A escolha fica na URL (`?carro=`) e é lembrada no navegador; o link "Ver todos os acessórios" da ficha já chega filtrado.
- Atalhos por categoria (faixa fixa no celular, coluna lateral no desktop), categorias longas recolhidas com "Ver todos" e, no celular, produtos em linha compacta.
- Medição: novo evento `accessories_car_select`; com carro escolhido, `affiliate_click` passa a levar o modelo também nesta página.

## 22/12/2026 — IPVA 2027 e coleta de combustíveis

- IPVA de SP passa ao exercício 2027. Híbridos flex que se enquadravam em 2026 mostram a previsão de 1% do calendário legal, marcada como dependente do teto de 2027, ainda não confirmado. O TCO começa em 2027.
- Sem o novo teto, só valores mais de 10% acima do teto de 2026 são tratados como fora do benefício.
- A coleta mensal da ANP volta a encontrar os arquivos publicados com nomes diferentes. Fonte com mais de 2 meses de defasagem passa a aparecer como pendência, não como verificada.

## 21/12/2026 — Qualificação do formulário de interesse (Fase 1 parceiros)

- Formulário `/interesse` (wallbox e energia solar) ganha campos opcionais de marca e modelo do veículo, pré-preenchidos quando a solicitação parte da ficha de um carro e editáveis; quem ainda não tem veículo marca "Ainda não tenho veículo / pretendo comprar" e envia sem travar (a indicação acompanha a solicitação). Se preencher marca ou modelo, o outro passa a ser exigido. Cidade, tipo de imóvel e prazo já eram obrigatórios e seguem. Limpeza de placas não pede veículo.
- Medição do funil: `lead_cta_click` passa a emitir pageview virtual do funil e o sucesso do envio passa a ser o evento `lead_submit` (mesmo caminho virtual de sucesso), ao lado de `lead_submit_attempt` e `lead_error`. Sem dados pessoais nos eventos.
- Preços e página de parceiros inalterados nesta fase.

## 19/12/2026 — Aviso de recarga em prédio (São Paulo)

- Box "Para carregar em casa" (ficha e comparação) e seções de portáteis/wallbox em `/acessorios` ganham aviso paulista: carregador portátil em tomada comum é para casa unifamiliar, não para garagem de prédio — a IT 41 do Corpo de Bombeiros de SP só admite recarga fixa (modos 3/4) em área interna de edificação, sem tomada de uso geral, adaptador ou extensão.
- Junto ao CTA de instalação do wallbox, a base legal: Lei estadual SP 18.403/2026 assegura ao condômino instalar estação de recarga na vaga privativa, às suas expensas e respeitadas as normas técnicas e de segurança. Fontes oficiais citadas no aviso (Diário Oficial SP e ALESP); escopo limitado a São Paulo, informação geral sem recomendação jurídica individual.
- CTA de instalação junto ao wallbox e selo de afiliado inalterados.

## 17/12/2026 — Textos curtos nos cards e boxes da ficha

- Box IPVA enxuto: veredito único (isenção estimada já diz "confirme na Sefaz", sem status duplicado), motivo e ressalva visíveis ("não é o valor oficial. Confirme na Sefaz"); calendário, exceções, fontes técnicas e leis no expansível "Detalhes e fontes", fechado por padrão. Fundamentação completa segue na Metodologia (`ipva.detail.*`).
- Demais textos medidos encurtados em PT/EN: ressalva Compatível, nota de dimensões (corrigido o typo "desalicerada"), "não vendemos carros", FIPE sem ano anterior/fonte, kit de reparo, nota de potência por motor e notas dos cards de pré-lançamento. Selo de afiliado inalterado.
- Notas dos 149 produtos afiliados com teto de ~180 caracteres (91 reescritas; mediana 206 → 139, maior 416 → 179), mantendo compatibilidade exata e avisos técnicos (V2L não universal, capa não impermeável, rede trifásica); teste novo trava o teto.

## 16/12/2026 — Vendas rotuladas no nível da fonte, fora de linha e Tabela PBEV de dezembro

- Emplacamentos passam a ser rotulados exatamente no nível que a fonte divulga: rankings gerais/BEV somam as versões do modelo e os rankings ABVE de PHEV/HEV/REEV são por família e tecnologia — nenhuma fonte divulga por versão. Card, ficha e ordenação exibem "Família … (todas as versões)" quando esse é o nível do dado, sem duplicar o total da família como se fosse de cada versão.
- Selo de posição/vendas no card apenas com o filtro Mais Vendidos ativo; bloco MERCADO na ficha acima da FIPE (mês, acumulado jan–nov/2026 quando publicado, posição e fonte; sem dado, sem linha) e link para a consulta oficial da Tabela FIPE com o código FIPE ao lado.
- Mais vendidos por propulsão (Geral/BEV/PHEV/HEV/REEV) e ordenação 🏆 Mais vendidos no catálogo, a partir do ranking ABVE de nov/2026.
- Gráfico FIPE mês a mês nas 15 fichas com valor FIPE (série real out–dez/2026; a fonte gratuita libera 3 referências e a série cresce na checagem mensal, sem interpolação).
- 18 modelos confirmados marcados como fora de linha (selo no card e na ficha, contagem do catálogo mantida); prováveis sem anúncio formal não foram marcados.
- Catálogo atualizado para a Tabela PBEV 2026_9_DEZ: 207 veículos, entrada do BYD Atto 2 GL e correções de consumo/autonomia e eficiência. Jaecoo 5 elétrico ficou fora por não ter autonomia publicada nem preço oficial — nada inventado.

## 15/12/2026 — Mínimo de acessórios por modelo até R$ 250 mil

- Todo modelo até R$ 250 mil, independente do powertrain, passa a ter o mínimo de acessórios sob medida quando há produto aprovado: carregador portátil, wallbox, tapete, kit de estepe para quem não tem estepe, capa específica do modelo, capa de chave compatível com o formato da chave e película de tela. Catálogo de afiliados chegou a 149 produtos.
- HEV ganha box só de acessórios sob medida, sem itens de recarga. Tapete do Tiggo 8 ficou só em `/acessorios`, sem pinar na ficha, porque o anúncio não declara PHEV.
- Nenhum kit de estepe foi aprovado: kits "por modelo" sem medida/cubo/carga declarados, ou com diâmetro 8–11% menor que o original, fora da Contran. Decisão: sem kit de estepe por ora, só ficha informativa — 82 das 90 versões declaram estepe/kit com fonte.
- Execução em sessões A–E, cada uma em seu PR, mergeadas e verificadas ao vivo. Resta monitoramento de preço dos itens reprovados por preço, que só vira PR se algum cair a preço defensável.

## 14/12/2026 — Acessórios: regra de dois níveis (Recomendado × Compatível)

- Catálogo de afiliados ganha `nivel` (`recomendado` | `compativel`) e `nivelDesde` (entrada no nível). Recomendado mantém a régua antiga (preço, vendas e reputação comprovados); Compatível exige encaixe exato para o modelo, preço defensável e vendedor sem sinal negativo, com janela de avaliação de 45/90 dias. Produtos atuais são Recomendados, exceto o plugue V2L do Ora 5, Compatível formal.
- Selo de nível junto ao produto na ficha, em `/acessorios` e na comparação; ressalva única por box/seção quando há Compatível, explicando a diferença. Selo de afiliado e CTA de instalação do wallbox inalterados. Na seleção por carro, Recomendado vem antes de Compatível no mesmo slot e há no máximo um Compatível por slot/modelo.
- Contexto exportado do consultor passa a levar `nivel`/`nivelDesde` por produto em `afiliadosPorSlug`, com aviso de linguagem (Compatível nunca é chamado de recomendado/mais vendido). Checagem mensal de preços lista a janela 45/90 dias dos Compatíveis para proposta de destino no mesmo PR.

## 14/12/2026 — Consultor: botões de link rotulados e sem URL crua

- Resposta do consultor com links estruturados não mostra mais a URL crua (com UTM) no corpo quando já existe botão para o destino; botões duplicados para a mesma ficha (UTM diferente) viram um só. O rótulo com o modelo (ex.: "Ficha do MG4 Urban Comfort") vem do servidor.
- Testes de regressão cobrindo rótulos distintos por modelo, dedupe por destino e remoção da URL crua.

## 09/12/2026 — Nomenclatura ORA 5 BEV58 (alteração local)

- Versão antes exibida como “Ora 5” renomeada para “Ora 5 BEV58”, distinguindo seus 204 cv e bateria de 58,3 kWh do BEV45 de 177 cv. Dados técnicos e preços preservados.
- Histórico de preços, identificação de lançamento e proveniência acompanham o nome corrigido. Rota canônica `/carro/gwm-ora-5` preservada no frontend e na geração estática para não quebrar links existentes.
- Teste de regressão adicionado com falha inicial confirmada antes da correção. **120/120 testes direcionados em nove arquivos**, TypeScript, build e scanner de segredos aprovados; proveniência pós-build aprovada (`unchanged`, 1086/2070 campos verificados). Nome, potência, slug e HTML estático conferidos; datas e ordem incidentais do sitemap restauradas, com o mesmo conjunto de URLs.
- Nova execução da suíte completa: **669/673 testes aprovados em 79 arquivos**; quatro falhas em `accessibility.test.tsx`, `SavingsSimulatorIpva.test.tsx` e `AppPartnersCta.test.tsx`, além de erros `EPERM` no encerramento de workers. Execução direcionada aprovada não substitui a aprovação integral. Deploy ainda não verificado.

## 09/12/2026 — ORA 5 BEV45 à venda e revisão comercial do BAO 3 (validação local)

- ORA 5 BEV45 movido de `ANNOUNCED_CARS` para `CAR_DB`: comunicado GWM confirma vendas desde 07/12/2026 por R$ 149.990 e autonomia de 293 km Inmetro. Os 345 km são WLTP. Ficha brasileira consultada diretamente confirma bateria nominal LFP de 45,3 kWh, 177 cv, FWD, dimensões, porta-malas declarado de 362 L e peso em ordem de marcha de 1.556 kg. Recarga AC/DC, consumo homologado, classe e garantias não preenchidos sem evidência.
- BAO 3 permanece fora dos cálculos financeiros, com preço `null` e 427 km atribuídos ao PBEV pela imprensa. Rede autorizada informa pré-venda aberta e preço oficial em breve; nenhuma confirmação localizada de venda regular com tabela oficial. Campo aditivo `presale_status: "open"` atualiza card, ficha React e metadados estáticos, sem promoção automática por data nem oferta em estoque.
- Proveniência e documentação atualizadas; foto oficial existente preservada. Catálogo gerado passa a 206 veículos com preço e um anúncio, com os 205 registros anteriores integralmente preservados. Rotas e slugs mantidos; alterações incidentais de datas/ordem do sitemap restauradas.
- TDD: quatro falhas iniciais confirmaram as condições antigas antes da implementação. Validação final direcionada: **50/50 testes em sete arquivos**, incluindo a antiga URL do anúncio BEV45 resolvendo para a ficha regular com preço e autonomia. TypeScript, build e scanner de segredos aprovados. `node .github/scripts/check-catalog-provenance.mjs` após build aprovado (`unchanged`, **1086/2070** campos verificados). Conferência do HTML gerado das duas fichas aprovada.
- Suíte completa executada antes do cenário adicional de rota: **669/671 testes em 79 arquivos**. Permanecem duas falhas já documentadas: timeout do catálogo em `accessibility.test.tsx` e botão do consultor IA ausente no cenário de limpeza solar em `AppPartnersCta.test.tsx`. Nenhum teste ou limite silenciado/relaxado; não se declara aprovação integral.
- Alterações locais, sem commit, push ou verificação de deploy. Fontes e limites em `docs/catalogo-gwm-ora-bev45-tank400.md` e `docs/catalogo-denza-bao3.md`.

## 03/12/2026 — GWM Tank 400 Hi4-T e anúncio ORA 5 BEV45 (validação local)

- Incluído Tank 400 Hi4-T brasileiro PHEV flex por R$ 389.000: 394 cv combinados, bateria de 37,1 kWh, 71 km elétricos Inmetro e recarga AC/DC de 6,6/50 kW. Consumos urbanos de gasolina/etanol 7,1/4,8 km/l na ficha GWM; 105 km são WLTP. Autonomia total de 568 km explicitamente estimada a partir de 71 + 70 × 7,1, não homologação de alcance combinado.
- ORA 5 BEV45 registrado separadamente como anúncio por R$ 149.990, com 177 cv e bateria de 45,3 kWh. Autonomia Inmetro `null`, sem reutilizar dados do BEV58. Vendas previstas para janeiro/2027, sem inventar dia ou pré-venda. Fora de comparações financeiras e simuladores; preço anunciado pode orientar a descoberta, mas autonomia desconhecida não satisfaz um limite escolhido pelo visitante.
- Cards, ficha, metadados estáticos, contexto do consultor e JSON distinguem preço anunciado, preço desconhecido e autonomia pendente. BAO 3 preservado; anúncios não geram oferta em estoque. Perfil fiscal do Tank registra regeneração documentada, mantendo potência elétrica e tensão pendentes, sem inferir isenção ou usar potência combinada como elétrica.
- Duas fotografias oficiais originais, sem corte ou ampliação, e oito variantes WebP adicionadas. Pipeline e `--check` aprovados com Pillow 12.3.0: 90 fontes e 350 variantes. Comparação automatizada preservou integralmente os 204 registros anteriores, o anúncio BAO 3 e as 88 fontes anteriores de imagens.
- TDD: quatro cenários novos falharam antes da implementação. Validação final direcionada: **141/141 testes em 12 arquivos** aprovados, incluindo catálogo, anúncios, filtros, rotas, contratos públicos, IPVA, proveniência e imagens. TypeScript, build, scanner de segredos e `node .github/scripts/check-catalog-provenance.mjs` após build aprovados (`unchanged`, **1083/2070** campos verificados).
- Suíte completa final em modo serial: **669/672 testes em 79 arquivos**. Restam timeout da auditoria de acessibilidade do catálogo e dois cenários de `AppPartnersCta.test.tsx` sem localizar o botão do consultor IA, categorias de falhas já documentadas anteriormente. Nenhum teste silenciado ou limite relaxado; não se declara aprovação integral.
- HTTP local do artifact: ambas as fichas, JSON e variantes de imagem responderam 200; metadados do BEV45 conferidos com preço anunciado, mês previsto e autonomia pendente. Não equivale a revisão visual completa nem deploy. Fontes e limites em `docs/catalogo-gwm-ora-bev45-tank400.md`.
- Commit e envio à `main` autorizados em 04/12/2026, com as três falhas da suíte completa explicitadas acima. Publicação depende do CI e de verificação da URL canônica; nenhuma validação será contornada.

## 26/11/2026 — Toyota RAV4 S e SX Hybrid (validação local)

- Incluídas as duas versões HEV brasileiras de 2026: S, com referência de R$ 317.190, e SX, R$ 349.290; gasolina, AWD, 239 cv combinados e bateria declarada de 1,1 kWh. Preços indicativos da rede autorizada, pintura sólida e base Brasília, não confirmação de tabela nacional vigente pela fábrica; exceções de proveniência mantidas.
- Conferência direta do PBEV 25/08, página 4: linhas S/SX HYBRID com 16,1 km/L cidade, 13,5 estrada, 1,42 MJ/km e classe B. Não reutilizados 15,3/14,1 das versões Connect. Divergência da coluna de propulsão do regulador, acesso Toyota 403 e consulta da ficha pela indexação, porta-malas SX de 456/489 L e limites de preço documentados em `docs/catalogo-toyota-rav4.md`. Potência combinada identificada explicitamente, sem somar motores ou adotar torque térmico como combinado. Nenhuma regra fiscal alterada.
- Foto de divulgação da rede Toyota Sulpar, original JPEG 1280 × 854 sem corte ou ampliação, compartilhada com ressalva de acabamentos por versão. Pipeline de imagens e `--check` aprovados, Pillow 12.3.0: 88 fontes acima do limiar e 342 variantes; novo original abaixo de 200 kB. Frames serrilhados do configurador e fotos dianteiras com motorista visível não utilizados.
- XSE PHEV de 329 cv permanece fora do catálogo financeiro: consumo de gasolina em sustentação e autonomia total rastreável ainda não confirmados. Não importar números da versão antiga de 306 cv nem afrouxar o contrato dos simuladores. Pendência registrada no roadmap.
- TDD: cinco cenários falharam antes da inclusão. Validação posterior: **59 testes direcionados em seis arquivos**, incluindo card e rotas React, aprovada. A asserção de quantidade de exportações de potência passou a acompanhar os modelos qualificados da base, mantendo todas as verificações individuais Honda. TypeScript, build, scanner e proveniência após build aprovados (`unchanged`, **1068/2050** campos verificados). Catálogo gerado: 204 versões com preço de 41 marcas, mais um anúncio sem preço; 202 registros anteriores e anúncio Bao 3 preservados.
- Suíte completa após `npm ci`: **654/656 testes em 77 arquivos**. Permanecem os dois cenários já registrados anteriormente: timeout da auditoria do catálogo em `accessibility.test.tsx` e botão `/consultor ia/i` não encontrado em `AppPartnersCta.test.tsx`. Nenhum teste silenciado ou limite relaxado; não se declara aprovação integral. Reinstalação travada não alterou dependências; avisos de engine e auditoria npm permanecem pendentes, fora deste cadastro.
- Rechecagem final dos seis arquivos direcionados: tentativa com forks teve erro de inicialização dos workers, sem executar testes. Reexecução com `--pool=threads --maxWorkers=1`: **59/59 aprovados**, sem modificar testes, asserções ou limites.
- HTTP local do artifact: fichas S/SX, comparação direta entre ambas, fotografia e JSON responderam 200; metadados estáticos conferidos com consumo e potência combinada. Conferência React automatizada não equivale a revisão visual completa em navegador ou deploy.
- Estado: integração à `main` e envio ao GitHub autorizados após nova aprovação dos 59 testes direcionados, TypeScript, build, scanner e proveniência. Resultado integral de 654/656 preservado acima; publicação depende do CI e de verificação da URL canônica.

## 25/11/2026 — Potências dos Honda Civic, CR-V e Accord híbridos (validação local)

- Separadas potência elétrica de tração, potência térmica e potência combinada nos três modelos brasileiros. Fontes primárias Honda confirmam respectivamente 184/143 cv no Civic, 184/147 cv no CR-V e 184/146 cv no Accord; escopos e comunicados datados em `docs/catalogo-honda-hybrid-potencias.md`.
- Os 184 cv deixam de aparecer como potência de natureza indefinida. Campo legado preservado com `powerBasis: 'electric_motor'`; CR-V e Accord deixam de acionar os fallbacks indevidos de 118/111 cv derivados do preço. Combinada explicitamente `null`/“Não confirmada”: 207 cv reportados pela imprensa não foram promovidos a confirmação primária. Nenhuma soma dos motores ou potência extra atribuída ao gerador.
- Cards, fichas/modal, comparadores, metadados estáticos, schema e contexto do consultor distinguem os motores. Comparação genérica com bases diferentes não marca vencedor. Painel compacto PT/EN mantém o visual existente; schema omite combinada desconhecida. Export JSON aditivo qualifica `power_cv` com quatro campos opcionais, sem alterar os 199 demais registros, preços, cálculos ou o anúncio sem preço do Bao 3.
- TDD: 11 cenários falharam antes da implementação; validação ampliada com 75 testes direcionados em nove arquivos aprovada, assim como TypeScript, build, scanner e proveniência após build (`unchanged`, 1050/2030 campos verificados). Suíte completa serial: **645/647 testes em 75 arquivos**; permanecem apenas as duas falhas já documentadas: timeout do catálogo em `accessibility.test.tsx` e botão `/consultor ia/i` ausente em `AppPartnersCta.test.tsx`. Nenhum teste ou limite foi silenciado/relaxado; não se declara aprovação integral. Reexecução dos 21 testes de potência/metadados estáticos aprovada após tornar inequívoco o seletor da linha genérica de potência na comparação.
- Navegador: fichas HTTP 200 dos três modelos, dados por motor e ausência de combinada no schema conferidos. Painéis dentro da largura em 1440, 390 e 360 px; auditoria axe-core do novo painel sem violações WCAG A/AA e nenhum erro de execução. Comparação CR-V/Dolphin Mini identifica bases distintas e combinada pendente; overflow decorativo móvel preexistente da ficha não foi alterado.
- Revisão pré-commit: reexecutados e aprovados os 75 testes direcionados, TypeScript, build, scanner e proveniência (`unchanged`, 1050/2030). Resultado integral de 645/647 preservado acima, sem declarar a suíte completa aprovada.
- Estado: commit autorizado na branch `fix/honda-hybrid-power`, com envio da branch ao GitHub. Revisão anterior do Civic preservada sobre a `main` atualizada com Bao 3; sem integração à `main` nem publicação do site nesta etapa. Sem alteração no bot.

## 25/11/2026 — DENZA BAO 3 sem preço divulgado (validação local)

| Item | Detalhe |
|---|---|
| Modelo | BAO 3 brasileiro, DENZA, SUV BEV de 354 cv. Pré-venda prevista para 01/12/2026; preço ainda não anunciado. Sem estimativa de preço, preço zero ou promessa de entrega/estoque. |
| Evidências | Site brasileiro confirma nome, potência e Flash Charging; 86,3 kWh, RWD, 27,5 kgfm e 427 km atribuídos ao PBEV vêm da imprensa. Etiqueta/ficha primária ainda pendentes, explicitamente identificadas na ficha. Não usados 510 cv/AWD da versão global, pico da estação ou dimensões/garantias sem confirmação. Fontes e limites em `docs/catalogo-denza-bao3.md`. |
| Segurança dos cálculos | `AnnouncedCar` exige preço `null` e fica em `ANNOUNCED_CARS`, separado do contrato numérico `Car`/`CAR_DB`. Não entra em TCO, IPVA, simuladores, quiz ou ranking financeiro. Teto de orçamento restritivo exclui anúncios sem preço. Consultor recebe contexto separado com esses limites. |
| Catálogo | Seção de pré-lançamentos com busca/filtros e ficha própria `/carro/denza-bao-3/`; metadados sem `Offer`, preço fictício ou `InStock`. Nenhuma promoção automática por data. JSON aditivo preserva `cars`/`total` e adiciona `announced_cars`/`announced_total`: 202 modelos com preço e 1 anúncio. |
| Foto | Imagem oficial brasileira, JPG original 3000 × 1577, veículo inteiro em três quartos dianteiros; sem corte ou ampliação. Pipeline com Pillow 12.3.0 e `--check` aprovados: 87 originais acima do limiar e 338 variantes no conjunto completo. |
| Validação direcionada | TDD iniciado com falhas antes da implementação. 62 testes direcionados em nove arquivos, TypeScript, build e scanner aprovados. `node .github/scripts/check-catalog-provenance.mjs` após build: `unchanged`, 1040/2030 campos verificados; nove pendências novas documentadas. A primeira suíte completa expôs duas compatibilidades ajustadas: resumo do anúncio sem menção fiscal na home, preservando o contrato de IPVA somente na ficha, e asserção de proveniência ampliada para incluir todos os anúncios sem reduzir os campos exigidos. |
| Suíte completa final | Reexecução serial: 626/628 testes aprovados em 73 arquivos. Permanecem os dois cenários já documentados em 24/11 e 12/11: timeout da auditoria de acessibilidade do catálogo e botão do consultor não encontrado no teste do formulário de limpeza solar. Todos os testes novos, proveniência e visibilidade fiscal passaram. Suíte completa não declarada aprovada; nenhum teste ou limite foi silenciado/relaxado. |
| Navegador | Busca por “Bao3”, navegação à ficha, foto carregada, título sem preço e schema `Car` sem oferta conferidos em Chrome; sem erros de JavaScript ou overflow em 1440, 390 e 360 px. Rota estática do build conferida com hidratação; auditoria axe-core da ficha sem violações WCAG A/AA, com CSP de produção preservada. |
| Estado | Commit autorizado na branch `feat/catalog-denza-bao3`, baseada na `main` que já contém o GS9, com envio da branch ao GitHub. Sem integração à `main` nem publicação do site nesta etapa. |

## 25/11/2026 — Honda Civic Advanced Hybrid (validação local)

- Revisado o modelo brasileiro 2025/2026 a partir da página Honda, catálogo oficial de julho/2025 e comunicado da marca. Preenchidos 184 cv e 32,1 kgfm do motor elétrico, bateria de 1,05 kWh e comprimento de 4.687 mm; sem somar potência térmica/elétrica. O card deixa de usar o fallback de 89 cv estimado pelo preço.
- Mantidos HEV a gasolina, consumo urbano de 18,4 km/L e ausência de tomada; rodoviário de 15,9 km/L, Google, Bose e garantias detalhados na ficha. Cobertura híbrida de 8 anos/160.000 km e geral de 3 anos no catálogo de 2025; ressalva de 6 anos apenas para fabricação a partir de 2026, conforme condições Honda.
- Preço legado de R$ 266.500 e massa de 1.449 kg permanecem com exceções de proveniência. A página e o PDF retornaram 403 direto e foram consultados pela indexação oficial; o comunicado foi acessado diretamente. Preço de lançamento de R$ 265.900 não adotado como vigente. Fontes, datas, limites e crédito da nova foto original Honda em `docs/catalogo-honda-civic.md`.
- Foto oficial JPEG 6000 × 4000, sem corte ou recompressão manual, substituída no mesmo caminho. Pipeline e `--check` com Pillow 12.3.0 aprovados: 87 originais acima do limiar, 338 variantes. JSON regenerado: somente o Civic alterado, 201 demais registros preservados, total de 202 versões. Proveniência após build: `unchanged`, 1047/2020 campos verificados. Metadados estáticos confirmam 184 cv e 1,05 kWh; as quatro variantes estão no build.
- TDD: quatro testes novos falharam antes do ajuste; 80 testes direcionados passaram depois, assim como TypeScript, build e scanner de segredos. Primeira suíte completa: 618/621; duas falhas já conhecidas (acessibilidade do catálogo e botão do consultor) e manifesto lido antes da conclusão do pipeline de imagens. Reexecução final serial após a geração: **619/621 testes em 70 arquivos**, manifesto aprovado; permanecem apenas o timeout do catálogo em `accessibility.test.tsx` e o botão `/consultor ia/i` ausente em `AppPartnersCta.test.tsx`. Suíte completa não declarada aprovada; nenhum teste foi silenciado ou teve limites relaxados.
- Navegador: ficha HTTP 200, foto responsiva carregada, dados/ressalvas visíveis e schema de 184 cv; sem erros de execução. Conteúdo dentro da largura em 1440, 390 e 360 px. Há overflow móvel no brilho decorativo preexistente de 800 px da ficha, reproduzido também no Kwid E-Tech; não foi alterado neste ajuste de dados.
- Revisão pré-commit: 83 testes direcionados em cinco arquivos (incluindo manifesto de imagens), TypeScript, build, scanner e proveniência (`unchanged`, 1047/2020) novamente aprovados. Resultado integral de 619/621 preservado acima, sem declarar a suíte completa aprovada.
- Estado: commit autorizado na branch `fix/catalog-honda-civic`, com envio da branch ao GitHub; sem integração à `main` nem publicação do site nesta etapa. Sem alteração no bot.

## 24/11/2026 — GAC GS9 Ultra (validação local)

| Item | Detalhe |
|---|---|
| Catálogo | Incluído o SUV brasileiro de seis lugares como REEV (PHEV com extensor), com 500 cv, 62,5 kgfm, AWD e bateria declarada de 44,5 kWh; recarga AC 6 / DC 140 kW. |
| Dados e fontes | Autonomia elétrica Inmetro de 114 km, gasolina 10,3 km/L urbano e 0,74 MJ/km. Autonomia total estimada de 732 km identificada como cálculo, não homologação. Dez campos de proveniência registrados; fontes e divergências em `docs/catalogo-gac-gs9.md`. |
| Preço | R$ 379.990 na referência oficial de novembro, campanha 10–30/11/2026 limitada a 20 unidades. Garantias mantidas conforme ficha e tabela de híbridos; divergência no parágrafo comercial documentada. |
| Imagem | Original oficial GAC, WebP 1920 × 1080, sem corte ou recompressão manual. Variantes responsivas e manifestos gerados com Pillow 12.3.0. |
| Artefatos | JSON, sitemap, rota estática `/carro/gac-gs9-ultra/` e métricas regenerados: 202 versões de 41 marcas, incluindo descontinuados. |
| Validação | TDD: teste novo falhou antes do cadastro; 26 testes de integridade aprovados depois. TypeScript, build e scanner de segredos aprovados; `node .github/scripts/check-catalog-provenance.mjs` após build: `unchanged`, 1039/2020 campos verificados. Pipeline de imagens e `--check` aprovados (86 originais acima do limiar, 334 variantes). Sem selo de lançamento: estreia em 18/08/2026 fora da janela editorial de três meses. |
| Regressão completa | 615/617 testes aprovados em 69 arquivos. Falhas nos mesmos dois cenários registrados em 12/11: timeout da auditoria de acessibilidade do catálogo e botão do consultor não encontrado no teste do formulário de limpeza solar. Suíte completa não declarada aprovada; nenhum limite, teste ou asserção foi relaxado. |
| Revisão pré-commit (25/11) | Reexecutados e aprovados os 26 testes de integridade, TypeScript, build, scanner e proveniência (`unchanged`, 1039/2020). Resultado da suíte completa de 24/11 preservado acima, sem declará-la integralmente aprovada. |
| Estado | Commit autorizado na branch `feat/catalog-gac-gs9`, com envio da branch ao GitHub; sem integração à `main` nem publicação do site nesta etapa. |

## 12/11/2026 — Preparação da publicação conjunta do catálogo e Mapa EV

- Revisadas em conjunto as mudanças pendentes: Arcfox T5 sem sufixo não confirmado, foto e proveniência, visualização externa Carregados com ativação explícita, traduções, créditos e instruções públicas. A integração à `main` fica condicionada ao CI aprovado; resultados anteriores de validação local permanecem no histórico.
- Instalação limpa com dependências travadas e Node 22. TypeScript, build com a mesma flag pública de interesse usada na publicação, scanner de segredos, pipeline de imagens e `--check` aprovados. Proveniência após build: `unchanged`, 1029/2010 campos verificados, com pendências documentadas.
- Suíte local mais recente: **614/616 testes**, com as duas falhas intermitentes já registradas no catálogo/acessibilidade e na espera do botão do consultor no teste de formulário. Inicialização explícita das traduções foi experimentada, não resolveu essas falhas e não foi mantida. Nenhum teste, asserção ou limite foi desativado ou ampliado; o resultado local não é declarado aprovado.

## 12/11/2026 — Nome Arcfox T5 sem sufixo não confirmado

- Nome do catálogo e dos lançamentos alterado para **Arcfox T5**, sob BAIC, conforme a página oficial global. O sufixo “Max” citado pela imprensa não foi confirmado em fonte primária; essa distinção permanece documentada, sem mudar preço ou especificações. Menções anteriores neste histórico descrevem as etapas antes da correção.
- Slug e rota gerados passam a `baic-arcfox-t5`; foto original renomeada para `baic-arcfox-t5.webp`, sem alteração de conteúdo. Proveniência e exceções migradas para a nova chave; teste impede manter a entrada antiga. JSON, sitemap e página estática regenerados, sem arquivo ou rota estática antiga no build local. Nenhuma das versões T1 foi renomeada.
- TDD: quatro testes falharam antes da alteração; 28 testes direcionados passaram depois. TypeScript, pipeline de imagens e `--check`, build e scanner aprovados. `node .github/scripts/check-catalog-provenance.mjs` após build: `unchanged`, 1029/2010 campos verificados. Artefatos conferidos para nome, slug, foto, sitemap e ausência da rota antiga.
- Suíte completa: **615/616 testes**, com timeout intermitente já registrado na auditoria de acessibilidade do catálogo. Reexecução isolada de acessibilidade: **4/4 aprovados**, sem mudar o limite ou silenciar testes; a suíte completa desta etapa não é declarada aprovada. Sem commit ou publicação.

## 12/11/2026 — Dimensões globais oficiais do Arcfox T5

- Adotadas no T5 Max as quatro dimensões da página oficial global da Arcfox: 4.690 × 1.936 × 1.650 mm e entre-eixos de 2.845 mm. A ficha identifica a origem global e `docs/catalogo-baic-t5.md` preserva a divergência com os 4.760 mm divulgados pela imprensa brasileira; não se declara homologação nacional dessas medidas. Peso, vão livre e demais campos pendentes permanecem ausentes.
- Proveniência de dimensões registra fonte primária e data de observação, sem inventar data de atualização da página. Testes alterados primeiro falharam com as medidas ausentes; após a inclusão, 28 testes direcionados e a suíte completa de **616/616 testes em 69 arquivos** passaram. TypeScript, build e scanner aprovados; `node .github/scripts/check-catalog-provenance.mjs` após build: `unchanged`, 1029/2010 campos verificados. Sem commit ou publicação.

## 12/11/2026 — BAIC Arcfox T5 Max (validação local)

- Incluído o SUV BEV brasileiro na marca BAIC e nos lançamentos: preço promocional de pré-venda de R$ 219.990, limitado a 50 unidades ou 31/12/2026; 362 km Inmetro divulgados pela imprensa no lançamento, 252 cv, 32,6 kgfm, bateria LFP de 64,8 kWh e DC de até 210 kW. Fontes, limites da oferta e divergências em `docs/catalogo-baic-t5.md`.
- Ficha brasileira e etiqueta individual não localizadas em fonte primária: pendências por campo preservadas no registro de proveniência, sem promover reportagens a evidência oficial. Medidas, massa, bagagem, AC, consumo homologado e garantias não preenchidos por suposição; nenhuma versão REEV global incluída.
- Imagem oficial cedida pela Arcfox à rede Carrera, de perfil e sem pessoas, mantida no WebP original de 1600 × 900 (81.960 bytes). Pipeline de imagens e `--check` aprovados com Pillow 12.3.0; original abaixo do limiar de variantes. Catálogo, sitemap e métricas gerados: 201 versões de 41 marcas.
- TDD do novo modelo: teste falhou antes do cadastro e passou após a inclusão. Validação direcionada de 27 testes, TypeScript, build e scanner aprovados. `node .github/scripts/check-catalog-provenance.mjs` após build: `unchanged`, 1028/2010 campos verificados, com as dez pendências novas documentadas.
- Suíte completa final em execução serial: **615/615 testes em 69 arquivos**. A primeira execução teve a falha intermitente já registrada do botão do consultor no teste do formulário; passou isoladamente e na reexecução completa, sem alteração ou silenciamento do teste. HTTP local confirmou página estática com barra e `index.html`, foto original e JSON; o preview sem barra usa o fallback SPA genérico. Sem commit, push ou publicação.

## 10/11/2026 — DENZA como marca independente no catálogo (validação local)

- Incluídos B5 GL e GS como SUVs PHEV, Z9GT EV e D9 EV na categoria Luxo, sem agrupar a marca à BYD. Somente versões brasileiras com ficha e oferta confirmadas; Z e B3 permanecem fora. Fontes, divergências e imagens oficiais em `docs/catalogo-denza.md` e no registro de proveniência por campo.
- Autonomias elétricas PBEV de 81/74/476/421 km, separadas de NEDC. Autonomia total dos B5 identificada como estimativa calculada; potência oficial em kW convertida para cv. Diferenças GL/GS preservadas e lacunas não preenchidas por suposição: consumo do D9, pico DC do Z9GT, garantia específica da bateria e vão livre estático.
- Preços do configurador oficial: R$ 405 mil / R$ 505 mil / R$ 670 mil / R$ 750 mil. Divergência do B5 GS com os R$ 449 mil ainda citados na imprensa documentada. D9 incluído após cruzar o configurador com entregas/emplacamentos, apesar do texto residual “em breve” na página comercial.
- Gerador das métricas corrigido para atualizar também o bloco inglês que havia ficado com a palavra “marcas”; catálogo passa a 200 versões de 41 marcas. Metadados estáticos deixam de chamar o B5 PHEV de elétrico e distinguem híbridos sem tomada por consumo. Arquivos de catálogo e sitemap gerados, sem edição manual.
- Validação direcionada: 51 testes em cinco arquivos, typecheck, build, scanner de segredos e proveniência após build (`unchanged`, 1028/2000) aprovados. As quatro rotas estáticas e suas imagens responderam HTTP 200 em conferência local. Imagens geradas e conferidas com `--check`, Pillow 12.3.0; 85 originais acima do limiar e 330 variantes no pipeline completo.
- Primeira execução ampliada, com teste de manifesto de imagens conferido separadamente: 605/607 testes aprovados; timeout de acessibilidade do catálogo e botão do consultor não encontrado no teste do formulário de limpeza solar. Reexecução da suíte inteira, sem tarefas pesadas simultâneas: 565/567 testes executados aprovados, as mesmas duas falhas e erro de inicialização do worker de `tcoIpvaProjection.test.ts`. Resultados da árvore local, que também contém outras alterações ainda não publicadas. A suíte completa não está aprovada; nenhum limite foi aumentado e nenhum teste foi silenciado. Integração e deploy dependem do CI.

## 09/11/2026 — Carregados como fonte complementar (local, não publicada)

- Alternância entre a base local do Mapa EV e o iframe oficial Carregados. Conteúdo externo só é criado após clique explícito em carregar, com aviso/link de privacidade; ao voltar, o iframe é removido e filtros/seleção locais permanecem preservados. Link direto disponível independentemente do carregamento externo. Nenhum dado de carro, localização do visitante ou filtro local é repassado pela integração.
- Referência de mercado consultada em 09/11/2026: 12.775 estações, incluindo 9.900 públicas/públicas rápidas, com fonte/data visíveis e sem atualização automática. O total diferente divulgado pela página de incorporação não foi tratado como equivalente. Indicadores e mapa externo não são somados aos 1.787 registros locais nem alimentam o planejador.
- API pública Carregados omite coordenadas; termos gerais exigem autorização escrita para extração automatizada. Não foi importada base de estações, feito coletor em massa ou atribuído ao conteúdo externo qualquer licença OCM/OSM/do projeto. CSP libera apenas o caminho oficial de iframe; sandbox sem formulários/navegação superior, sem geolocalização, câmera ou microfone. Sem dependências adicionais, commit ou publicação.
- Validação direcionada: 25 testes em três arquivos aprovados, incluindo acessibilidade do painel inicial, tradução, foco, ativação, alternativa em erro, preservação da seleção e contrato CSP. Typecheck, build, scanner e proveniência após build aprovados (`unchanged`, 989/1960). Conferência real em navegador: nenhuma conexão Carregados antes do clique explícito; iframe oficial HTTP 200 e mapa renderizado, sem overflow em 390 × 844 e 360 × 640. Ao voltar, iframe removido e seleção local preservada; os 1.787 registros locais, teclado/toque e home sem detalhes fiscais continuam conferidos.
- Suíte completa final: **604/604 testes aprovados em 67 arquivos**, incluindo a auditoria de acessibilidade do catálogo que havia apresentado timeout em etapas anteriores. Nenhum teste foi silenciado ou teve seu limite aumentado. Sem commit, push ou publicação nesta etapa.

## 09/11/2026 — Fontes de novembro do Mapa EV (local, não publicada)

- Consultadas individualmente as 100 fichas listadas no catálogo público brasileiro OCM: 94 adicionais ao conjunto anterior, total local de 1.391 registros com fonte. Licenças por fornecedor, coordenadas, acesso e características elétricas validadas na importação. O arquivo é explicitamente uma amostra recente, não uma base nacional completa; data de consulta não foi usada como data de atualização/instalação.
- Fonte histórica de abril e consulta de novembro identificadas separadamente no mapa. Campos de município/UF ausentes não são inferidos. API nacional preparada com chave somente no processo de importação, paginação validada e término confirmado; sem chave configurada, aborta antes da rede. Nenhuma credencial no frontend ou nos arquivos gerados; sincronização nacional OCM ainda pendente.
- Extrator offline para o PBF Geofabrik de novembro, com checksum fixo, seleção em duas passagens e apenas campos públicos necessários. Transferência concluída, MD5 conferido e cabeçalho de 08/11/2026 preservado: 407 elementos encontrados, 396 aceitos e 11 excluídos por acesso privado ou proibição de automóveis. São 363 posições de nós preservadas e 33 centros de áreas marcados como aproximações. A base combinada tem 1.787 registros, não endereços únicos confirmados; 604 candidatos DC após filtros de rota, somente dois do OSM. Licenças ODbL/CC BY/CC0 mantidas separadas da BY-NC do projeto. Nenhum PBF no repositório ou no navegador. Sem commit ou publicação.
- Typecheck, build, scanner e proveniência após build aprovados (`unchanged`, 989/1960); dois testes Python do extrator passaram. Navegador confirmou os 1.787 registros enquadrados, sem consultas a APIs de estações na abertura, créditos/datas de ambas as fontes e aviso dos centros OSM aproximados. Seleção, teclado e toque preservados, sem overflow em 390 × 844 e 360 × 640; home sem detalhes fiscais. Chunk dos snapshots com aproximadamente 1,30 MB, 145 kB gzip; aviso de bundle grande mantido.
- Validação direcionada final: 97 testes em 11 arquivos aprovados, incluindo os snapshots reais, mapa, importação, privacidade/licenças, datas e geometria de rota.
- Suíte completa final: 597/598 testes aprovados, em 66 arquivos; única falha é o timeout já conhecido de 120 s na auditoria de acessibilidade do catálogo. Teste não alterado nem silenciado; suíte completa não declarada aprovada. Sem commit, push ou publicação.

## 09/11/2026 — Ampliação aberta do Mapa EV (local, não publicada)

- Importados 1.291 dos 1.298 registros brasileiros do export oficial OCM de 22/04/2026, com revisão fixa e licenças por fornecedor (CC BY 4.0/CC0). A união com a amostra anterior tem 1.297 registros, sem repetir a ficha Copel. São 481 AC, 553 DC, 223 mistos e 40 sem tipo informado; 559 registros do export continuam sem UF reconhecida. Nenhum campo foi preenchido por geocodificação ou suposição de potência.
- Modelo de local/conexões separado do contrato DC do planejador. O mapa inclui dados elétricos incompletos e filtros de tipo, acesso e potência; não transforma conectores em locais adicionais. Data de importação não substitui data do export nem atualização declarada na ficha. Todos os pontos permanecem aproximados; 159 legados seguem em revisão, sem uso em rotas.
- O planejador local tem 530 candidatos DC após critérios de potência/conector na mesma conexão, evidência, acesso, indisponibilidade e idade declarada dos dados. Isso não comprova operação ou posição física. Resultados OCM/OSM passam pela conversão restrita; fornecedores OCM sem licença reconhecível são excluídos.
- Coleta nacional OSM falhou por timeout; diagnóstico em outra instância retornou HTTP 504. Não foi criado snapshot vazio nem declarada cobertura OSM obtida. Busca por área ampliada para AC/DC e dados incompletos, preservando resultados anteriores inclusive no sucesso vazio de outra região. Licença ODbL e fonte permanecem identificadas nos resultados OSM.
- Conferência de produção local: 1.297 registros representados por grupos enquadrados, zero consultas a APIs de estações na abertura; popups reais AC/DC e potência não informada, fonte, licença e data declarada, teclado e toque funcionando. Agrupamentos não encadeiam o país inteiro e contagens de quatro dígitos cabem nos alvos. Dados públicos selecionados, sem identidades, contatos, comentários ou mídia dos contribuidores; nenhuma dependência adicional.
- Validação: 85 testes direcionados aprovados; reexecução final sem o arquivo de acessibilidade, 582/582 em 63 arquivos. Suíte completa desta etapa: 585/586, com o timeout já conhecido de 120 s na auditoria do catálogo; teste não alterado e suíte completa não declarada aprovada. Typecheck, build, scanner e proveniência (`unchanged`, 989/1960) passaram. Chunk compartilhado dos modais com o snapshot: aproximadamente 1 MB, 118 kB gzip; aviso de bundle grande preservado. Sem commit ou publicação.

## 09/11/2026 — Legibilidade dos pontos do Mapa EV (local, não publicada)

- Pinos com raio, contorno branco/escuro, sombra e alvo de toque de 44 × 48 px; seleção destacada com nome, potência informada e precisão. Marcadores não usam cor para sugerir disponibilidade. Registros não verificados usam `?` e não exibem alegações elétricas em rótulos.
- Pontos próximos se agrupam por distância na tela e exibem contagem; clicar aproxima o grupo. Enquadramento inicial e botão “Ver todas” respeitam os filtros, sem consulta externa nem alteração das coordenadas originais. Nenhuma dependência adicional.
- Avisos expansíveis e controles compactos liberam área do mapa; limites da cobertura e qualidade das posições continuam explícitos. Controles roláveis em telas baixas e popup com dimensões adaptadas ao mapa.
- Conferência no build de produção: sete estações representadas por pinos/grupos na abertura, todos enquadrados; alvo mínimo de 44 px; seleção, agrupamento, Enter, Espaço e toque validados. Sem overflow em 390 × 844 ou 360 × 640 com aviso expandido. Os 17 testes direcionados de mapa/marcadores, typecheck, build, scanner e proveniência (`unchanged`, 989/1960) passaram. Suíte completa: 566/567; único caso pendente é o timeout de 120 s na auditoria de acessibilidade do catálogo, já registrado em etapas anteriores, sem falha de asserção do mapa. Sem commit ou publicação.

## 09/11/2026 — Revisão de localizações do Mapa EV (local, não publicada)

- Correção após teste local: a primeira versão abria sem pinos e dependia de um serviço externo indisponível. Incluídas sete estações com fichas individuais consultadas no Open Charge Map, nas cinco regiões, com coordenadas publicadas, créditos/licenças e precisão aproximada. Cobertura parcial, sem verificação física ou disponibilidade em tempo real.
- Seletor para centralizar e abrir o popup; erro HTTP/rede e timeout separados de resultado vazio; falhas preservam base local e resultados anteriores. A base rastreável também entra nas sugestões de rota. Consultas mais recentes substituem o mesmo registro de fonte sem duplicá-lo por mudança de posição.
- Conferência da correção no build de produção: sete pinos com zero chamadas externas na abertura; popups reais OCM-513710 e OCM-191634 no desktop/mobile; HTTP 502 real e falha de rede controlada sem apagar os pontos. A busca Overpass continua sem retorno bem-sucedido confirmado neste ambiente. Suíte completa 558/558 em execução serial, 57 testes direcionados, typecheck, build e scanner aprovados; proveniência `unchanged`, 989/1960. Uma execução anterior teve timeout de acessibilidade do catálogo, resolvido na reexecução serial, sem alterar esse teste. Sem commit ou publicação.

- 159 registros legados sem evidência individual classificados como não verificados: ocultos por padrão, disponíveis apenas para revisão e excluídos das sugestões de rota, inclusive na falha das APIs. Nenhuma posição foi promovida a confirmada ou deslocada para o centro de um estabelecimento.
- Busca OSM por área com URL, ID estável, data de consulta e precisão aproximada; consultas não equivalem a inspeção física. OSM/OCM não presumem potência ou conector ausentes; rotas preservam a evidência e links aproximados usam busca, não destino exato.
- Camada de ruas OSM sem chave substitui tiles CARTO que exibiram exigência de chave no navegador. Popups usam texto seguro para dados externos; filtros e contagens distinguem precisão e revisão, sem apresentar características legadas como fatos.
- Metodologia, fontes amostrais e limites em `docs/mapa-ev-localizacoes.md`. Validação: suíte completa 549/549, 48 testes direcionados, typecheck, build e scanner aprovados; proveniência após build `unchanged`, 989/1960. Comportamento desktop/mobile conferido com resposta controlada e falha real Overpass (timeout/502; consulta direta 406). Retorno real de estações e auditoria física completa permanecem pendentes. Sem commit ou publicação.

## 07/11/2026 — Progressão anual de IPVA no TCO

- Projeção anual opcional de continuidade do benefício para modelos com enquadramento estimado nos dados de SP/2026. Usa o calendário legal por exercício (2026: 0%; 2027: 1%; 2028: 2%; 2029: 3%; desde 2030: 4%) e a base depreciada de cada ano, sem repetir a isenção inicial no horizonte inteiro.
- O resolvedor fiscal estrito permanece inalterado: teto futuro ausente continua sem confirmação. Projeções são registradas separadamente e marcadas com `*`; totais, economia, custo/km e resultado líquido dependentes delas são condicionais. A opção pode ser desligada para manter o TCO parcial. Dados técnicos pendentes, modelos acima do teto de referência e UFs não auditadas não recebem benefício presumido.
- Tabela e PNG mostram alíquota e valor por exercício e seguem a mesma opção selecionada. Fontes, metodologia e orientação do consultor distinguem cálculo estrito de hipótese de continuidade. Detalhes fiscais continuam fora dos cards/home e da aba mensal.
- Validação para publicação: suíte completa 533/533 e 124 testes direcionados aprovados; typecheck, build e scanner aprovados. Proveniência após build: `unchanged`, 989/1960. O timeout intermitente de acessibilidade registrado durante a revisão não ocorreu nesta execução. Publicação acompanhada pelo CI/deploy.

## 06/11/2026 — Revisão técnica dos híbridos e IPVA pendente

- Triagem dos 74 híbridos e revisão documental dos 16 flex além do Corolla. Evidências brasileiras, escopo de versão, páginas dos manuais e lacunas em [`docs/ipva-sp-2026.md`](docs/ipva-sp-2026.md) e `src/constants/taxProfiles.ts`. Pelo preço cadastrado: 8 com isenção SP 2026 estimada, 3 acima do teto e 5 com evidência técnica pendente. Não representa concessão individual nem auditoria concluída das outras UFs.
- Corolla sedã/Cross, Yaris Cross, H6 PHEV19, H7 e CS55 passam a usar os dados elétricos comprovados; H6 PHEV35, GT e Tank 300 mantêm o impedimento do teto estimado. Song Pro GL/GS aguardam tensão; Atto 2 GS aguarda potência elétrica e tensão; HEV ONE/HEV2 aguardam fonte inequívoca de potência, pois o manual Flex MY27 troca as unidades na tabela. O combustível do Wey 07 foi preenchido como gasolina conforme manual oficial, p. 366.
- Pendências técnicas e tetos futuros ausentes deixam alíquota/valor indeterminados: não equivalem a inelegibilidade nem a cobrança de 4%. Fichas exibem fontes e aplicação da evidência. TCO e PNG preservam exercícios calculáveis e excluem IPVA dos dois lados somente nos anos pendentes, com totais/economia explicitamente parciais. A comparação com o teto preserva centavos, sem arredondar uma base acima do limite para dentro da isenção. Consultor recebe a mesma avaliação por modelo. Home, cards e aba mensal continuam sem detalhes fiscais.
- Validação para publicação em 07/11/2026: suíte completa 486/486 e 98 testes direcionados aprovados; typecheck, build e scanner aprovados. Proveniência após build: `unchanged`, 989/1960 (os campos fiscais têm evidência/testes próprios, fora do schema legado). O timeout intermitente de acessibilidade registrado na revisão anterior não ocorreu nesta execução. Publicação acompanhada pelo CI/deploy.

## 06/11/2026 — IPVA SP por modelo e exercício (versão publicada antes da revisão técnica)

- Motor único para ficha modal, página do veículo e TCO. Referência explícita 2026; UF compartilhada entre seletores dessas telas. Regras conforme [Lei 13.296/2008](https://www.al.sp.gov.br/repositorio/legislacao/lei/2008/lei-13296-23.12.2008.html), [Lei 18.065/2024](https://www.al.sp.gov.br/repositorio/legislacao/lei/2024/lei-18065-18.12.2024.html), [Portaria SRE 94/2024](https://legislacao.fazenda.sp.gov.br/Paginas/Portaria-SRE-94-de-2024.aspx) e [SIPET](https://www3.fazenda.sp.gov.br/SIPET/ServicosInstrucao/Instrucao/321).
- Exibição restrita ao TCO e à ficha aberta ao selecionar o veículo. Cards e página inicial não exibem textos fiscais nem seletor de UF; a aba mensal/anual mantém apenas o estado para preços de energia e combustível, sem detalhes de IPVA. Cálculos e avisos fiscais preservados nas fichas e no TCO.
- SP: classe geral 4%; caminhão 1,5%; ônibus/micro-ônibus e cabine simples 2%. Categoria comercial não presume classificação fiscal. Benefício híbrido exige etanol/flex, ≥40 kW elétricos, ≥150 V, recuperação de energia e teto anual. Potência combinada e capacidade de bateria não substituem evidência técnica; os campos ainda ausentes não foram inventados para conceder isenção.
- Teto 2026 de referência R$ 261.154,45; calendário legal dos elegíveis separado dos anos de posse. Tetos futuros não são repetidos: cenários sem benefício quando não há confirmação. Preço/depreciação não substituem valor fiscal; benefícios pessoais, municipais e descontos por pagamento não entram automaticamente. Condições, fontes e pendências explícitas nas telas e na exportação do TCO.
- Removida a tabela numérica antiga sem prova de elegibilidade. Demais UFs ficam indisponíveis até auditoria; TCO nesses casos exclui IPVA de ambos os lados, usa “—” em vez de imposto zero e identifica totais/economia como parciais. Isso não representa auditoria concluída das 27 UFs. Consultor recebe o mesmo escopo e não presume isenção por propulsão.
- Validação para publicação: 67 testes específicos aprovados, incluindo navegação home → ficha e ausência de IPVA na aba mensal/anual. Instalação limpa com dependências travadas e Node 22: suíte completa 462/463; único caso pendente é o timeout já conhecido da auditoria de acessibilidade do catálogo. Typecheck, build e scanner aprovados; proveniência `unchanged` (989/1960). Publicação acompanhada pelo CI/deploy.

## 06/11/2026 — DFM Box Urban e Vigo Urban Plus

- Corrigido o Box anterior com dados da [ficha brasileira preliminar da rede DFM](https://dfm.grupoleauto.com.br/fichas/dfm-box-urban-ficha-tecnica.pdf); adicionado o [Vigo Urban Plus](https://dfm.grupoleauto.com.br/fichas/dfm-vigo-urban-plus-ficha-tecnica.pdf). Ambos trazem aviso de pré-venda prevista e preços de referência sujeitos a confirmação, conforme páginas de [Box](https://dfm.grupoleauto.com.br/modelos/box) e [Vigo](https://dfm.grupoleauto.com.br/modelos/vigo). Outras versões não foram presumidas.
- Foto do Vigo de [material da rede DFM](https://dfm.grupoleauto.com.br/assets/dfm-vigo-oficial.webp). Proveniência registra as fichas de concessionária e mantém os campos pendentes de verificação primária; consumo homologado não foi inventado. Pipeline de imagens e `--check`, build, scanner, typecheck e testes específicos aprovados. Proveniência: `unchanged`, 989/1960 campos verificados; suíte completa: 410/412, com as falhas locais já registradas em parceiros e acessibilidade.

## 04/11/2026 — Novo Omoda E5 Elite e Prestige

- Equipamentos detalhados e capacidade de bagagem declarada pela fabricante adicionados. A [ficha oficial](https://cms.omodajaecoo.com.br/manual/pdf/Ficha_Tecnica_Completa_Novo_OMODA_E5.pdf) confirma os pesos de 1.660 e 1.742 kg, as dimensões exatas e os 372 L de bagagem. O volume não é identificado como VDA sem confirmação do método.
- Duas versões BEV adicionadas separadamente dos Omoda 5 SHS-H e do E5 anterior. Preços promocionais e detalhes por versão conforme [Guru dos Carros](https://gurudoscarros.com.br/2026/11/04/novo-omoda-e5-chega-por-r-149-990-no-lote-inicial-e-tera-duas-versoes/); especificações gerais e imagem do novo modelo conforme [Omoda & Jaecoo](https://omodajaecoo.com.br/noticias/novo-omoda-e5-e-apresentado-no-festival-interlagos-com-design-renovado-e-maior-potencia). Preços e autonomias aguardam revisão de proveniência por versão.
- Elite usa a imagem oficial azul do novo modelo; Prestige usa [foto oficial branca com teto preto](https://www.omodajaecoo.com.br/images/novo-omoda-e5/banner-faixa-10-exterior-1.jpg), combinação identificada na ficha como exclusiva dessa versão. Pipeline de imagens e `--check` aprovados. Verificação de proveniência: parcial, com lacunas por confirmar. Build, scanner e typecheck aprovados; suíte completa com duas falhas já registradas em parceiros e acessibilidade.

## 31/10/2026 — BAIC Arcfox T1 Pro e Max

- Equipamentos revisados com [Quatro Rodas](https://quatrorodas.abril.com.br/carros-eletricos/baic-arcfox-t1-custa-r129-900-com-item-de-carro-de-luxo-contra-byd-dolphin-e-geely-ex2/): câmera com visão do chassi, EZT e conectividade nas duas versões; ADAS e carregador por indução opcional na Max. Estacionamento automático e detalhes de ventilação e memória dos bancos aguardam esclarecimento devido a divergências entre fontes.
- Catálogo separado nas duas versões brasileiras, com preço promocional da Pro e especificações de lançamento conforme [Motor1](https://motor1.uol.com.br/news/813779/baic-arcfox-t1-preco-brasil/) e [CNN Brasil](https://www.cnnbrasil.com.br/auto/baic-arcfox-t1-chega-a-partir-de-r-130-mil-contra-dolphin-ex2-e-aion-ut/). Dimensões e capacidade de bagagem consultadas na [Arcfox global](https://www.arcfoxglobal.com/models/55). Dados antigos sem confirmação foram removidos.
- Proveniência anterior substituída por registros sem verificação até confirmação das fontes primárias brasileiras e da data de atualização da ficha global. A imagem existente permanece compartilhada: fotos oficiais identificadas por versão brasileira ainda precisam de confirmação.
- Verificação: testes, typecheck e build com scanner de segredos; verificação de proveniência permanece parcial.

## 23/10/2026 — MG IM6: preços oficiais e imagens distintas por versão

- Signature: **R$ 368.990**; Performance Signature: **R$ 439.990**, confirmados em [MG Motor Brasil — ofertas IM6](https://mgmotoroficial.com.br/oferta/im6). Removidos os avisos de preços provisórios do catálogo e atualizada a proveniência dos dois preços.
- Signature mantém a imagem branca `mg-im6.jpg`; Performance passa a usar `mg-im6-performance.webp`, fotografia oficial cinza frente 3/4 de [MG Motor Brasil](https://mgmotoroficial.com.br/imagens/im6/im6-performance-frente.webp) (1920 × 1182). Recortes do configurador brasileiro descartados por bordas serrilhadas; original preservado e quatro variantes WebP geradas pelo pipeline.
- Verificação: `npx tsc --noEmit`, pipeline de imagens `--check`, build e scanner de segredos aprovados. `npm run test:run`: 406/408, com falhas em `AppPartnersCta` (tradução/botão do consultor) e `accessibility` (timeout), já registradas na entrada anterior. `node .github/scripts/check-catalog-provenance.mjs`: `partial`, 1001/1920 campos verificados; lacunas restantes não foram mascaradas.

## 22/10/2026 — MG IM6 Signature e Performance Signature (192 veículos; preços provisórios)

| Área | Mudança pública |
|---|---|
| Catálogo | IM6 Signature (SUV elétrico premium, estreia da divisão IM no Brasil: RWD 295 cv / 45,9 kgfm, LFP 75 kWh 400 V, 348 km Inmetro / 450 WLTP, 6,4 s, DC 153 kW) e IM6 Performance Signature (AWD 752 cv / 81,7 kgfm, NMC 100 kWh 800 V SiC, 400 km Inmetro / 505 WLTP, 3,5 s, 18 min 10–80%, DC 396 kW, pneumática aro 21). Comuns: 4904/1988/1669/2950, 665 L + frunk 32 L, eixo traseiro esterçante 12°, tela 26,3" + 10,5", 20 alto-falantes, 7 airbags, 5★ Euro NCAP. **Preços PROVISÓRIOS (TODO): tabela oficial prevista para 22/10/2026** — substituir por `constants.ts` + teste + provenance quando divulgada. Peso, vão livre, recarga AC e consumo (MJ/km fora da tabela PBEV vigente) omitidos como fail-closed. |
| Verificação | Specs via ficha MG Motor Brasil à imprensa (motor1.uol 16/10, UOL 20/10, antihype 19/10); potência DC não divulgada no Brasil — 153/396 kW de mgmotor.com.au/vehicles/im6 (oficial). Foto: render oficial de estúdio do configurador MG Motor Australia (white 3/4 dianteiro, 2950×2074) → `mg-im6.jpg` (81 kB, abaixo do limiar de 200 kB — servida sem variantes webp, como `zeekr-001.webp` nas duas versões do 001). `tsc` limpo, pipeline `--check` (80 fontes), build Vite (192 páginas `/carro/`), scanner de segredos e proveniência (999/1920, `partial` — price/consumption `unverified` + weight pendente nas 2 entradas) aprovados. `test:run` 406/408 — mesmas 2 falhas pré-existentes de ambiente da entrada de 13/10 (sem esta mudança). |



| Área | Mudança pública |
|---|---|
| Catálogo | S08 Premium (R$ 259.900, 7 lugares, 1.5T + elétrico, 339 cv / 52 kgfm; bateria LFP 18,4 kWh, 62 km elétricos Inmetro / combinada 1.200 km; 11,5 km/l gasolina e 28,7 km/l-e PBEV, PBE A; AC 6,6/DC 40 kW (30–80% em 18 min); garantia 7 anos, bateria 8; 4810/1930/1705/2820, vão livre 180, 1998 kg, 658 L). Sem MJ (fail-closed, fora da tabela 25_AGO). Foto oficial frente 3/4 da galeria jetourbr.com (1920px). 62 km via imprensa de lançamento citando Inmetro (página + ficha trazem só o combinado) — confirmar na próxima tabela PBEV. |
| Verificação | Pinos de teste Jetour estendidos, pipeline `--check` (80 fontes, 310 variantes), `tsc` limpo, build Vite (190 páginas `/carro/`), scanner de segredos e proveniência (987/1900) aprovados. `test:run` 404/407 — 2 falhas pré-existentes de ambiente reproduzidas sem esta mudança (i18n não inicializa: `AppPartnersCta` + timeout do axe). |

## 09/10/2026 · Reajuste Geely EX2 (tabela PF) + redirect Brasil

| Área | Mudança pública |
|---|---|
| Catálogo | EX2 Pro R$ 123.800 → **124.600** e EX2 Max R$ 136.800 → **137.800** (tabela PF à vista, reajuste out/2026 da Geely Brasil, válido até 31/10/2026; confirmado pela matéria Autoesporte 05/10/2026). Snapshots `2026-10` anexados (sem badge de variação, delta nulo). |
| Link fabricante | `BRAND_URLS[Geely]`: `global.geely.com` → `https://www.geelybrasil.com.br` — botão "Ver no fabricante" do EX2 Pro/Max (sem `url` próprio) agora abre o site Brasil com UTM `guiapbev`. |
| Verificação | `test:run` 406/406, `tsc` limpo, build Vite (189 páginas `/carro/`, títulos com R$ 124.600/137.800), scanner de segredos e proveniência (978/1890) aprovados. |

## 07/10/2026 · Haval H7 PHEV GWM (189 veículos)

| Área | Mudança pública |
|---|---|
| Catálogo | Haval H7 PHEV Flex Hi4 AWD (R$ 261.000, 5 lugares, 1.5T + elétricos, 370 cv / 77,5 kgfm; bateria LFP 27,5 kWh, 92 km Inmetro / 130 km WLTP, 11,9/10,1 km/l gasolina e 7,7/6,9 etanol, AC 6,6/DC 41 kW + V2L, combinada derivada 747 km; 6 airbags, ADAS 2+, 540°, 15,6" + HUD 9", 19"; 4800/1950/1843/2738 — entre-eixos da ficha, não 2,80 da imprensa; 2170 kg, 586 L). Sem MJ (fail-closed). Foto galeria oficial frente 3/4 (1000px, abaixo do preferido; 360-viewer com halos e ação com motorista rejeitados). Selo Novo (lançamento 07/10). |
| Verificação | Pipeline `--check`, `tsc` limpo, build Vite (189 páginas), scanner de segredos e proveniência (976/1890) aprovados. |

## 06/10/2026 · Zeekr: 7X Premium, X Flagship e 001 Flagship (188 veículos)
| Área | Mudança pública |
|---|---|
| Catálogo | Renomeação explícita: `Zeekr X`→`X Premium`, `7X`→`7X Flagship` (slugs antigos quebram, sem redirect; sitemap regenerado). Novos: 7X Premium (R$ 378.000, 421 cv RWD, 491 km PBEV, 100 kWh, 2340 kg), X Flagship (R$ 338.000, 428 cv AWD, 304 km, AC 22/DC 150, 1960 kg) e 001 Flagship (R$ 542.000, 544 cv AWD, 426 km, ar + 22" forjadas). Correções no X Premium: tração RWD, torque 35 (343 Nm, ficha) e preço 272→298 mil (página oficial). Sem selo Novo (lançamentos fora da janela de 3 meses). Fotos oficiais distintas por versão (datocms/zeekrlife). |
| Verificação | Pins de teste e `priceHistory` renomeados, pipeline `--check` (80 fontes, 310 variantes), `tsc` limpo, build Vite (188 páginas), scanner de segredos e proveniência (966/1880) aprovados. |
| Correção 07/10 | 001 Flagship passa a reutilizar a foto do Premium (`zeekr-001.webp`; configurador global com placa "X" descartado); 7X Premium troca o preto-gêmeo do Flagship pelo verde frente 3/4 da galeria oficial (diferenciação por cor). |

## 06/10/2026 · Tiggo 9 PHEV CAOA Chery (185 veículos)

| Área | Mudança pública |
|---|---|
| Catálogo | Tiggo 9 PHEV (R$ 299.990, 7 lugares AWD, 1.5T + 3 elétricos, 428 cv / 59,2 kgfm — arbitrado 428 × 340 da NAZ pela ficha oficial; bateria CATL 34,5 kWh, 108 km elétricos PBEV, 28/25,3 km/l, AC 6,6/DC 71 kW + V2L, combinada declarada 1.200 km; 10 airbags, 15,6" + HUD; 4810/1925/1741/2800, 2255 kg, 448 L). Sem MJ (fail-closed). Foto MotorShow frente 3/4 (2560px; perfis laterais do site e foto com motorista rejeitados). Selo Novo (lançamento 05/10). |
| Verificação | Invariante `combinedRangeKm` exigido para PHEV coberto (1200 declarados), pipeline `--check`, `tsc` limpo, build Vite (185 páginas), scanner de segredos e proveniência (938/1850) aprovados. |

## 02/10/2026 · Leapmotor B10 REEV Ultra-Híbrido (184 veículos)

| Área | Mudança pública |
|---|---|
| Catálogo | B10 REEV (R$ 179.990 lançamento, 218 cv RWD, bateria LFP 18,8 kWh, 900 km WLTP combinados, AC 6,6/DC 46 kW) — 13,5/12,3 km/l e 68 km elétricos PBEV (Quatro Rodas/Autoesporte); sem linha na tabela 25_AGO (só B10 BEV), sem MJ e sem peso — fail-closed. Foto Divulgação (CNN, frente 3/4, 1584px). Selo Novo (lançamento 28/09). |
| Verificação | Pipeline `--check`, `tsc` limpo, build Vite (184 páginas), scanner de segredos e proveniência (928/1840) aprovados. |

## 02/10/2026 · Foto oficial Yaris Cross Hybrid (XRE/XRX)

| Área | Mudança pública |
|---|---|
| Foto | Referência quebrada `toyota-yaris-single.jpg` preenchida com foto oficial Toyota Comunica (release versão XR, 01/2026): estúdio frente 3/4, carro único, 1 foto para as 2 versões (só diferem em equipamentos). Catálogo oficial Toyota (PDF) descartado (só vista top-down e close-up de grade); foto dupla do release de lançamento descartada. Sem mudança em `CAR_DB`/`cars.json` (path já apontava o filename). |
| Verificação | Pipeline `generate-car-images.py` + `--check` (76 fontes, 294 variantes), `tsc` limpo, build Vite (183 páginas), scanner de segredos aprovado. |

## 01/10/2026 · Manutenção mensal de outubro: ANEEL out/2026 e PBEV 25_AGO

| Área | Mudança pública |
|---|---|
| ANEEL | PR #31 mesclado (10 UFs: AC, CE, ES, MA, PB, RO, SC, SE, SP e TO) — valores reproduzidos localmente via `update-aneel-tariffs.mjs` antes do merge; referência passa a `out de 2026`. |
| PBEV | Tabela `2026_25_AGO.pdf` comparada integralmente com o catálogo (linhas FF de arbitragem BYD + 19 pinos VE + e-Vitara 4WD): nenhum número do catálogo precisou mudar. Referência promovida em `catalogEvidence.ts`, proveniência (`verifiedAt` 2026-10-01) e testes vivos. Linha nova `SONG PLUS PREM DM (MY27)` (12,0/0,72/83) sem entrada no catálogo — só watch, sem inferência. Sem homologações novas de Jaecoo 5, Box, Arcfox ou Denza na tabela. |
| Watchlist | Denza Z9S e células CATL descartados (sem contexto comercial BR confirmado, fail-closed). |
| Verificação | `tsc` limpo, build Vite (183 páginas), scanner de segredos e proveniência aprovados. |

## 01/10/2026 · Fotos oficiais Jaecoo 5, DFM Box E2 e BAIC Arcfox T1 (183 veículos)

| Área | Mudança pública |
|---|---|
| Fotos | 4 referências quebradas do lote `f250fd4`/`45672e6` preenchidas com foto oficial: Jaecoo 5 Comfort/Prestige (1 foto por modelo, CMS oficial `cms.omodajaecoo.com.br`, 1752px, frente 3/4 estúdio), DFM Box E2 (distribuidor oficial Dongfeng Egito, 1920px, frente 3/4 estúdio) e Arcfox T1 (cutout oficial do distribuidor Arcfox NZ, 1537px, perfil lateral com fundo transparente — mesmo estilo dos cutouts Jaecoo 7). Arcfox: foto inicial de estúdio preto da brochura oficial AR (5501px) descartada por renderizar pequena no card (`object-contain` + moldura 1,48 vs 16:9 das irmãs); varredura completa da brochura (18 páginas) sem outra frente 3/4 apertada — candidatas lifestyle/interior/detalhe rejeitadas pelo padrão. Extensão ajustada ao formato original em `CAR_DB` e `cars.json`. |
| Marcas | `BRAND_URLS` ganha DFM (`dongfeng-global.com`) e BAIC (`baicglobal.com`) — 40 marcas; métricas EN do README sincronizadas (183/40). |
| Novidade | Jaecoo 5 Comfort/Prestige, Box E2 e Arcfox T1 entram no `NEW_MODELS` (lançamentos ≤3 meses: Festival Interlagos 08/2026, pré-venda 09/2026) — selo "Novo", filtro Novidades e `is_new` no `cars.json` (12 no total). |
| Verificação | Pipeline `generate-car-images.py` + `--check` (75 fontes, 290 variantes; Box abaixo do limiar sem variantes), `tsc` limpo, build Vite (183 páginas), scanner de segredos e proveniência (919/1830) aprovados. Suíte 405/406 — 1 falha pré-existente em `AppPartnersCta` (só local; no CI passa). |

## 26/09/2026 · Auditoria BYD: consumos Song Plus/Pro, King e Shark vs PBEV 14/08

| Área | Mudança pública |
|---|---|
| Método | Linhas FF da `Tabela PBEV 2026_14_AGOd` extraídas do PDF oficial; PBEV como árbitro (precedente Atto 2). Nenhum número do catálogo precisou mudar. |
| Confirmados | Pro GL 16,0/12,1 (0,53/57 km), Pro GS 15,9/11,7 (0,55/72 km), Premium 12,2 (0,67/87 km), King GL 17,1 (0,53/35 km), King GS 16,4 (0,49/78 km), Shark 8,7 (0,91/68 km) — todos idênticos ao catálogo. Proveniência `consumption` dos 6 promovida a `official_regulator` + pins de sustain/MJ nos testes. |
| Rejeitados | "16,0" da imprensa para o Pro GS (Estadão/Autoesporte) e "16,8" da página BYD para o King GL — prevalece o PBEV. |
| Ressalva Plus | Linha SONG PLUS GS DM da tabela (15,0/0,58/63 km) é da homologação anterior (18,3 kWh: 63 km a 290 Wh/km fecha; na 26,6 atual daria 422 Wh/km, implausível). Mantidos 99 km da ficha V2 e sustain 15,0 flagrado na ficha; sem MJ novo. Etiqueta Inmetro linkada no site BYD é de 2023 (28 km) — descartada. |
| Verificação | Pins de arbitragem verdes, `tsc` limpo, build Vite (179 páginas), scanner de segredos e proveniência (879/1790) aprovados. Suíte 405/406 — 1 falha pré-existente em `AppPartnersCta` (só local; no CI passa). |

## 26/09/2026 · CS55 PHEV: resgate do preço e cadastro (179 veículos)

| Área | Mudança pública |
|---|---|
| Catálogo | CS55 PHEV Ultra-Hybrid Flex (R$ 189.990 promocional, 76 km PBEV, 286 cv / 47 kgfm, LFP 18,4 kWh, AC 6,6 / DC 43 kW, combinada 1.200 km, 4550 mm, 525 L, 1.676 kg). Resolve o adiado "CS55 (sustain PBEV)" de 19/09. |
| Divergências | Elétrica/bateria/recarga via briefing da montadora ao Motor1 (17/09); peso via Revista Carro; 33,5 km/l cidade (equivalente) no sustain gasolina e etanol ESTIMADO ÷1,30 — ambos pendentes da tabela PBEV; 42,2 só em texto (estrada/equivalente); cidade/estrada divergem entre Motor1 15/09, 17/09 e Revista Carro. Foto de estúdio oficial (preta sólida, placa PHEV correta). |
| Verificação | Pin em catalogIndicativePrices, priceHistory 2026-09, proveniência `caoa-changan-cs55-phev` (4/10: preço, potência, disponibilidade, porta-malas), pipeline `--check`, tsc limpo, build Vite (179 páginas) e scanner de segredos aprovados. Suíte 405/406 — 1 falha pré-existente em `AppPartnersCta` (só local; no CI passa). |

## 19/09/2026 · Lote D: GS4, Accord, Yaris, Niro, Carnival, 530e, X5, Velar, RR, F3E, Cooper SE (176 veículos)

| Área | Mudança pública |
|---|---|
| Catálogo | GS4 Premium/Elite (191.990/209.990, 14,1), Accord (333.000, 17,5), Yaris XRE/XRX (172.390/189.990, 17,9/13,2 flex), Niro EX/SX (194.990/219.990, 18,3), Carnival EX (684.990, 11,9), 530e (643.950, 70 km), X5 50e (864.950, 76 km), Velar P400e (773.069, 40 km), RR P550e (1.773.950, 71 km), F3E (240.000, 314 km WLTP) e Cooper SE (295.000 dealer, 312 km). |
| Divergências | MJ/rating/sustain via tabela PBEV jan/2026 parseada; combinadas PHEV derivadas (tanque oficial × sustain cidade); RR sem MJ (sem linha PBEV); F3E com range WLTP (sem PBEV); Cooper SE com preço de dealer oficial (MSRP não publicado); Velar em perfil (precedente EX90); fotos de releases oficiais. |
| Adiados | Panamera 4/4S/Turbo/S, Cayenne Coupé/S, ES90, EX30 CC, EQB 350, Defender, AMGs PHEV (fotos ou preços pendentes de fonte oficial limpa); CS55 (sustain PBEV). MHEV fora do escopo. |
| Verificação | Testes (bloco Lote D + invariantes), TypeScript limpo, build Vite (176 páginas), scanner de segredos e verificador de proveniência aprovados. |

| Verificação | Pipeline `--check`, TypeScript limpo, suítes de imagem/catálogo verdes, build Vite (161 páginas), scanner de segredos e proveniência (824/1610) aprovados. Suite total 402/403 — 1 falha pré-existente em `AppPartnersCta` (só local; no CI passa). |

## 18/09/2026 · Badge de propulsão só-sigla (cards, modal e páginas)

| Área | Mudança pública |
|---|---|
| Cards | Badge exibe só a sigla (BEV, PHEV, HEV, REEV) — BEV passa a ter badge na cor da categoria; híbridos seguem em verde. Linha com `flex-wrap` para não quebrar no mobile. |
| Superfícies | Mesmo padrão no modal de detalhes, página do carro, comparador (tabela e modal) e planejador de rota. Filtro lateral, SEO/meta e textos de compartilhamento mantêm as descrições completas. |
| Verificação | TypeScript limpo, suítes de imagem/catálogo verdes, build Vite (161 páginas) e scanner de segredos aprovados. Suite total 402/403 — 1 falha pré-existente em `AppPartnersCta` (falha idêntica no upstream `8f9afa3`, sem relação com este change). |

## 18/09/2026 · Fotos: 3 faltantes incluídas, 31 trocas e nomes padronizados

| Área | Mudança pública |
|---|---|
| Faltantes | Maverick Hybrid Lariat (rede oficial CAOA Ford, 1024px estática — hero oficial descartado por lifestyle), 330e M Sport (BMW Group PressClub, 2250px) e UX 300h (Lexus Europa newsroom, 1600px). Todos os `// TODO` de foto removidos; nenhum `img` quebrado restante. |
| Trocas (31) | Lexus RX 450h+/500h, NX 350h/450h+ e Corolla Cross (press rooms Lexus/Toyota BR+US); iX2, JCW-E (PressClub), EQE 350 (traseira 3/4), eSprinter (livery de lançamento) e Cayenne E-Hybrid (estúdio traseira 3/4, ZIP do press kit) + Cayenne EV estúdio; E-J7, E-JV5.5, Ora 5/03 GT/03 Skin 48/58, Tiggo 7/8 (rede CAOA), Song Plus, Atto 2, Neta Aya, Zeekr 001/X, Outlander, Captiva EV, EX90 (perfil), Farizon SV, Aion UT Elite, Foton eView/eWonder. Originais gigantes reduzidos a 2880px. |
| Ressalvas | 330e pré-LCI (sem foto LCI 330e sedã oficial); NX 450h+ com cues F-Sport (versão BR única não-F-Sport); E-JV55 com motorista visível; Kona Hybrid N-Line, Kwid render, iCar rosa e renders Geely rejeitados (trim/cor/foto-real) — mantidas as atuais + TODO de trim correto para o Kona. |
| Nomes | 7 arquivos com espaço/maiúscula padronizados (Ora, Dolphin-mini, Spark EUV, cooper-e); 14 órfãos excluídos; variantes `optimized` 167→242 (fontes >200 kB: 46→63). |
| Verificação | Suítes de imagem/catálogo verdes (constants, imageUrl, carImageManifest, staticCarRoutes), TypeScript limpo, build Vite (161 páginas), scanner de segredos e verificador de proveniência (824/1610) aprovados. Suite total 402/403 — 1 falha pré-existente em `AppPartnersCta` (falha idêntica no upstream `8f9afa3`, sem relação com imagens). |

## 18/09/2026 · Jetour: S06, T1 e T2 em 7 versões (161 veículos)

| Área | Mudança pública |
|---|---|
| Catálogo | S06 Advance/Premium (R$ 199.990/229.990, 70 km), T1 Advance/Premium (R$ 249.990/264.900, 88 km), T2 Advance/Premium (R$ 289.900/299.900, 75 km) e T2 4x4 XWD (R$ 349.900, 106 km) — todos PHEV a gasolina. Marca nova: Jetour. Sem selo Novidades (lançamento em março). |
| Divergências | MJ/km, autonomia e sustain via tabela PBEV parseada localmente; potências S06/T1/T2 4x4 utilizáveis não publicadas (site declara soma simples, indisponível simultaneamente) — fora do catálogo. T2 4x4 sem kW de AC/DC e sem peso/porta-malas oficiais — fora do catálogo. Fotos: T1/T2/T2 4x4 frontais de estúdio; S06 3/4 traseira (única inteira na galeria). |
| Verificação | Testes (bloco Jetour + invariantes), TypeScript limpo, build Vite (161 páginas), scanner de segredos e verificador de proveniência aprovados. |

## 18/09/2026 · Equipamentos Omoda/Jaecoo/Toyota/Lexus por versão (lote 3)

| Área | Mudança pública |
|---|---|
| Ficha | Omoda 7 Luxury ganha teto/HUD/rodas 19"; Prestige ganha Sony 12, rodas 20" e fragrâncias. Omoda 5 corrige tela para 24,6" nas duas. Jaecoo Elite perde a 540° (só Luxury+) e ganha 6 airbags; Prestige ganha Sony 8 e bancos aquecidos. GLi ganha rodas 16"/TFT 7"; Altis ganha rodas 17", 12,3", couro e teto. NX 350h declara ausências (sem teto/HUD/ponto cego); 450h+ ganha 20", HUD, wallbox e couro ventilado. RX 500h ganha 21", AVS e Mark Levinson 20+1; 450h+ ganha ventilação dupla e tomada 127 V. |
| Divergências | Teto/câmera/áudio do Omoda 5 por versão em conflito entre página oficial e imprensa — sem airbags por versão. HUD do Song Plus Premium fora da ficha (mantido, mesma linha). |
| Verificação | 398/398 testes, TypeScript limpo, build Vite (154 páginas), scanner de segredos e verificador de proveniência (802/1540) aprovados. |

## 18/09/2026 · Equipamentos BYD revistos por versão (lote 2)

| Área | Mudança pública |
|---|---|
| Ficha | Song Pro GS ganha indução 50 W e banco do passageiro elétrico; Song Plus base perde V2L (só Premium confirmado); King GL corrige ADAS (convencional, sem ACC/AEB); King GS perde teto solar e ganha dual-zone, som 8 e banco do passageiro elétrico. |
| Verificação | 398/398 testes, TypeScript limpo, build Vite (154 páginas), scanner de segredos e verificador de proveniência (802/1540) aprovados. |

## 17/09/2026 · Equipamentos Haval H6 revistos por versão (lote 1)

| Área | Mudança pública |
|---|---|
| Ficha | ONE ganha multimídia 12,3"/8 alto-falantes; HEV2 ganha 14,6"/Coffee OS 3 (teto e hands-free confirmados); PHEV19 ganha teto + hands-free; PHEV35 ganha facial/fadiga/memória e som 9+sub; GT ganha bancos suede/ventilados, indução 50 W e HUD 9". Estacionamento semi-auto já era série (não é diferencial PHEV19); V2L sem fonte BR, fora. |
| Divergências | Potência ONE (243 vs 248 cv), rodas 18 vs 19 e 0–100 (4,7/4,8 s) sem fonte única — mantidos os valores atuais. |
| Verificação | 398/398 testes, TypeScript limpo, build Vite (154 páginas), scanner de segredos e verificador de proveniência (802/1540) aprovados. |

## 17/09/2026 · Lote C híbridos: 330e, Lexus ×6, Cayenne, RR Sport (154 veículos)

| Área | Mudança pública |
|---|---|
| Catálogo | 330e M Sport (R$ 465.950, 61 km), UX 300h, NX 350h Dynamic, NX 450h+, RX 500h F-Sport, RX 450h+, ES 300h, Cayenne E-Hybrid (R$ 900.000, 52 km) e Range Rover Sport P550e (R$ 1.063.950, 71 km). Marca nova: Land Rover (BMW, Porsche e Lexus já existiam). Nenhum no selo Novidades. |
| Divergências | Tabela PBEV jan/2026 parseada localmente corrige Cross (17,8→16,6) e confirma Haval/Tiggo/Outlander/Jaecoo/Omoda/BYD; MJ adicionado a Tiggo 7/8 (0,59/0,62) e Outlander (0,77). NX450h+ tanque 55 L (brochura AR), Cayenne 75 L (fichas de mercado), RR 71,5 L (PDF global). Fotos fracas: Lexus 450px, Cayenne 600px, RR 640px; 330e e UX sem foto (TODO). Velar segurado (preço ambíguo). |
| Verificação | Testes (bloco Lote C + invariantes), TypeScript limpo, build Vite (154 páginas), scanner de segredos e verificador de proveniência aprovados. |

## 17/09/2026 · Lote B híbridos: Omoda 5, Maverick, XC60/XC90 (145 veículos)

| Área | Mudança pública |
|---|---|
| Catálogo | Omoda 5 SHS-H Luxury (R$ 159.990) e Prestige (R$ 184.990) — 224 cv, 15,1 km/l; Maverick Hybrid Lariat (R$ 239.900) — 194 cv AWD, 15,4 km/l, sem foto oficial (TODO); XC60 T8 Plus (R$ 459.950, 48 km) e XC90 T8 Plus (R$ 679.950, 47 km) — 462 cv, fotos Volvo Cision. Nenhum entra em Novidades (lançamentos anteriores a 3 meses). |
| Divergências | Omoda 5 15,1 km/l via etiqueta PBEV citada na imprensa; XC60/XC90 sustain (9,5/9,4) e combinadas (665/658) via fichas de mercado; Maverick via rede Ford (site bloqueia robôs). XC60/XC90 sem DC externa (correto, fora do filtro DC). |
| Verificação | Testes (bloco Lote B + invariantes), TypeScript limpo, build Vite (145 páginas), scanner de segredos e verificador de proveniência aprovados. |

## 17/09/2026 · DC nos PHEV (filtro recarga rápida) + badge só-sigla

| Área | Mudança pública |
|---|---|
| Carga DC | 10 PHEV ganham AC/DC oficiais e voltam ao filtro: PHEV19 (6,6/33), PHEV35 e GT (6,6/48), Tank (6,6/50), Wey (6,6/60), Omoda 7 L/P (6,6/40), Jaecoo 7 E/L/P (40). Filtro DC passa de 6 para 16 PHEV/REEV. Corretamente sem DC: Song Pro/King/Atto 2 (só AC nas fichas), Tiggo 7 (DC sem kW publicado), Outlander (sem DC externa). |
| Fontes | Fichas GWM/Omoda Espanha; GT via espelho dealer, Wey/Jaecoo via imprensa — sem proveniência verificada. |
| Cards | Badge de propulsão agora só a sigla (PHEV/HEV/REEV); descrições completas só no filtro. BEV segue sem badge. |
| Verificação | 396/396 testes, TypeScript limpo, build Vite (140 páginas), scanner de segredos e verificador de proveniência (760/1400, +5) aprovados. |

## 17/09/2026 · Novidades: só lançados há no máximo 3 meses (8 modelos)

| Área | Mudança pública |
|---|---|
| Regra | `NEW_MODELS` reduzido de 47 para 8 (Song Pro GL/GS, Atto 2 GS, MG4 Urban ×3, Ora 5, Sealion 7); tooltip passa a "lançados nos últimos 3 meses" (PT/EN). Saem Atto 8, Song Plus, King, Omoda/Jaecoo, Wey, Haval Flex, Tiggo 7/8, Aion UT, RZ, Dolphin SE, Yuan AWD, EX5, EX30 Ultra, 001/X, EV5, Spark, Captiva, EX5 EM-i, iEV330P, Corolla, Civic, CR-V, Kona, Outlander, C10 e demais linhas correntes. Revisão mensal recoloca/remove por data de lançamento. |
| Verificação | 396/396 testes, TypeScript limpo, build Vite (140 páginas), scanner de segredos e verificador de proveniência (755/1400) aprovados. |

## 17/09/2026 · Lote A híbridos: 10 entradas, 3 marcas novas, 1º REEV

| Área | Mudança pública |
|---|---|
| Catálogo | Corolla Cross Hybrid, Corolla GLi/Altis Hybrid, Civic e CR-V Advanced Hybrid, Kona Hybrid, Tiggo 7/8 Pro PHEV, Outlander HPE-S PHEV e C10 REEV. Catálogo vai a 140 veículos (36 marcas: Toyota, Honda, Mitsubishi novas). Maverick Hybrid fica pendente (foto oficial indisponível). |
| Divergências | Civic (R$ 266.500) e CR-V (R$ 353.500): só tabela de rede, sem proveniência verificada. Tiggo 8 a R$ 249.990 (tabela atual; lançamento era 229.990). Outlander a R$ 324.990 (condição set/2026; tabela 379.990). Outlander 11,6 km/l e Tiggo 7/8 sustain (15,4/14,4) via imprensa — ficha oficial não publica; Tiggo 7 sem DC em kW publicado e Tiggo 8 com 50 kW via lançamento. C10: 111 km e 12,0 km/l PBEV, 950 km WLTP. Kona 593px e C10 720px: oficiais, abaixo do ideal. |
| Simulador | C10 estreia o path REEV (α = 111/950); quiz passa a recomendar HEVs para recarga só pública (teste ajustado). |
| Verificação | 396/396 testes, TypeScript limpo, build Vite (140 páginas), scanner de segredos e verificador de proveniência (755/1400, +27 campos) aprovados. |

## 16/09/2026 · Flex com etanol oficial: ficha dupla e simulador fiel

| Área | Mudança pública |
|---|---|
| Dados | Novo campo `fuelConsumptionKmlEthanol` (cidade, oficial) nos 9 flex: HEV ONE/HEV2 10,2, PHEV19 10,0, PHEV35/GT 9,2, Tank 5,4 (fichas GWM), Song Pro GL/GS 12,1/11,7 e Atto 2 GS 11,8 (PBEV). Etanol oficial bem abaixo da estimativa ÷1,30 (ex. HEV 10,2 vs 12,15). |
| Ficha | Modal, página `/carro/` (tile novo), `ComparisonModal` e `CompareDetailPage` (linha etanol) exibem gasolina + etanol; `cars.json` passa a exportar `fuel_consumption_kml_ethanol` e `combined_range_km`. |
| Simulador | Etanol escolhido usa o oficial do carro; ÷1,30 só no comparador genérico (declarado na metodologia). |
| Verificação | 395/395 testes (invariante flex + motor), TypeScript limpo, build Vite (130 páginas), scanner de segredos e verificador de proveniência (728/1300) aprovados. |

## 16/09/2026 · Combinado PHEV pela premissa do carro (α = elétrica ÷ combinada)

| Área | Mudança pública |
|---|---|
| Regra | Combinado = fração elétrica α × km no kWh/100km oficial + (1−α) no km/L oficial, com α = autonomia elétrica PBEV ÷ combinada do carro. Novo campo `combinedRangeKm` nos 19 PHEV: 14 declarados pela montadora (ex. NEDC) + 5 GWM derivados de tanque oficial + km/L Inmetro (PHEV19 886, PHEV35/GT 814, Tank 599, Wey 981). Sem C, fallback utilização plena. Resolve a igualdade combinado/elétrico em km típica. |
| Método visível | Card exibe `% elétrico · premissa do carro (R de C km)`; metodologia (PT/EN) e bloco do modal com a fórmula e as fontes por camada. |
| Verificação | 393/393 testes (invariante `combinedRangeKm > electricRangeKm` + regra α), TypeScript limpo, build Vite (130 páginas), scanner de segredos e verificador de proveniência (728/1300) aprovados. |

## 16/09/2026 · Simulador refeito para híbridos: split elétrico + combustível (Inmetro)

| Área | Mudança pública |
|---|---|
| Motor | Novo `hybridCost.ts`: PHEV com seletor Combinado/Só-elétrico/Só-combustão; combinado = mín(km/mês, autonomia elétrica × 30) na tarifa mista + restante no km/L oficial; HEV só a combustão; BEV passa a usar MJ/km oficial antes da média da categoria. Comparador combustão inalterado. |
| TCO | Energia anual via split; manutenção PHEV a cada 15.000 km (custo revisão combustão), HEV na tabela combustão; seguro/depreciação/IPVA inalterados. |
| Metodologia | Nova seção Híbridos (PT/EN) com premissa de utilização plena declarada; bloco do modal atualizado. |
| Verificação | 392/392 testes (14 novos do motor + ajuste na MethodologyPage), TypeScript limpo, build Vite (130 páginas), scanner de segredos e verificador de proveniência (728/1300) aprovados. |

## 16/09/2026 · Fotos GWM refeitas: Haval (4) e Wey 07 em alta do site oficial

| Área | Mudança pública |
|---|---|
| Fotos | HEV ONE (3/4 nítida 1448px), HEV2 (3/4 estúdio 1080px — frames 360 descartados por parecer render), PHEV19 (frontal nítida 2400px), PHEV35 (3/4 fotográfica 2880px com placa PHEV35 — frame 360 descartado) e Wey 07 (frontal nítida 2880px, antes 33 kB) — todos do DAM oficial da GWM, carro inteiro, sem pessoas. GT e Tank mantidos. Mesmos nomes de arquivo, sem mudança no catálogo. |
| Verificação | 378/378 testes, TypeScript limpo, build Vite (130 páginas), scanner de segredos e verificador de proveniência (728/1300) aprovados. |

## 15/09/2026 · Omoda 7 e Jaecoo 7 PHEV: 5 entradas, marca Jaecoo nova

| Área | Mudança pública |
|---|---|
| Catálogo | Omoda 7 Luxury (R$ 254.990) e Prestige (R$ 279.990) — 279 cv, 60 km PBEV; Jaecoo 7 Elite (R$ 189.990), Luxury (R$ 234.990) e Prestige (R$ 256.990) — 339 cv / 52 kgfm divulgados pela rede, 79 km PBEV. Marca Jaecoo criada. Catálogo vai a 130 veículos (33 marcas). |
| Divergências | Jaecoo 7: rede oficial e G1 divulgam 339 cv/52 kgfm combinados (soma dos componentes); agregadores repetem 279/37,2 do sistema SHS — prevalece o divulgado pela rede, registrado em teste. Omoda 7 bateria 18,4 kWh só em fontes terceiras: fica sem proveniência verificada. Preço Jaecoo Prestige só na rede de concessionárias: sem proveniência verificada. Carga kW sem fonte oficial: fora das entradas. |
| Fotos | Recortes oficiais do CMS da marca, um por modelo (Omoda 7 e Jaecoo 7): carro inteiro em estúdio, sem paisagem/pessoas — reutilizado nas versões. Arquivos abaixo de 200 kB, sem variantes no pipeline. |
| Verificação | 378/378 testes, TypeScript limpo, build Vite (130 páginas), scanner de segredos e verificador de proveniência (728/1300) aprovados. |

## 15/09/2026 · Wey 07 ganha ficha completa: 517 cv do catálogo oficial

| Área | Mudança pública |
|---|---|
| Ficha | Wey 07 recebe `power` 517, `torque` 83,6, `battery` 42,5, `traction` AWD e dimensões/peso/porta-malas (5156/1980/1805 mm, 3050 mm, 2545 kg, 239 L) do catálogo oficial GWM — antes a entrada não tinha potência. Prevalece sobre terceiros (95,1 kgfm/4,5 s); catálogo e página oficial: 820 Nm, 0–100 em 4,9 s. Carga em kW segue sem fonte oficial e fica fora. |
| Proveniência | `power`, `battery`, `dimensions`, `trunk` e `weight` do `gwm-wey-07` passam a `verified` (catálogo oficial); cobertura vai a 706/1250. |
| Verificação | 377/377 testes (bloco Wey 07 estendido), TypeScript limpo, build Vite (125 páginas), scanner de segredos e verificador de proveniência aprovados. |

## 15/09/2026 · Novidade só no Atto 2 GS; fotos próprias para cada Haval H6

| Área | Mudança pública |
|---|---|
| Novidade | Selo "Novo" mantido só no Atto 2 GS; King GS, Atto 8 e os 7 GWM saem do `NEW_MODELS` (filtro "Novidades" e badge refletem isso, sem mudar preços ou dados). |
| Fotos | Cada Haval H6 não-GT agora tem foto oficial própria da GWM: HEV ONE (branca, placa HEV ONE), HEV2 (mantida — frontal escura com placa HEV2), PHEV19 (branca, placa PHEV19) e PHEV35 (branca, perfil lateral). GT segue com a foto exclusiva. Arquivos abaixo de 200 kB, sem variantes no pipeline. |
| Verificação | 377/377 testes, TypeScript limpo, build Vite (125 páginas), scanner de segredos e verificador de proveniência (701/1250) aprovados. |

## 15/09/2026 · Híbridos GWM: 7 entradas Flex com fotos, HEV sem autonomia e UI híbrida

| Área | Mudança pública |
|---|---|
| Catálogo | Haval H6 HEV ONE (R$ 199.900), HEV2 (R$ 225.000), PHEV19 (R$ 250.000, 77 km), PHEV35 (R$ 290.000, 126 km), GT (R$ 326.000, 126 km), Tank 300 (R$ 342.000, 74 km AWD) e Wey 07 (R$ 429.000, 128 km) — release oficial 09/06/2026 + linhas Flex da tabela PBEV. Catálogo vai a 125 veículos (16 híbridos). |
| HEV | Sem `range` (0 = sem modo elétrico, travado em invariante): passa o filtro de autonomia por definição; cards, ficha, página, comparação e SEO exibem km/l cidade Inmetro em vez de "0 km". |
| UI | Badge de propulsão nos cards; linha de consumo Inmetro na ficha; `og:image` e `cars.json` com fotos locais e WebP. |
| Fotos | Oficinas GWM (H6/GT/Tank/Wey) com pipeline completo e bytes antigos intactos. |
| Verificação | 377/377 testes, TypeScript limpo, build Vite (125 páginas), scanner de segredos e verificador de proveniência (701/1250) aprovados. |

## 15/09/2026 · Híbridos BYD-3: King GS, Atto 2 GS e Atto 8 + tabela PBEV extraída

| Área | Mudança pública |
|---|---|
| Fonte nova | Tabela PBEV 14/08/2026 extraída linha a linha (9 páginas): confirma elétrica e MJ/km de todos os PHEV (Song Pro GL 57/GS 72, King GL 35/GS 78, Shark 68, Atto 2 GL 33/GS 75, Song Plus 63 linha anterior, Premium 87, Atto 8 111) e km/l de HEV/PHEV. **A tabela não publica autonomia combinada** — falecido o campo de combinada: catálogo exibe só a elétrica. |
| Catálogo | King GS (R$ 175.990 varejo, 78 km, 235 cv), Atto 2 GS (R$ 169.990, 75 km PBEV — página citava 110 NEDC, prevalece o regulador) e Atto 8 (R$ 399.990, 111 km, 488 cv AWD, DC 72 kW), com fotos oficiais e pipeline. Catálogo vai a 118 veículos (9 PHEV BYD). |
| Preços | Regra trancada: só varejo "de" em fonte oficial; PcD/taxista/venda direta jamais (Atto 2 GL fica `pending` — R$ 149.990 era só venda direta). |
| Divergências | Song Plus base: tabela traz a linha anterior (63 km); ficha V2 vigente (99 km) prevalece com fonte de fabricante até homologação nova. |
| Verificação | 375/375 testes, TypeScript limpo, build Vite (118 páginas), scanner de segredos e verificador de proveniência (671/1180) aprovados. |

## 15/09/2026 · Híbridos BYD: fotos oficiais com pipeline completo

| Área | Mudança pública |
|---|---|
| Fotos | 6 PHEV BYD com fotos oficiais da montadora (`byd-song-pro-flex.webp` GL/GS, `byd-shark.jpg`, `byd-song-plus.webp`, `byd-song-plus-premium.webp`, `byd-king-gl.webp`), variantes WebP responsivas via `tools/generate-car-images.py` (Pillow 12.3.0 pinado; bytes das variantes antigas intactos) e `og:image` local nas páginas `/carro/`. |
| Verificação | 374/374 testes (inclui integridade do manifest), TypeScript limpo, build Vite (115 páginas), scanner de segredos e proveniência (653/1150) aprovados; smoke serviu WebP 200 e `og:image` local. |

## 15/09/2026 · Híbridos BYD-2: fichas oficiais, +3 modelos e divergências resolvidas

| Área | Mudança pública |
|---|---|
| Fontes | Fichas técnicas oficiais BYD (pasta 13/07/2026: Shark/King/SongPlus/SongPremium V2; SongPro Flex Rev3 de 05/08/2026): bateria, carga AC/DC, potência, torque, dimensões, peso e consumo MJ/km por versão. |
| Catálogo | Song Plus (R$ 249.990, 99 km, 240 cv, 26,6 kWh, AC/DC 6,6/18 kW), Song Plus Premium (R$ 299.800, 87 km, 324 cv AWD, 0,67 MJ/km) e King GL (R$ 147.990, 35 km, 209 cv, 8,3 kWh); Song Pro e Shark completados com ficha (bateria/carga/potência/dimensões). Catálogo vai a 115 veículos. |
| Divergências | Shark: página cita 57 km elétricos, ficha declara 68 km — prevalece a ficha. Song Plus: imprensa citava 18,3 kWh/63 km da linha anterior; ficha V2 vigente traz 26,6 kWh/99 km — prevalece a ficha. |
| Pendências | King GS sem preço oficial publicado (ficha completa mapeada); Atto 2 DM-i e Atto 8 aguardando elétrica PBEV por versão; fotos seguem genéricas até o pipeline de imagens. |
| Verificação | 374/374 testes, TypeScript limpo, build Vite (115 páginas), scanner de segredos e verificador de proveniência (653/1150) aprovados. |

## 15/09/2026 · Híbridos: visíveis por padrão, fotos e `image_url`

| Área | Mudança pública |
|---|---|
| Visibilidade | As 4 propulsões vêm marcadas por padrão e a autonomia mínima padrão cai para 50 km (piso do slider 30 km): os PHEV (57–72 km elétricos) aparecem na lista sem ação do usuário; BEVs inalterados. |
| Fotos | Híbridos passam a usar imagem genérica verificada (a anterior retornava 404); `image_url` do `cars.json` preserva URLs absolutas (corrige `og:image` das páginas `/carro/`). |
| Verificação | 373/373 testes, TypeScript limpo, build Vite, scanner de segredos e proveniência aprovados. |

## 15/09/2026 · Híbridos fase 1A: schema, filtro, consultor e 3 PHEV BYD

| Área | Mudança pública |
|---|---|
| Schema | Novo campo `powertrain` (`BEV`/`PHEV`/`HEV`/`REEV`) com `electricRangeKm`, `fuelConsumptionKml` e `fuelType2` opcionais; catálogo legado assume `BEV`. Para PHEV/REEV, `range` é sempre a autonomia elétrica (nunca a combinada tanque+cheio). |
| Filtro | Filtro de propulsão na Sidebar (default `BEV`, sem mudar ranking/URLs de quem já usa); `cars.json` passa a expor `powertrain`, `electric_range_km`, `fuel_consumption_kml` e `fuel_type_2`. |
| Consultor IA | Quiz offline combina as 5 respostas (km/dia, orçamento, onde carrega, carroceria, prioridade): sem recarga em casa, BEV perde pontos e HEV/PHEV ganham; prompts PT/EN e RAG entendem "híbrido", "plug-in", "sem tomada" e "extensor". |
| Catálogo | Song Pro GL (R$ 179.990, 57 km elétricos PBEV), Song Pro GS (R$ 199.990, 72 km) e Shark (R$ 344.990, 57 km, 437 cv AWD) via páginas oficiais BYD e condições comerciais de 11/09/2026. Bateria kWh e pareamento fino PBEV ficam pendentes de ficha oficial (fail-closed, sem inferência). |
| Pendências | Song Plus, Song Plus Premium, King GL/GS, Atto 2 DM-i e Atto 8 com preços oficiais mapeados, aguardando elétrica PBEV por versão; linha GWM Flex e C10 REEV nos próximos sub-lotes. |
| Verificação | 371/371 testes, TypeScript limpo, build Vite (112 páginas), scanner de segredos e verificador de proveniência (624/1120) aprovados. |

## 07/09/2026 · Mobile: lote 1 de correções de interação e imagens responsivas

| Área | Mudança pública |
|---|---|
| Cabeçalho | Em telas < 768px, parceiros/sugestões/idioma passam a um menu colapsável próprio, sem sobreposição do nome do Guia; controles da faixa de ferramentas reorganizados em grade no mobile. |
| Card do catálogo | Selo "Fora de linha"/"Novidade" sai do fluxo de toque dos botões; botões Comparar/Favoritar com alvo ≥ 44px e nome acessível; link do fabricante com nome acessível no mobile (axe link-name zerado na home em 390px). |
| Comparação | Remoção de veículo visível sem hover (toque), alvo ≥ 44px e aria-label descritivo na barra e no modal; barra de ações cabe em 320px; contador vira texto acessível no mobile em vez de disputar espaço com "Limpar"/"Comparar Agora". |
| Ficha do veículo | Compartilhar usa a URL canônica `https://guiapbev.cloud/carro/<slug>/` via `navigator.share` com fallback de cópia; CTA de wallbox ganha linha própria no mobile; fechar/compartilhar/favoritar com alvo ≥ 44px e nome acessível. |
| Imagens | 30 imagens locais acima de 200 kB geram 105 variantes WebP responsivas (320/640/960/1280) servidas por `srcset` com dimensões fixas; originais preservados. 18,2 MB → 5,6 MB nos arquivos cobertos (-69%); gerador reproduzível em `tools/generate-car-images.py` com manifest versionado e teste de integridade. |
| Testes | Suíte atual: 356 testes em 47 arquivos. Regressões novas cobrem card, cabeçalho, barra de comparação, ficha e comparador em cenários mobile; verificação em navegador (Playwright) aprovada em 320/360/390/430/768/1024/1440px sem cortes, sobreposição ou erros de página. |

## 03/09/2026 · Dimensões e peso: lote 4 final — catálogo coberto

| Área | Mudança pública |
|---|---|
| Cobertura | **106 dos 109 veículos** com dimensões oficiais. Sem dados por ausência de fonte oficial: JAC iEV330P (picape só por vendas diretas, sem ficha), Nissan Ariya (página oficial declara que não é comercializado no Brasil) e Avatr 11 (CAOA Changan não publica ficha técnica). |
| Chinesas independentes | JAC (E-JS1/JS4/J7 com fichas 25/26; E-JV5.5 furgão 5.500 L), Geely EX2/EX5 (fichas oficiais linkadas do site do importador), Kia EV5/EV9 (2.704 kg no EV9), Omoda E5, Neta Aya/X 500 (manuais oficiais; porta-malas do Aya não publicado) e Leapmotor B10/C10 (site oficial; entre-eixos e peso não publicados). |
| Premium | Audi via audi-imprensa (A6 Sportback e-tron 4.928/1.923/1.487 mm; Q6/SQ6 2026; Q8 e-tron descontinuado) e data sheet oficial Audi AG (e-tron GT); Porsche via porsche.com/brazil (Macan 4, Taycan 4S Cross Turismo — única 4S à venda, sedã saiu do line-up, e Cayenne Electric com 781 L); Lexus RZ 500e (solo 200 mm; só publica PBT — peso OM nulo). Larguras Audi Q8/Q6 divulgadas apenas com espelhos → nulas. Pesos "Peso (kg)" da Audi ficaram nulos onde o release chama "peso total" (Q8 — ambiguidade OM/PBT). |
| Mercedes-Benz | EQA/EQB pelas páginas oficiais BR (massa em ordem de marcha 2.045/2.105 kg); EQE 350+ sedã e EQE SUV pelos releases oficiais (a "EQE 300 SUV" citada no catálogo tem dimensões idênticas à EQE 350+ SUV atual); eSprinter Furgão Street 320 Longo (5.932/2.020/2.718 mm, entre-eixos 3.665, 2.725 kg, 10.500 L). Pesos dos EQE são kerb weight oficial de eBrochures Mercedes de outros mercados (incluem motorista 75 kg) — ressalva anotada. |
| Ford, Suzuki e iCar | Mustang Mach-E GT (4.743 mm, 2.307 kg, 402 L — largura só com espelhos), e-Transit furgão L2H2 (5.531 mm, 2.649 kg, 9.500 L), Suzuki e-Vitara 4Style 4x4 (4.275 mm, solo 180 mm, 1.899 kg) e CAOA Chery iCar (3.200 mm, 995 kg, 100 L). |
| Stellantis e comerciais | e-208 GT, e-2008 (ficha MY24/25; largura 1.815 diverge da internacional 1.770 — mantido o oficial mais recente com flag), e-Expert/e-Scudo/e-Jumpy (irmãs de plataforma: 5.309 mm, 2.053 kg, 6.100 L), 500e Icon (185 L), Foton eWonder (mini truck chassi; sem volume) e eView Grand (van 6.800 L), Farizon V6E (6.000 L) e SuperVan SV L1H2 (7.920 L) pelo importador oficial Grupo Timber. Todos os Stellantis citados saíram da linha MY26 — dados das últimas fichas oficiais publicadas. |
| Invariantes | Faixas ampliadas para furgões: altura até 3.000 mm (eSprinter 2.718), entre-eixos até 4.000 mm (eSprinter 3.665) e porta-malas/volume até 12.000 L (eSprinter 10.500). |
| Proveniência | Cobertura verificada sobe para **618/1090** (contagem rigorosa; boa parte das fontes oficiais de lote 3/4 são páginas sem data de edição e contam com URL registrada). |
| Verificação | 303/303 testes, TypeScript limpo, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 03/09/2026 · Dimensões e peso: lote 3 — GAC, Zeekr, BMW e MINI

| Área | Mudança pública |
|---|---|
| GAC | Linha Aion e Hyptec HT pelo configurador oficial GAC Brasil (gacgroup.com/pt-br): Aion UT Premium/Elite (4.270/1.850/1.575/2.750 mm, 340 L), Aion ES (4.810/1.880/1.545 mm, 453 L), Aion Y Elite (4.535/1.870/1.650 mm, 361 L), Aion V Elite (4.605/1.854/1.686/2.775 mm, 427 L) e Hyptec HT (4.935/1.920/1.700/2.935 mm, 2.200 kg, 670 L). Altura do solo não é publicada em nenhuma página oficial GAC Brasil → nula. Rótulo oficial é apenas "Peso (kg)" — presumido ordem de marcha (não é bruto), ressalva anotada. |
| Zeekr | Fichas técnicas oficiais do importador CICAL (cabeçalho zeekr.com.br): Zeekr X (4.432/1.836/1.572/2.750 mm, solo 191 mm, 1.855 kg, 362 L), 7X (4.787/1.930/1.650/2.900 mm, solo 172 mm, 2.460 kg, 616 L) e 001 (4.955/1.999/1.560/2.999 mm, solo 174 mm, 2.353 kg, 539 L). Pesos "vazio" por versão; a nova versão Premium RWD do 7X (2026) ainda sem ficha oficial — mantido o valor da ficha vigente (Flagship AWD). |
| BMW | Linha i completa via fichas técnicas oficiais do newsroom BMW Group (press.bmwgroup.com): iX2 xDrive30 (4.554/1.845/1.560/2.692 mm, solo 167 mm, 2.095 kg, 525 L), iX1 eDrive20 (4.500 mm, 1.940 kg, 490 L), iX3 Neue Classe (4.782/1.895/1.635/2.897 mm, solo 176 mm, 2.360 kg, 520 L), i4 eDrive35 (4.783 mm, solo 125 mm, 2.075 kg, 470 L), iX xDrive40 (4.953/1.967/1.695/3.000 mm, 2.440 kg, 500 L), i5 M60 (5.060 mm, altura 1.505 da versão M60, solo 136 mm, 2.380 kg) e i7 xDrive60 (5.391/1.950/1.544/3.215 mm, solo 136 mm, 2.715 kg, 500 L). iX1 e iX não têm altura do solo publicada pela BMW → nula. Peso é o kerb weight EU oficial (inclui motorista 75 kg), especificação idêntica à versão BR. |
| MINI | Cooper E e JCW E (3.858/1.756/1.460/2.526 mm, solo 124 mm, 1.615/1.730 kg, 210 L), Aceman SE (4.079 mm, solo 143 mm, 1.785 kg, 300 L) e Countryman SE ALL4 (4.445/1.843/1.635/2.692 mm, solo 171 mm, 2.075 kg, 460 L) — fichas oficiais do newsroom BMW Group; Countryman SE confirmado 100% elétrico no Brasil (não é o PHEV da geração anterior). |
| Proveniência | Cobertura verificada sobe para **587/1090**. |
| Verificação | 303/303 testes, TypeScript limpo, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 03/09/2026 · Dimensões e peso: lote 2 — MG Motor, Volvo e Volkswagen

| Área | Mudança pública |
|---|---|
| MG Motor | Linha completa com fichas oficiais do domínio MG (mapeamento de versões validado célula a célula nos PDFs): MG4 Urban Comfort/Luxury 43 kWh (4.395/1.842/1.549/2.750 mm, solo 117 mm, 1.422 kg, 577 L volume total), MG4 Urban Luxury 54 kWh (1.504 kg, 568 L), MG4 Comfort/Luxury/XPower 64 kWh (4.287/1.836/1.516/2.705 mm, 1.755/1.765/1.810 kg, 350 L), MGS5 Comfort/Luxury (4.476/1.849/1.633/2.734 mm, solo 145 mm, 1.705/1.755 kg, 453 L) e Cyberster (4.535/1.913/1.329/2.690 mm, solo 115,5 mm, 1.985 kg, 249 L). MG4 64 kWh publica apenas altura do solo com carga → nula. |
| Volvo | EX30 Plus/Ultra, EX40, EC40 e EX90 Twin com dimensões das páginas oficiais de especificações Volvo BR; pesos por conjunto propulsor (Single/Twin conforme a versão vendida no Brasil); portas-malas da 2ª/3ª fileira em pé (318/410/404/324 L); alturas do solo dos artigos oficiais do Volvo Support (medidas "com peso de meio-fio + 1 pessoa", ressalva anotada). |
| Volkswagen | ID.4 pelo Suplemento de dados técnicos oficial BR (4.584/1.852/1.618/2.765 mm, solo 171 mm, 2.142 kg OM); porta-malas 543 L confirmado em fichas oficiais VW de outros mercados e assessoria BR — proveniência do campo fica como não verificada até URL citável do newsroom. ID.Buzz Pro pelo newsroom oficial VW AG (4.712/1.985/1.937/2.989 mm, 2.471 kg, 1.121 L passageiros); altura do solo não divulgada → nula. |
| Invariantes | Valores de dimensões agora aceitam até 1 casa decimal (fichas oficiais trazem 115,5 mm — Cyberster). |
| Nomenclatura | Entrada Suzuki e-Vitara normalizada para o formato padrão do catálogo (aspas/uma linha) — sem mudança de dados. |
| Proveniência | Cobertura verificada sobe para **572/1090**; páginas de especificações sem data de edição (Volvo) e campos com fonte oficial sem data (MG4 64 kWh usa Last-Modified HTTP) contam como não verificadas pelo critério rigoroso, com sourceUrl registrado. |
| Verificação | 303/303 testes, TypeScript limpo, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 02/09/2026 · Dimensões e peso: lotes Chevrolet, GWM, Renault e Hyundai

| Área | Mudança pública |
|---|---|
| Chevrolet | Spark EUV (4.003/1.760/1.726/2.560 mm, 355 L), Captiva EV (entre-eixos 2.800 mm, 1.800 kg OM, 403 L), Equinox EV (4.840/1.954 mm, 441 L) e Blazer EV RS (4.884/1.982/1.650/3.094 mm, 2.421 kg OM, 436 L), via newsroom GM Brasil e ficha completa do site. GM não publica altura do solo de nenhum elétrico; Captiva não publica L/C/A; pesos de Spark ("peso total") e Equinox (sem rótulo) ficaram nulos por ambiguidade de métrica. Blazer: altura com rack de teto conforme release oficial. |
| GWM | Ora 03 Skin BEV48 (1.540 kg), Skin BEV58 (1.670 kg), GT BEV63 (4.254/1.848 mm, 1.580 kg) e Ora 5 (4.471/1.833/1.641/2.720 mm, solo 175 mm, 1.685 kg, 362 L), das fichas técnicas oficiais em PDF no domínio GWM. |
| Renault | Kwid E-Tech (3.701/1.534/2.423 mm, solo 172 mm, 969 kg, 290 L — release oficial da linha 2026); Megane E-Tech (4.200/1.768/1.505/2.685 mm, 1.680 kg, 440 L — manual do proprietário e catálogo BR); Kangoo E-Tech (chassi longo 4.910/3.100 mm, altura vazia 1.830 mm, volume de carga 4.300 L). Largura sem espelhos do Kwid e do Kangoo não é publicada — nula. Peso do Kangoo aguarda ficha oficial com URL citável. |
| Hyundai | Kona EV (4.180/1.800/1.570/2.600 mm, 1.535 kg, 332 L — documento técnico oficial da sala de imprensa Hyundai para a mesma geração/motorização vendida no BR; site BR não publica mais o modelo) e Ioniq 5 (4.655/1.890/1.605/3.000 mm, 520 L — catálogo digital oficial; divergência de altura 1.605 catálogo vs. 1.625 manual documentada; peso OM não publicado — nulo). |
| Invariantes | Faixa de porta-malas ampliada para até 8.000 L para acomodar volume de carga de furgões (Kangoo 4.300 L). |
| Proveniência | Cobertura verificada subiu de 519/1090 para **540/1090** (fonte oficial direta por grupo de campo). |
| Interface | Botão flutuante do Consultor IA recebeu `aria-label` (era só-ícone sem nome acessível). |
| Verificação | 303/303 testes, TypeScript limpo, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 02/09/2026 · Dimensões e peso: schema, ficha técnica e lote BYD

| Área | Mudança pública |
|---|---|
| Schema | Novos campos opcionais por veículo: comprimento, largura (sem espelhos), altura, entre-eixos, altura do solo (desalicerada) em mm, peso em ordem de marcha em kg e porta-malas VDA em litros. |
| Interface | Seção "Dimensões" na ficha técnica (modal e página `/carro/<slug>`), linhas condicionais na comparação (modal e `/comparar/`), JSON-LD `additionalProperty` e campos em `cars.json`. Convenções documentadas em `/metodologia`. |
| Validação | Invariants no `constants.test.ts`: faixas físicas plausíveis, entre-eixos < comprimento, altura do solo < altura. |
| Lote BYD | 12 de 13 modelos BYD com dimensões oficiais das fichas técnicas BR (`byd.com/material`, pasta de 13/07/2026): Dolphin Mini GS/GL, Dolphin GS/Plus/Special Edition, Yuan Pro, Yuan Plus, Yuan Plus AWD, Sealion 7, Seal AWD, Tan EV e Han EV. eT3 sem ficha oficial pública com dimensões — permanece sem dados. |
| Pendências documentadas | Yuan Plus (RWD): ficha oficial sem data declarada — proveniência marcada como não verificada até ficha datada. Seal AWD: ficha declara "Edição Fevereiro/2026" (dia não especificado). Tan EV: ficha BR traz apenas "distância do solo carregado", que viola a convenção desalicerada — campo ficou nulo. Larguras de fichas V2 em metros (±10 mm) prevalecem sobre fichas anteriores em mm quando conflito. |
| Proveniência | Verificador passa a rastrear os grupos `dimensions`, `trunk` e `weight` por veículo (1090 células); cobertura verificada **519/1090** com fonte oficial direta (+33 do lote BYD). |
| Verificação | 303/303 testes, TypeScript limpo, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 26/08/2026 · Lote B de comerciais leves e Leapmotor no Bloco 5

| Área | Mudança pública |
|---|---|
| Comerciais leves | e-Jumpy alinhada à versão Cargo vigente (258 km); Farizon V6E corrigida para bateria de 41,86 kWh e recarga 6,6/41 kW; SuperVan com 82,33 kWh; e-Scudo marcada como descontinuada. |
| Foton | Catálogo passa a representar a eView Grand 77 atualmente vendida: R$ 329.900, 187 km, 1,00 MJ/km e recarga 6,6/77 kW. eWonder corrigida para recarga 6,6/41,8 kW. |
| Leapmotor | C10 BEV alinhado à recarga DC oficial de 84 kW; preços, potências, baterias e autonomias de B10/C10 foram fixados em testes de regressão. |
| Proveniência | Verificador registra **486/763** campos com fonte oficial direta; o lote acrescentou 29 verificações por campo e documentou os pareamentos de versões comerciais. |
| Verificação | TDD RED→GREEN, suíte Vitest, TypeScript, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 26/08/2026 · Lote A de carros de passeio no Bloco 5

| Área | Mudança pública |
|---|---|
| Especificações | ID.Buzz com autonomia oficial de 337 km INMETRO (era 341); e-Transit com potência correta de 269 cv (o catálogo havia lido 198 kW como cv) e carregamento AC 11,5 kW; Omoda E5 com bateria de 61,1 kWh; Avatr 11 com os 578 cv da página oficial. |
| Disponibilidade | Chery iCar EQ marcado como descontinuado (fora do site oficial da CAOA desde mar/2026); Mustang Mach-E com todos os valores confirmados pela ficha técnica oficial Ford. |
| Transparência | VW ID.4 permanece com dados legados: a montadora anunciou a chegada ao varejo em nova configuração, ainda sem specs ou preço publicados. |
| Proveniência | Cobertura verificada subiu de 435/763 para **456/763** campos com fonte oficial direta por campo (+21), incluindo preços de tabela Omoda/Suzuki/Avatr e disponibilidade de sete veículos. |
| Verificação | TDD RED→GREEN, 291/291 testes, TypeScript limpo, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 26/08/2026 · Lote GWM, Porsche, Zeekr e Neta no Bloco 5

| Área | Mudança pública |
|---|---|
| Especificações Porsche | Cayenne Electric alinhado ao oficial: 442 cv Overboost, bateria bruta de 113 kWh e recarga DC de até 390 kW; Macan identificado como o Macan 4 da tabela PBEV (443 km / 0,60 MJ/km), encerrando a pendência de variantes. |
| Preços | GWM Ora 5 R$ 163.990 (preço atual); Macan R$ 690.000 (Macan 4; o anterior era preço de lançamento da versão RWD descontinuada) e Taycan 4S R$ 1.080.000 (MY27), com snapshots no histórico. |
| Nomenclatura | Correspondências registradas sem renomear entradas para preservar URLs: "Macan EV" = Macan 4 AWD; "Taycan 4S" vendido hoje como Cross Turismo. |
| Especificações Neta | Neta X 500 passa a exibir a bateria correta de 64,1 kWh LFP CATL (os 52,5 kWh pertencem à versão X 400). |
| Proveniência | Cobertura verificada subiu de 400/763 para **435/763** campos com fonte oficial direta por campo (+35), incluindo potências, baterias e autonomias Zeekr/GWM confirmadas nos domínios oficiais das marcas. |
| Verificação | TDD RED→GREEN, 289/289 testes, TypeScript limpo, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 25/08/2026 · Lotes MG Motor e Mini no Bloco 5

| Área | Mudança pública |
|---|---|
| Especificações MG | Fichas técnicas oficiais auditadas: baterias nominais do MG4 Urban corrigidas para 42,8/53,9 kWh; carregamentos alinhados (AC 11 kW na linha MG4, MGS5 AC 7/DC 150 kW, Cyberster AC 11/DC 150 kW, MG4 Comfort DC 140 kW); MGS5 com potência oficial de 205 cv. |
| Preços MG | Tabela MY 26/27 aplicada: MG4 Comfort R$ 184.600, MG4 Luxury R$ 199.800, MGS5 Comfort R$ 218.800 e MGS5 Luxury R$ 238.800, com snapshots no histórico (promoções não tratadas como preço de tabela). |
| Especificações Mini | Pareamento PBEV das linhas Mini fechado com as páginas oficiais: Cooper E passa a exibir 239 km/0,46 MJ/km e JCW E 0,48 MJ/km conforme o Inmetro; Countryman SE passa a exibir a bateria bruta de 66,45 kWh do release oficial. |
| Preços Mini | Lista oficial de agosto/2026 aplicada: Cooper E R$ 264.990, JCW E R$ 349.990, Aceman SE R$ 325.990 e Countryman SE R$ 409.990, com snapshots no histórico. |
| Proveniência | Cobertura verificada subiu de 339/763 para **400/763** campos com fonte oficial direta por campo (+42 MG, +19 Mini), incluindo disponibilidade de todos os veículos das duas marcas. |
| Verificação | TDD RED→GREEN em cada lote, 287/287 testes, TypeScript limpo, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 25/08/2026 · Fichas técnicas oficiais BYD no Bloco 5

| Área | Mudança pública |
|---|---|
| Especificações BYD | Baterias corrigidas conforme as fichas técnicas oficiais (09/07/2026): 38,88 kWh (Dolphin Mini GS), 60,48 kWh (Dolphin Plus), 82,56 kWh (Seal AWD) e 45,12 kWh (Yuan Pro). Carregamentos alinhados: Dolphin GS AC 6,6 kW; Han EV AC 6,6 kW; Seal AWD AC 6,6 kW; Tan EV DC 170 kW; Yuan Pro 6,6/65 kW; Dolphin Mini GS DC 40 kW. |
| Proveniência | Cobertura verificada subiu de 307/763 para **339/763** campos com fonte oficial direta por campo, incluindo as fichas técnicas BYD e a disponibilidade do Dolphin Plus. Consumo MJ/km das fichas confere com a tabela PBEV em 10 modelos. |
| Verificação | TDD RED→GREEN, 283/283 testes, TypeScript limpo, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 25/08/2026 · Decisões pendentes do Bloco 5

| Área | Mudança pública |
|---|---|
| Preços | BYD Dolphin Mini GL alinhado ao documento oficial de condições comerciais de agosto/2026 (R$ 109.990); GS confirmado em R$ 119.990 pela mesma fonte oficial; Hyundai Ioniq 5 Signature realinhado a R$ 409.990 com snapshot no histórico. |
| Especificações | Ioniq 5 passa a exibir a bateria de 84 kWh publicada pelo site/catálogo oficial Hyundai; Yuan Plus AWD com autonomia PBEV/Inmetro de 378 km conforme a página oficial do modelo. |
| Nomenclatura | Entrada do catálogo renomeada para Mercedes-Benz EQB 250+, idêntica à versão atual da montadora (URL do veículo preservada). |
| Disponibilidade | BYD eT3 marcado como descontinuado (fora do menu oficial; FIPE lista apenas o ano 2022). |
| Proveniência | Cobertura verificada subiu de 171/763 para **307/763** campos com fonte oficial direta por campo, incluindo os lotes de todas as marcas restantes e a auditoria ponta a ponta da tabela PBEV. |
| Verificação | TDD RED→GREEN em cada lote, 273/273 testes, TypeScript, build Vite, rotas estáticas, scanner de segredos e verificador de proveniência aprovados. |

## 25/08/2026 · Blocos 4 e 5 da revisão do catálogo

| Área | Mudança pública |
|---|---|
| Preço oficial | BMW i7 xDrive60 alinhado à tabela da montadora (R$ 1.373.950), com teste de regressão e snapshot no histórico de preços. |
| Correções aprovadas | 15 valores em 12 veículos após evidência oficial e aprovação explícita: linha Volvo (EX30 Plus/Ultra, EX40, EC40, EX90 com potência e torque da versão vendida), Blazer EV RS, EQA 250 (autonomia Inmetro), EQE 350 (potência e carregamento CA) e BYD Seal, Yuan Pro e Dolphin Plus. |
| Descontinuações | BMW i4 eDrive35 (linha oficial reduzida a eDrive40/M50) e Mercedes-Benz EQE 300 SUV (substituído pelo 350+) marcados como fora de linha. |
| Proveniência | Registro ampliado de 3 para 7 campos por veículo (preço, autonomia, consumo, potência, bateria, carregamento, disponibilidade); cobertura verificada subiu de 5/763 para 62/763 com fonte oficial por campo, sem transformar ausência de fonte em estimativa. |
| Documentação | Matriz de proveniência por campo e relatórios de lote (Volvo, marcas e itens 1–4) publicados em `.github/data/`; handoff atualizado com o estado real dos blocos. |
| Verificação | TDD RED→GREEN em cada lote, 262/265 testes (3 falhas pré-existentes conhecidas em testes de workflow), TypeScript, build Vite, rotas estáticas, scanner de segredos, CI/deploy e checagens ao vivo aprovadas. |


## 25/08/2026 · Handoff da revisão do catálogo

- Documentada a sequência de blocos da revisão do catálogo em [`docs/CATALOG_REVIEW_HANDOFF.md`](./docs/CATALOG_REVIEW_HANDOFF.md), com commits, estado, relatório de preços e instruções de retomada independentes do modelo de LLM.
- Blocos 1, 2 e 3 permanecem concluídos e publicados.
- Bloco 4 tem pesquisa concluída, mas nenhuma alteração de preço foi aplicada; o relatório registra uma divergência confirmada no BMW i7 e três casos ambíguos.
- Blocos 5 e 6 permanecem na fila.
- A documentação não autoriza alteração, commit, push ou deploy; qualquer mudança futura deve seguir TDD, regenerar artefatos e passar pelas validações do repositório.


## 15/08/2026 · Piloto único de um lead gratuito

| Área | Mudança pública |
|---|---|
| Landing | Todos os acessos a `/parceiros/`, independentemente de campanha ou UTM, exibem o mesmo limite de 1 lead qualificado e aceito, sem custo, por parceiro. |
| Candidatura | O formulário envia `termsVersion=2026-08-14-pilot-one-lead-v2` e `freePilotLeadLimit=1`, sem fallback para contrato de dois leads. |
| Continuidade | O primeiro lead qualificado e aceito não tem custo; qualquer lead adicional depende de nova proposta, contrato e aceite formal. Não há promessa de aprovação, volume ou conversão. |
| Histórico | Aceites e comunicações anteriores não são reescritos. |
| Verificação | TDD RED→GREEN, 209/209 testes, build Vite, rota estática e scanner de segredos aprovados. |

## 14/08/2026 · Qualificação q2 e proposta de valor para parceiros

| Área | Mudança pública |
|---|---|
| Parceiros | A landing passa a explicar o contexto entregue antes do contato: serviço, região, perfil, imóvel, prazo, preferência de contato, consentimento e revisão humana. |
| Candidatura | O CTA destaca o piloto gratuito sem prometer aprovação, volume, exclusividade ou conversão. |
| Consumidor | O questionário q2 adiciona preferência obrigatória para o primeiro contato, sem duplicar a pergunta de prazo, e informa com transparência o resumo compartilhado com o parceiro selecionado. |
| Compatibilidade | A versão do questionário acompanha o lead; formulários legados permanecem compatíveis com a API durante o rollout. |
| Privacidade | A política pública explicita preferência de contato e versão do questionário entre os dados tratados. |
| Verificação | TDD RED→GREEN, 209/209 testes, build Vite, rota estática e scanner de segredos aprovados. |

## 14/08/2026 · Solicitações de limpeza de placas solares

| Área | Mudança pública |
|---|---|
| Formulário | “Limpeza de placas solares” passa a ser uma opção de serviço, com qualificação obrigatória pela quantidade aproximada de placas. |
| Cobertura | O formulário reúne 21 cidades de SP cobertas pelos parceiros homologados para wallbox, energia solar e limpeza solar. |
| Entrada | Banner, simulador, consultor e deep links `/interesse` direcionam a nova modalidade sem convertê-la em energia solar genérica. |
| Privacidade | Consentimento explícito, revisão humana e compartilhamento somente com parceiro selecionado permanecem obrigatórios; a política pública foi atualizada. |
| Verificação | 209/209 testes, build Vite com rota estática e scanner de segredos aprovados. |

## 14/08/2026 · Limpeza de sistema solar no programa de parceiros

| Área | Mudança pública |
|---|---|
| Categoria | A landing e a candidatura passam a incluir “Limpeza de sistema de placa solar” entre as modalidades disponíveis para cadastro em SP; o encaminhamento depende de cobertura operacional. |
| Transparência | O valor previsto após o piloto é R$ 35 por lead qualificado e aceito, sempre sujeito à formalização de continuidade já descrita na landing. |
| Consentimento | Novas candidaturas usam termos versionados em 14/08/2026; versões anteriores permanecem preservadas. |
| SEO | Metadata estática e dinâmica e roadmap público foram alinhados à nova modalidade. |
| Verificação | 206/206 testes, build Vite, rota estática, scanner de segredos e inspeção visual local aprovados. |

## 13/08/2026 · Validação visível no formulário de interesse

| Área | Mudança pública |
|---|---|
| Experiência | Pendências obrigatórias agora exibem aviso explícito ao lado do botão de envio, inclusive no navegador interno do WhatsApp. |
| Mensuração | Início, validação local, tentativa, sucesso e erro geram pageviews virtuais agregadas, sem valores de campos ou dados pessoais. |
| Verificação | 206/206 testes, build Vite e scanner do artifact aprovados. |

## 02/08/2026 · Funil de parceiros e landing orientada à conversão

| Área | Mudança pública |
|---|---|
| Proposta | Headline e prova de produto passam a explicar o valor para fornecedores antes dos detalhes comerciais. |
| Formulário | Candidatura aparece antes dos preços e oferece apenas as modalidades ativas de wallbox e energia solar. |
| Transparência | Termos completos permanecem acessíveis no formulário; preços futuros continuam visíveis depois da candidatura. |
| Mensuração | Etapas de CTA, início, validação, tentativa, sucesso e erro mantêm eventos próprios e também geram pageviews virtuais agregadas, sem dados pessoais. |
| SEO | Metadata estática e dinâmica da rota de parceiros permanecem alinhadas às modalidades ativas. |
| Verificação | 201/201 testes, build Vite, rotas estáticas, scanner do artifact, E2E local com POST isolado e smoke de produção aprovados. |

## 01/08/2026 · Manutenção mensal de dados auditável

| Área | Mudança pública |
|---|---|
| Fontes oficiais | Coletores de combustíveis, eletricidade e PBEV usam fontes públicas atuais, retry com timeout e emitem evidências estruturadas. |
| Segurança operacional | Falha, ausência de resultado ou cobertura crítica parcial bloqueiam conclusão automática em vez de simular ausência de mudanças. |
| Catálogo | Proveniência por veículo e por campo crítico foi versionada; dados legados sem evidência permanecem explicitamente não verificados. |
| Descoberta | Notícias geram watchlist, não mutações automáticas; híbridos, infraestrutura e falsos positivos de substring são filtrados. |
| Auditoria | Uma issue mensal idempotente agrega status, cobertura, PRs, fontes, ações e critérios; PRs existentes são reutilizados por título exato. |
| Verificação | 193/193 testes, build Vite, rotas estáticas e scanner do artifact aprovados. |

## 31/07/2026 · Oferta versionada de um lead válido

| Área | Mudança pública |
|---|---|
| Landing | Convites da campanha versionada exibem 1 lead válido e aceito sem custo; acesso padrão permanece em até 2. |
| Consentimento | A oferta envia `termsVersion=2026-07-31-pilot-one-lead-v1` e `freePilotLeadLimit=1`; o contrato padrão envia `pilot-v2` e limite `2`. |
| Consistência | Título, métricas, explicação comercial, checkbox e payload usam o mesmo limite resolvido pela campanha atual. |
| Histórico | Termos e candidaturas anteriores não são reescritos. |

## 30/07/2026 · Piloto ajustado para dois leads gratuitos

| Área | Mudança pública |
|---|---|
| Landing | `/parceiros/` passa a limitar o piloto a até 2 leads qualificados aceitos por parceiro, sem cobrança durante o piloto. |
| Consentimento | Novas candidaturas enviam `termsVersion=2026-07-30-pilot-v2`, vinculando o aceite ao texto atualizado. |
| Continuidade | Os valores futuros permanecem Wallbox PF R$ 100, Wallbox PJ R$ 150 e energia solar PF/PJ R$ 250 por lead aceito, sempre após nova formalização. |
| Histórico | O registro abaixo documenta corretamente o contrato público anterior de 3 leads e não foi reescrito. |
| Verificação | 170/170 testes, build Vite, rotas estáticas e scanner do artifact aprovados. |

## 29/07/2026 · Programa de parceiros com piloto e preços futuros transparentes

| Área | Mudança pública |
|---|---|
| Landing | `/parceiros/` explica o piloto de até 3 leads aceitos sem cobrança e apresenta os valores previstos para continuidade. |
| Transparência | Wallbox PF R$ 100, Wallbox PJ R$ 150 e energia solar PF/PJ R$ 250 por lead aceito após o piloto. |
| Limite | Nenhum lead adicional é encaminhado antes de nova proposta, contrato, estrutura jurídica e fiscal adequadas, forma de pagamento e aceite formal. |
| Consentimento | A candidatura envia `termsVersion=2026-07-29-pilot-v1`, permitindo auditoria do texto aceito. |
| Privacidade | O frontend público envia apenas dados informados no formulário; operação administrativa e dados persistidos ficam fora deste repositório. |
| Engenharia | Contrato TypeScript explícito, testes de conteúdo/payload e build estático com scanner de segredos. |
| Verificação | 170/170 testes, build Vite e scanner do artifact aprovados. |

### Fronteira do repositório público

- removidos scripts de sincronização de máquinas e documentação de paths locais;
- `ROADMAP.md`, `DEVLOG.md`, `DEPLOY.md` e `CLAUDE.md` agora contêm apenas contexto adequado ao público;
- dashboards, dados, regras operacionais e runbooks detalhados permanecem em serviço/repositório privado;
- o contrato HTTP necessário ao frontend continua público e testável.

## 29/07/2026 · Rotas estáticas e atribuição

- URL canônica de parceiros normalizada para `/parceiros/`.
- Rotas estáticas geradas no build para compatibilidade com GitHub Pages.
- Parâmetros UTM preservados sem criar URLs inválidas.
- Metadados SEO e Open Graph próprios para a página de parceiros.

## Julho de 2026 · Captura consentida de interesse

- Fluxo separado para consumidores interessados em wallbox ou energia solar.
- Consentimento explícito antes da submissão.
- Eventos analíticos sem dados pessoais.
- Feature flag de build para rollout controlado.

## Agosto de 2026 · Proposta de experiências reais de uso

- Definida a feature pública para receber relatos de proprietários com foto do painel e contexto da medição.
- A especificação separa dado homologado, resultado do simulador, consumo observado no painel e medição independente.
- O escopo prevê aviso claro, consentimento explícito para eventual uso editorial, opção de publicação anônima, análise prévia independente, limites de upload e remoção de metadados quando suportado pela infraestrutura.
- O envio não garante publicação ou seleção: a plataforma decide de forma independente quais casos podem ser usados.
- A feature não publica automaticamente, não transforma um caso individual em média ou promessa e não inclui dados pessoais no frontend ou no build.
- Evolução futura mapeada: com base robusta de relatos revisados, criar uma biblioteca pública agregada, com seção própria e possíveis resumos contextuais nas fichas dos veículos.
- Especificação: `docs/REAL_USE_EXPERIENCES.md`.
- Implementação do formulário, fluxo técnico de recebimento e superfície pública ainda não iniciada.

## 2026 · Segurança do frontend e supply chain

- Content Security Policy no documento estático.
- Sanitização de entradas e detecção de padrões de prompt injection.
- GitHub Actions com permissões mínimas e dependências pinadas.
- Scanner bloqueia `.env`, private keys e credenciais conhecidas no artifact `dist/`.
- Source maps não são publicados no artifact de produção.

## 2026 · Catálogo, TCO e planejamento de rota

- Catálogo BEV com dados PBE/INMETRO e filtros avançados.
- Comparações compartilháveis por URL.
- Simuladores de economia, IPVA e TCO com premissas editáveis.
- Planejamento de rota com estimativa energética e fontes públicas de eletropostos.
- PWA responsiva, bilíngue e instalável.

## Política deste devlog

Pode entrar:

- arquitetura frontend;
- decisões de UX;
- contratos públicos;
- métricas de teste e build;
- segurança do artifact;
- fontes públicas e metodologia.

Não pode entrar:

- URLs administrativas;
- nomes e condições individuais de parceiros;
- IPs, paths pessoais ou detalhes de VPS;
- cron jobs, tokens, credenciais ou nomes de secrets;
- dados pessoais;
- lógica operacional que pertença ao serviço privado.
