import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const doc = readFileSync(`${root}/docs/ERROR-CODES.md`, 'utf8');

function codesFromUnion(relativePath: string, typeName: string): string[] {
  const source = readFileSync(`${root}/packages/br-validators/src/types/${relativePath}`, 'utf8');
  const match = new RegExp(`export type ${typeName}\\s*=([\\s\\S]*?);`).exec(source);
  if (!match) throw new Error(`type ${typeName} not found in ${relativePath}`);
  return [...match[1].matchAll(/'([A-Z_]+)'/g)].map(item => item[1]);
}

function documentedCodes(): string[] {
  return doc
    .split('\n')
    .filter(line => line.startsWith('| `'))
    .map(line => line.split('|')[1].trim().replaceAll('`', ''));
}

describe('error code catalog', () => {
  it('documents every TypeScript union code', () => {
    const expected = [
      ...codesFromUnion('validation-result.ts', 'ValidationErrorCode'),
      ...codesFromUnion('lookup-result.ts', 'LookupErrorCode'),
    ];
    expect(expected.length).toBeGreaterThan(0);
    for (const code of expected) {
      expect(doc).toContain(`\`${code}\``);
    }
  });

  it('does not list unknown codes', () => {
    const known = new Set([
      ...codesFromUnion('validation-result.ts', 'ValidationErrorCode'),
      ...codesFromUnion('lookup-result.ts', 'LookupErrorCode'),
    ]);
    for (const code of documentedCodes()) {
      expect(known.has(code)).toBe(true);
    }
    expect(documentedCodes().length).toBe(known.size);
  });
});
