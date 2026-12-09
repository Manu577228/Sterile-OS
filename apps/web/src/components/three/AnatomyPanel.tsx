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

import { lazy, Suspense, useState } from 'react';

import { Box, Maximize2, Minimize2, Orbit } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';

const Scene = lazy(() => import('../../scene'));

export default function AnatomyPanel() {
  const [loaded, setLoaded] = useState(false);
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-6">
        <div className="flex items-center gap-3">
          <Box size={22} strokeWidth={1.5} />

          <div>
            <div className="font-display text-lg font-semibold">Anatomy explorer</div>

            <div className="mt-1 text-xs text-muted-foreground">
              Left knee / Component visualization
            </div>
          </div>
        </div>

        <StatusBadge>Illustrative</StatusBadge>
      </div>

      <div
        className="relative bg-[#f7f7f3]"
        style={{
          minHeight: expanded ? 460 : 300,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(#c8c8c4 1px, transparent 1px), linear-gradient(90deg, #c8c8c4 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {loaded ? (
          <div
            className="relative p-3"
            style={{
              minHeight: expanded ? 460 : 300,
            }}
          >
            <Suspense
              fallback={
                <div
                  role="status"
                  className="flex h-[280px] items-center justify-center text-xs text-muted-foreground"
                >
                  Loading 3D geometry...
                </div>
              }
            >
              <Scene />
            </Suspense>
          </div>
        ) : (
          <div className="relative flex min-h-[300px] flex-col items-center justify-center gap-5 p-6">
            <div className="flex size-24 items-center justify-center rounded-full border border-electric/20 bg-electric-soft">
              <Orbit size={48} strokeWidth={0.8} className="text-electric" />
            </div>

            <div className="text-center">
              <div className="font-display text-lg font-semibold">Explore in three dimensions</div>

              <div className="mt-2 text-xs text-muted-foreground">
                Rotate and inspect the illustrative component.
              </div>
            </div>

            <Button variant="electric" onClick={() => setLoaded(true)}>
              <Box />
              Open interactive 3D
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-5">
        <div className="text-xs leading-relaxed text-muted-foreground">
          Illustrative geometry. Not a clinical planning model.
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={!loaded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? <Minimize2 /> : <Maximize2 />}

          {expanded ? 'Compact' : 'Expand'}
        </Button>
      </div>
    </Card>
  );
}
