import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (relative: string): string => readFileSync(path.join(root, relative), 'utf8');

const BATTERY_SHA256 = '038f3e8f91a0474ff144cc399c0389dbb72084cbd16acd6775ca9ad8054bfbf6';
const SCHEMA_SHA256 = 'cd632ff2a09c0e74e0a767718c270235ca44c72cf1c96f3f89180169178fd75c';
const REQUIRED_DOCS = [
  'docs/CI-CONTRACT.md',
  'docs/JSON-CONTRACT.md',
  'docs/ONLINE-LOOKUP-CONTRACT.md',
  'docs/ERROR-CODES.md',
  'docs/COVERAGE-GAPS.md',
  'docs/ISS-MUNICIPAL-DECISIONS.md',
  'docs/community/RG-GOOD-FIRST-ISSUES.md',
  'apps/docs/guide/online-cep.md',
  'docs/schema/validation-result.schema.json',
  'docs/schema/lookup-result.schema.json',
  'docs/schema/cep-online-record.schema.json',
  'docs/schema/README.md',
  'tools/battery/cases.json',
];

describe('shared contracts and docs', () => {
  it('keeps JSON Schemas in sync with documented error code catalog', () => {
    const validation = JSON.parse(read('docs/schema/validation-result.schema.json')) as {
      oneOf: { properties?: Record<string, { enum?: string[] }> }[];
    };
    const lookup = JSON.parse(read('docs/schema/lookup-result.schema.json')) as {
      oneOf: { properties?: Record<string, { enum?: string[] }> }[];
    };
    const cep = JSON.parse(read('docs/schema/cep-online-record.schema.json')) as {
      required: string[];
      properties: Record<string, unknown>;
    };
    const errorDoc = read('docs/ERROR-CODES.md');
    const documented = new Set(
      errorDoc
        .split('\n')
        .filter((line) => line.startsWith('| `'))
        .map((line) => line.split('|')[1]?.replaceAll('`', '').trim() ?? ''),
    );
    const validationCodes =
      validation.oneOf[1]?.properties?.code?.enum ?? [];
    const lookupCodes = lookup.oneOf[1]?.properties?.code?.enum ?? [];
    expect(validationCodes).toHaveLength(7);
    expect(lookupCodes).toHaveLength(3);
    for (const code of [...validationCodes, ...lookupCodes]) {
      expect(documented.has(code)).toBe(true);
    }
    const combined = createHash('sha256');
    for (const schema of [
      'docs/schema/validation-result.schema.json',
      'docs/schema/lookup-result.schema.json',
      'docs/schema/cep-online-record.schema.json',
    ]) {
      combined.update(read(schema).replaceAll('\r\n', '\n'));
    }
    expect(combined.digest('hex')).toBe(SCHEMA_SHA256);
    expect(cep.required).toEqual([
      'cep',
      'street',
      'complement',
      'district',
      'city',
      'state',
      'ibge',
      'ddd',
      'source',
      'cached',
    ]);
    expect(Object.keys(cep.properties)).toHaveLength(10);
  });

  it('documents error metadata and schema references', () => {
    const errors = read('docs/ERROR-CODES.md');
    for (const field of ['uf', 'issuer', 'tipo', 'keyType', 'inputKind', 'brand']) {
      expect(errors).toContain(`\`${field}\``);
    }
    const jsonContract = read('docs/JSON-CONTRACT.md');
    for (const schema of [
      'docs/schema/validation-result.schema.json',
      'docs/schema/lookup-result.schema.json',
      'docs/schema/cep-online-record.schema.json',
      BATTERY_SHA256,
      'docs/schema/README.md',
    ]) {
      expect(jsonContract).toContain(schema);
    }
  });

  it('has every required contract document on disk', () => {
    for (const doc of REQUIRED_DOCS) {
      expect(existsSync(path.join(root, doc)), doc).toBe(true);
    }
    const agents = read('AGENTS.md');
    expect(agents).toContain('docs/CI-CONTRACT.md');
    expect(read('README.md')).toContain('docs/ISS-MUNICIPAL-DECISIONS.md');
  });

  it('does not reference unpublished @br-validators packages in tracked docs/runtime sources', () => {
    const forbidden = /@br-validators\/(?:adapters(?:-[a-z]+)?|react(?!-hook-form))/;
    const files = [
      'README.md',
      'AGENTS.md',
      'docs/JSON-CONTRACT.md',
      'docs/ONLINE-LOOKUP-CONTRACT.md',
      'docs/OFFICIAL-SOURCES.md',
      'docs/ADAPTERS-PNCP-RFC.md',
      'docs/ADAPTERS-TRANSPARENCIA-RFC.md',
      'packages/br-validators/src/selic/constants.ts',
      'packages/br-validators/src/ptax/constants.ts',
      'packages/br-validators/src/pncp-reference/constants.ts',
      'packages/br-validators/src/transparencia-snapshots/constants.ts',
      'packages/br-validators/src/transparencia-snapshots/data/endpoints.json',
    ];
    for (const file of files) {
      expect(read(file), file).not.toMatch(forbidden);
    }
  });
});
