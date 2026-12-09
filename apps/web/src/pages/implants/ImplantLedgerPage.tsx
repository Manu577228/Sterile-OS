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

import { useMemo, useState } from 'react';

import { ArrowUpRight, Box, Database, Layers, Search, ShieldAlert } from 'lucide-react';

import { Link } from 'react-router';
import { motion } from 'motion/react';

import { useLedger } from '../../hooks/useLedger';

import { LedgerMetric } from '../../components/ledger/LedgerMetric';

import { LedgerStatus } from '../../components/ledger/LedgerStatus';

import { LedgerFeedback } from '../../components/ledger/LedgerFeedback';

import { formatLedgerDate } from '../../components/ledger/format';

const filters = [
  { id: 'all', label: 'All versions' },
  { id: 'current', label: 'Current run' },
  { id: 'review_required', label: 'Review required' },
  { id: 'documented', label: 'Documented' },
  { id: 'historical', label: 'Historical' },
];

export default function ImplantLedgerPage() {
  const session = useLedger();

  const { ledger } = session;

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const records = ledger?.implants ?? [];

  const activeRun = ledger?.runs.find((run) => run.endRevision === null);

  const activeRunId = activeRun?.id;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return records.filter((record) => {
      const historical =
        record.runId !== activeRunId ||
        record.status === 'superseded' ||
        record.status === 'abandoned';

      const matchesFilter =
        filter === 'all' ||
        (filter === 'current' && record.runId === activeRunId) ||
        (filter === 'historical' && historical) ||
        record.status === filter;

      const matchesSearch =
        !term ||
        [
          record.lot,
          String(record.size),
          String(record.version),
          record.status.replaceAll('_', ' '),
        ].some((value) => value.toLowerCase().includes(term));

      return matchesFilter && matchesSearch;
    });
  }, [records, search, filter, activeRunId]);

  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0];

  const conflictCount = records.filter(
    (item) => item.runId === activeRunId && item.status === 'review_required',
  ).length;

  const documentedCount = records.filter((item) => item.status === 'documented').length;

  const historicalCount = records.filter(
    (item) =>
      item.runId !== activeRunId || item.status === 'superseded' || item.status === 'abandoned',
  ).length;

  const truncated = !!ledger && ledger.totals.implants > records.length;

  return (
    <main className="mx-auto max-w-[1500px] space-y-6 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-blue-600">
            Implant intelligence / Ledger
          </div>

          <h1 className="m-0 font-display text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl">
            Every version.
            <br />
            Every decision.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-500">
            Persistent implant history for synthetic case SYN-0084. Corrections preserve previous
            records instead of erasing them.
          </p>
        </div>

        <Link
          to="/anatomy"
          className="inline-flex items-center gap-2 rounded-lg bg-neutral-950 px-4 py-3 text-sm font-semibold text-white! no-underline! transition-colors hover:bg-neutral-800"
        >
          <Box size={17} />
          Open anatomy studio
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
          label="Total versions"
          value={ledger?.totals.implants ?? '—'}
          description="Persisted implant history"
        />

        <LedgerMetric
          label="Review required"
          value={ledger ? conflictCount : '—'}
          description="Current run / loaded records"
          tone={conflictCount ? 'danger' : 'default'}
        />

        <LedgerMetric
          label="Documented"
          value={ledger ? documentedCount : '—'}
          description="Loaded historical records"
          tone="success"
        />

        <LedgerMetric
          label="Historical"
          value={ledger ? historicalCount : '—'}
          description="Loaded inactive versions"
        />
      </section>

      {truncated && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Showing the latest {records.length} implant records of {ledger.totals.implants}. Filters
          apply to loaded records.
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-200 p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Layers size={20} className="text-blue-600" />

                <h2 className="m-0 text-lg font-semibold">Implant versions</h2>
              </div>

              <span className="font-mono text-xs text-neutral-500">{filtered.length} RECORDS</span>
            </div>

            <div className="relative mt-5">
              <Search size={16} className="absolute left-3 top-3.5 text-neutral-400" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search implant records"
                placeholder="Search lot, size or status..."
                className="box-border w-full rounded-lg border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {filters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium ${
                    filter === item.id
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
            {filtered.map((record) => (
              <button
                key={record.id}
                type="button"
                aria-pressed={selected?.id === record.id}
                onClick={() => setSelectedId(record.id)}
                className={`flex w-full cursor-pointer flex-wrap items-center gap-4 border-0 p-5 text-left transition-colors ${
                  selected?.id === record.id ? 'bg-blue-50/60' : 'bg-white hover:bg-neutral-50'
                }`}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white">
                  <Layers size={20} className="text-blue-600" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-neutral-950">Femoral component</div>

                  <div className="mt-1 font-mono text-xs text-neutral-500">
                    V{String(record.version).padStart(2, '0')}
                    {' · '}
                    SIZE {record.size}
                    {' · '}
                    {record.lot}
                  </div>

                  <div className="mt-2 text-xs text-neutral-500">
                    {record.runId === activeRunId ? 'Current run' : 'Historical run'}
                    {' · '}
                    Revision {record.createdRevision}
                  </div>
                </div>

                <LedgerStatus status={record.status} />
              </button>
            ))}

            {filtered.length === 0 && (
              <div className="p-12 text-center">
                <Database size={28} className="mx-auto text-neutral-400" />

                <p className="mt-4 text-sm font-medium">
                  {session.loading
                    ? 'Loading records...'
                    : !ledger
                      ? 'Ledger not available'
                      : 'No matching implant records'}
                </p>

                <Link to="/command-center" className="text-sm text-blue-600">
                  Open command center
                </Link>
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-neutral-200 bg-white p-6"
            >
              <div className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Record inspector
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <h2 className="m-0 font-display text-2xl font-semibold">
                  Version {String(selected.version).padStart(2, '0')}
                </h2>

                <LedgerStatus status={selected.status} />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <LedgerMetric
                  label="Size"
                  value={selected.size}
                  description="Synthetic component"
                />

                <LedgerMetric label="Lot" value={selected.lot} description="Recorded identity" />
              </div>

              <dl className="mt-6 space-y-4 text-sm">
                {[
                  ['Record ID', selected.id],
                  ['Run ID', selected.runId],
                  ['Created revision', String(selected.createdRevision)],
                  ['Captured', formatLedgerDate(selected.createdAt)],
                  ['Documented', formatLedgerDate(selected.documentedAt)],
                  ['Superseded', formatLedgerDate(selected.supersededAt)],
                ].map(([label, value]) => (
                  <div key={label} className="border-b border-neutral-100 pb-3">
                    <dt className="text-xs text-neutral-500">{label}</dt>

                    <dd className="ml-0 mt-1 break-all font-medium">{value}</dd>
                  </div>
                ))}
              </dl>

              {selected.status === 'review_required' && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <ShieldAlert size={18} />
                    Synthetic material conflict
                  </div>

                  <p className="mb-0 text-xs leading-relaxed">
                    This record requires review. Staff acknowledgement does not authorize
                    documentation.
                  </p>
                </div>
              )}

              <Link
                to="/anatomy"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
              >
                Explore illustrative implant geometry
                <ArrowUpRight size={15} />
              </Link>
            </motion.div>
          ) : (
            <div className="rounded-xl border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
              Select an implant record to inspect its persistent documentation history.
            </div>
          )}
        </aside>
      </section>

      <footer className="flex items-center gap-2 text-xs text-neutral-500">
        <ShieldAlert size={14} />
        Synthetic records only. Not for clinical use.
      </footer>
    </main>
  );
}
