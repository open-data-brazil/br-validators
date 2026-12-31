import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { ISS_MUNICIPAL_NFSE_SEEDS } from './iss-municipal-nfse-seeds.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('ISS municipal documented estimation-only decisions', () => {
  const decisions = [
    { code: 3533908, name: 'Olímpia' },
    { code: 3304151, name: 'Quissamã' },
    { code: 3525904, name: 'Jundiaí' },
    { code: 3518800, name: 'Guarulhos' },
  ];

  it('keeps documented municipalities out of official-rate seeds', () => {
    const seedCodes = new Set(ISS_MUNICIPAL_NFSE_SEEDS.map((seed) => seed.codigoIbge));
    for (const { code } of decisions) {
      expect(seedCodes.has(code)).toBe(false);
    }
  });

  it('records each decision in docs/ISS-MUNICIPAL-DECISIONS.md and coverage gaps doc', () => {
    const doc = readFileSync(path.join(root, 'docs/ISS-MUNICIPAL-DECISIONS.md'), 'utf8');
    for (const { code, name } of decisions) {
      expect(doc).toContain(`\`${String(code)}\``);
      expect(doc).toContain(name);
    }
    expect(doc).toContain('HTTPS');
    expect(doc).toContain('100-row');
  });
});
