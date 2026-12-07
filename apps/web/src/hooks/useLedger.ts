import { useState, useEffect, useRef, useCallback } from 'react';

import type { LedgerSnapshot } from '@sterile/core';

import { useDemoSession } from './useDemoSession';

import { fetchLedger } from '../services/ledger-service';

export function useLedger() {
  const session = useDemoSession();

  const [ledger, setLedger] = useState<LedgerSnapshot | null>(null);

  const [loading, setLoading] = useState(true);

  const [ledgerError, setLedgerError] = useState('');

  const [refreshVersion, setRefreshVersion] = useState(0);

  const revisionRef = useRef(-1);

  const refresh = useCallback(() => {
    setRefreshVersion((value) => value + 1);
  }, []);

  const { sessionId, ready, online } = session;

  const revision = session.state.revision;

  useEffect(() => {
    if (!online || !ready) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    let active = true;

    setLoading(true);
    setLedgerError('');

    async function load() {
      try {
        const snapshot = await fetchLedger(sessionId, controller.signal);

        if (!active || controller.signal.aborted) {
          return;
        }

        if (snapshot.revision < revision || snapshot.revision < revisionRef.current) {
          setLedgerError('Ledger snapshot is outdated. Refresh to synchronize.');

          return;
        }

        revisionRef.current = snapshot.revision;

        setLedger(snapshot);
      } catch (error) {
        if (active && !controller.signal.aborted) {
          setLedgerError(error instanceof Error ? error.message : 'Ledger synchronization failed');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [sessionId, revision, ready, online, refreshVersion]);

  const stale =
    !online || !ready || !!ledgerError || (ledger !== null && ledger.revision < revision);

  return {
    ...session,
    ledger,
    loading,
    ledgerError,
    stale,
    refresh,
  };
}
