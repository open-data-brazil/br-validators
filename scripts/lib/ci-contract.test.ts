import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (relative: string): string => readFileSync(path.join(root, relative), 'utf8');

describe('CI contract — main protection', () => {
  it('documents every required check and local gate command', () => {
    const contract = read('docs/CI-CONTRACT.md');
    for (const token of ['test', 'docs', 'playground smoke', 'pnpm verify:ci', '.githooks/pre-push']) {
      expect(contract).toContain(token);
    }
  });

  it('keeps workflow jobs and triggers aligned with the contract', () => {
    const ci = read('.github/workflows/ci.yml');
    const e2e = read('.github/workflows/e2e.yml');
    const bundles = read('.github/workflows/bundle-sizes.yml');
    expect(ci).toMatch(/\n {2}test:\n/);
    expect(ci).toMatch(/\n {2}docs:\n/);
    expect(e2e).toContain('name: playground smoke');
    expect(e2e).toContain('pull_request:');
    expect(bundles).toContain('pull_request:');
    expect(bundles).toContain('pnpm check:bundle-budgets');
  });

  it('exposes local hook scripts and pre-push gate', () => {
    const pkg = JSON.parse(read('package.json')) as { scripts: Record<string, string> };
    expect(pkg.scripts['verify:ci']).toContain('pnpm verify');
    expect(pkg.scripts['verify:ci']).toContain('test:e2e');
    expect(pkg.scripts['hooks:install']).toBe('git config core.hooksPath .githooks');
    const hook = read('.githooks/pre-push');
    expect(hook).toContain('refs/heads/main');
    expect(hook).toContain('pnpm verify:ci');
    expect(hook).toContain('SKIP_CI_CONTRACT');
  });
});
