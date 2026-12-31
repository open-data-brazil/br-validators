# @br-validators/core subpath bundle sizes

> Measured with `pnpm measure:bundle-sizes` — esbuild ESM bundle, gzip level default.
> Sizes **include embedded JSON** for reference-data subpaths.

| Subpath | Raw (esbuild) | Gzip | Notes |
|---------|---------------|------|-------|
| `@br-validators/core` | 3114.9 KB | 245.3 KB | full barrel (all subpaths) |
| `@br-validators/core/cep` | 2340.9 KB | 162.0 KB | validator only |
| `@br-validators/core/ncm` | 914.9 KB | 142.3 KB | includes embed |
| `@br-validators/core/iss-municipal` | 1221.3 KB | 127.0 KB | includes embed |
| `@br-validators/core/anp-combustiveis` | 870.8 KB | 88.9 KB | includes embed |
| `@br-validators/core/tse-municipios` | 538.6 KB | 85.3 KB | includes embed |
| `@br-validators/core/ibge` | 392.6 KB | 60.4 KB | includes embed |
| `@br-validators/core/telefone` | 537.3 KB | 39.3 KB | validator only |
| `@br-validators/core/portos` | 281.3 KB | 37.3 KB | includes embed |
| `@br-validators/core/cbo` | 224.9 KB | 36.2 KB | includes embed |
| `@br-validators/core/cest` | 245.5 KB | 35.7 KB | includes embed |
| `@br-validators/core/cnaes` | 147.8 KB | 24.4 KB | includes embed |
| `@br-validators/core/generate` | 130.8 KB | 24.4 KB | platform utilities |
| `@br-validators/core/diff` | 137.4 KB | 23.1 KB | platform utilities |
| `@br-validators/core/ptax` | 211.7 KB | 22.7 KB | includes embed |
| `@br-validators/core/compare` | 135.7 KB | 22.7 KB | platform utilities |
| `@br-validators/core/batch` | 135.2 KB | 22.5 KB | platform utilities |
| `@br-validators/core/sanitize` | 129.3 KB | 21.1 KB | platform utilities |
| `@br-validators/core/mask` | 127.8 KB | 20.6 KB | platform utilities |
| `@br-validators/core/detect` | 110.6 KB | 19.5 KB | platform utilities |
| `@br-validators/core/pncp-reference` | 91.8 KB | 19.4 KB | includes embed |
| `@br-validators/core/nbs` | 122.7 KB | 16.4 KB | includes embed |
| `@br-validators/core/aeroportos` | 82.5 KB | 16.2 KB | includes embed |
| `@br-validators/core/bancos` | 84.7 KB | 14.3 KB | includes embed |
| `@br-validators/core/esocial` | 78.4 KB | 13.7 KB | includes embed |
| `@br-validators/core/cfop` | 100.4 KB | 9.4 KB | includes embed |
| `@br-validators/core/lc116` | 33.5 KB | 9.0 KB | includes embed |
| `@br-validators/core/data-catalog` | 31.5 KB | 6.7 KB | includes embed |
| `@br-validators/core/inscricao-estadual` | 40.5 KB | 6.4 KB | validator only |
| `@br-validators/core/brcode` | 23.6 KB | 5.6 KB | validator only |
| `@br-validators/core/rg` | 34.6 KB | 5.5 KB | validator only |
| `@br-validators/core/boleto` | 22.7 KB | 4.8 KB | validator only |
| `@br-validators/core/paises-bacen` | 17.6 KB | 4.4 KB | includes embed |
| `@br-validators/core/moedas` | 19.1 KB | 4.1 KB | includes embed |
| `@br-validators/core/pix` | 17.6 KB | 3.9 KB | validator only |
| `@br-validators/core/selic` | 15.5 KB | 3.8 KB | includes embed |
| `@br-validators/core/cst` | 19.1 KB | 3.4 KB | includes embed |
| `@br-validators/core/natureza-juridica` | 12.2 KB | 2.9 KB | includes embed |
| `@br-validators/core/feriados` | 9.5 KB | 2.9 KB | includes embed |
| `@br-validators/core/cnpj-motivos` | 9.8 KB | 2.8 KB | includes embed |
| `@br-validators/core/titulo-eleitor` | 10.5 KB | 2.7 KB | validator only |
| `@br-validators/core/simples-nacional` | 10.8 KB | 2.6 KB | includes embed |
| `@br-validators/core/nfe-chave` | 7.8 KB | 2.5 KB | validator only |
| `@br-validators/core/ibpt` | 9.4 KB | 2.3 KB | includes embed |
| `@br-validators/core/cep-online` | 7.0 KB | 2.3 KB | validator only |
| `@br-validators/core/processo-judicial` | 8.1 KB | 2.0 KB | validator only |
| `@br-validators/core/inscricao-estadual-produtor-rural` | 6.2 KB | 2.0 KB | validator only |
| `@br-validators/core/nfe-cuf` | 6.4 KB | 2.0 KB | includes embed |
| `@br-validators/core/csosn` | 6.3 KB | 2.0 KB | includes embed |
| `@br-validators/core/cnpj` | 6.8 KB | 2.0 KB | validator only |
| `@br-validators/core/cartao-credito` | 6.2 KB | 1.9 KB | validator only |
| `@br-validators/core/inss` | 6.1 KB | 1.9 KB | includes embed |
| `@br-validators/core/cnis` | 5.2 KB | 1.8 KB | validator only |
| `@br-validators/core/cnh` | 4.7 KB | 1.7 KB | validator only |
| `@br-validators/core/transparencia-snapshots` | 5.9 KB | 1.7 KB | includes embed |
| `@br-validators/core/irpf` | 5.2 KB | 1.7 KB | includes embed |
| `@br-validators/core/renavam` | 4.5 KB | 1.6 KB | validator only |
| `@br-validators/core/pis-pasep` | 4.2 KB | 1.5 KB | validator only |
| `@br-validators/core/ean` | 4.7 KB | 1.5 KB | validator only |
| `@br-validators/core/cpf` | 4.0 KB | 1.5 KB | validator only |
| `@br-validators/core/incoterms` | 4.3 KB | 1.4 KB | includes embed |
| `@br-validators/core/placa` | 4.3 KB | 1.4 KB | validator only |
| `@br-validators/core/lookup` | 3.8 KB | 1.1 KB | platform utilities |
