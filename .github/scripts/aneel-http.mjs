import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fetchWithRetry } from './maintenance-core.mjs';

const execFileAsync = promisify(execFile);
const OFFICIAL_ORIGIN = 'https://dadosabertos.aneel.gov.br';

function isConnectTimeout(error, depth = 0) {
  if (!error || depth > 4) return false;
  return error.code === 'UND_ERR_CONNECT_TIMEOUT'
    || isConnectTimeout(error.cause, depth + 1);
}

export async function fetchAneelJson(url, {
  fetchSource = fetchWithRetry,
  runCurl = execFileAsync,
} = {}) {
  const parsed = new URL(url);
  if (parsed.origin !== OFFICIAL_ORIGIN || parsed.username || parsed.password
    || !['/api/3/action/package_show', '/api/3/action/datastore_search'].includes(parsed.pathname)) {
    throw new Error('Endpoint ANEEL fora da API oficial permitida');
  }

  let data;
  try {
    const response = await fetchSource(parsed.href, {
      headers: { Accept: 'application/json', 'User-Agent': 'GuiaPBEV-Bot/2.0' },
    }, { attempts: 5, retryDelayMs: 5_000 });
    if (!response.ok) throw new Error(`ANEEL retornou HTTP ${response.status}`);
    data = await response.json();
  } catch (error) {
    if (!isConnectTimeout(error)) throw error;
    // Alternate TLS/network stack, same live official source. No cached data,
    // insecure TLS, redirects or shell interpolation.
    let stdout;
    try {
      ({ stdout } = await runCurl('curl', [
        '--ipv4', '--fail', '--silent', '--show-error', '--proto', '=https',
        '--connect-timeout', '30', '--max-time', '60', '--max-filesize', '8388608',
        '--header', 'Accept: application/json', '--user-agent', 'GuiaPBEV-Bot/2.0',
        '--url', parsed.href,
      ], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, timeout: 65_000, windowsHide: true }));
    } catch {
      // Do not include curl stderr: it may contain connection addresses.
      throw new Error(`ANEEL: timeout de conexão no fetch e falha no transporte alternativo em ${parsed.origin}${parsed.pathname}`);
    }
    data = JSON.parse(stdout);
  }
  if (!data?.success) throw new Error('ANEEL retornou success=false');
  return data.result;
}
