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

import { Mic, RotateCcw, RefreshCw, ShieldCheck, Check, Send, Users } from 'lucide-react';

import type { Action, State } from '@sterile/core';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

interface Props {
  state: State;
  connected: boolean;
  busy: boolean;
  error: string;
  execute: (type: Action['type']) => Promise<void>;
}

const commands = [
  {
    type: 'capture',
    label: 'Capture implant',
    icon: Mic,
  },
  {
    type: 'correct',
    label: 'Correct implant',
    icon: RefreshCw,
  },
  {
    type: 'verify',
    label: 'Verify checks',
    icon: ShieldCheck,
  },
  {
    type: 'confirm',
    label: 'Confirm',
    icon: Check,
  },
  {
    type: 'dispatch',
    label: 'Request nurse',
    icon: Send,
  },
  {
    type: 'acknowledge',
    label: 'Acknowledge',
    icon: Users,
  },
] as const;

export default function RoomControlPanel({ state, connected, busy, error, execute }: Props) {
  function isDisabled(type: Action['type']) {
    if (!connected || busy) return true;

    if (type === 'confirm') {
      return state.draft?.status !== 'pending_confirmation';
    }

    if (type === 'correct' || type === 'verify') {
      return !state.draft;
    }

    if (type === 'acknowledge') {
      return state.acknowledged >= state.requests;
    }

    return false;
  }

  return (
    <Card className="gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-display text-lg font-semibold">Room intelligence</div>

          <div className="mt-1 text-xs text-muted-foreground">
            Backend-driven simulation controls
          </div>
        </div>

        <StatusBadge status={connected ? 'success' : 'warning'}>
          {connected ? 'Connected' : 'Unavailable'}
        </StatusBadge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {commands.map((command) => {
          const Icon = command.icon;

          return (
            <Button
              key={command.type}
              variant="outline"
              size="lg"
              className="justify-start"
              disabled={isDisabled(command.type)}
              onClick={() => {
                void execute(command.type);
              }}
            >
              <Icon />
              {command.label}
            </Button>
          );
        })}
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-surgical-soft p-3 text-sm text-surgical">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <span className="font-mono text-xs text-muted-foreground">REVISION {state.revision}</span>

        <Button
          variant="ghost"
          disabled={!connected || busy}
          onClick={() => {
            void execute('reset');
          }}
        >
          <RotateCcw />
          Reset simulation
        </Button>
      </div>
    </Card>
  );
}
