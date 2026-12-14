# Checagem automática de preços — afiliados

Job mensal aprovado por Fabio em 10/12/2026: reavaliar os produtos afiliados
por slot e propor trocas quando um similar mais barato passa o pick atual.
Nada muda no ar sem aprovação dele (PR).

## O que há aqui

- `check.mjs` — checker em Node (sem dependências, usa `fetch` nativo).
  Lê `src/constants.ts`, coleta o preço ao vivo de cada anúncio com link,
  compara por slot e gera relatório markdown + JSON em `reports/`.
  O relatório também lista a **janela dos Compatíveis** (regra de dois
  níveis, 14/12/2026): cada produto `nivel: 'compativel'` com dias desde
  `nivelDesde` e o marco vencendo/perto — leitura intermediária aos 45
  dias, decisão (promover/manter/sair, proposta no mesmo PR) aos 90.
  **Não altera `src/constants.ts` e não abre PR.**
- `reports/` — relatórios gerados (não commitados; o checker os recria
  a cada rodada).

## Como rodar (na VPS, a partir da raiz do repo)

```bash
node tools/price-check/check.mjs [--out <caminho-do-relatorio.md>]
```

- Intervalo de 3 s entre requisições; 1 retry; em HTTP 403/429/503 a
  fonte é pausada nesta rodada (os demais itens daquela fonte ficam
  "não tentado") e a coleta segue na outra fonte.
- Duração estimada: ~3–5 min para os 21 produtos com link.

## Extração (corrigido no dry-run de 10/12/2026)

- **Amazon**: preço principal = hidden input `customerVisiblePrice`
  (preço do buy box). O `apex-pricetopay-value` traz o preço COM
  desconto aplicado (ex.: 699,99 → 664,99) e é registrado só como info.
  `priceAmount`/`displayPrice` = total parcelado, não usar.
  Avaliação: nota + nº de avaliações extraíveis.
- **Mercado Livre**: preço = og:title da página de perfil social do
  afiliado (destino do meli.la), aceito só se o título contiver um token
  distintivo do nome do produto (validação de marca). O `"price":` do
  JSON da página NÃO é usado (a página traz um feed com vários itens;
  o primeiro `"price":` é arbitrário — gerou 6 preços errados no
  primeiro dry-run). Algumas páginas de share vêm sem os dados do item
  (shell) → produto fica "sem preço", nunca com preço errado.
  Avaliação/vendas: não extraíveis dessa página.
- **Preço de comparação** = menor preço à vista (Pix/à vista).

## Regra de troca (aprovada por Fabio em 10/12/2026)

1. **Atualização de `priceRef`** (só o preço exibido): variação ≥ 2% ou ≥ R$ 10
   entre o preço ao vivo e o `priceRef` → propor `priceRef` + `priceRefDate`.
2. **Troca do pick do box**: desafiante do mesmo slot, com link ativo,
   ≥ 5% mais barato que o pick atual, avaliação ≥ 4,5★ (quando disponível),
   mesmo requisito técnico (potência, Tipo 2), sem anúncio internacional.
   A troca é de prioridade em `selectProductsForCar` e vai para PR.
3. **Sem dados de avaliação/vendas** → o desafiante vira "candidato a
   verificação manual", não proposta automática.
4. **Tiers distintos não competem**: Mini EVE (segurança) e WEG Wall G2
   (premium/condomínio) ficam fora da disputa de preço do slot.
5. **Preço de comparação** = menor preço à vista (Pix/à vista). Na Amazon,
   `priceAmount` é o total parcelado e não é usado.

## Slots (ver `SLOTS` em check.mjs)

- Portátil 3,5 kW: pick VEDO 3,5 kW; desafiante MF Power 3,5 kW (sem link);
  Mini EVE fora da disputa (segurança).
- Portátil 7 kW: pick VIGOMOT; desafiantes TAYNIU, Brave Bull, VEDO 7,6 kW,
  Genérico 7 kW.
- Wallbox 7,4 kW: pick MF Power Wallbox; desafiantes Intelbras Home,
  Tramontina; WEG Wall G2 fora da disputa (premium).
- Wallbox 11 kW: só Waybox (sem disputa).
- Wallbox 22 kW: pick WEG Parking G2; desafiantes Livoltek ATOM, NeoCharge.
- V2L: slots por marca/modelo, sem disputa entre eles (adaptador V2L não
  é universal) — EVSPLUGS versão Geely só para Geely com suporte; cabo
  Auxom só para BYD e DENZA D9 com suporte (GWM fora até confirmar
  Ora/Haval); plugue GWM/Ora 5 só para Ora 5 BEV45/BEV58; CVLITE só para
  GAC Aion UT Premium/Elite, Aion Y Elite e BAIC Arcfox T1 Pro/Max.
  Modelo com V2L sem produto compatível registrado fica sem item V2L
  no box.
- Cabos e kit porta-malas: só atualização de `priceRef`, sem disputa.

Os produtos Amazon (VEDO 3,5 kW, TAYNIU, VEDO 7,6 kW, Genérico 7 kW,
MF Power Wallbox) entram na coleta quando a PR dos afiliados Amazon for
mergeada — hoje estão sem link na `main` e são ignorados. Produtos novos
precisam de mapeamento em `SLOTS` no script; ids sem slot são registrados
como "sem-slot", sem disputa de pick.

## Limitações conhecidas (10/12/2026)

- **Amazon** bloqueia acesso automatizado de forma intermitente
  (página genérica de erro / "automated access"). Quando bloquear, o
  checker registra o bloqueio e interrompe a coleta.
- **Mercado Livre**: a URL direta do anúncio cai no gate de verificação;
  o preço vem da página de perfil social do afiliado (destino do meli.la).
  Frescura média — cruzar no Chrome do Fabio antes de propor troca com
  base só em ML.
- Avaliação/vendas: extraíveis na Amazon (nota + nº de avaliações);
  no ML, não são extraíveis da página de share — ficam null.

## Agendamento (a ligar após o merge desta PR)

- Cron na VPS, mensal, dia 1º às 10:00 (America/Sao_Paulo): roda o
  checker e gera o relatório em `tools/price-check/reports/`.
- Verificação mensal do Muse, dia 1º às 10:30: lê o relatório; se houver
  propostas, cria o PR com as trocas via navegador como fabao2024
  (gh CLI na VPS não tem token) e avisa o Fabio; silêncio se não houver
  nada a propor.
- O script em si só gera o relatório — nunca altera `src/constants.ts`
  nem abre PR.
