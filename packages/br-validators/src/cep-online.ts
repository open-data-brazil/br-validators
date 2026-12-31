/**
 * Online CEP lookup adapter (ViaCEP-compatible) — shared contract in docs/ONLINE-LOOKUP-CONTRACT.md.
 * Uses the built-in fetch API; never throws, always returns a result object.
 */
import { validateCep } from './core/cep/validate.js';

export const CEP_ONLINE_DEFAULT_ENDPOINT = 'https://viacep.com.br/ws/{cep}/json/';
export const CEP_ONLINE_DEFAULT_TIMEOUT_MS = 5000;
export const CEP_ONLINE_DEFAULT_RETRIES = 2;
export const CEP_ONLINE_DEFAULT_RETRY_DELAY_MS = 200;
export const CEP_ONLINE_DEFAULT_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export type CepOnlineErrorCode =
  | 'INVALID_CEP'
  | 'NOT_FOUND'
  | 'TIMEOUT'
  | 'HTTP_ERROR'
  | 'NETWORK_ERROR'
  | 'INVALID_RESPONSE';

export interface CepOnlineRecord {
  cep: string;
  street: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  ibge: string;
  ddd: string;
  source: string;
  cached: boolean;
}

export type CepOnlineResult =
  | { ok: true; value: CepOnlineRecord }
  | { ok: false; code: CepOnlineErrorCode; message: string };

