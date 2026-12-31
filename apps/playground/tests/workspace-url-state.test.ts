import { describe, expect, it } from 'vitest';
import { buildWorkspaceSearch, readWorkspaceUrlState } from '../lib/workspace-url-state';

describe('workspace URL state', () => {
  it('reads shareable query parameters and ignores empty values', () => {
    expect(readWorkspaceUrlState('?input=12345678909&uf=SP&tab=format&format=mercosul')).toEqual({
      input: '12345678909',
      uf: 'SP',
      tab: 'format',
      format: 'mercosul',
    });
    expect(readWorkspaceUrlState('?input=&uf=&tab=&format=')).toEqual({
      input: undefined,
      uf: undefined,
      tab: undefined,
      format: undefined,
    });
    expect(readWorkspaceUrlState('')).toEqual({
      input: undefined,
      uf: undefined,
      tab: undefined,
      format: undefined,
    });
  });

  it('builds a query string and omits empty fields', () => {
    expect(buildWorkspaceSearch({ input: '12345678909', uf: 'SP', tab: 'validate' })).toBe(
      '?input=12345678909&uf=SP&tab=validate',
    );
    expect(
      buildWorkspaceSearch({ input: 'ABC1D23', uf: 'SP', tab: 'generate', format: 'mercosul' }),
    ).toBe('?input=ABC1D23&uf=SP&tab=generate&format=mercosul');
    expect(buildWorkspaceSearch({ input: '', uf: '', tab: '', format: '' })).toBe('');
    expect(buildWorkspaceSearch({ input: 'a b', uf: 'SP', tab: 'validate' })).toBe(
      '?input=a+b&uf=SP&tab=validate',
    );
  });
});
