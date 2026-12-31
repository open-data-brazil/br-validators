/**
 * Shareable URL query state for document workspaces (input, uf, tab, format).
 */
export interface WorkspaceUrlState {
  input?: string;
  uf?: string;
  tab?: string;
  format?: string;
}

export interface WorkspaceQueryInput {
  input: string;
  uf: string;
  tab: string;
  format?: string;
}

function readParam(params: URLSearchParams, key: string): string | undefined {
  const value = params.get(key);
  return value === null || value.length === 0 ? undefined : value;
}

export function readWorkspaceUrlState(search: string): WorkspaceUrlState {
  const params = new URLSearchParams(search);
  return {
    input: readParam(params, 'input'),
    uf: readParam(params, 'uf'),
    tab: readParam(params, 'tab'),
    format: readParam(params, 'format'),
  };
}

export function buildWorkspaceSearch(state: WorkspaceQueryInput): string {
  const params = new URLSearchParams();
  if (state.input.length > 0) {
    params.set('input', state.input);
  }
  if (state.uf.length > 0) {
    params.set('uf', state.uf);
  }
  if (state.tab.length > 0) {
    params.set('tab', state.tab);
  }
  if (state.format !== undefined && state.format.length > 0) {
    params.set('format', state.format);
  }
  const query = params.toString();
  return query.length === 0 ? '' : `?${query}`;
}
