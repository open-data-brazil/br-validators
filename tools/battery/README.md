# Shared validation battery (TypeScript)

`cases.json` holds executable cases shared with the Rust port (`br-validators`):
`documents`, `contact`, `fiscal-financial`, `platform` and `datasets`. Each case
declares input, options and expected result; the runner fails on mismatches and on
unknown `kind` or `subject`.

## Run

```bash
pnpm --filter @br-validators/core build
pnpm test:battery
# or: node tools/battery/run.mjs [path/to/dist/index.js]
```

The same catalog is executed by `crates/br-validators/tests/battery.rs` in the Rust
repository, keeping both implementations aligned.

## Case kinds

| `kind` | Fields | Assertion |
|--------|--------|-----------|
| `validate` | `subject`, `input`, `opts` (`uf`) | `ok` and canonical `value` when present |
| `mask` | `subject`, `input`, `opts` (`uf`) | `ok` and `formatted` |
| `sanitize` | `subject`, `input`, `opts` (`uf`) | `ok` and `value` |
| `detect` | `input`, `opts` (`uf`) | `ok` and `type` |
| `compare` | `subject`, `input`, `other` | `equal` |
| `batch` | `subject`, `inputs`, `opts` | `total`, `valid`, `invalid` |
| `diff` | `subject`, `input`, `other`, `opts` | `changed` and field names |
| `generate` | `subject`, `opts` (`seed`, `format`, `uf`, `brand`) | generated document validates |
| `crc16` | `input` | `value` |
| `brcode-build` | `opts` (`pixKey`, `merchantName`, `merchantCity`, `amount`, `txid`) | `ok` and payload |
| `lookup` | `subject`, `input`, `opts` | `found` |
| `calc` | `subject`, `input`, `opts` | `found` and `value` (numbers with 0.005 tolerance) |

Rolling-window datasets (SELIC and PTAX) query the latest record (`selic-latest`,
`ptax-ultimo`) and use old dates for negatives so daily data refreshes do not break
the battery.
