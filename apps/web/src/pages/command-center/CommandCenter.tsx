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

import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Layers3,
  Radio,
  RotateCcw,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';

import { useDemoSession } from '@/hooks/useDemoSession';
import { useFont } from '@/hooks/useFont';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

import MetricCard from '@/components/dashboard/MetricCard';
import EventTimeline from '@/components/dashboard/EventTimeline';
import VoiceWorkspace from '@/components/voice/VoiceWorkspace';
import AnatomyPanel from '@/components/three/AnatomyPanel';
import ImplantPanel from '@/components/clinical/ImplantPanel';

export default function CommandCenter() {
  useFont('manrope');
  useFont('instrumentSerif');
  useFont('barlowCondensed');

  const { state, online, ready, busy, error, execute, clearError } = useDemoSession();

  const conflict = state.draft?.status === 'review_required';

  return (
    <div className="space-y-6">
      {/* Page heading */}

      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <div className="type-label text-muted-foreground">
            Clinical operations / Live workspace
          </div>

          <h1 className="type-heading mb-0 mt-3">
            Surgical command center
            <span className="text-electric">.</span>
          </h1>

          <div className="mt-3 text-sm text-muted-foreground">
            Left knee arthroplasty · Synthetic case SYN-0084
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={online && ready ? 'success' : 'warning'} pulse={online && ready}>
            {online && ready ? 'Connected' : 'Connecting'}
          </StatusBadge>

          <Button
            variant="outline"
            disabled={busy || !online || !ready}
            onClick={() => {
              void execute('reset');
            }}
          >
            <RotateCcw />
            Reset demo
          </Button>
        </div>
      </div>

      {/* Case overview banner */}

      <div className="relative overflow-hidden rounded-feature border border-border bg-card p-6 lg:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage: 'radial-gradient(#b9b1a5 0.8px, transparent 0.8px)',
            backgroundSize: '18px 18px',
            maskImage: 'linear-gradient(to left, black, transparent 70%)',
          }}
        />

        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="flex size-20 shrink-0 flex-col items-center justify-center rounded-xl bg-[#111111] text-white">
              <span className="font-mono text-[9px] tracking-wider">ROOM</span>

              <span className="font-barlow text-5xl font-semibold leading-none">04</span>
            </div>

            <div>
              <div className="type-label text-electric">Active demonstration</div>

              <div className="mt-2 font-display text-xl font-semibold">Orthopedic workspace</div>

              <div className="mt-1 font-editorial text-2xl text-muted-foreground">
                Precision, without touch.
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs">
              <Radio size={15} className="text-electric" />
              Scripted voice simulation
            </div>

            <div className="flex items-center gap-2 text-xs">
              <Activity size={15} className="text-sage" />
              Synthetic patient environment
            </div>
          </div>
        </div>
      </div>

      {/* Transaction errors */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-surgical/20 bg-surgical-soft p-4 text-surgical"
        >
          <AlertCircle size={20} className="shrink-0" />

          <div className="flex-1 text-sm">{error}</div>

          <Button size="icon" variant="ghost" aria-label="Dismiss error" onClick={clearError}>
            <X />
          </Button>
        </div>
      )}

      {/* Actual session metrics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Implant records"
          value={state.draft ? 1 : 0}
          description="Current implant transaction"
          icon={Layers3}
        />

        <MetricCard
          label="Safety conflicts"
          value={conflict ? 1 : 0}
          description={conflict ? 'Human review required' : 'No active simulated conflict'}
          icon={ShieldAlert}
          tone={conflict ? 'red' : 'neutral'}
        />

        <MetricCard
          label="Staff requests"
          value={state.requests}
          description={`${state.acknowledged} requests acknowledged`}
          icon={Users}
          tone="blue"
        />
      </div>

      {/* Main clinical workspace */}

      <div className="grid items-start gap-5 xl:grid-cols-[1.05fr_1fr]">
        <VoiceWorkspace state={state} online={online} ready={ready} busy={busy} execute={execute} />

        <div className="min-w-0 space-y-5">
          <AnatomyPanel />

          <Card className="gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="font-display text-lg font-semibold">Patient context</div>

              <StatusBadge>Synthetic</StatusBadge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-secondary p-4">
                <div className="type-label text-muted-foreground">Case reference</div>

                <div className="mt-2 font-mono text-sm">SYN-0084</div>
              </div>

              <div className="rounded-lg bg-[#f5eee7] p-4">
                <div className="type-label text-[#786451]">Demo sensitivity</div>

                <div className="mt-2 text-sm font-semibold text-[#604d3b]">Nickel</div>
              </div>
            </div>

            <div className="text-xs leading-relaxed text-muted-foreground">
              This context belongs to the predefined synthetic demonstration case.
            </div>
          </Card>

          <ImplantPanel state={state} />
        </div>
      </div>

      {/* Event stream */}

      <EventTimeline state={state} />

      {/* System footer */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <div className="type-label text-muted-foreground">STERILE OS / COMMAND CENTER / V0.2</div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          Synthetic environment · Not for clinical use
          <ArrowUpRight size={14} />
        </div>
      </div>
    </div>
  );
}
