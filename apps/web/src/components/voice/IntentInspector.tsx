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

import type { AIResponse } from '../../services/ai-service';

interface Props {
  response: AIResponse | null;
  role?: string;
}

export function IntentInspector({ response, role }: Props) {
  const decision = response?.decision;

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <p className="font-mono text-[10px] tracking-[0.2em] text-neutral-500">
        DETERMINISTIC INTELLIGENCE
      </p>

      <h2 className="mt-2 text-xl font-semibold tracking-tight">Intent inspector</h2>

      {!response ? (
        <div className="py-12 text-sm leading-relaxed text-neutral-500">
          Submit an instruction to inspect its extracted intent and deterministic validation result.
        </div>
      ) : (
        <>
          <dl className="mt-5 space-y-4 text-sm">
            {[
              ['Intent', response.intent.intent],
              ['Size', response.intent.size ?? '—'],
              ['Lot', response.intent.lot ?? '—'],
              ['Actor role', role ?? 'Unknown'],
              ['Revision', response.revision],
              ['Latency', `${response.latencyMs} ms`],
              ['Provider', response.provider],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <dt className="text-neutral-500">{label}</dt>

                <dd className="font-mono text-xs font-medium text-neutral-900">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="my-5 border-t border-neutral-200" />

          <div
            className={`rounded-xl p-4 ${
              decision?.status === 'rejected'
                ? 'bg-red-50 text-red-700'
                : decision?.status === 'proposal'
                  ? 'bg-amber-50 text-amber-800'
                  : 'bg-neutral-100 text-neutral-700'
            }`}
          >
            <p className="text-sm font-semibold">
              {decision?.status === 'proposal'
                ? 'Human approval required'
                : decision?.status === 'rejected'
                  ? 'Instruction rejected'
                  : decision?.status === 'query'
                    ? 'Read-only query'
                    : 'Clarification required'}
            </p>

            <p className="mt-2 text-xs leading-relaxed">
              {decision && 'code' in decision && decision.code}
            </p>

            <p className="mt-2 text-xs">No database mutation performed.</p>
          </div>

          <details className="mt-5">
            <summary className="cursor-pointer text-xs font-medium text-neutral-500">
              Inspect structured JSON
            </summary>

            <pre className="mt-3 overflow-auto rounded-xl bg-neutral-100 p-3 text-[11px] text-neutral-800">
              {JSON.stringify(response, null, 2)}
            </pre>
          </details>
        </>
      )}
    </section>
  );
}
