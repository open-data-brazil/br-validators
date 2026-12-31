'use client';

import { CepOnlineLookup } from '@/components/organisms/CepOnlineLookup';
import { DocumentWorkspace } from '@/components/organisms/DocumentWorkspace';

export function CepWorkspace() {
  return (
    <DocumentWorkspace
      slug="cep"
      renderAfter={({ input }) => <CepOnlineLookup cep={input} />}
    />
  );
}
