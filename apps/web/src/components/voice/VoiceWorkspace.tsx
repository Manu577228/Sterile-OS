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

import { ArrowUpRight, AudioLines, Check, Mic, RotateCcw, Send, ShieldCheck } from 'lucide-react';

import type { Action, State } from '@sterile/core';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';

import VoiceOrb from './VoiceOrb';

interface VoiceWorkspaceProps {
  state: State;
  online: boolean;
  ready: boolean;
  busy: boolean;
  execute: (type: Action['type']) => Promise<void>;
}

const commands = [
  {
    type: 'capture',
    title: 'Capture implant',
    detail: 'Size 4 / Lot 8842-A',
    icon: Mic,
  },
  {
    type: 'correct',
    title: 'Interrupt and correct',
    detail: 'Size 5 / Lot 8849-B',
    icon: RotateCcw,
  },
  {
    type: 'verify',
    title: 'Run synthetic checks',
    detail: 'Deterministic rule engine',
    icon: ShieldCheck,
  },
  {
    type: 'confirm',
    title: 'Confirm documentation',
    detail: 'Simulated confirmation',
    icon: Check,
  },
  {
    type: 'dispatch',
    title: 'Request nurse review',
    detail: 'Simulated staff request',
    icon: Send,
  },
  {
    type: 'acknowledge',
    title: 'Acknowledge request',
    detail: 'Simulated staff response',
    icon: Check,
  },
] as const;

export default function VoiceWorkspace({
  state,
  online,
  ready,
  busy,
  execute,
}: VoiceWorkspaceProps) {
  function disabled(type: Action['type']) {
    if (busy || !online || !ready) return true;

    if (type === 'confirm') {
      return state.draft?.status !== 'pending_confirmation';
    }

    if (type === 'verify' || type === 'correct') {
      return !state.draft;
    }

    if (type === 'acknowledge') {
      return state.acknowledged >= state.requests;
    }

    return false;
  }

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-6">
        <div className="flex items-center gap-3">
          <AudioLines className="text-electric" size={22} />

          <div>
            <div className="font-display text-lg font-semibold">Voice intelligence</div>

            <div className="mt-1 text-xs text-muted-foreground">Transaction workspace</div>
          </div>
        </div>

        <StatusBadge status="neutral">Scripted input</StatusBadge>
      </div>

      <div className="relative overflow-hidden bg-porcelain px-6 py-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage: 'radial-gradient(#b8b8b4 0.7px, transparent 0.7px)',
            backgroundSize: '16px 16px',
          }}
        />

        <div className="relative">
          <VoiceOrb active={busy} online={online && ready} />

          <div role="status" className="text-center font-display text-xl font-semibold">
            {!online
              ? 'Connecting to backend'
              : !ready
                ? 'Loading session'
                : busy
                  ? 'Processing command'
                  : 'Ready for scripted commands'}
          </div>

          <div className="mb-5 mt-2 text-center text-xs text-muted-foreground">
            Live telephone integration is pending.
          </div>
        </div>
      </div>

      <div className="space-y-3 p-5 lg:p-6">
        <div className="type-label mb-4 text-muted-foreground">Simulation commands / 06</div>

        {commands.map((command) => {
          const Icon = command.icon;

          return (
            <Button
              key={command.type}
              variant="outline"
              size="lg"
              disabled={disabled(command.type)}
              onClick={() => {
                void execute(command.type);
              }}
              className="h-auto w-full justify-start gap-3 whitespace-normal px-3 py-3 text-left"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary">
                <Icon size={17} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold">{command.title}</div>

                <div className="mt-1 text-[10px] font-normal text-muted-foreground">
                  {command.detail}
                </div>
              </div>

              <ArrowUpRight className="text-muted-foreground" />
            </Button>
          );
        })}
      </div>
    </Card>
  );
}
