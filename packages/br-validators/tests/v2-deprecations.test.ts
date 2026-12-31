import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const srcDir = path.join(root, 'packages/br-validators/src');
const migration = readFileSync(path.join(root, 'MIGRATION.md'), 'utf8');

function sourceFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...sourceFiles(full));
    } else if (entry.name.endsWith('.ts')) {
      files.push(full);
    }
  }
  return files;
}

const pattern =
  /\/\*\* @deprecated Use \{@link (\w+)\} instead\. Removed in v2\.0\. \*\/\s*export function (\w+)/g;

describe('v2 deprecation policy', () => {
  it('marks every deprecated v1 list getter and documents it in MIGRATION.md', () => {
    const pairs: { replacement: string; deprecated: string; file: string }[] = [];
    for (const file of sourceFiles(srcDir)) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(pattern)) {
        const replacement = match[1];
        const deprecated = match[2];
        pairs.push({ replacement, deprecated, file });
        expect(source).toContain(`export function ${replacement}(`);
      }
    }
    expect(pairs.length).toBeGreaterThanOrEqual(30);
    for (const { replacement, deprecated, file } of pairs) {
      expect(migration, `${deprecated} (${path.relative(root, file)})`).toContain(deprecated);
      expect(migration, `${replacement} (${path.relative(root, file)})`).toContain(replacement);
    }
  });

  it('keeps the v2 upgrade checklist and lookup-migration guidance in MIGRATION.md', () => {
    expect(migration).toContain('### Deprecated `getAll*` list getters');
    expect(migration).toContain('lookup*PorCodigo');
    expect(migration).toContain('v2.0.0 is not released');
    expect(migration).toContain('Upgrade checklist (v1.x → v2.0)');
  });
});
