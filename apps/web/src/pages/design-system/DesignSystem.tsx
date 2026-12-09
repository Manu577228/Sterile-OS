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

import { Activity, ArrowUpRight, Mic, ShieldCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

import { StatusBadge } from '@/components/ui/status-badge';
import { useFont } from '@/hooks/useFont';

export default function DesignSystem() {
  useFont('instrumentSerif');
  useFont('manrope');

  return (
    <div className="min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between border-b border-border pb-6">
          <div className="flex items-center gap-3">
            <Activity className="size-6" />

            <span className="font-display text-2xl font-semibold tracking-tight">
              sterile<span className="text-electric">.</span>os
            </span>
          </div>

          <StatusBadge status="active">Design system</StatusBadge>
        </div>

        <div className="py-12">
          <div className="type-label text-muted-foreground">Interface library / 001</div>

          <div className="type-hero mt-5">Precision.</div>

          <div className="type-editorial mt-2 text-electric">Without touch.</div>

          <div className="mt-5 max-w-lg text-sm leading-relaxed text-muted-foreground">
            A unified design language for voice-first surgical intelligence.
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Button system</CardTitle>

              <CardDescription>Consistent controls for every workflow.</CardDescription>
            </CardHeader>

            <CardContent className="flex flex-wrap gap-3">
              <Button>
                Primary <ArrowUpRight />
              </Button>

              <Button variant="electric">
                <Mic /> Voice session
              </Button>

              <Button variant="outline">Outline</Button>

              <Button variant="secondary">Secondary</Button>

              <Button variant="destructive">Critical</Button>

              <Button variant="ghost">Ghost</Button>

              <Button disabled>Disabled</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status system</CardTitle>

              <CardDescription>Clearly distinguish operational states.</CardDescription>
            </CardHeader>

            <CardContent className="flex flex-wrap gap-3">
              <StatusBadge status="success">Connected</StatusBadge>

              <StatusBadge status="active" pulse>
                Listening
              </StatusBadge>

              <StatusBadge status="warning">Review required</StatusBadge>

              <StatusBadge status="critical">Conflict</StatusBadge>

              <StatusBadge>Offline</StatusBadge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Data typography</CardTitle>

              <CardDescription>Precise, readable numerical information.</CardDescription>
            </CardHeader>

            <CardContent>
              <div className="type-metric text-electric">024</div>

              <div className="type-label mt-3 text-muted-foreground">Illustrative metric</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Safety intelligence</CardTitle>

              <CardDescription>Example review-required state.</CardDescription>
            </CardHeader>

            <CardContent>
              <div className="flex items-center gap-3 rounded-lg border border-surgical/20 bg-surgical-soft p-4 text-surgical">
                <ShieldCheck className="size-6 shrink-0" />

                <div className="text-sm font-medium">Human review required</div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="type-label mt-12 border-t border-border pt-6 text-muted-foreground">
          STERILE OS / COMPONENT PREVIEW / SYNTHETIC DATA ONLY
        </div>
      </div>
    </div>
  );
}
