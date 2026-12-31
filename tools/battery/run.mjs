// Runs the shared validation battery against @br-validators/core.
// Usage: node tools/battery/run.mjs [path/to/dist/index.js]
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';

const root = fileURLToPath(new URL('../../', import.meta.url));
const coreEntry = resolve(root, process.argv[2] ?? 'packages/br-validators/dist/index.js');
const coreDir = dirname(coreEntry);
const core = await import(pathToFileURL(coreEntry));
const catalog = JSON.parse(await readFile(resolve(root, 'tools/battery/cases.json'), 'utf8'));

const validators = {
  cpf: core.validateCpf,
  cnpj: core.validateCnpj,
  cep: core.validateCep,
  cnh: core.validateCnh,
  rg: core.validateRg,
  'pis-pasep': core.validatePisPasep,
  cnis: core.validateNit,
  'titulo-eleitor': core.validateTituloEleitor,
  'processo-judicial': core.validateProcessoJudicial,
  renavam: core.validateRenavam,
  placa: core.validatePlaca,
  telefone: core.validateTelefone,
  'nfe-chave': core.validateNfeChave,
  'inscricao-estadual': core.validateInscricaoEstadual,
  'inscricao-estadual-produtor-rural': core.validateIeSpRural,
  pix: core.validatePixKey,
  brcode: core.validateBrCode,
  boleto: core.validateBoleto,
  'boleto-arrecadacao': core.validateArrecadacao,
  'cartao-credito': core.validateCartaoCredito,
  ean: core.validateEan,
};

const modules = new Map();
async function mod(name) {
  if (!modules.has(name)) {
    modules.set(name, await import(pathToFileURL(resolve(coreDir, `${name}.js`))));
  }
  return modules.get(name);
}

const found = value => ({ found: value !== undefined && value !== null });

async function runCase(c) {
  const opts = c.opts ?? {};
  switch (c.kind) {
    case 'validate': {
      const fn = validators[c.subject];
      if (!fn) throw new Error(`unknown validator: ${c.subject}`);
      const r = fn(c.input, opts);
      return { ok: r.ok, value: r.ok ? r.value : undefined };
    }
    case 'mask': {
      const r = core.mask(c.input, c.subject, opts);
      return { ok: r.ok, formatted: r.ok ? r.formatted : undefined };
    }
    case 'sanitize': {
      const r = core.sanitize(c.input, c.subject, opts);
      return { ok: r.ok, value: r.ok ? r.value : undefined };
    }
    case 'detect': {
      const r = core.detect(c.input, opts);
      return { ok: r.ok, type: r.type };
    }
    case 'compare':
      return { equal: core.compare(c.input, c.other, c.subject).equal };
    case 'batch': {
      const summary = core.batch(c.inputs, c.subject, opts).summary;
      return { total: summary.total, valid: summary.valid, invalid: summary.invalid };
    }
    case 'diff': {
      const r = core.diff(c.input, c.other, c.subject);
      return { changed: r.changed, fields: r.fields.map(field => field.field) };
    }
    case 'generate': {
      const generated = core.generate(c.subject, opts);
      const fn = validators[c.subject];
      if (!fn) throw new Error(`unknown validator: ${c.subject}`);
      return { ok: fn(generated, opts).ok };
    }
    case 'crc16':
      return { value: core.computeCrc16Ccitt(c.input) };
    case 'brcode-build': {
      const payload = core.buildStaticPixBrCode({
        pixKey: opts.pixKey,
        merchantName: opts.merchantName,
        merchantCity: opts.merchantCity,
        amount: opts.amount,
        txid: opts.txid,
      });
      const r = core.validateBrCode(payload);
      return { ok: r.ok, value: r.ok ? r.value : undefined };
    }
    case 'lookup':
      return runLookup(c.subject, c.input ?? '', opts);
    case 'calc':
      return runCalc(c.subject, c.input ?? '', opts);
    default:
      throw new Error(`unknown kind: ${c.kind}`);
  }
}

