import { useEffect, useState } from 'react';

import {
  getPendingProposal,
  type PendingProposal,
} from '../services/pending-proposal-service';

export function usePendingProposal(
  workspaceId: string,
  enabled = true,
) {
  const [snapshot, setSnapshot] = useState<{
    workspaceId: string;
    proposal: PendingProposal | null;
  } | null>(null);

  const [error, setError] = useState('');

  useEffect(() => {
    setSnapshot(null);
    setError('');

    if (!enabled || !workspaceId) return;

    const controller = new AbortController();

    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;

    async function refresh() {
      if (stopped) return;

      try {
        const proposal = await getPendingProposal(
          workspaceId,
          controller.signal,
        );

        if (!stopped) {
          setSnapshot({ workspaceId, proposal });
          setError('');
        }

      } catch {
        if (!stopped) {
          setSnapshot(null);
          setError('Pending proposal connection unavailable.');
        }
      } finally {
        if (!stopped) {
          timer = setTimeout(refresh, 2000);
        }
      }
    }

    void refresh();

    return () => {
      stopped = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [workspaceId, enabled]);

  return {
    proposal:
      enabled && snapshot?.workspaceId === workspaceId
        ? snapshot.proposal
        : null,
    error,
  };
}
