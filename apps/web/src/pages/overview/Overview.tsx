import {
  Activity,
  ArrowUpRight,
  AudioLines,
  Box,
  Database,
  Phone,
  ShieldCheck,
} from 'lucide-react';

import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { useFont } from '@/hooks/useFont';

export default function Overview() {
  useFont('instrumentSerif');
  useFont('manrope');

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="type-label text-muted-foreground">Clinical operations / Workspace 01</div>

          <h1 className="type-heading mb-2 mt-3">
            Operations overview
            <span className="text-electric">.</span>
          </h1>

          <div className="text-sm text-muted-foreground">Your voice-first surgical workspace.</div>
        </div>

        <StatusBadge status="neutral">Demonstration environment</StatusBadge>
      </div>

      <div className="relative overflow-hidden rounded-feature border border-border bg-card p-7 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'radial-gradient(#c8c8c4 0.7px, transparent 0.7px)',
            backgroundSize: '20px 20px',
            maskImage: 'linear-gradient(to left, black, transparent 65%)',
          }}
        />

        <div className="relative max-w-3xl">
          <div className="type-label text-electric">Surgical intelligence system / 001</div>

          <div className="type-hero mt-7">Precision,</div>

          <div className="type-editorial mt-2 text-electric">without touch.</div>

          <div className="mt-6 max-w-lg text-sm leading-relaxed text-muted-foreground">
            Explore hands-free implant documentation, transactional voice commands, interactive
            anatomy and coordinated clinical workflows in a synthetic demonstration environment.
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/command-center">
                Enter command center
                <ArrowUpRight />
              </Link>
            </Button>

            <Button asChild variant="outline" size="lg">
              <Link to="/design-system">Explore design system</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <Activity size={24} strokeWidth={1.5} className="text-electric" />

          <div className="type-label text-muted-foreground">Active demonstration</div>

          <div className="type-metric">OR-04</div>

          <div className="text-xs text-muted-foreground">Synthetic case SYN-0084</div>
        </Card>

        <Card>
          <AudioLines size={24} strokeWidth={1.5} className="text-electric" />

          <div className="type-label text-muted-foreground">Input mode</div>

          <div className="font-display text-2xl font-semibold">Scripted</div>

          <StatusBadge>Live voice pending</StatusBadge>
        </Card>

        <Card>
          <ShieldCheck size={24} strokeWidth={1.5} className="text-sage" />

          <div className="type-label text-muted-foreground">Data environment</div>

          <div className="type-metric">100%</div>

          <div className="text-xs text-muted-foreground">Synthetic demonstration data</div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <div className="font-display text-lg font-semibold">Implant intelligence</div>

            <Box size={20} strokeWidth={1.5} />
          </div>

          <div className="text-sm leading-relaxed text-muted-foreground">
            Access the existing illustrative 3D scene, implant transaction simulator and safety
            review workflow.
          </div>

          <Button asChild variant="outline">
            <Link to="/command-center">
              Explore operational workspace
              <ArrowUpRight />
            </Link>
          </Button>
        </Card>

        <Card>
          <div className="font-display text-lg font-semibold">Integration status</div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-sm">
                <Database size={16} />
                Neon PostgreSQL
              </div>
              <StatusBadge>Pending</StatusBadge>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-sm">
                <Phone size={16} />
                Twilio Voice
              </div>
              <StatusBadge>Pending</StatusBadge>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-sm">
                <AudioLines size={16} />
                Grok API
              </div>
              <StatusBadge>Pending</StatusBadge>
            </div>
          </div>
        </Card>
      </div>

      <div className="type-label border-t border-border pt-5 text-muted-foreground">
        STERILE OS / DEVELOPMENT BUILD / 001
      </div>
    </div>
  );
}
