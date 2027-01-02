# Online lookup contract (CEP adapter)

Shared contract for optional online CEP lookup in the TypeScript package
(`@br-validators/core/cep-online`) and the Rust crate
(`br_validators::cep_online`, feature `cep-online`).

## Request

- Input is validated and normalized by the core CEP validator; invalid input returns
  `INVALID_CEP` without any network call.
- Default provider: ViaCEP-compatible JSON endpoint
  `https://viacep.com.br/ws/{cep}/json/` (`{cep}` is replaced by the 8-digit CEP).
  Custom endpoints must keep the `{cep}` placeholder.
- Method `GET`, header `Accept: application/json`.
- Defaults: timeout `5000 ms`, `2` retries (3 attempts total), exponential backoff
  `200 ms`, `400 ms`, ...; custom clients may override every value.
- Timeouts and network failures are retryable. HTTP `429` and `5xx` are retryable;
  `404` and other `4xx` are final.

## Cache

- In-memory cache keyed by the canonical 8-digit CEP, default TTL `24 h`.
- Only successful lookups are cached. Cache hits return the stored record with
  `cached: true`; `cached` is `false` for the network response.
- TTL `0` disables caching. Each project also exposes a function to clear its cache.

## Normalized success record

```json
{
  "cep": "01001000",
  "street": "Praça da Sé",
  "complement": "lado ímpar",
  "district": "Sé",
  "city": "São Paulo",
  "state": "SP",
  "ibge": "3550308",
  "ddd": "11",
  "source": "viacep",
  "cached": false
}
```

- `cep` is canonical 8 digits; `state` is 2 uppercase letters; optional provider
  fields (`street`, `complement`, `district`, `ibge`, `ddd`) default to `""`.
- `source` is `"viacep"` for the default endpoint and `"custom"` otherwise.
- Provider payloads use ViaCEP field names (`logradouro`, `complemento`, `bairro`,
  `localidade`, `uf`, `ibge`, `ddd`); `{ "erro": true }` maps to `NOT_FOUND`.

## Surfaces

- TypeScript library: `@br-validators/core/cep-online` (`lookupCepOnline`, `clearCepOnlineCache`).
- TypeScript playground: CEP document workspace **Look up address online** (loading, cached, error states).
- Rust library: `br_validators::cep_online::CepOnlineClient` (feature `cep-online`).
- Rust CLI: `br-validators cep online <cep> [--json] [--endpoint <template with {cep}>] [--timeout-ms N] [--retries N]`.

## Error codes

| Code | Meaning |
|------|---------|
| `INVALID_CEP` | Input rejected by the core CEP validator |
| `NOT_FOUND` | Provider returned `404` or `{ "erro": true }` |
| `TIMEOUT` | Request exceeded `timeoutMs` |
| `HTTP_ERROR` | Non-2xx response after retries (non-retryable 4xx fails immediately) |
| `NETWORK_ERROR` | Transport failure or `fetch` unavailable |
| `INVALID_RESPONSE` | Invalid JSON or payload missing required fields |

Success shape: `{ "ok": true, "value": <record> }`. Failure shape:
`{ "ok": false, "code": "<CODE>", "message": "<text>" }`. Rust returns
`Result<CepOnlineRecord, CepOnlineError>` where `CepOnlineError::code.as_str()`
matches the table above. Neither implementation panics/throws on provider errors.
