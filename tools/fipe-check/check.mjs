/**
 * Checagem mensal dos valores FIPE versionados (DRY-RUN).
 *
 * Lê o mapeamento slug ↔ (marca, modelo, ano) de
 * src/constants/fipeValues.ts, busca os valores atuais na API
 * Parallelum (serviço independente que reproduz a Tabela FIPE mensal)
 * e gera relatório markdown + JSON em reports/ com:
 *  - valor armazenado vs valor atual de cada ano-modelo/zero km
 *  - mudança do mês de referência e divergência de CodigoFipe (alerta)
 *  - ano-modelo novo disponível (ex.: virada 2027 → 2028) e
 *    ano-modelo anterior que passou a existir (retenção observável)
 *  - retenção/desvalorização observada recalculada
 *
 * NÃO altera src/constants/fipeValues.ts e NÃO abre PR — só relatório.
 * A atualização mensal é assistida: com o relatório, os valores novos
 * são versionados em PR para aprovação do mantenedor; nada muda no
 * ar sem merge.
 *
 * Uso: node tools/fipe-check/check.mjs [--out <caminho-do-relatorio.md>]
 *
 * Limites da fonte: API Parallelum gratuita permite 500 requisições/
 * dia sem autenticação (1.000 com token gratuito). Uma rodada usa
 * ~5 requisições por versão mapeada (anos + cada ano-modelo + zero
 * km), com pausa entre elas. Em HTTP 429 a rodada para e o relatório
 * registra o bloqueio.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FIPE_VALUES = path.join(ROOT, 'src', 'constants', 'fipeValues.ts');
const API_BASE = 'https://parallelum.com.br/fipe/api/v1';
const DELAY_MS = 500;
const TIMEOUT_MS = 30000;

/**
 * Extrai o mapeamento de fipeValues.ts. O formato das entradas é
 * pinado por teste (src/utils/__tests__/fipe.test.ts); se o parse não
 * encontrar entradas, o script falha em vez de gerar relatório vazio.
 */
export function parseFipeValues(source) {
  const referenceLabel = source.match(/FIPE_REFERENCE_LABEL = '([^']+)'/)?.[1] ?? null;
  const referenceMonth = source.match(/REFERENCE_MONTH = '([^']+)'/)?.[1] ?? null;
  const entryPattern =
    /slug: '([^']+)', brandId: (\d+), modelId: (\d+),\s*\n\s*fipeCode: '([^']+)', fipeModelName: '([^']*)', fuel: '([^']+)',\s*\n\s*referenceMonth: REFERENCE_MONTH,\s*\n\s*current: \{ modelYear: (\d+), anoId: '([^']+)', value: (\d+) \},\s*\n\s*previous: (?:\{ modelYear: (\d+), anoId: '([^']+)', value: (\d+) \}|null),\s*\n\s*zeroKm: \{ modelYear: (\d+), anoId: '([^']+)', value: (\d+) \},\s*\n\s*older: \[([^\]]*)\],/g;
  const entries = [];
  for (const match of source.matchAll(entryPattern)) {
    const [, slug, brandId, modelId, fipeCode, fipeModelName, fuel,
      currentYear, currentAnoId, currentValue,
      previousYear, previousAnoId, previousValue,
      zeroKmYear, zeroKmAnoId, zeroKmValue, olderSource] = match;
    entries.push({
      slug,
      brandId: Number(brandId),
      modelId: Number(modelId),
      fipeCode,
      fipeModelName,
      fuel,
      current: { modelYear: Number(currentYear), anoId: currentAnoId, value: Number(currentValue) },
      previous: previousYear
        ? { modelYear: Number(previousYear), anoId: previousAnoId, value: Number(previousValue) }
        : null,
      zeroKm: { modelYear: Number(zeroKmYear), anoId: zeroKmAnoId, value: Number(zeroKmValue) },
      older: [...olderSource.matchAll(/modelYear: (\d+), anoId: '([^']+)', value: (\d+)/g)]
        .map(([, year, anoId, value]) => ({ modelYear: Number(year), anoId, value: Number(value) })),
    });
  }
  return { referenceLabel, referenceMonth, entries };
}

