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

import { Activity } from 'lucide-react';

import type { State } from '@sterile/core';

import { Card } from '@/components/ui/card';

interface EventTimelineProps {
  state: State;
}

export default function EventTimeline({ state }: EventTimelineProps) {
  return (
    <Card className="gap-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Activity size={21} strokeWidth={1.6} className="text-electric" />

          <div className="font-display text-lg font-semibold">Activity timeline</div>
        </div>

        <span className="type-label text-muted-foreground">{state.events.length} EVENTS</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-secondary p-4">
          <div className="type-label text-muted-foreground">Requests</div>

          <div className="mt-2 font-display text-3xl font-semibold">{state.requests}</div>
        </div>

        <div className="rounded-lg bg-[#eaf4ef] p-4">
          <div className="type-label text-[#286b55]">Acknowledged</div>

          <div className="mt-2 font-display text-3xl font-semibold text-[#286b55]">
            {state.acknowledged}
          </div>
        </div>
      </div>

      <div className="workspace-scrollbar max-h-[380px] overflow-y-auto">
        {state.events.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No recorded events.</div>
        ) : (
          state.events.map((event, index) => (
            <div key={index} className="flex items-start gap-3 border-t border-border py-4">
              <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-electric-soft font-mono text-[10px] text-electric">
                {String(state.events.length - index).padStart(2, '0')}
              </div>

              <div className="text-xs leading-relaxed text-foreground">{event}</div>
            </div>
          ))
        )}
      </div>

      <div className="type-label border-t border-border pt-3 text-muted-foreground">
        Simulation event stream
      </div>
    </Card>
  );
}
