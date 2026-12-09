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

import { AlertCircle, Database, RefreshCw } from 'lucide-react';

interface Props {
  online: boolean;
  ready: boolean;
  loading: boolean;
  stale: boolean;
  error: string;
  revision?: number;
  refresh: () => void;
}

export function LedgerFeedback({ online, ready, loading, stale, error, revision, refresh }: Props) {
  const unavailable = !online || !ready || stale || !!error;

  const message =
    error ||
    (!online
      ? 'Backend disconnected'
      : !ready
        ? 'Synchronizing session'
        : stale
          ? 'Displayed ledger may be outdated'
          : loading
            ? 'Refreshing persistent ledger'
            : revision === undefined
              ? 'Loading persistent ledger'
              : `PostgreSQL · Revision ${revision}`);

  return (
    <div
      role="status"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
        unavailable ? 'border-amber-200 bg-amber-50' : 'border-neutral-200 bg-white'
      }`}
    >
      <div className="flex items-center gap-3">
        {unavailable ? (
          <AlertCircle size={18} className="text-amber-700" />
        ) : (
          <Database size={18} className="text-emerald-700" />
        )}

        <span className="text-sm font-medium">{message}</span>
      </div>

      <button
        type="button"
        disabled={!ready || loading}
        onClick={refresh}
        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
      >
        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        Refresh
      </button>
    </div>
  );
}
