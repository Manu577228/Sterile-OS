/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
 *  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
 *  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
 *  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
 *  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
 *  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
 *  ║                                                                  ║
 *  ║                    PERSONAL PORTFOLIO                            ║
 *  ║                    Designed & Developed                          ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR    : Manu Bharadwaj                                      ║
 *  ║  GITHUB    : https://github.com/Manu577228                       ║
 *  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
 *  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

import { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Clock, Check, X, AlertCircle } from 'lucide-react';

import { resolveProposal, type ProposalMetadata } from '../../services/approval-service';

interface Props {
  workspaceId: string;
  proposal: ProposalMetadata;
  command: string;
  size?: number | null;
  lot?: string | null;
  disabled?: boolean;
}

type Status =
  'pending' | 'processing' | 'approved' | 'rejected' | 'expired' | 'blocked' | 'uncertain';

export default function ProposalApproval({
  workspaceId,
  proposal,
  command,
  size,
  lot,
  disabled = false,
}: Props) {
  const [status, setStatus] = useState<Status>('pending');

  const [remaining, setRemaining] = useState(Math.max(0, proposal.expiresAt - Date.now()));

  const [error, setError] = useState('');
  const locked = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    const tick = () => {
      const ms = Math.max(0, proposal.expiresAt - Date.now());

      setRemaining(ms);

      if (ms === 0) {
        setStatus((previous) => (previous === 'pending' ? 'expired' : previous));
      }
    };

    tick();

    const timer = window.setInterval(tick, 250);

    return () => {
      mounted.current = false;
      window.clearInterval(timer);
    };
  }, [proposal.expiresAt]);

  async function submit(operation: 'approve' | 'reject') {
    if (locked.current || disabled || status !== 'pending') return;

    if (Date.now() >= proposal.expiresAt) {
      setStatus('expired');
      return;
    }

    locked.current = true;

    setStatus('processing');
    setError('');

    try {
      const result = await resolveProposal(workspaceId, proposal.id, operation);

      if (!mounted.current) return;

      setStatus(result.status);
    } catch (err) {
      if (!mounted.current) return;

      const message = err instanceof Error ? err.message : '';

      setStatus(
        message.startsWith('HTTP 409 | INVALID_TRANSITION |') ||
          message.startsWith('HTTP 409 | STALE_REVISION |')
          ? 'blocked'
          : 'uncertain',
      );

      setError(err instanceof Error ? err.message : 'Unable to verify transaction result.');
    }
  }

  const seconds = Math.ceil(remaining / 1000);

  const countdown =
    String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');

  const available = status === 'pending' && remaining > 0 && !disabled;

  const labels: Record<Status, string> = {
    pending: 'Awaiting approval',
    processing: 'Processing...',
    approved: 'Transaction committed',
    rejected: 'Proposal rejected',
    expired: 'Proposal expired',
    blocked: 'Transaction blocked',
    uncertain: 'Verification required',
  };

  return (
    <section className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex items-start gap-3">
        <ShieldCheck size={22} className="shrink-0 text-[#2457FF]" />

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold">Documentation proposal</h3>

          <p className="mt-1 text-xs text-neutral-500">{labels[status]}</p>
        </div>
      </div>

      <div className="my-4 grid grid-cols-2 gap-4 rounded-xl bg-neutral-50 p-4">
        <div>
          <p className="text-xs text-neutral-500">Operation</p>

          <p className="mt-1 font-medium capitalize">{command}</p>
        </div>

        <div>
          <p className="text-xs text-neutral-500">Expected revision</p>

          <p className="mt-1 font-mono font-medium">{proposal.expectedVersion}</p>
        </div>

        {size != null && (
          <div>
            <p className="text-xs text-neutral-500">Implant size</p>

            <p className="mt-1 text-2xl font-semibold">{size}</p>
          </div>
        )}

        {lot != null && (
          <div>
            <p className="text-xs text-neutral-500">Lot number</p>

            <p className="mt-1 break-all font-mono font-medium">{lot}</p>
          </div>
        )}
      </div>

      {status === 'pending' && (
        <div className="mb-4 flex items-center gap-2 text-xs text-neutral-500">
          <Clock size={14} />
          Approval window
          <span className="ml-auto font-mono text-neutral-900">{countdown}</span>
        </div>
      )}

      {status === 'pending' && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!available}
            onClick={() => void submit('reject')}
            className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 px-3 py-3 text-sm disabled:opacity-40"
          >
            <X size={15} />
            Reject
          </button>

          <button
            type="button"
            disabled={!available}
            onClick={() => void submit('approve')}
            className="flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-3 py-3 text-sm text-white disabled:opacity-40"
          >
            <Check size={15} />
            Approve
          </button>
        </div>
      )}

      {status === 'approved' && (
        <p role="status" className="flex items-center gap-2 text-sm text-emerald-700">
          <Check size={16} />
          Transaction committed successfully.
        </p>
      )}

      {status === 'rejected' && (
        <p role="status" className="text-sm text-neutral-500">
          Proposal discarded. No command executed.
        </p>
      )}

      {status === 'processing' && (
        <p role="status" className="text-sm text-[#2457FF]">
          Resolving proposal...
        </p>
      )}

      {status === 'expired' && <p className="text-sm text-amber-700">Request a fresh proposal.</p>}

      {status === 'blocked' && (
        <div role="alert" className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
          <p className="font-semibold">Transaction safely blocked</p>
          <p className="mt-2">{error}</p>
          <p className="mt-2">
            No command was committed by this request. Review the current implant state before
            generating a fresh proposal.
          </p>
        </div>
      )}

      {status === 'uncertain' && (
        <div role="alert" className="space-y-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
          <AlertCircle size={16} />
          <p>{error}</p>
          <p>Check the implant ledger and audit trail before attempting another transaction.</p>
        </div>
      )}
    </section>
  );
}
