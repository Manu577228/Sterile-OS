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

import { Box, MapPin, Layers3, ArrowUpRight } from 'lucide-react';

import { Link } from 'react-router';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';

import { useFont } from '@/hooks/useFont';

import OperatingRoomExplorer from '@/components/three/operating-room/OperatingRoomExplorer';

export default function OperatingRoomPage() {
  useFont('instrumentSerif');
  useFont('manrope');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="type-label text-muted-foreground">
            Clinical operations / Spatial intelligence
          </div>

          <h1 className="type-heading mb-0 mt-3">
            Operating room
            <span className="text-electric">.</span>
          </h1>

          <div className="mt-3 text-sm text-muted-foreground">
            Explore the synthetic surgical environment.
          </div>
        </div>

        <StatusBadge status="active">Interactive 3D</StatusBadge>
      </div>

      <div className="relative overflow-hidden rounded-feature border border-border bg-card p-7 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage: 'radial-gradient(#b9b1a5 0.7px, transparent 0.7px)',
            backgroundSize: '18px 18px',
            maskImage: 'linear-gradient(to left, black, transparent 65%)',
          }}
        />

        <div className="relative">
          <div className="type-label text-electric">Spatial workspace / OR-04</div>

          <div className="type-hero mt-5">The room.</div>

          <div className="type-editorial mt-2 text-electric">Connected by voice.</div>

          <div className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Inspect seven equipment and workflow zones in an illustrative three-dimensional
            operating room. This spatial model will later be connected to our simulated voice
            transactions.
          </div>

          <Button asChild variant="outline" className="mt-6">
            <Link to="/command-center">
              Open command center
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: MapPin,
            label: 'Interactive zones',
            value: '07',
            detail: 'Equipment and workflow hotspots',
          },
          {
            icon: Box,
            label: 'Room identifier',
            value: '04',
            detail: 'Synthetic operating environment',
          },
          {
            icon: Layers3,
            label: 'Camera views',
            value: '04',
            detail: 'Orthographic inspection presets',
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.label} className="gap-3 p-5">
              <Icon size={22} className="text-electric" />

              <div className="type-label text-muted-foreground">{item.label}</div>

              <div className="type-metric">{item.value}</div>

              <div className="text-xs text-muted-foreground">{item.detail}</div>
            </Card>
          );
        })}
      </div>

      <OperatingRoomExplorer />

      <div className="rounded-lg border border-border bg-card p-5 text-xs leading-relaxed text-muted-foreground">
        This room is a conceptual visualization, not a synchronized physical digital twin or
        validated operating-room design. All equipment displays are illustrative and contain no
        patient measurements.
      </div>
    </div>
  );
}
