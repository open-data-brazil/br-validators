# JSON Schema artifacts

Shared, language-neutral schemas for the wire contract in
[`../JSON-CONTRACT.md`](../JSON-CONTRACT.md):

- `validation-result.schema.json` — validation success/error envelope (`ok`, `value`, `format`; error `code`, `message`, optional metadata fields)
- `lookup-result.schema.json` — lookup success/error envelope (`NOT_FOUND`, `INVALID_FORMAT`, `INVALID_INPUT`)
- `cep-online-record.schema.json` — normalized online CEP record (`@br-validators/core/cep-online` and Rust `cep_online`)

All schemas use JSON Schema 2020-12. Their combined SHA-256
(`cd632ff2a09c0e74e0a767718c270235ca44c72cf1c96f3f89180169178fd75c`) is locked by
contract tests in both repositories; update the hash in the same change when a schema changes.
