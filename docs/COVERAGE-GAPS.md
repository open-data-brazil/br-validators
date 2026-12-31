# Coverage gaps — municipalities, ISS rates, RG, payroll tables

> **Maintainers:** regenerate with `pnpm generate:coverage-gaps` after IBGE or ISS embed updates.
> CI fails when these artifacts drift from a fresh regeneration (see `.github/workflows/ci.yml`).

This index lists **what is missing or estimation-only** in `@br-validators/core`. Full municipality lists live in JSON under [`data/coverage-gaps/`](../data/coverage-gaps/).

**Contributing:** follow [CONTRIBUTING.md](../CONTRIBUTING.md) — cite [OFFICIAL-SOURCES.md](OFFICIAL-SOURCES.md), add golden vectors, keep 100% test coverage on `packages/br-validators/src/**`.

---

## Summary

| Dataset | Scope | Official source in library | Gap |
|---------|-------|----------------------------|-----|
| **INSS employee contribution** | National (Anexo II) | [Portaria MPS/MF nº 6/2025](OFFICIAL-SOURCES.md#inss) | **None** — not per municipality |
| **IRPF progressive (monthly)** | National | [RFB tables](OFFICIAL-SOURCES.md#irpf) | **None** — not per municipality |
| **ISS municipal alíquota** | Per municipality (5571 IBGE) | [LC 116 Art. 8 band](OFFICIAL-SOURCES.md#iss-municipal) + MUNIC/IBGE fallback + 27 capital legislation URLs | **5571/5571** municipalities covered by lookup cascade; **450** verified official rates; **5071** MUNIC/IBGE fallback rows and **50** primary estimation-only rows |
| **RG (Registro Geral)** | Per UF (27 states) | [§ RG index](OFFICIAL-SOURCES.md#rg--reference-index) | **24 UFs** format-only — no published official DV walkthrough |

---

## ISS municipal — `@br-validators/core/iss-municipal`

| Metric | Count |
|--------|------:|
| IBGE municipalities (total) | 5571 |
| Embedded in the primary library (500-row cut) | 500 |
| MUNIC/IBGE fallback rows | 5071 |
| **Lookup cascade covered** (embed + MUNIC/IBGE + LC 116) | **5571/5571** |
| **Not embedded** (no lookup row even in cascade) | **0** |
| Embedded with **official municipal rate** (verified legislation or NFSe-registered alíquota) | 450 |
| **Official rate pending verified municipal law** (covered by fallback/estimation only) | **5121** |
| Embedded with **estimation only** (LC 116 Art. 8 band — not verified municipal law) | **50** |

### Counts by UF

| UF | IBGE total | Primary embed | MUNIC/IBGE fallback | Lookup covered | Not embedded | Official rate | Estimation-only |
|----|----------:|-------------:|--------------------:|---------------:|-------------:|-------------:|----------------:|
| **AC** | 22 | 1 | 21 | 22 | 0 | 1 | 0 |
| **AL** | 102 | 3 | 99 | 102 | 0 | 3 | 0 |
| **AP** | 16 | 2 | 14 | 16 | 0 | 2 | 0 |
| **AM** | 62 | 2 | 60 | 62 | 0 | 2 | 0 |
| **BA** | 417 | 25 | 392 | 417 | 0 | 24 | 1 |
| **CE** | 184 | 8 | 176 | 184 | 0 | 6 | 2 |
| **DF** | 1 | 1 | 0 | 1 | 0 | 1 | 0 |
| **ES** | 78 | 14 | 64 | 78 | 0 | 14 | 0 |
| **GO** | 246 | 19 | 227 | 246 | 0 | 18 | 1 |
| **MA** | 217 | 7 | 210 | 217 | 0 | 7 | 0 |
| **MT** | 142 | 18 | 124 | 142 | 0 | 18 | 0 |
| **MS** | 79 | 14 | 65 | 79 | 0 | 14 | 0 |
| **MG** | 853 | 57 | 796 | 853 | 0 | 55 | 2 |
| **PA** | 144 | 14 | 130 | 144 | 0 | 12 | 2 |
| **PB** | 223 | 5 | 218 | 223 | 0 | 5 | 0 |
| **PR** | 399 | 31 | 368 | 399 | 0 | 29 | 2 |
| **PE** | 185 | 13 | 172 | 185 | 0 | 13 | 0 |
| **PI** | 224 | 3 | 221 | 224 | 0 | 3 | 0 |
| **RJ** | 92 | 43 | 49 | 92 | 0 | 34 | 9 |
| **RN** | 167 | 3 | 164 | 167 | 0 | 3 | 0 |
| **RS** | 497 | 44 | 453 | 497 | 0 | 35 | 9 |
| **RO** | 52 | 5 | 47 | 52 | 0 | 5 | 0 |
| **RR** | 15 | 1 | 14 | 15 | 0 | 1 | 0 |
| **SC** | 295 | 33 | 262 | 295 | 0 | 33 | 0 |
| **SP** | 645 | 127 | 518 | 645 | 0 | 105 | 22 |
| **SE** | 75 | 3 | 72 | 75 | 0 | 3 | 0 |
| **TO** | 139 | 4 | 135 | 139 | 0 | 4 | 0 |

### Machine-readable lists

| File | Description | Rows |
|------|-------------|-----:|
| [iss-municipal-not-embedded.json](../data/coverage-gaps/iss-municipal-not-embedded.json) | Municipalities with **no** ISS lookup row in the cascade | 0 |
| [iss-municipal-estimativa-only.json](../data/coverage-gaps/iss-municipal-estimativa-only.json) | Primary rows using LC 116 band only — **need municipal legislation citation** | 50 |
| [iss-municipal-official-rate.json](../data/coverage-gaps/iss-municipal-official-rate.json) | Municipalities with verified official rate URLs | 450 |
| [summary.json](../data/coverage-gaps/summary.json) | Totals + per-UF counts | — |

### How to contribute ISS municipal data

1. Find the **municipal ISS law or NFSe portal** citing alíquota min/max (or fixed rate within LC 116 band).
2. Open a GitHub issue — template [`.github/ISSUE_TEMPLATE/iss-municipal-contribution.yml`](../.github/ISSUE_TEMPLATE/iss-municipal-contribution.yml) (labels `good first issue`, `iss-municipal`).
3. PR checklist: update capital seed or fetch script, golden row in `tests/vectors/iss-municipal.official.json`, `docs/OFFICIAL-SOURCES.md`, run `pnpm fetch:data:iss-municipal` + `pnpm generate:coverage-gaps`.
4. Set `estimativa: false` only when legislation URL is cited — never for NFSe emission validation.

All 5,571 IBGE municipalities already resolve through the lookup cascade (`getIssMunicipalPorIbge` → MUNIC/IBGE fallback → LC 116 band); the remaining contribution work is replacing fallback/estimation rows with verified municipal legislation. See [ROADMAP.md](ROADMAP.md) S-09.

### Documented estimation-only decisions

Rows kept as estimation-only by explicit decision (below-threshold NFSe evidence, HTTP-only citation, or unresolved rate anomaly) are recorded in [ISS-MUNICIPAL-DECISIONS.md](ISS-MUNICIPAL-DECISIONS.md).

---

## RG — `@br-validators/core/rg`

All **27 UFs** ship a validator. **SP, RJ, MG** use Ghiorzi modulo check digits. **SC** is format-only with CIASC mask. **Remaining 24 UFs** are format-only because state issuers do not publish a consistent official DV algorithm.

| Need | Action |
|------|--------|
| Official SSP/IGP DV walkthrough for a UF | Issue template [`.github/ISSUE_TEMPLATE/rg-dv-upgrade.yml`](../.github/ISSUE_TEMPLATE/rg-dv-upgrade.yml) · [RG-CONTRIBUTOR-GUIDE.md](community/RG-CONTRIBUTOR-GUIDE.md) |
| Legacy booklet length ranges | Same guide — cite state documentation |

See [RG-GOOD-FIRST-ISSUES.md](community/RG-GOOD-FIRST-ISSUES.md).

---

## Payroll tables (INSS / IRPF)

INSS and IRPF modules are **federal** progressive tables — they do **not** vary by municipality. Sources are cited in [OFFICIAL-SOURCES.md](OFFICIAL-SOURCES.md). Deferred v2 items: INSS RPPS / MEI, IRPF annual declaration / 13º — not municipality gaps.
