# Online CEP lookup

`@br-validators/core/cep-online` is an optional, opt-in ViaCEP-compatible adapter.
The default `@br-validators/core` entry remains offline; this subpath uses `fetch`
and never throws — it returns a normalized result object.

```typescript
import { lookupCepOnline, clearCepOnlineCache } from '@br-validators/core/cep-online';

const result = await lookupCepOnline('01001-000');
if (result.ok) {
  console.log(result.value.street, result.value.city, result.value.state, result.value.cached);
} else {
  console.error(result.code, result.message);
}
```

Options: `fetch`, `endpoint` (must include `{cep}`), `timeoutMs` (5000), `retries` (2),
`retryDelayMs` (200), `cacheTtlMs` (24h), `cache`, `now`, `sleep`.

Errors: `INVALID_CEP`, `NOT_FOUND`, `TIMEOUT`, `HTTP_ERROR`, `NETWORK_ERROR`,
`INVALID_RESPONSE`. Retries use exponential backoff for timeouts, network errors,
HTTP 429 and 5xx; 404 and other 4xx are final.

In the playground, the CEP workspace exposes this adapter as **Look up address online**
(with loading, cached and error states). The Rust port exposes the same contract through
`br_validators::cep_online` and `br-validators cep online <cep> [--endpoint <template>]`.

Full contract: [ONLINE-LOOKUP-CONTRACT.md](https://github.com/open-data-brazil/br-validators/blob/main/docs/ONLINE-LOOKUP-CONTRACT.md).
