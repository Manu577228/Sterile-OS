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

import { Bone, Layers3 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';

const KneeExplorer = lazy(() => import('./KneeExplorer'));

const ImplantExplorer = lazy(() => import('../implant/ImplantExplorer'));

type StudioTab = 'anatomy' | 'implant';

export default function AnatomyStudio() {
  const [tab, setTab] = useState<StudioTab>('anatomy');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-panel border border-border bg-card p-4">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={tab === 'anatomy' ? 'electric' : 'outline'}
            aria-pressed={tab === 'anatomy'}
            onClick={() => setTab('anatomy')}
          >
            <Bone />
            Anatomical explorer
          </Button>

          <Button
            variant={tab === 'implant' ? 'electric' : 'outline'}
            aria-pressed={tab === 'implant'}
            onClick={() => setTab('implant')}
          >
            <Layers3 />
            Implant engineering
          </Button>
        </div>

        <StatusBadge status="active">Studio / 02 modules</StatusBadge>
      </div>

      <Suspense
        fallback={
          <div className="flex min-h-[400px] items-center justify-center rounded-panel border border-border bg-card font-mono text-xs text-muted-foreground">
            Loading visualization module...
          </div>
        }
      >
        {tab === 'anatomy' ? <KneeExplorer /> : <ImplantExplorer />}
      </Suspense>
    </div>
  );
}
