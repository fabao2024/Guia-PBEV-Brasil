import { describe, expect, it, vi } from 'vitest';
import { fetchAneelJson } from '../../.github/scripts/aneel-http.mjs';

const url = 'https://dadosabertos.aneel.gov.br/api/3/action/package_show?id=tarifas-distribuidoras-energia-eletrica';

describe('ANEEL official HTTP transport', () => {
  it('uses the live API response without an alternate request when fetch succeeds', async () => {
    const fetchSource = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true, result: { resources: [] } })));
    const runCurl = vi.fn();
    expect(await fetchAneelJson(url, { fetchSource, runCurl })).toEqual({ resources: [] });
    expect(runCurl).not.toHaveBeenCalled();
  });

  it('falls back to verified HTTPS over IPv4 only after a connection timeout', async () => {
    const cause = Object.assign(new Error('connect timeout'), { code: 'UND_ERR_CONNECT_TIMEOUT' });
    const fetchSource = vi.fn().mockRejectedValue(new Error('network failure', { cause }));
    const runCurl = vi.fn().mockResolvedValue({ stdout: JSON.stringify({ success: true, result: { total: 10 } }) });
    expect(await fetchAneelJson(url, { fetchSource, runCurl })).toEqual({ total: 10 });
    expect(runCurl).toHaveBeenCalledWith('curl', expect.arrayContaining([
      '--ipv4', '--fail', '--proto', '=https', '--connect-timeout', '30', '--max-time', '60', '--url', url,
    ]), expect.objectContaining({ timeout: 65_000 }));
    const args = runCurl.mock.calls[0][1];
    expect(args).not.toContain('--insecure');
    expect(args).not.toContain('--location');
  });

  it('does not bypass HTTP or API errors with another transport', async () => {
    for (const response of [
      new Response('unavailable', { status: 503 }),
      new Response(JSON.stringify({ success: false })),
    ]) {
      const fetchSource = vi.fn().mockResolvedValue(response);
      const runCurl = vi.fn();
      await expect(fetchAneelJson(url, { fetchSource, runCurl })).rejects.toThrow();
      expect(runCurl).not.toHaveBeenCalled();
    }
  });

  it('keeps alternate transport failures fail-closed without leaking connection details', async () => {
    const fetchSource = vi.fn().mockRejectedValue(Object.assign(new Error('timeout'), { code: 'UND_ERR_CONNECT_TIMEOUT' }));
    const runCurl = vi.fn().mockRejectedValue(new Error('private connection details'));
    await expect(fetchAneelJson(url, { fetchSource, runCurl })).rejects.toThrow(
      'ANEEL: timeout de conexão no fetch e falha no transporte alternativo em https://dadosabertos.aneel.gov.br/api/3/action/package_show',
    );
  });

  it('rejects invalid or unsuccessful JSON from the alternate transport', async () => {
    const fetchSource = vi.fn().mockRejectedValue(Object.assign(new Error('timeout'), { code: 'UND_ERR_CONNECT_TIMEOUT' }));
    for (const stdout of ['not JSON', JSON.stringify({ success: false })]) {
      const runCurl = vi.fn().mockResolvedValue({ stdout });
      await expect(fetchAneelJson(url, { fetchSource, runCurl })).rejects.toThrow();
    }
  });

  it('rejects unofficial hosts, credentials and endpoints before any network access', async () => {
    const fetchSource = vi.fn();
    const runCurl = vi.fn();
    for (const endpoint of [
      'http://dadosabertos.aneel.gov.br/api/3/action/package_show',
      'https://example.com/api/3/action/package_show',
      'https://user:password@dadosabertos.aneel.gov.br/api/3/action/package_show',
      'https://dadosabertos.aneel.gov.br/other',
    ]) {
      await expect(fetchAneelJson(endpoint, { fetchSource, runCurl })).rejects.toThrow('Endpoint ANEEL');
    }
    expect(fetchSource).not.toHaveBeenCalled();
    expect(runCurl).not.toHaveBeenCalled();
  });
});
