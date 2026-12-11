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

import { useEffect, useState } from 'react';

import {
  ArrowUpRight,
  BellRing,
  Clock3,
  Database,
  Inbox,
  MessageSquare,
  Radio,
  ShieldCheck,
} from 'lucide-react';

import { Link } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';

import { useLedger } from '../../hooks/useLedger';

import { LedgerMetric } from '../../components/ledger/LedgerMetric';

import { LedgerFeedback } from '../../components/ledger/LedgerFeedback';

import { LedgerStatus } from '../../components/ledger/LedgerStatus';

import { formatLedgerDate } from '../../components/ledger/format';

import {
  notificationLabel,
  notificationTone,
  isExpiredLease,
} from '../../components/communications/notification-status';

const filters = [
  { value: 'all', label: 'All notifications' },
  { value: 'pending', label: 'Queued' },
  { value: 'processing', label: 'Processing' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'failed', label: 'Failed / suppressed' },
];

export default function CommunicationsPage() {
  const session = useLedger();

  const { ledger, online, ready, loading, refresh } = session;

  const reducedMotion = useReducedMotion();

  const [filter, setFilter] = useState('all');

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [autoRefresh, setAutoRefresh] = useState(true);

  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!online || !ready || !autoRefresh || loading) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    }, 5000);

    const visibilityChanged = () => {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    };

    document.addEventListener('visibilitychange', visibilityChanged);

    return () => {
      window.clearTimeout(timer);

      document.removeEventListener('visibilitychange', visibilityChanged);
    };
  }, [online, ready, autoRefresh, loading, refresh, ledger]);

  const records = ledger?.notifications ?? [];

  const visible = records.filter((record) => filter === 'all' || record.status === filter);

  const selected = visible.find((record) => record.id === selectedId) ?? visible[0];

  const request = ledger?.staffRequests.find((item) => item.id === selected?.requestId);

  const queued = records.filter((record) => record.status === 'pending').length;

  const processing = records.filter((record) => record.status === 'processing').length;

  const mockDelivered = records.filter((record) => record.transport === 'mock' && record.status === 'delivered').length;
  const smsDelivered = records.filter((record) => record.transport === 'twilio_sms' && record.status === 'delivered').length;

  const expired = records.filter((record) => isExpiredLease(record, now)).length;

  return (
    <main className="mx-auto max-w-[1500px] space-y-6 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-blue-600">
            Team coordination / Communications
          </div>

          <h1 className="m-0 font-display text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl">
            Every signal,
            <br />
            accounted for.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-500">
            Durable notification jobs, processing leases and delivery receipts for your synthetic
            surgical workspace.
          </p>
        </div>

        <Link
          to="/dispatch"
          className="inline-flex items-center gap-2 rounded-lg bg-neutral-950 px-4 py-3 text-sm font-semibold text-white! no-underline! transition-colors hover:bg-neutral-800"
        >
          <BellRing size={17} />
          Team dispatch
          <ArrowUpRight size={15} />
        </Link>
      </header>

      <LedgerFeedback
        online={online}
        ready={ready}
        loading={loading}
        stale={session.stale}
        error={session.ledgerError || session.error}
        revision={ledger?.revision}
        refresh={refresh}
      />

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <LedgerMetric
          label="Queued"
          value={ledger ? queued : '—'}
          description="Loaded pending notifications"
        />

        <LedgerMetric
          label="Processing"
          value={ledger ? processing : '—'}
          description={`${expired} expired leases in loaded records`}
        />

        <LedgerMetric
          label="Mock delivered"
          value={ledger ? mockDelivered : '—'}
          description="Synthetic delivery receipts"
          tone="success"
        />

        <LedgerMetric label="SMS delivered" value={ledger ? smsDelivered : "—"} description="Provider-confirmed receipts" />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <Radio
            size={20}
            className={autoRefresh && online && ready ? 'text-emerald-700' : 'text-neutral-400'}
          />

          <div>
            <div className="text-sm font-semibold">Notification monitoring</div>

            <div className="mt-1 text-xs text-neutral-500">
              Refreshes every five seconds after each completed read while connected and visible.
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={autoRefresh}
          onClick={() => setAutoRefresh((value) => !value)}
          className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-semibold ${
            autoRefresh
              ? 'border-blue-200 bg-blue-50 text-blue-700'
              : 'border-neutral-200 bg-white text-neutral-600'
          }`}
        >
          Auto-refresh {autoRefresh ? 'on' : 'off'}
        </button>
      </div>

      {ledger && ledger.totals.notifications > records.length && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
          Showing {records.length} of {ledger.totals.notifications} notifications. Metrics and
          filters apply to loaded records.
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-200 p-5">
            <div className="flex items-center gap-3">
              <Inbox size={21} className="text-blue-600" />

              <h2 className="m-0 text-lg font-semibold">Notification history</h2>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={filter === item.value}
                  onClick={() => setFilter(item.value)}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium ${
                    filter === item.value
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-neutral-200 bg-white text-neutral-600'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-neutral-100">
            {visible.map((record) => (
              <button
                key={record.id}
                type="button"
                aria-pressed={selected?.id === record.id}
                onClick={() => setSelectedId(record.id)}
                className={`flex w-full cursor-pointer flex-wrap items-center gap-4 border-0 p-5 text-left ${
                  selected?.id === record.id ? 'bg-blue-50/60' : 'bg-white hover:bg-neutral-50'
                }`}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white">
                  <MessageSquare size={21} className="text-blue-600" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold">Nurse review notification</div>

                  <div className="mt-1 font-mono text-xs text-neutral-500">
                    {record.id.slice(0, 8).toUpperCase()}
                    {' · '}
                    {record.transport.toUpperCase()}
                    {' · ATTEMPTS '}
                    {record.attempts}
                  </div>

                  <div className="mt-2 text-xs text-neutral-500">
                    {formatLedgerDate(record.createdAt)}
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${notificationTone(record)}`}
                >
                  {notificationLabel(record)}
                </span>
              </button>
            ))}

            {visible.length === 0 && (
              <div className="p-12 text-center">
                <Database size={28} className="mx-auto text-neutral-400" />

                <p className="mt-4 text-sm font-medium">
                  {loading
                    ? 'Loading notification history...'
                    : !ledger
                      ? 'Notification ledger unavailable'
                      : 'No matching notifications'}
                </p>

                <p className="text-xs text-neutral-500">
                  Historical requests created before outbox activation do not have notification
                  jobs.
                </p>

                <Link to="/command-center" className="text-sm text-blue-600">
                  Open command center
                </Link>
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          {selected && (
            <motion.section
              key={selected.id}
              initial={reducedMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-neutral-200 bg-white p-6"
            >
              <div className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Notification inspector
              </div>

              <h2 className="mt-4 font-display text-2xl font-semibold">
                {notificationLabel(selected)}
              </h2>

              <dl className="space-y-4">
                {[
                  ['Event ID', selected.id],
                  ['Request ID', selected.requestId],
                  ['Run ID', selected.runId],
                  ['Event type', selected.eventType],
                  ['Transport', selected.transport],
                  ['Attempts', String(selected.attempts)],
                  ['Created', formatLedgerDate(selected.createdAt)],
                  ['Available', formatLedgerDate(selected.availableAt)],
                  ['Lease expires', formatLedgerDate(selected.lockedUntil)],
                  ['Delivered at', formatLedgerDate(selected.deliveredAt)],
                  ['SMS provider state', selected.smsState ?? '—'],
                  ['Receipt', selected.providerReceipt ?? '—'],
                  ['Outcome code', selected.lastErrorCode ?? '—'],
                ].map(([label, value]) => (
                  <div key={label} className="border-b border-neutral-100 pb-3">
                    <dt className="text-xs text-neutral-500">{label}</dt>

                    <dd className="ml-0 mt-1 break-all text-sm font-medium">{value}</dd>
                  </div>
                ))}
              </dl>

              {isExpiredLease(selected, now) && (
                <div className="mt-4 flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  <Clock3 size={18} />
                  Lease expired. Recovery depends on transport; uncertain SMS submissions are not automatically resent.
                </div>
              )}

              <div className="mt-5 rounded-xl bg-neutral-50 p-4">
                <div className="text-xs text-neutral-500">Associated staff request</div>

                <div className="mt-3">
                  {request ? (
                    <LedgerStatus status={request.status} />
                  ) : (
                    <span className="text-xs text-neutral-500">Request not in loaded records</span>
                  )}
                </div>
              </div>
            </motion.section>
          )}

          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <ShieldCheck size={25} className="text-emerald-700" />

            <h2 className="mt-4 text-xl font-semibold">Transport safety</h2>

            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
              Opt-in synthetic SMS / mock
            </div>

            <p className="text-sm leading-relaxed text-neutral-500">
              SMS requires explicitly scoped server configuration and recipient consent. Delivery does not acknowledge a staff request or authorize implant documentation.
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="m-0 text-lg font-semibold">Twilio integration</h2>

            <p className="text-sm leading-relaxed text-neutral-500">
              Provider acceptance and signed delivery callbacks are tracked separately. Acknowledgement remains in the authenticated dashboard.
            </p>
          </div>
        </aside>
      </section>

      <footer className="text-xs text-neutral-500">
        Synthetic notifications only. SMS delivery requires explicit server-side opt-in.
      </footer>
    </main>
  );
}
