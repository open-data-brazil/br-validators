'use client';

import { useEffect, useRef, useState } from 'react';
import { validateCep } from '@br-validators/core';
import { lookupCepOnline, type CepOnlineResult } from '@br-validators/core/cep-online';
import { Button } from '@/components/atoms/Button';
import { useI18n } from '@/components/providers/I18nProvider';
import styles from './organisms.module.css';

type Props = {
  cep: string;
};

export function CepOnlineLookup({ cep }: Props) {
  const { messages } = useI18n();
  const copy = messages.cepOnline;
  const [result, setResult] = useState<CepOnlineResult | null>(null);
  const [loading, setLoading] = useState(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    requestIdRef.current += 1;
    setResult(null);
    setLoading(false);
  }, [cep]);
  const validation = validateCep(cep.trim());
  const canLookup = validation.ok;

  const runLookup = async () => {
    if (!validation.ok) {
      return;
    }
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setLoading(true);
    setResult(null);
    const next = await lookupCepOnline(validation.value);
    if (requestId !== requestIdRef.current) {
      return;
    }
    setResult(next);
    setLoading(false);
  };

  return (
    <section className={styles.onlineCard} aria-live="polite" aria-busy={loading}>
      <h2 className={styles.onlineTitle}>{copy.title}</h2>
      <p className={styles.onlineHint}>{copy.hint}</p>
      <div className={styles.onlineActions}>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!canLookup || loading}
          onClick={() => {
            void runLookup();
          }}
        >
          {loading ? copy.loading : copy.button}
        </Button>
        {result?.ok && result.value.cached ? (
          <span className={styles.onlineBadge}>{copy.cached}</span>
        ) : null}
      </div>
      {result ? (
        result.ok ? (
          <dl className={styles.onlineResult}>
            {result.value.street ? (
              <div>
                <dt>{copy.street}</dt>
                <dd>{result.value.street}</dd>
              </div>
            ) : null}
            {result.value.complement ? (
              <div>
                <dt>{copy.complement}</dt>
                <dd>{result.value.complement}</dd>
              </div>
            ) : null}
            {result.value.district ? (
              <div>
                <dt>{copy.district}</dt>
                <dd>{result.value.district}</dd>
              </div>
            ) : null}
            <div>
              <dt>{copy.city}</dt>
              <dd>
                {result.value.city} / {result.value.state}
              </dd>
            </div>
            {result.value.ibge ? (
              <div>
                <dt>{copy.ibge}</dt>
                <dd>{result.value.ibge}</dd>
              </div>
            ) : null}
            {result.value.ddd ? (
              <div>
                <dt>{copy.ddd}</dt>
                <dd>{result.value.ddd}</dd>
              </div>
            ) : null}
            <div>
              <dt>{copy.source}</dt>
              <dd>{result.value.source}</dd>
            </div>
          </dl>
        ) : (
          <p className={styles.onlineError} role="alert">
            {copy.failed}: {result.code}
          </p>
        )
      ) : null}
    </section>
  );
}
