# Error code catalog

Stable error codes shared with the Rust port (`br-validators`). Messages are in English
and are not part of the contract; always compare by `code`.

## `ValidationErrorCode`

| Code | Meaning |
|------|---------|
| `INVALID_LENGTH` | Input has an invalid length after normalization |
| `INVALID_CHARACTER` | Input contains a disallowed character for the type |
| `INVALID_CHECK_DIGIT` | Check digit does not match |
| `KNOWN_INVALID_PATTERN` | Known invalid pattern (e.g. repeated digits or unknown DDD) |
| `UNSUPPORTED_FORMAT` | Format or type is not supported for the operation |
| `EMPTY_INPUT` | Input is empty after trimming |
| `UF_NOT_IMPLEMENTED` | UF has no implemented rule for the validator |

## `LookupErrorCode`

| Code | Meaning |
|------|---------|
| `NOT_FOUND` | Record is absent from the embedded dataset |
| `INVALID_FORMAT` | Lookup key has an invalid format |
| `INVALID_INPUT` | Lookup key is empty or invalid |


## Error metadata fields

Optional fields may accompany `code`/`message` depending on the validator:
`uf` (UF-scoped validators), `issuer` and `tipo` (NIS/NIT/PIS), `keyType` (PIX),
`inputKind` (boleto), `brand` (credit card). `message` is human-readable English and
never part of the programmatic contract.

## Rules

- Add new codes in Rust (`types/validation.rs`, `types/lookup.rs`) and TypeScript
  (`types/validation-result.ts`, `types/lookup-result.ts`) in the same change.
- Update this file and the `error-codes` / `error_codes` tests in both repositories.
- Never rename or remove a code without a major version change.