async function runLookup(subject, input, opts) {
  switch (subject) {
    case 'ibge-municipio': return found((await mod('ibge')).getMunicipioPorCodigo(Number(input)));
    case 'banco-codigo': return found((await mod('bancos')).getBancoPorCodigo(input));
    case 'banco-ispb': return found((await mod('bancos')).getBancoPorIspb(input));
    case 'aeroporto-iata': return found((await mod('aeroportos')).getAeroportoPorIata(input));
    case 'porto-codigo': return found((await mod('portos')).getPortoPorCodigo(input));
    case 'tse-codigo': return found((await mod('tse-municipios')).getMunicipioIbgePorCodigoTse(input));
    case 'ddd': return found((await mod('telefone')).getDddInfo(input));
    case 'cnae': return found((await mod('cnaes')).getCnaePorCodigo(input));
    case 'cfop': return found((await mod('cfop')).getCfopPorCodigo(input));
    case 'cst-icms': return found((await mod('cst')).getCstIcmsPorCodigo(input));
    case 'csosn': return found((await mod('csosn')).getCsosnPorCodigo(input));
    case 'lc116': return found((await mod('lc116')).getLc116PorCodigo(input));
    case 'esocial-categoria': return found((await mod('esocial')).getEsocialCategoriaPorCodigo(input));
    case 'esocial-rubrica': return found((await mod('esocial')).getEsocialRubricaPorCodigo(input));
    case 'ncm': return found((await mod('ncm')).getNcmPorCodigo(input));
    case 'natureza-juridica': return found((await mod('natureza-juridica')).getNaturezaJuridicaPorCodigo(input));
    case 'nbs': return found((await mod('nbs')).getNbsPorCodigo(input));
    case 'cest': return found((await mod('cest')).getCestPorCodigo(input));
    case 'moeda': return found((await mod('moedas')).getMoedaPorCodigo(input));
    case 'pais-bacen': return found((await mod('paises-bacen')).getPaisPorCodigoBacen(input));
    case 'nfe-cuf': return found((await mod('nfe-cuf')).getCufPorCodigo(input));
    case 'incoterm': return found((await mod('incoterms')).getIncotermPorCodigo(input));
    case 'cbo': return found((await mod('cbo')).getCboPorCodigo(input));
    case 'cnpj-motivo': return found((await mod('cnpj-motivos')).getMotivoSituacaoCadastralPorCodigo(input));
    case 'cep-faixa': return found((await mod('cep')).getCepFaixaInfo(input));
    case 'iss-municipal': return found((await mod('iss-municipal')).getIssMunicipalPorIbge(Number(input)));
    case 'selic-data': return found((await mod('selic')).getSelicMetaPorData(input));
    case 'selic-latest': return found((await mod('selic')).getSelicMeta());
    case 'ptax-cotacao': return found((await mod('ptax')).getPtaxCotacao(input, opts.data));
    case 'ptax-ultimo': return found((await mod('ptax')).getPtaxUltimoDiaUtil(input));
    case 'anp': return found((await mod('anp-combustiveis')).getAnpPrecosMedios({
      uf: opts.uf, municipio: opts.municipio, produto: opts.produto,
    }));
    case 'simples-anexo': return found((await mod('simples-nacional')).getSimplesAnexo(input));
    case 'pncp-modalidade': return found((await mod('pncp-reference')).getPncpModalidadePorId(Number(input)));
    case 'transparencia-endpoint': return found((await mod('transparencia-snapshots')).getTransparenciaEndpointPorId(input));
    case 'feriado': return { found: (await mod('feriados')).isFeriadoNacional(input) };
    case 'ibpt': return found((await mod('ibpt')).getIbptCargaPorNcmUf({ ncm: input, uf: opts.uf }));
    default:
      throw new Error(`unknown lookup: ${subject}`);
  }
}

async function runCalc(subject, input, opts) {
  switch (subject) {
    case 'irpf': {
      const r = (await mod('irpf')).calcularIrpfMensal(opts.base, opts.ano);
      return r ? { found: true, value: r.imposto } : { found: false };
    }
    case 'inss': {
      const r = (await mod('inss')).calcularInssMensal(opts.salario, opts.ano);
      return r ? { found: true, value: r.contribuicao } : { found: false };
    }
    case 'simples-aliquota': {
      const value = (await mod('simples-nacional')).computeSimplesAliquotaEfetiva({
        anexo: opts.anexo, receitaBruta: opts.receita,
      });
      return value === undefined ? { found: false } : { found: true, value };
    }
    case 'proximo-dia-util':
      return { found: true, value: (await mod('feriados')).getProximoDiaUtil(input) };
    default:
      throw new Error(`unknown calc: ${subject}`);
  }
}

function verify(c, actual) {
  const problems = [];
  const eq = (field, expected, got) => {
    if (expected !== got) problems.push(`${field}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(got)}`);
  };
  const e = c.expect;
  switch (c.kind) {
    case 'validate':
    case 'sanitize':
      eq('ok', e.ok, actual.ok);
      if (e.value !== undefined) eq('value', e.value, actual.value);
      break;
    case 'mask':
      eq('ok', e.ok, actual.ok);
      if (e.formatted !== undefined) eq('formatted', e.formatted, actual.formatted);
      break;
    case 'detect':
      eq('ok', e.ok, actual.ok);
      eq('type', e.type, actual.type);
      break;
    case 'compare':
      eq('equal', e.equal, actual.equal);
      break;
    case 'batch':
      eq('total', e.total, actual.total);
      eq('valid', e.valid, actual.valid);
      eq('invalid', e.invalid, actual.invalid);
      break;
    case 'diff':
      eq('changed', e.changed, actual.changed);
      eq('fields', JSON.stringify(e.fields), JSON.stringify(actual.fields));
      break;
    case 'generate':
      eq('ok', e.ok, actual.ok);
      break;
    case 'crc16':
      eq('value', e.value, actual.value);
      break;
    case 'brcode-build':
      eq('ok', e.ok, actual.ok);
      if (e.value !== undefined) eq('value', e.value, actual.value);
      break;
    case 'lookup':
      eq('found', e.found, actual.found);
      break;
    case 'calc':
      eq('found', e.found, actual.found);
      if (typeof e.value === 'number') {
        if (typeof actual.value !== 'number' || Math.abs(actual.value - e.value) > 0.005) {
          problems.push(`value: expected ${e.value}, got ${JSON.stringify(actual.value)}`);
        }
      } else if (e.value !== undefined) {
        eq('value', e.value, actual.value);
      }
      break;
    default:
      throw new Error(`unknown kind: ${c.kind}`);
  }
  return problems;
}

const counts = new Map();
let failures = 0;
for (const c of catalog.cases) {
  const category = counts.get(c.category) ?? { total: 0, failed: 0 };
  category.total += 1;
  let problems;
  try {
    problems = verify(c, await runCase(c));
  } catch (error) {
    problems = [`exception: ${error.message}`];
  }
  if (problems.length > 0) {
    failures += 1;
    category.failed += 1;
    console.error(`✗ ${c.id}: ${problems.join('; ')}`);
  }
  counts.set(c.category, category);
}

for (const [category, count] of counts) {
  console.log(`${category}: ${count.total - count.failed}/${count.total} ok`);
}
console.log(`JS battery: ${catalog.cases.length} cases, ${counts.size} categories, ${failures} failures`);
process.exit(failures === 0 ? 0 : 1);