export interface CepOnlineFetchResponse {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

export type CepOnlineFetch = (
  url: string,
  init: { signal: AbortSignal; headers: Record<string, string> },
) => Promise<CepOnlineFetchResponse>;

export interface CepOnlineCacheEntry {
  expiresAt: number;
  record: CepOnlineRecord;
}

export interface CepOnlineOptions {
  fetch?: CepOnlineFetch;
  endpoint?: string;
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
  cacheTtlMs?: number;
  cache?: Map<string, CepOnlineCacheEntry>;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
}

interface CepOnlineError {
  code: CepOnlineErrorCode;
  message: string;
}

type AttemptOutcome =
  | { kind: 'success'; record: CepOnlineRecord }
  | { kind: 'retry'; error: CepOnlineError }
  | { kind: 'fatal'; error: CepOnlineError };

const defaultCache = new Map<string, CepOnlineCacheEntry>();

export function clearCepOnlineCache(): void {
  defaultCache.clear();
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function parsePayload(payload: unknown, source: string): CepOnlineRecord | null {
  if (typeof payload !== 'object' || payload === null) {
    return null;
  }
  const body = payload as Record<string, unknown>;
  const cepValue = body['cep'];
  const city = body['localidade'];
  const state = body['uf'];
  if (typeof cepValue !== 'string' || typeof city !== 'string' || typeof state !== 'string') {
    return null;
  }
  const validated = validateCep(cepValue);
  if (!validated.ok || !/^[A-Za-z]{2}$/.test(state)) {
    return null;
  }
  const optional = (key: string): string => {
    const value = body[key];
    return typeof value === 'string' ? value : '';
  };
  return {
    cep: validated.value,
    street: optional('logradouro'),
    complement: optional('complemento'),
    district: optional('bairro'),
    city,
    state: state.toUpperCase(),
    ibge: optional('ibge'),
    ddd: optional('ddd'),
    source,
    cached: false,
  };
}

async function classifyResponse(
  response: CepOnlineFetchResponse,
  source: string,
): Promise<AttemptOutcome> {
  if (response.status === 404) {
    return {
      kind: 'fatal',
      error: { code: 'NOT_FOUND', message: 'CEP not found at provider' },
    };
  }
  if (!response.ok) {
    const error: CepOnlineError = {
      code: 'HTTP_ERROR',
      message: `CEP provider returned HTTP ${response.status}`,
    };
    if (response.status === 429 || response.status >= 500) {
      return { kind: 'retry', error };
    }
    return { kind: 'fatal', error };
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return {
      kind: 'fatal',
      error: { code: 'INVALID_RESPONSE', message: 'CEP provider returned invalid JSON' },
    };
  }
  if (
    typeof payload === 'object' &&
    payload !== null &&
    (payload as Record<string, unknown>)['erro'] === true
  ) {
    return { kind: 'fatal', error: { code: 'NOT_FOUND', message: 'CEP not found' } };
  }
  const record = parsePayload(payload, source);
  if (record === null) {
    return {
      kind: 'fatal',
      error: { code: 'INVALID_RESPONSE', message: 'CEP provider returned an unexpected payload' },
    };
  }
  return { kind: 'success', record };
}

async function attemptOnce(
  fetcher: CepOnlineFetch,
  url: string,
  timeoutMs: number,
  source: string,
): Promise<AttemptOutcome> {
  const controller = new AbortController();
  const state = { timedOut: false };
  const timer = setTimeout(() => {
    state.timedOut = true;
    controller.abort();
  }, timeoutMs);
  let outcome: AttemptOutcome;
  try {
    const response = await fetcher(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    outcome = await classifyResponse(response, source);
  } catch {
    const error: CepOnlineError = state.timedOut
      ? { code: 'TIMEOUT', message: `CEP provider timed out after ${timeoutMs}ms` }
      : { code: 'NETWORK_ERROR', message: 'CEP provider request failed' };
    outcome = { kind: 'retry', error };
  }
  clearTimeout(timer);
  return outcome;
}

export async function lookupCepOnline(
  rawCep: string,
  options: CepOnlineOptions = {},
): Promise<CepOnlineResult> {
  const validated = validateCep(rawCep);
  if (!validated.ok) {
    return { ok: false, code: 'INVALID_CEP', message: validated.message };
  }
  const cep = validated.value;
  const cacheMap = options.cache ?? defaultCache;
  const now = options.now ?? Date.now;
  const ttl = options.cacheTtlMs ?? CEP_ONLINE_DEFAULT_CACHE_TTL_MS;
  const cached = cacheMap.get(cep);
  if (cached !== undefined) {
    if (cached.expiresAt > now()) {
      return { ok: true, value: { ...cached.record, cached: true } };
    }
    cacheMap.delete(cep);
  }
  const globalFetch: CepOnlineFetch | undefined = globalThis.fetch;
  const fetcher = options.fetch ?? globalFetch;
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- fetch may be absent in older runtimes
  if (fetcher === undefined) {
    return { ok: false, code: 'NETWORK_ERROR', message: 'CEP lookup requires fetch' };
  }
  const endpointTemplate = options.endpoint ?? CEP_ONLINE_DEFAULT_ENDPOINT;
  const endpoint = endpointTemplate.replace('{cep}', cep);
  const source = endpointTemplate === CEP_ONLINE_DEFAULT_ENDPOINT ? 'viacep' : 'custom';
  const timeoutMs = options.timeoutMs ?? CEP_ONLINE_DEFAULT_TIMEOUT_MS;
  const retries = Math.max(0, Math.trunc(options.retries ?? CEP_ONLINE_DEFAULT_RETRIES));
  const retryDelayMs = options.retryDelayMs ?? CEP_ONLINE_DEFAULT_RETRY_DELAY_MS;
  const sleep = options.sleep ?? defaultSleep;
  const maxAttempts = retries + 1;
  let lastError: CepOnlineError = { code: 'NETWORK_ERROR', message: 'CEP provider request failed' };
  for (let attemptNumber = 1; attemptNumber <= maxAttempts; attemptNumber += 1) {
    const outcome = await attemptOnce(fetcher, endpoint, timeoutMs, source);
    if (outcome.kind === 'success') {
      if (ttl > 0) {
        cacheMap.set(cep, { expiresAt: now() + ttl, record: outcome.record });
      }
      return { ok: true, value: outcome.record };
    }
    if (outcome.kind === 'fatal') {
      return { ok: false, ...outcome.error };
    }
    lastError = outcome.error;
    if (attemptNumber < maxAttempts) {
      await sleep(retryDelayMs * 2 ** (attemptNumber - 1));
    }
  }
  return { ok: false, ...lastError };
}
