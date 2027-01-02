# JSON contract and compatibility

Shared wire contract for `br-validators` (Rust) and `@br-validators/core` (TypeScript).

## Validation result

Success: `{"ok": true, "value": "<canonical>", "format": "<format>"}`.
Failure: `{"ok": false, "code": "<ValidationErrorCode>", "message": "<English text>"}`.
Codes are listed in `docs/ERROR-CODES.md`; compare by `code`, never by `message`.

Rust exposes `Valid<T>` (`value`, `format`) and `ValidationError` (`code`, `message`) with
`Serialize` + `Deserialize` (`serde` feature); `to_json_contract` wraps them in the same
`ok` envelope above.

## Lookup result

`{"ok": true, "value": ...}` or `{"ok": false, "code": "NOT_FOUND" | "INVALID_FORMAT" | "INVALID_INPUT", "message": "..."}`.
Legacy `get*` helpers return `undefined`/`None`; structured `lookup*` helpers preserve the code.

## Online CEP adapter

`@br-validators/core/cep-online` and Rust `br_validators::cep_online` (feature `cep-online`)
follow `docs/ONLINE-LOOKUP-CONTRACT.md` with normalized records and stable error codes.

## JSON Schema artifacts

Machine-readable schemas live next to this document:

- `docs/schema/validation-result.schema.json` — validation success/error envelope
- `docs/schema/lookup-result.schema.json` — lookup success/error envelope
- `docs/schema/cep-online-record.schema.json` — normalized online CEP record
- `docs/schema/README.md` — schema index and combined SHA-256

## Versioned contract checks

- `tools/battery/cases.json` (both repositories) is the shared executable validation battery
  (253 cases across documents, contact, fiscal-financial, platform and datasets); its SHA-256
  (`038f3e8f91a0474ff144cc399c0389dbb72084cbd16acd6775ca9ad8054bfbf6`) is locked by tests in both repositories.
- Rust `tests/serde_contract.rs` checks `serde` round-trip and JSON keys for error codes,
  document formats, validation results and embedded data records.
- Breaking changes to these shapes follow SemVer (major) and must update `MIGRATION.md`
  (TypeScript) / `docs/VERSIONING.md` (Rust).