/** "R$ 113.374,00" → 113374 */
export function parseBrl(value) {
  if (typeof value !== 'string') return null;
  const cleaned = value.replace(/[^\d,]/g, '').replace(',', '.');
  if (!cleaned) return null;
  const numeric = Number(cleaned);
  return Number.isFinite(numeric) ? numeric : null;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (response.status === 429) {
        throw new Error(`HTTP 429 (limite da API) em ${url}`);
      }
      if (!response.ok) throw new Error(`HTTP ${response.status} em ${url}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      if (String(error.message).includes('429')) throw error;
      await sleep(2000);
    }
  }
  throw lastError;
}

function fmtBrl(value) {
  return value === null || value === undefined
    ? '—'
    : `R$ ${value.toLocaleString('pt-BR')}`;
}

function fmtPct(value) {
  return value === null || value === undefined
    ? '—'
    : `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

async function checkEntry(entry) {
  const base = `${API_BASE}/carros/marcas/${entry.brandId}/modelos/${entry.modelId}`;
  const result = { slug: entry.slug, fipeCode: entry.fipeCode, alerts: [], rows: [] };

  const anos = await fetchJson(`${base}/anos`);
  await sleep(DELAY_MS);
  const modelYears = anos
    .map((ano) => Number(String(ano.codigo).split('-')[0]))
    .filter((year) => year !== 32000)
    .sort((a, b) => b - a);
  const newestYear = modelYears[0] ?? null;
  if (newestYear !== null && newestYear > entry.current.modelYear) {
    result.alerts.push(
      `ano-modelo novo disponível: ${newestYear} (armazenado: ${entry.current.modelYear}) — ` +
      'atualizar current/previous no PR mensal',
    );
  }
  if (!entry.previous && modelYears.includes(entry.current.modelYear - 1)) {
    result.alerts.push(
      `ano-modelo anterior ${entry.current.modelYear - 1} passou a existir — ` +
      'retenção observável a partir da próxima atualização',
    );
  }

  const storedYears = new Set([entry.current, entry.previous, ...entry.older].filter(Boolean).map((y) => y.modelYear));
  const missingYears = modelYears.filter((year) => year < entry.current.modelYear && !storedYears.has(year));
  if (missingYears.length > 0) {
    result.alerts.push(`ano-modelo publicado na tabela e fora do Guia: ${missingYears.join(', ')} — incluir em older`);
  }

  const slots = [
    ['atual', entry.current],
    ...(entry.previous ? [['anterior', entry.previous]] : []),
    ...entry.older.map((year) => [String(year.modelYear), year]),
    ['zero km', entry.zeroKm],
  ];
  const fetched = {};
  for (const [label, slot] of slots) {
    const data = await fetchJson(`${base}/anos/${slot.anoId}`);
    await sleep(DELAY_MS);
    const value = parseBrl(data.Valor);
    fetched[label] = value;
    result.referenceMonth = data.MesReferencia ?? null;
    if (data.CodigoFipe && data.CodigoFipe !== entry.fipeCode) {
      result.alerts.push(
        `CodigoFipe divergente em ${label}: armazenado ${entry.fipeCode}, API ${data.CodigoFipe}`,
      );
    }
    result.rows.push({
      slot: label,
      anoId: slot.anoId,
      stored: slot.value,
      fetched: value,
      diffPct: value !== null && slot.value > 0 ? (value / slot.value - 1) * 100 : null,
    });
  }

  const referenceYear = Number(String(result.referenceMonth ?? '').match(/\d{4}/)?.[0] ?? 0);
  if (entry.previous && entry.current.modelYear >= referenceYear && fetched['anterior'] && fetched['zero km']) {
    const retention = fetched['anterior'] / fetched['zero km'];
    result.retentionPct = retention * 100;
    result.observedDepreciationPct = Math.min(20, Math.max(3, (1 - retention) * 100));
  }
  return result;
}

async function main() {
  const outArgIndex = process.argv.indexOf('--out');
  const source = readFileSync(FIPE_VALUES, 'utf8');
  const { referenceLabel, referenceMonth, entries } = parseFipeValues(source);
  if (entries.length === 0) {
    console.error('Nenhuma entrada FIPE parseada de src/constants/fipeValues.ts — formato mudou?');
    process.exit(1);
  }

  const results = [];
  const errors = [];
  for (const entry of entries) {
    try {
      results.push(await checkEntry(entry));
      console.log(`ok ${entry.slug}`);
    } catch (error) {
      errors.push({ slug: entry.slug, error: String(error.message ?? error) });
      console.error(`erro ${entry.slug}: ${error.message ?? error}`);
      if (String(error.message).includes('429')) break;
    }
  }

  const fetchedReference = results.find((r) => r.referenceMonth)?.referenceMonth ?? null;
  const changed = results.some((r) => r.rows.some((row) => row.diffPct !== null && Math.abs(row.diffPct) > 0.001));
  const lines = [
    `# Checagem FIPE — ${new Date().toISOString().slice(0, 10)}`,
    '',
    `- Referência armazenada: ${referenceMonth ?? '—'} (${referenceLabel ?? '—'})`,
    `- Referência retornada pela API: ${fetchedReference ?? '—'}`,
    `- Versões mapeadas: ${entries.length}; verificadas: ${results.length}; erros: ${errors.length}`,
    `- Valores mudaram: ${changed ? 'sim — propor atualização em PR' : 'não'}`,
    '',
  ];
  for (const result of results) {
    lines.push(`## ${result.slug} (FIPE ${result.fipeCode})`, '');
    lines.push('| Slot | anoId | Armazenado | API | Variação |', '|---|---|---|---|---|');
    for (const row of result.rows) {
      lines.push(`| ${row.slot} | ${row.anoId} | ${fmtBrl(row.stored)} | ${fmtBrl(row.fetched)} | ${fmtPct(row.diffPct)} |`);
    }
    if (result.retentionPct !== undefined) {
      lines.push('', `Retenção observada (anterior ÷ zero km): ${fmtPct(result.retentionPct)} · desvalorização aplicada no TCO: ${fmtPct(result.observedDepreciationPct)}/ano (clamp 3–20%).`);
    }
    for (const alert of result.alerts) lines.push('', `⚠ ${alert}`);
    lines.push('');
  }
  for (const error of errors) {
    lines.push(`## ${error.slug}`, '', `Erro na coleta: ${error.error}`, '');
  }
  lines.push(
    'Fonte: Tabela FIPE via API Parallelum (serviço independente que reproduz a tabela mensal).',
    'Este relatório não altera código; a atualização é versionada em PR para aprovação do mantenedor.',
    '',
  );

  const reportsDir = path.join(ROOT, 'tools', 'fipe-check', 'reports');
  mkdirSync(reportsDir, { recursive: true });
  const stamp = new Date().toISOString().slice(0, 10);
  const reportPath = outArgIndex >= 0
    ? path.resolve(process.argv[outArgIndex + 1])
    : path.join(reportsDir, `fipe-check-${stamp}.md`);
  writeFileSync(reportPath, lines.join('\n'));
  writeFileSync(
    reportPath.replace(/\.md$/, '.json'),
    JSON.stringify({ referenceLabel, referenceMonth, fetchedReference, results, errors }, null, 2),
  );
  console.log(`Relatório: ${reportPath}`);
  if (errors.length > 0) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
