# ISS municipal — documented estimation-only decisions

The primary `iss-municipal` embed keeps the LC 116 Art. 8 band (`estimativa: true`)
when a verified municipal-rate source is missing or fails the evidence thresholds
(≥ 100 currently-valid NFSe service rows, HTTPS official citation, or law text
without unresolved anomalies). These rows remain covered by the lookup cascade
(`lookupIssMunicipalPorIbge`: primary embed → MUNIC/IBGE fallback → LC 116 band)
and are listed in [COVERAGE-GAPS.md](COVERAGE-GAPS.md).

| Municipality | IBGE code | Decision | Reason / evidence | Revisit when |
|--------------|-----------|----------|-------------------|--------------|
| Olímpia/SP | `3533908` | Keep `estimativa: true` | NFSe national file has only n=1 service row (5%) — below the ≥ 100-row evidence threshold; not a valid min/max band. | Official CTM/ISS table provides min and max. |
| Quissamã/RJ | `3304151` | Keep `estimativa: true` | NFSe file has only n=79 rows (2%–5% band); below the ≥ 100-row threshold. | Official municipal legislation confirms the 2%–5% band. |
| Jundiaí/SP | `3525904` | Keep `estimativa: true` | LC 460/2008 Anexo I exists, but a third-party mirror shows 1% for construction items 7.02/7.04/7.05, conflicting with the LC 116 2% floor for 7.04; mirror evidence cannot be used. | Official Prefeitura/Câmara text confirms the general band and scope of sub-2% exceptions. |
| Guarulhos/SP | `3518800` | Keep `estimativa: true` | Lei 5.986/2003 confirms the 2%–5% band, but the only official full-text PDF URL found is HTTP-only (`http://servicos.guarulhos.sp.gov.br/...`), violating the HTTPS `leiUrl` invariant. | HTTPS official source is found (GISS/Diário Oficial/Câmara) or a documented HTTP exception is approved. |

These decisions are mirrored in `scripts/lib/iss-municipal-nfse-seeds.ts` and are
covered by `scripts/lib/iss-municipal-decisions.test.ts`. Rows must not be upgraded
on third-party mirrors or below-threshold NFSe samples.
