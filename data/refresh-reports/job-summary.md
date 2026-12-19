### Data refresh report

- Run date: 2026-12-19
- Datasets checked: 30
- Datasets changed: 3
- Baselines sealed this run: 0
- Source alerts: 3
- Critical alerts: 3

### ⚠️ Critical — consultation link deprecated

See `data/refresh-reports/CRITICAL-ALERTS.md` for maintainer actions.

### Source health alerts

- **nbs** (critical): Official source responded but data was not parseable (HTTP 401 downloading https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/anexo_b-nbs2-lista_servico_nacional-snnfse.xlsx/@@download/file/ANEXO_B-NBS2-LISTA_SERVICO_NACIONAL-SNNFSe.xlsx). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-11-20 retained in the API. (embedded data from 2026-11-20 retained)
- **portos** (critical): Official source responded but data was not parseable (Failed to extract Portos.xlsx from ANTAQ zip (Zip end-of-central-directory record not found)). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-11-16 retained in the API. (embedded data from 2026-11-16 retained)
- **pncp-reference** (critical): Source blocked or unreachable from CI network — not link deprecation (fetch failed). No new data after 5 attempts (interval 120000ms) — embedded data from 2026-12-17 retained in the API. (embedded data from 2026-12-17 retained)

See `docs/DATA-SOURCE-MAINTENANCE.md` for remediation steps.

### Dataset drift

Totals: +210 −2 ~1

| Dataset | Δ | Fields |
|---------|---|--------|
| iss-municipal | +0 −0 ~1 | — |
| esocial | +208 −0 ~0 | — |
| anp-combustiveis | +2 −2 ~0 | — |
