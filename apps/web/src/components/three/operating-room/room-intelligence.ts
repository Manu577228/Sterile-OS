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

import type { State } from '@sterile/core';
import type { ZoneId } from './room-data';

export type ZoneStatus = 'idle' | 'active' | 'pending' | 'critical' | 'complete';

export interface ZoneSignal {
  status: ZoneStatus;
  label: string;
  color: string;
}

export type RoomSignals = Record<ZoneId, ZoneSignal>;

export const signalColors: Record<ZoneStatus, string> = {
  idle: '#94a3b8',
  active: '#2457ff',
  pending: '#d89b42',
  critical: '#e22335',
  complete: '#34846b',
};

function signal(status: ZoneStatus, label: string): ZoneSignal {
  return {
    status,
    label,
    color: signalColors[status],
  };
}

export function deriveRoomSignals(state: State, connected: boolean): RoomSignals {
  const signals: RoomSignals = {
    table: signal('idle', 'Synthetic workspace'),
    lights: signal('idle', 'Illustrative equipment'),
    monitor: signal('idle', 'Synthetic display'),
    anesthesia: signal('idle', 'Illustrative equipment'),
    implants: signal('idle', 'No implant draft'),
    nurse: signal('idle', 'No staff requests'),
    documentation: signal('idle', 'Awaiting transaction'),
  };

  if (!connected) {
    signals.implants = signal('idle', 'Session unavailable');

    signals.nurse = signal('idle', 'Session unavailable');

    signals.documentation = signal('idle', 'Session unavailable');

    return signals;
  }

  const draft = state.draft;

  if (draft) {
    signals.implants = signal('active', `Captured size ${draft.size}`);

    signals.documentation = signal('active', `Transaction revision ${state.revision}`);

    if (draft.status === 'review_required') {
      signals.implants = signal('critical', 'Material discrepancy');

      signals.documentation = signal('critical', 'Documentation blocked');
    }

    if (draft.status === 'pending_confirmation') {
      signals.documentation = signal('pending', 'Awaiting confirmation');
    }

    if (draft.status === 'documented') {
      signals.implants = signal('complete', 'Implant documented');

      signals.documentation = signal('complete', 'Documentation completed');
    }
  }

  const outstanding = state.requests - state.acknowledged;

  if (outstanding > 0) {
    signals.nurse = signal('pending', `${outstanding} awaiting acknowledgement`);
  } else if (state.requests > 0 && state.acknowledged === state.requests) {
    signals.nurse = signal('complete', 'All requests acknowledged');
  }

  return signals;
}
