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

import { Layers3, ShieldAlert, ShieldCheck } from 'lucide-react';

import type { State } from '@sterile/core';

import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';

interface ImplantPanelProps {
  state: State;
}

export default function ImplantPanel({ state }: ImplantPanelProps) {
  const draft = state.draft;

  const conflict = draft?.status === 'review_required';

  const pending = draft?.status === 'pending_confirmation';

  return (
    <Card className="gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Layers3 size={22} strokeWidth={1.6} />

          <div className="font-display text-lg font-semibold">Implant transaction</div>
        </div>

        <span className="type-label text-muted-foreground">REV {state.revision}</span>
      </div>

      <div
        role={conflict ? 'alert' : 'status'}
        className={cn(
          'flex items-start gap-3 rounded-lg border p-4',
          conflict
            ? 'border-surgical/20 bg-surgical-soft text-surgical'
            : 'border-electric/15 bg-electric-soft text-electric',
        )}
      >
        {conflict ? (
          <ShieldAlert className="size-6 shrink-0" />
        ) : (
          <ShieldCheck className="size-6 shrink-0" />
        )}

        <div>
          <div className="text-sm font-semibold">
            {conflict
              ? 'Clinical review required'
              : pending
                ? 'Awaiting confirmation'
                : 'Safety workflow'}
          </div>

          <div className="mt-2 text-xs leading-relaxed">
            {conflict
              ? 'Synthetic material discrepancy detected. Documentation is blocked.'
              : pending
                ? 'Synthetic checks completed. Simulated human confirmation is required.'
                : 'No active simulated material conflict.'}
          </div>
        </div>
      </div>

      {draft ? (
        <div className="overflow-hidden rounded-lg border border-border">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-secondary p-4">
            <div className="font-display text-sm font-semibold">Femoral component</div>

            <StatusBadge status={conflict ? 'critical' : pending ? 'warning' : 'neutral'}>
              {draft.status.replaceAll('_', ' ')}
            </StatusBadge>
          </div>

          <div className="grid grid-cols-2 divide-x divide-border">
            <div className="p-4">
              <div className="type-label text-muted-foreground">Size</div>

              <div className="mt-3 font-mono text-2xl">{draft.size}</div>
            </div>

            <div className="p-4">
              <div className="type-label text-muted-foreground">Lot number</div>

              <div className="mt-3 break-all font-mono text-sm">{draft.lot}</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <Layers3 className="mx-auto mb-4 text-muted-foreground" size={32} strokeWidth={1.2} />

          <div className="text-sm font-medium">No implant draft</div>

          <div className="mt-2 text-xs text-muted-foreground">
            Capture an implant to begin documentation.
          </div>
        </div>
      )}
    </Card>
  );
}
