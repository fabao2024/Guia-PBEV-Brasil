# Checagem mensal de valores FIPE

Coleta assistida mensal dos valores da Tabela FIPE das versões mais
vendidas exibidas na ficha e usadas na desvalorização do TCO.
Os valores são versionados em `src/constants/fipeValues.ts`, com mês
de referência e fonte rotulados na UI ("Tabela FIPE, referência
dez/2026, via API Parallelum"). Nada muda no ar sem aprovação do
mantenedor (PR + merge).

## Fonte e limites

- **API Parallelum** (`https://parallelum.com.br/fipe/api/v1`):
  serviço independente que reproduz a Tabela FIPE mensal. A FIPE
  oficial (veiculos.fipe.org.br) não oferece API pública gratuita.
- Limite gratuito: 500 requisições/dia sem autenticação (1.000 com
  token gratuito). Uma rodada usa ~5 requisições por versão mapeada.
- Risco conhecido: fonte não-oficial reproduzindo tabela pública.
  Conferir valores amostrados contra outras reproduções da mesma
  referência (ou fipe.org.br) antes de aprovar a atualização mensal.

## O que há aqui

- `check.mjs` — checker em Node (sem dependências, `fetch` nativo).
  Lê o mapeamento slug ↔ (marca, modelo, ano) de
  `src/constants/fipeValues.ts`, busca os valores atuais e gera
  relatório markdown + JSON em `reports/` com armazenado vs API,
  mês de referência, divergência de `CodigoFipe`, ano-modelo novo,
  ano anterior que passou a existir e retenção recalculada.
  **Não altera `src/constants/fipeValues.ts` e não abre PR.**
- `reports/` — relatórios gerados (não commitados; o checker os
  recria a cada rodada).

## Como rodar (a partir da raiz do repo)

```bash
node tools/fipe-check/check.mjs [--out <caminho-do-relatorio.md>]
```

- Pausa de 500 ms entre requisições; 1 retry; em HTTP 429 a rodada
  para e o relatório registra o bloqueio (exit code 1).
- Duração estimada: ~5 min para as 60 versões mapeadas (~270 requisições).

## Rotina mensal proposta

1. Rodar o checker após a virada da referência FIPE (início do mês).
2. Se houver variação de valores, novo mês de referência, ano-modelo
   novo ou anterior recém-disponível: atualizar
   `src/constants/fipeValues.ts` (valores, `FIPE_REFERENCE_LABEL`,
   fonte) e os testes pinados, em PR para aprovação do mantenedor.
3. Conferir 2–3 valores amostrados contra outra reprodução da mesma
   referência antes do merge.
4. Sem variação: nenhuma mudança.

## Escopo e correspondência

Entram os modelos dos rankings ABVE (`src/constants/bestSellers.ts`,
geral e por propulsão) com correspondência inequívoca entre a versão do
Guia e a da tabela. Fora: GWM Ora 5 BEV45 (a linha "Ora 05" é anterior a
ele e vale para o BEV58) e Corolla Cross Hybrid (a tabela separa XRV e
XRX; o Guia tem uma ficha só). Modelo novo em um ranking entra pelo mesmo
processo: mapear marca → modelo → ano na API, pinar nos testes e revisar
em PR.

## Série mensal por ano-modelo

`history` (ano mais recente) e `historyByYear` (demais anos e zero km,
chave 32000) vêm de `/api/v2/cars/{codigoFipe}/years/{anoId}/history`,
que na versão gratuita cobre as 3 referências mais recentes. A cada mês,
acrescentar o ponto novo sem apagar os anteriores.

## Como o dado é usado

- **Ficha** (`/carro/:slug`): bloco FIPE só quando há dado — valor do
  zero km e de todos os anos-modelo publicados, percentual do zero km,
  série mensal de cada ano, variação vs preço de catálogo e retenção
  observada, com fonte e código FIPE.
- **TCO**: com retenção observada (ano-modelo anterior ÷ zero km), a
  desvalorização do lado EV usa a taxa observada limitada a
  3–20%/ano, com premissa explícita no simulador. Sem retenção
  observável (sem ano anterior, com salto de ano ou sem ano-modelo do ano
  da referência), vale a premissa padrão do Guia (9,5%/ano).
