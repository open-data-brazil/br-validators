import { describe, expect, it } from 'vitest';
import {
  batch,
  buildStaticPixBrCode,
  compare,
  diff,
  formatCnpj,
  mask,
  validateBrCode,
  validateCep,
  validateCnpj,
  validateCpf,
  validateInscricaoEstadual,
  validatePixKey,
} from '../src/index.js';
import { getBancoPorCodigo } from '../src/bancos.js';
import { getNcmPorCodigo } from '../src/ncm.js';
import { getPtaxUltimoDiaUtil } from '../src/ptax.js';

describe('README quick-start examples', () => {
  it('validate and format block works as documented', () => {
    const cnpj = validateCnpj('12ABC34501DE35');
    expect(cnpj.ok).toBe(true);
    if (cnpj.ok) expect(cnpj.value).toBe('12ABC34501DE35');
    expect(formatCnpj('12ABC34501DE35')).toEqual({ ok: true, formatted: '12.ABC.345/01DE-35' });
    expect(validateCpf('12345678909').ok).toBe(true);
  });

  it('subpath examples work as documented', () => {
    expect(validateCep('01310100').ok).toBe(true);
    expect(validatePixKey('pix@bcb.gov.br').ok).toBe(true);
    expect(validateInscricaoEstadual('110042490114', { uf: 'SP' }).ok).toBe(true);
  });

  it('platform APIs work as documented', () => {
    expect(compare('123.456.789-09', '12345678909', 'cpf')).toEqual({ equal: true });
    const result = batch(['12345678909', 'bad'], 'cpf');
    expect(result.summary).toMatchObject({ total: 2, valid: 1, invalid: 1 });
    expect(diff('12345678909', '12345678901', 'cpf').changed).toBe(true);
    expect(mask('12345678909', 'cpf')).toEqual({ ok: true, formatted: '123.456.789-09' });
  });

  it('static PIX BR Code builds and validates', () => {
    const payload = buildStaticPixBrCode({
      pixKey: 'pix@bcb.gov.br',
      merchantName: 'Empresa Exemplo',
      merchantCity: 'Brasilia',
      amount: '150.50',
      txid: 'FATURA123',
    });
    expect(validateBrCode(payload).ok).toBe(true);
  });

  it('reference data examples return records', () => {
    expect(getNcmPorCodigo('01012100')?.codigo).toBe('01012100');
    expect(getBancoPorCodigo('001')?.nome).toBe('Banco do Brasil S.A.');
    expect(getPtaxUltimoDiaUtil('USD')?.cotacaoCompra).toBeGreaterThan(0);
  });
});
