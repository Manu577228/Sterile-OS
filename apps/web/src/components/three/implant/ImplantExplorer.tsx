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

import {
  Box,
  Layers3,
  RotateCcw,
  Rotate3D,
  Grid3X3,
  ScanLine,
  MousePointer2,
  Maximize2,
  Minimize2,
  Info,
} from 'lucide-react';

import { useReducedMotion } from 'motion/react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';

import SceneErrorBoundary from './SceneErrorBoundary';

import { implantComponents, type ComponentId, type CameraView } from './implant-data';

const ImplantScene = lazy(() => import('./ImplantScene'));

const views: {
  value: CameraView;
  label: string;
}[] = [
  { value: 'perspective', label: '3D' },
  { value: 'front', label: 'Front' },
  { value: 'side', label: 'Side' },
  { value: 'top', label: 'Top' },
];

interface ImplantExplorerProps {
  compact?: boolean;
}

export default function ImplantExplorer({ compact = false }: ImplantExplorerProps) {
  const reducedMotion = useReducedMotion() ?? false;

  const [exploded, setExploded] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [showMaterials, setShowMaterials] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const [view, setView] = useState<CameraView>('perspective');

  const [selected, setSelected] = useState<ComponentId | null>(null);

  const [resetKey, setResetKey] = useState(0);

  const activeComponent = implantComponents.find((component) => component.id === selected);

  function reset() {
    setExploded(0);
    setWireframe(false);
    setShowMaterials(true);
    setShowGrid(true);
    setAutoRotate(false);
    setSelected(null);
    setView('perspective');
    setResetKey((key) => key + 1);
  }

  return (
    <Card className="gap-0 overflow-hidden p-0">
      {/* Viewer header */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div className="flex items-center gap-3">
          <Box size={23} strokeWidth={1.4} className="text-electric" />

          <div>
            <div className="font-display text-lg font-semibold">Implant explorer</div>

            <div className="mt-1 text-xs text-muted-foreground">
              Interactive component inspection
            </div>
          </div>
        </div>

        <StatusBadge>Illustrative geometry</StatusBadge>
      </div>

      {/* Main control toolbar */}

      <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
        <Button
          size="sm"
          variant={exploded === 0 ? 'electric' : 'outline'}
          aria-pressed={exploded === 0}
          onClick={() => setExploded(0)}
        >
          <Box />
          Assembled
        </Button>

        <Button
          size="sm"
          variant={exploded > 0 ? 'electric' : 'outline'}
          aria-pressed={exploded > 0}
          onClick={() => setExploded(1)}
        >
          <Layers3 />
          Exploded
        </Button>

        <Button
          size="sm"
          variant={wireframe ? 'electric' : 'outline'}
          aria-pressed={wireframe}
          onClick={() => setWireframe((value) => !value)}
        >
          <ScanLine />
          Wireframe
        </Button>

        <Button
          size="sm"
          variant={showMaterials ? 'secondary' : 'outline'}
          aria-pressed={showMaterials}
          onClick={() => setShowMaterials((value) => !value)}
        >
          Materials
        </Button>

        <div className="flex-1" />

        <Button
          size="icon"
          variant={autoRotate ? 'electric' : 'ghost'}
          aria-label="Toggle automatic rotation"
          aria-pressed={autoRotate && !reducedMotion}
          title={reducedMotion ? 'Disabled by reduced-motion preference' : 'Auto rotate'}
          disabled={reducedMotion}
          onClick={() => setAutoRotate((value) => !value)}
        >
          <Rotate3D />
        </Button>

        <Button
          size="icon"
          variant={showGrid ? 'secondary' : 'ghost'}
          aria-label="Toggle reference grid"
          aria-pressed={showGrid}
          title="Reference grid"
          onClick={() => setShowGrid((value) => !value)}
        >
          <Grid3X3 />
        </Button>

        <Button
          size="icon"
          variant="ghost"
          aria-label="Reset viewer"
          title="Reset viewer"
          onClick={reset}
        >
          <RotateCcw />
        </Button>
      </div>

      {/* Interactive viewport */}

      <div
        className="relative bg-porcelain"
        style={{
          height: expanded ? 650 : compact ? 360 : 520,
        }}
      >
        <SceneErrorBoundary>
          <Suspense
            fallback={
              <div
                role="status"
                className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground"
              >
                Initializing 3D studio...
              </div>
            }
          >
            <ImplantScene
              exploded={exploded}
              selected={selected}
              wireframe={wireframe}
              showMaterials={showMaterials}
              showGrid={showGrid}
              autoRotate={autoRotate}
              reducedMotion={reducedMotion}
              view={view}
              resetKey={resetKey}
              onSelect={setSelected}
              onClearSelection={() => setSelected(null)}
            />
          </Suspense>
        </SceneErrorBoundary>

        <div className="pointer-events-none absolute left-4 top-4">
          <div className="type-label text-muted-foreground">ST / IMPLANT / 001</div>

          <div className="mt-1 font-mono text-[10px] text-muted-foreground">
            {exploded > 0 ? 'EXPLODED ASSEMBLY' : 'ASSEMBLED MODEL'}
          </div>
        </div>

        <div className="absolute bottom-4 left-4 flex gap-1 rounded-lg border border-border bg-card/95 p-1 shadow-panel">
          {views.map((cameraView) => (
            <Button
              key={cameraView.value}
              size="sm"
              variant={view === cameraView.value ? 'electric' : 'ghost'}
              aria-pressed={view === cameraView.value}
              onClick={() => {
                setView(cameraView.value);
                setResetKey((value) => value + 1);
              }}
              className="px-2.5"
            >
              {cameraView.label}
            </Button>
          ))}
        </div>

        <div className="absolute bottom-4 right-4">
          <Button
            size="icon"
            variant="outline"
            aria-label={expanded ? 'Reduce viewer height' : 'Expand viewer height'}
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? <Minimize2 /> : <Maximize2 />}
          </Button>
        </div>
      </div>

      {/* Explosion controller */}

      <div className="border-t border-border p-5">
        <div className="mb-3 flex items-center justify-between">
          <label htmlFor="implant-explosion" className="type-label text-muted-foreground">
            Assembly separation
          </label>

          <span className="font-mono text-xs text-electric">{Math.round(exploded * 100)}%</span>
        </div>

        <input
          id="implant-explosion"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={exploded}
          onChange={(event) => setExploded(Number(event.target.value))}
          className="w-full cursor-pointer accent-electric"
        />

        <div className="mt-2 flex justify-between font-mono text-[9px] text-muted-foreground">
          <span>ASSEMBLED</span>
          <span>EXPLODED</span>
        </div>
      </div>

      {/* Component selection */}

      <div className="border-t border-border p-5">
        <div className="type-label mb-4 text-muted-foreground">Component index / 03</div>

        <div className="grid gap-3 sm:grid-cols-3">
          {implantComponents.map((component, index) => (
            <button
              type="button"
              key={component.id}
              aria-pressed={selected === component.id}
              onClick={() =>
                setSelected((current) => (current === component.id ? null : component.id))
              }
              className={cn(
                'cursor-pointer rounded-lg border p-3 text-left',
                'transition-colors',
                selected === component.id
                  ? 'border-electric bg-electric-soft'
                  : 'border-border bg-card hover:bg-secondary',
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-muted-foreground">0{index + 1}</span>

                <span
                  className="size-3 rounded-full border border-border"
                  style={{
                    background: selected === component.id ? '#2457ff' : component.color,
                  }}
                />
              </div>

              <div className="mt-3 text-xs font-semibold">{component.name}</div>

              <div className="mt-2 font-mono text-[9px] text-muted-foreground">
                {component.reference}
              </div>
            </button>
          ))}
        </div>

        {activeComponent && (
          <div className="mt-4 rounded-lg border border-electric/20 bg-electric-soft p-5">
            <div className="flex items-center gap-2 text-electric">
              <Info size={17} />

              <span className="type-label">Component inspection</span>
            </div>

            <div className="mt-4 font-display text-xl font-semibold">{activeComponent.name}</div>

            <div className="mt-2 font-mono text-[10px] text-muted-foreground">
              {activeComponent.reference}
            </div>

            <div className="mt-4 text-sm leading-relaxed">{activeComponent.description}</div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="type-label text-muted-foreground">Material</div>

                <div className="mt-2 text-xs">{activeComponent.material}</div>
              </div>

              <div>
                <div className="type-label text-muted-foreground">Function</div>

                <div className="mt-2 text-xs leading-relaxed">{activeComponent.function}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Viewer footer */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-secondary/40 p-4">
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <MousePointer2 size={14} />
          Drag to orbit · Scroll to zoom · Click to select
        </div>

        <div className="font-mono text-[9px] text-muted-foreground">
          PROCEDURAL 3D / NOT FOR CLINICAL USE
        </div>
      </div>
    </Card>
  );
}
