import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CEP_ONLINE_DEFAULT_CACHE_TTL_MS,
  CEP_ONLINE_DEFAULT_ENDPOINT,
  CEP_ONLINE_DEFAULT_RETRIES,
  CEP_ONLINE_DEFAULT_RETRY_DELAY_MS,
  CEP_ONLINE_DEFAULT_TIMEOUT_MS,
  clearCepOnlineCache,
  lookupCepOnline,
  type CepOnlineCacheEntry,
  type CepOnlineFetch,
  type CepOnlineFetchResponse,
  type CepOnlineRecord,
} from '../../src/cep-online.js';

const payload = {
  cep: '01001-000',
  logradouro: 'Praça da Sé',
  complemento: 'lado ímpar',
  bairro: 'Sé',
  localidade: 'São Paulo',
  uf: 'sp',
  ibge: '3550308',
  ddd: '11',
};

const expectedRecord: CepOnlineRecord = {
  cep: '01001000',
  street: 'Praça da Sé',
  complement: 'lado ímpar',
  district: 'Sé',
  city: 'São Paulo',
  state: 'SP',
  ibge: '3550308',
  ddd: '11',
  source: 'viacep',
  cached: false,
};

function response(status: number, body: unknown = payload): CepOnlineFetchResponse {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  };
}

function fetcherFrom(responses: CepOnlineFetchResponse[]): {
  fetch: CepOnlineFetch;
  calls: { url: string; accept: string | undefined }[];
} {
  const calls: { url: string; accept: string | undefined }[] = [];
  const queue = [...responses];
  return {
    calls,
    fetch: (url, init) => {
      calls.push({ url, accept: init.headers['Accept'] });
      const next = queue.shift();
      if (next === undefined) {
        return Promise.reject(new Error('unexpected request'));
      }
      return Promise.resolve(next);
    },
  };
}

