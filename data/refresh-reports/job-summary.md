### Data refresh report

- Run date: 2026-12-13
- Datasets checked: 30
- Datasets changed: 2
- Baselines sealed this run: 0
- Source alerts: 7
- Critical alerts: 3

### ⚠️ Critical — consultation link deprecated

See `data/refresh-reports/CRITICAL-ALERTS.md` for maintainer actions.

### Source health alerts

- **bancos** (warning): Possible link deprecation (STR CSV header missing expected columns). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-12-12 retained in the API. (embedded data from 2026-12-12 retained)
- **aeroportos** (warning): Source blocked or unreachable from CI network — not link deprecation (fetch failed). No new data after 2 attempts (interval 120000ms) — embedded data from 2026-12-12 retained in the API. (embedded data from 2026-12-12 retained)
- **moedas** (warning): Possible link deprecation (Unexpected token '<', "<html><hea"... is not valid JSON). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-12-12 retained in the API. (embedded data from 2026-12-12 retained)
- **ptax** (warning): Possible link deprecation (Unexpected token '<', "<html><hea"... is not valid JSON). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-12-12 retained in the API. (embedded data from 2026-12-12 retained)
- **selic** (critical): Possible link deprecation (Unexpected token '<', "<?xml vers"... is not valid JSON). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-12-11 retained in the API. (embedded data from 2026-12-11 retained)
- **nbs** (critical): Official source responded but data was not parseable (HTTP 404 downloading https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/anexo_b-nbs2-lista_servico_nacional-snnfse.xlsx/@@download/file/ANEXO_B-NBS2-LISTA_SERVICO_NACIONAL-SNNFSe.xlsx). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-11-20 retained in the API. (embedded data from 2026-11-20 retained)
- **portos** (critical): Official source responded but data was not parseable (Failed to extract Portos.xlsx from ANTAQ zip (Zip end-of-central-directory record not found)). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-11-16 retained in the API. (embedded data from 2026-11-16 retained)

See `docs/DATA-SOURCE-MAINTENANCE.md` for remediation steps.

### Dataset drift

Totals: +208 −0 ~1

| Dataset | Δ | Fields |
|---------|---|--------|
| iss-municipal | +0 −0 ~1 | — |
| esocial | +208 −0 ~0 | — |
