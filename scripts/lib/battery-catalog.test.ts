import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('battery catalog sync', () => {
  it('matches the catalog hash shared with the Rust port', () => {
    const raw = readFileSync(path.join(root, 'tools/battery/cases.json'));
    expect(createHash('sha256').update(raw.toString('utf8').replaceAll('\r\n', '\n')).digest('hex')).toBe(
      '038f3e8f91a0474ff144cc399c0389dbb72084cbd16acd6775ca9ad8054bfbf6',
    );
  });
});
