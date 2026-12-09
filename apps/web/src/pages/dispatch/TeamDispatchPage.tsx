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

import { useState } from 'react';

import {
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  MessageSquare,
  ShieldAlert,
  Users,
} from 'lucide-react';

import { Link } from 'react-router';
import { motion } from 'motion/react';

import { useLedger } from '../../hooks/useLedger';

import { LedgerMetric } from '../../components/ledger/LedgerMetric';

import { LedgerStatus } from '../../components/ledger/LedgerStatus';

import { LedgerFeedback } from '../../components/ledger/LedgerFeedback';

import { formatLedgerDate } from '../../components/ledger/format';

const filters = ['all', 'pending', 'acknowledged', 'cancelled'] as const;

export default function TeamDispatchPage() {
  const session = useLedger();

  const { ledger } = session;

  const [filter, setFilter] = useState<(typeof filters)[number]>('all');

  const records = ledger?.staffRequests ?? [];

  const activeRunId = ledger?.runs.find((run) => run.endRevision === null)?.id;

  const pending = records.filter((record) => record.status === 'pending').length;

  const acknowledged = records.filter((record) => record.status === 'acknowledged').length;

  const cancelled = records.filter((record) => record.status === 'cancelled').length;

  const visible = records.filter((record) => filter === 'all' || record.status === filter);

  return (
    <main className="mx-auto max-w-[1500px] space-y-6 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-blue-600">
            Team coordination / Dispatch
          </div>

          <h1 className="m-0 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            Coordination,
            <br />
            without friction.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-500">
            Persistent review requests and acknowledgement history for the active synthetic
            demonstration session.
          </p>
        </div>

        <Link
          to="/command-center"
          className="inline-flex items-center gap-2 rounded-lg bg-neutral-950 px-4 py-3 text-sm font-semibold text-white! no-underline! transition-colors hover:bg-neutral-800"
        >
          <BellRing size={17} />
          Command center
          <ArrowUpRight size={15} />
        </Link>
      </header>

      <LedgerFeedback
        online={session.online}
        ready={session.ready}
        loading={session.loading}
        stale={session.stale}
        error={session.ledgerError || session.error}
        revision={ledger?.revision}
        refresh={session.refresh}
      />

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <LedgerMetric
          label="Total requests"
          value={ledger?.totals.staffRequests ?? '—'}
          description="Persistent session history"
        />

        <LedgerMetric
          label="Pending"
          value={ledger ? pending : '—'}
          description="Loaded outstanding requests"
        />

        <LedgerMetric
          label="Acknowledged"
          value={ledger ? acknowledged : '—'}
          description="Loaded staff responses"
          tone="success"
        />

        <LedgerMetric
          label="Cancelled"
          value={ledger ? cancelled : '—'}
          description="Loaded cancelled requests"
        />
      </section>

      {ledger && ledger.totals.staffRequests > records.length && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Showing the latest {records.length} of {ledger.totals.staffRequests} requests. Filters
          apply to loaded records.
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-200 p-5">
            <div className="flex items-center gap-3">
              <Users size={20} className="text-blue-600" />

              <h2 className="m-0 text-lg font-semibold">Request history</h2>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={filter === item}
                  onClick={() => setFilter(item)}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium capitalize ${
                    filter === item
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-neutral-200 bg-white text-neutral-600'
                  }`}
                >
                  {item === 'all' ? 'All requests' : item}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-neutral-100">
            {visible.map((record) => (
              <motion.article
                key={record.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-5"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                    {record.status === 'acknowledged' ? (
                      <CheckCircle2 size={21} className="text-emerald-700" />
                    ) : (
                      <BellRing size={21} className="text-blue-600" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="m-0 text-sm font-semibold">Nurse review request</h3>

                    <p className="mb-0 mt-1 font-mono text-xs text-neutral-500">
                      {record.id.slice(0, 8).toUpperCase()}
                      {' · REV '}
                      {record.requestedRevision}
                    </p>
                  </div>

                  <LedgerStatus status={record.status} />
                </div>

                <div className="mt-5 grid gap-4 rounded-xl bg-neutral-50 p-4 sm:grid-cols-2">
                  <div>
                    <div className="text-xs text-neutral-500">Requested by</div>

                    <div className="mt-1 break-all text-sm font-semibold">{record.requestedBy}</div>

                    <div className="mt-2 text-xs text-neutral-500">
                      {formatLedgerDate(record.requestedAt)}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-neutral-500">Acknowledged by</div>

                    <div className="mt-1 break-all text-sm font-semibold">
                      {record.acknowledgedBy ?? '—'}
                    </div>

                    <div className="mt-2 text-xs text-neutral-500">
                      {formatLedgerDate(record.acknowledgedAt)}
                    </div>
                  </div>
                </div>

                {record.status === 'cancelled' && (
                  <p className="text-xs text-neutral-500">
                    Cancelled at revision {record.cancelledRevision}
                    {' · '}
                    {formatLedgerDate(record.cancelledAt)}
                  </p>
                )}

                <div className="mt-3 text-xs text-neutral-500">
                  {record.runId === activeRunId ? 'Current run' : 'Historical run'}
                  {' · '}
                  Simulated staff coordination
                </div>
              </motion.article>
            ))}

            {visible.length === 0 && (
              <div className="p-12 text-center text-sm text-neutral-500">
                {session.loading
                  ? 'Loading staff requests...'
                  : !ledger
                    ? 'Staff ledger unavailable'
                    : 'No matching staff requests'}
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <MessageSquare size={24} className="text-blue-600" />

            <h2 className="mt-4 text-xl font-semibold">Communication channel</h2>

            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-800">
              Opt-in Twilio SMS
            </div>

            <p className="text-sm leading-relaxed text-neutral-500">
              Approved synthetic review requests may notify a configured, consenting demo recipient when the SMS worker is enabled. Acknowledge requests in the authenticated dashboard.
            </p>
          </div>

          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <ShieldAlert size={24} className="text-red-600" />

            <h2 className="mt-4 text-lg font-semibold text-red-900">
              Acknowledgement is not clearance.
            </h2>

            <p className="text-sm leading-relaxed text-red-800">
              A staff response records coordination. It does not resolve a material conflict or
              authorize implant documentation.
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="m-0 text-lg font-semibold">Spatial coordination</h2>

            <p className="text-sm leading-relaxed text-neutral-500">
              Inspect active staff coordination signals in the interactive operating room workspace.
            </p>

            <Link
              to="/operating-room"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
            >
              Open 3D operating room
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </aside>
      </section>

      <footer className="text-xs text-neutral-500">
        Synthetic staff records only. SMS requires explicit server-side opt-in.
      </footer>
    </main>
  );
}