afterEach(() => {
  clearCepOnlineCache();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('lookupCepOnline', () => {
  it('exposes default contract constants', () => {
    expect(CEP_ONLINE_DEFAULT_ENDPOINT).toContain('{cep}');
    expect(CEP_ONLINE_DEFAULT_TIMEOUT_MS).toBe(5000);
    expect(CEP_ONLINE_DEFAULT_RETRIES).toBe(2);
    expect(CEP_ONLINE_DEFAULT_RETRY_DELAY_MS).toBe(200);
    expect(CEP_ONLINE_DEFAULT_CACHE_TTL_MS).toBe(86_400_000);
  });

  it('rejects invalid CEP before calling fetch', async () => {
    const fetch = vi.fn<CepOnlineFetch>();
    const result = await lookupCepOnline('123', { fetch });
    expect(result).toMatchObject({ ok: false, code: 'INVALID_CEP' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('normalizes a ViaCEP payload with default endpoint and source', async () => {
    const { fetch, calls } = fetcherFrom([response(200)]);
    const result = await lookupCepOnline('01001-000', {
      fetch,
      retries: 0,
      cacheTtlMs: 0,
    });
    expect(result).toEqual({ ok: true, value: expectedRecord });
    expect(calls).toEqual([
      { url: 'https://viacep.com.br/ws/01001000/json/', accept: 'application/json' },
    ]);
  });

  it('uses a custom endpoint, custom source and empty optional fields', async () => {
    const { fetch, calls } = fetcherFrom([
      response(200, { cep: '01001000', localidade: 'São Paulo', uf: 'SP' }),
    ]);
    const result = await lookupCepOnline('01001000', {
      fetch,
      endpoint: 'https://example.test/cep/{cep}',
      cacheTtlMs: 0,
    });
    expect(calls[0]?.url).toBe('https://example.test/cep/01001000');
    expect(result).toEqual({
      ok: true,
      value: {
        cep: '01001000',
        street: '',
        complement: '',
        district: '',
        city: 'São Paulo',
        state: 'SP',
        ibge: '',
        ddd: '',
        source: 'custom',
        cached: false,
      },
    });
  });

  it('uses global fetch when no fetch option is provided', async () => {
    const { fetch, calls } = fetcherFrom([response(200)]);
    vi.stubGlobal('fetch', fetch);
    const result = await lookupCepOnline('01001000', { cacheTtlMs: 0 });
    expect(result.ok).toBe(true);
    expect(calls).toHaveLength(1);
  });

  it('returns NETWORK_ERROR when fetch is unavailable', async () => {
    vi.stubGlobal('fetch', undefined);
    const result = await lookupCepOnline('01001000', { cacheTtlMs: 0 });
    expect(result).toMatchObject({ ok: false, code: 'NETWORK_ERROR' });
  });

  it('caches successful lookups in the default cache until cleared', async () => {
    const { fetch, calls } = fetcherFrom([response(200), response(200)]);
    vi.stubGlobal('fetch', fetch);
    const first = await lookupCepOnline('01001000');
    expect(first).toEqual({ ok: true, value: expectedRecord });
    const second = await lookupCepOnline('01001000');
    expect(second).toEqual({ ok: true, value: { ...expectedRecord, cached: true } });
    expect(calls).toEqual([
      { url: 'https://viacep.com.br/ws/01001000/json/', accept: 'application/json' },
    ]);
  });

  it('returns cached records and fetches again after cache expiry', async () => {
    let current = 1000;
    const cache = new Map<string, CepOnlineCacheEntry>();
    const { fetch, calls } = fetcherFrom([response(200), response(200)]);
    const cachedRecord = { ...expectedRecord, cached: false };
    cache.set('01001000', { expiresAt: 2000, record: cachedRecord });
    const hit = await lookupCepOnline('01001000', {
      fetch,
      cache,
      now: () => current,
    });
    expect(hit).toEqual({ ok: true, value: { ...expectedRecord, cached: true } });
    expect(calls).toHaveLength(0);

    current = 3000;
    const miss = await lookupCepOnline('01001000', {
      fetch,
      cache,
      now: () => current,
    });
    expect(miss).toEqual({ ok: true, value: expectedRecord });
    expect(calls).toHaveLength(1);
    expect(cache.get('01001000')?.expiresAt).toBe(3000 + CEP_ONLINE_DEFAULT_CACHE_TTL_MS);
  });

  it('does not cache when ttl is zero', async () => {
    const cache = new Map<string, CepOnlineCacheEntry>();
    const { fetch } = fetcherFrom([response(200)]);
    await lookupCepOnline('01001000', { fetch, cache, cacheTtlMs: 0 });
    expect(cache.size).toBe(0);
  });

  it('maps 404 and provider erro payload to NOT_FOUND without retry', async () => {
    const notFoundByStatus = fetcherFrom([response(404)]);
    const byStatus = await lookupCepOnline('01001000', {
      fetch: notFoundByStatus.fetch,
      retries: 2,
      cacheTtlMs: 0,
    });
    expect(byStatus).toMatchObject({ ok: false, code: 'NOT_FOUND' });
    expect(notFoundByStatus.calls).toHaveLength(1);

    const notFoundByPayload = fetcherFrom([response(200, { erro: true })]);
    const byPayload = await lookupCepOnline('01001000', {
      fetch: notFoundByPayload.fetch,
      retries: 2,
      cacheTtlMs: 0,
    });
    expect(byPayload).toMatchObject({ ok: false, code: 'NOT_FOUND' });
    expect(notFoundByPayload.calls).toHaveLength(1);
  });

  it('treats other 4xx responses as fatal HTTP_ERROR', async () => {
    const { fetch, calls } = fetcherFrom([response(400)]);
    const result = await lookupCepOnline('01001000', { fetch, retries: 2, cacheTtlMs: 0 });
    expect(result).toMatchObject({ ok: false, code: 'HTTP_ERROR' });
    expect(calls).toHaveLength(1);
  });

  it('retries 429 and 5xx with exponential backoff and returns last HTTP_ERROR', async () => {
    const sleeps: number[] = [];
    const retrying = fetcherFrom([response(429), response(503), response(200)]);
    const ok = await lookupCepOnline('01001000', {
      fetch: retrying.fetch,
      retries: 2,
      retryDelayMs: 10,
      sleep: (ms) => {
        sleeps.push(ms);
        return Promise.resolve();
      },
      cacheTtlMs: 0,
    });
    expect(ok.ok).toBe(true);
    expect(sleeps).toEqual([10, 20]);
    expect(retrying.calls).toHaveLength(3);

    const failing = fetcherFrom([response(500), response(500)]);
    const failed = await lookupCepOnline('01001000', {
      fetch: failing.fetch,
      retries: 1,
      retryDelayMs: 0,
      sleep: () => Promise.resolve(),
      cacheTtlMs: 0,
    });
    expect(failed).toMatchObject({ ok: false, code: 'HTTP_ERROR' });
    expect(failing.calls).toHaveLength(2);
  });

  it('retries network errors using default sleep when no sleep option is given', async () => {
    let calls = 0;
    const fetch: CepOnlineFetch = () => {
      calls += 1;
      if (calls === 1) {
        return Promise.reject(new Error('socket closed'));
      }
      return Promise.resolve(response(200));
    };
    const result = await lookupCepOnline('01001000', {
      fetch,
      retries: 1,
      retryDelayMs: 0,
      cacheTtlMs: 0,
    });
    expect(result.ok).toBe(true);
    expect(calls).toBe(2);
  });

  it('returns TIMEOUT when the abort signal fires after timeoutMs', async () => {
    const fetch: CepOnlineFetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () => {
          reject(new Error('aborted'));
        });
      });
    const result = await lookupCepOnline('01001000', {
      fetch,
      timeoutMs: 5,
      retries: 0,
      cacheTtlMs: 0,
    });
    expect(result).toMatchObject({ ok: false, code: 'TIMEOUT' });
  });

  it('returns INVALID_RESPONSE for invalid JSON and malformed payloads', async () => {
    const invalidJson = fetcherFrom([
      { ok: true, status: 200, json: () => Promise.reject(new Error('bad json')) },
    ]);
    expect(
      await lookupCepOnline('01001000', { fetch: invalidJson.fetch, cacheTtlMs: 0 }),
    ).toMatchObject({ ok: false, code: 'INVALID_RESPONSE' });

    for (const badPayload of [
      'not-an-object',
      null,
      { cep: '01001000', localidade: 'São Paulo' },
      { cep: '123', localidade: 'São Paulo', uf: 'SP' },
      { cep: '01001000', localidade: 'São Paulo', uf: 'S' },
      { cep: '01001000', localidade: 42, uf: 'SP' },
    ]) {
      const { fetch } = fetcherFrom([response(200, badPayload)]);
      const result = await lookupCepOnline('01001000', { fetch, cacheTtlMs: 0 });
      expect(result).toMatchObject({ ok: false, code: 'INVALID_RESPONSE' });
    }
  });

  it('clamps negative retries and defaults timeout/retry options', async () => {
    const { fetch, calls } = fetcherFrom([response(500)]);
    const result = await lookupCepOnline('01001000', {
      fetch,
      retries: -2,
      cacheTtlMs: 0,
    });
    expect(result).toMatchObject({ ok: false, code: 'HTTP_ERROR' });
    expect(calls).toHaveLength(1);
    expect(CEP_ONLINE_DEFAULT_TIMEOUT_MS).toBeGreaterThan(0);
  });
});
