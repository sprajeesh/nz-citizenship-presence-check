'use client';

import { useEffect, useState } from 'react';
import { VerifyStatus, type VerifyState } from '@/components/VerifyStatus/VerifyStatus';
import type { Analysis } from '@/lib/analysis';
import { fetchServerScan, matchesServer } from '@/lib/verify';

export type VerifyContainerProps = {
  analysis: Analysis;
  buffer: number;
  /** Injected in tests. */
  fetchImpl?: typeof fetch;
};

/**
 * Sends the current inputs to the API (the only time any data leaves the browser) and compares
 * the server's numbers with the locally computed ones.
 */
export function VerifyContainer({ analysis, buffer, fetchImpl }: VerifyContainerProps) {
  const [state, setState] = useState<VerifyState>('idle');

  // A result is only meaningful for the inputs it was checked against.
  useEffect(() => setState('idle'), [analysis]);

  async function verify() {
    setState('checking');
    try {
      const server = await fetchServerScan(analysis, buffer, fetchImpl);
      setState(matchesServer(analysis, server) ? 'match' : 'mismatch');
    } catch {
      setState('unreachable');
    }
  }

  return <VerifyStatus state={state} onVerify={verify} />;
}
