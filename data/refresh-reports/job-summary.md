### Data refresh report

- Run date: 2026-12-23
- Datasets checked: 30
- Datasets changed: 2
- Baselines sealed this run: 0
- Source alerts: 11
- Critical alerts: 2

### ⚠️ Critical — consultation link deprecated

See `data/refresh-reports/CRITICAL-ALERTS.md` for maintainer actions.

### Source health alerts

- **ibge** (warning): Source blocked or unreachable from CI network — not link deprecation (HTTP 403 fetching https://apisidra.ibge.gov.br/values/t/6579/n6/all/v/9324/p/last). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-12-22 retained in the API. (embedded data from 2026-12-22 retained)
- **aeroportos** (warning): Source blocked or unreachable from CI network — not link deprecation (fetch failed). No new data after 2 attempts (interval 120000ms) — embedded data from 2026-12-22 retained in the API. (embedded data from 2026-12-22 retained)
- **tse-municipios** (warning): Official source responded but data was not parseable (HTTP 403 downloading https://cdn.tse.jus.br/estatistica/sead/odsele/municipio_tse_ibge/municipio_tse_ibge.zip). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-12-22 retained in the API. (embedded data from 2026-12-22 retained)
- **cnaes** (warning): Source blocked or unreachable from CI network — not link deprecation (HTTP 403 fetching https://servicodados.ibge.gov.br/api/v2/cnae/subclasses). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-12-22 retained in the API. (embedded data from 2026-12-22 retained)
- **nbs** (critical): Source blocked or unreachable from CI network — not link deprecation (fetch failed). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-11-20 retained in the API. (embedded data from 2026-11-20 retained)
- **ncm** (warning): Source blocked or unreachable from CI network — not link deprecation (fetch failed). No new data after 2 attempts (interval 120000ms) — embedded data from 2026-12-22 retained in the API. (embedded data from 2026-12-22 retained)
- **cbo** (warning): Source blocked or unreachable from CI network — not link deprecation (fetch failed). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-12-22 retained in the API. (embedded data from 2026-12-22 retained)
- **portos** (critical): Source blocked or unreachable from CI network — not link deprecation (fetch failed). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-11-16 retained in the API. (embedded data from 2026-11-16 retained)
- **anp-combustiveis** (warning): Source blocked or unreachable from CI network — not link deprecation (fetch failed). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-12-22 retained in the API. (embedded data from 2026-12-22 retained)
- **pncp-reference** (warning): Source blocked or unreachable from CI network — not link deprecation (fetch failed). No new data after 2 attempts (interval 120000ms) — embedded data from 2026-12-22 retained in the API. (embedded data from 2026-12-22 retained)
- **feriados** (warning): Possible link deprecation (Endpoint probe failed for 1 operational URL(s) — source may be deprecated or moved.). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-06-23 retained in the API. (embedded data from 2026-06-23 retained)

See `docs/DATA-SOURCE-MAINTENANCE.md` for remediation steps.

### Dataset drift

Totals: +208 −0 ~1

| Dataset | Δ | Fields |
|---------|---|--------|
| iss-municipal | +0 −0 ~1 | — |
| esocial | +208 −0 ~0 | — |
