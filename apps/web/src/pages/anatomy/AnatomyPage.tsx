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

import { Box, Layers3, MousePointer2, ShieldCheck } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

import AnatomyStudio from '@/components/three/anatomy/AnatomyStudio';

import { useFont } from '@/hooks/useFont';

export default function AnatomyPage() {
  useFont('instrumentSerif');
  useFont('manrope');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="type-label text-muted-foreground">
            Implant intelligence / Interactive 3D lab
          </div>

          <h1 className="type-heading mb-0 mt-3">
            Anatomy intelligence
            <span className="text-electric">.</span>
          </h1>

          <div className="mt-3 text-sm text-muted-foreground">
            Explore illustrative implant geometry, materials and component relationships.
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
          <div className="type-label text-electric">Engineering visualization / ST-001</div>

          <div className="type-hero mt-5">Beyond</div>

          <div className="type-editorial mt-2 text-electric">the surface.</div>

          <div className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Inspect a procedural three-component implant assembly through interactive WebGL
            visualization. Designed for this synthetic demonstration, not for clinical planning or
            device selection.
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="gap-3 p-5">
          <Layers3 size={22} className="text-electric" />

          <div className="type-label text-muted-foreground">Components</div>

          <div className="type-metric">03</div>

          <div className="text-xs text-muted-foreground">Independently selectable parts</div>
        </Card>

        <Card className="gap-3 p-5">
          <Box size={22} className="text-electric" />

          <div className="type-label text-muted-foreground">Camera presets</div>

          <div className="type-metric">04</div>

          <div className="text-xs text-muted-foreground">Perspective and orthogonal viewpoints</div>
        </Card>

        <Card className="gap-3 p-5">
          <MousePointer2 size={22} className="text-electric" />

          <div className="type-label text-muted-foreground">Rendering</div>

          <div className="font-display text-3xl font-semibold">WebGL</div>

          <div className="text-xs text-muted-foreground">Real-time interactive geometry</div>
        </Card>
      </div>

      <AnatomyStudio />

      <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-5">
        <ShieldCheck size={22} className="shrink-0 text-sage" />

        <div>
          <div className="text-sm font-semibold">Visualization limitations</div>

          <div className="mt-2 text-xs leading-relaxed text-muted-foreground">
            The implant is generated from illustrative mathematical shapes. Its dimensions, material
            appearance and assembly are not validated medical device specifications. This viewer
            does not provide surgical recommendations.
          </div>
        </div>
      </div>
    </div>
  );
}
