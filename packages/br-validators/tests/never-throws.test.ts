import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';

const seed = 0x4252_5641;
let state = seed;

function next(): number {
  state = (state + 0x6d2b_79f5) | 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 0x1_0000_0000;
}

const alphabet = Array.from('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-/ ()+@_');
alphabet.push('\u0000', '\u00a0', '\ufeff', 'ç', 'ã', '🦀', '１', '\n', '\t');

function randomInput(): string {
  const length = Math.floor(next() * 64);
  let value = '';
  for (let i = 0; i < length; i++) {
    value += alphabet[Math.floor(next() * alphabet.length)] ?? '';
  }
  return value;
}

const spOption = { uf: 'SP' } as const;

const validators: ((input: string) => { ok: boolean })[] = [
  input => api.validateCpf(input),
  input => api.validateCnpj(input),
  input => api.validateCep(input),
  input => api.validateTelefone(input),
  input => api.validateCnh(input),
  input => api.validateRenavam(input),
  input => api.validateTituloEleitor(input),
  input => api.validateProcessoJudicial(input),
  input => api.validateRg(input, spOption),
  input => api.validateNfeChave(input),
  input => api.validatePlaca(input),
  input => api.validatePisPasep(input),
  input => api.validateNit(input),
  input => api.validatePixKey(input),
  input => api.validateBrCode(input),
  input => api.validateBoleto(input),
  input => api.validateArrecadacao(input),
  input => api.validateCartaoCredito(input),
  input => api.validateEan(input),
  input => api.validateInscricaoEstadual(input, spOption),
  input => api.validateIeProdutorRural('SP', input),
];

describe('robustness against deterministic random inputs', () => {
  it('never throws from validators or platform APIs', () => {
    for (let i = 0; i < 150; i++) {
      const input = randomInput();
      for (const validate of validators) {
        const result = validate(input);
        expect(typeof result.ok).toBe('boolean');
      }
      expect(typeof api.detect(input, spOption).ok).toBe('boolean');
      expect(typeof api.sanitize(input, 'cpf').ok).toBe('boolean');
      expect(typeof api.mask(input, 'cpf').ok).toBe('boolean');
      expect(typeof api.compare(input, randomInput(), 'cpf').equal).toBe('boolean');
      expect(Array.isArray(api.diff(input, randomInput(), 'cpf').fields)).toBe(true);
      expect(api.batch([input, randomInput()], 'cpf').summary.total).toBe(2);
      const generated = api.generate('cpf', { seed: i });
      expect(typeof generated).toBe('string');
      expect(generated.length).toBeGreaterThan(0);
    }
  });

  it('isValid* matches validate*.ok', () => {
    for (let i = 0; i < 80; i++) {
      const input = randomInput();
      expect(api.isValidCpf(input)).toBe(api.validateCpf(input).ok);
      expect(api.isValidCnpj(input)).toBe(api.validateCnpj(input).ok);
      expect(api.isValidCep(input)).toBe(api.validateCep(input).ok);
      expect(api.isValidTelefone(input)).toBe(api.validateTelefone(input).ok);
      expect(api.isValidPixKey(input)).toBe(api.validatePixKey(input).ok);
      expect(api.isValidNfeChave(input)).toBe(api.validateNfeChave(input).ok);
      expect(api.isValidBoleto(input)).toBe(api.validateBoleto(input).ok);
      expect(api.isValidBrCode(input)).toBe(api.validateBrCode(input).ok);
    }
  });
});
