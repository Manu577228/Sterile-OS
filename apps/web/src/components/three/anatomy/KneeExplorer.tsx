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

import { lazy, Suspense, useId, useState } from 'react';

import {
  Bone,
  Box,
  Eye,
  EyeOff,
  Layers3,
  Rotate3D,
  RotateCcw,
  ScanLine,
  Grid3X3,
} from 'lucide-react';

import { useReducedMotion } from 'motion/react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';

import SceneErrorBoundary from '../implant/SceneErrorBoundary';

import { implantComponents, type ComponentId } from '../implant/implant-data';

import { bones, initialVisibility, type BoneId, type AnatomyMode } from './anatomy-data';

const KneeScene = lazy(() => import('./KneeScene'));

const modes: {
  id: AnatomyMode;
  label: string;
}[] = [
  { id: 'anatomy', label: 'Anatomy' },
  { id: 'implant', label: 'Implant' },
  { id: 'combined', label: 'Combined' },
  { id: 'xray', label: 'X-ray' },
];

export default function KneeExplorer() {
  const uid = useId();

  const reducedMotion = useReducedMotion() ?? false;

  const [mode, setMode] = useState<AnatomyMode>('anatomy');

  const [visibility, setVisibility] = useState({ ...initialVisibility });

  const [selected, setSelected] = useState<BoneId | null>(null);

  const [selectedImplant, setSelectedImplant] = useState<ComponentId | null>(null);

  const [opacity, setOpacity] = useState(1);
  const [flexion, setFlexion] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  const selectedBone = bones.find((bone) => bone.id === selected);

  const implant = implantComponents.find((part) => part.id === selectedImplant);

  function selectBone(id: BoneId) {
    setSelected(id);
    setSelectedImplant(null);
  }

  function selectImplant(id: ComponentId) {
    setSelectedImplant(id);
    setSelected(null);
  }

  function changeMode(next: AnatomyMode) {
    setMode(next);
    setSelected(null);
    setSelectedImplant(null);

    if (next !== 'anatomy') {
      setFlexion(0);
    }
  }

  function reset() {
    setMode('anatomy');
    setVisibility({ ...initialVisibility });
    setSelected(null);
    setSelectedImplant(null);
    setOpacity(1);
    setFlexion(0);
    setWireframe(false);
    setAutoRotate(false);
    setShowGrid(true);
    setResetKey((key) => key + 1);
  }

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div className="flex items-center gap-3">
          <Bone size={24} strokeWidth={1.5} className="text-electric" />

          <div>
            <div className="font-display text-lg font-semibold">Anatomical explorer</div>

            <div className="mt-1 text-xs text-muted-foreground">Procedural knee joint / ST-002</div>
          </div>
        </div>

        <StatusBadge>Illustrative anatomy</StatusBadge>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
        {modes.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={mode === item.id ? 'electric' : 'outline'}
            aria-pressed={mode === item.id}
            onClick={() => changeMode(item.id)}
          >
            {item.label}
          </Button>
        ))}

        <div className="flex-1" />

        <Button
          variant={wireframe ? 'electric' : 'ghost'}
          size="icon"
          aria-label="Toggle wireframe"
          aria-pressed={wireframe}
          title="Wireframe"
          onClick={() => setWireframe((value) => !value)}
        >
          <ScanLine />
        </Button>

        <Button
          variant={autoRotate ? 'electric' : 'ghost'}
          size="icon"
          aria-label="Toggle automatic rotation"
          aria-pressed={autoRotate && !reducedMotion}
          title="Auto rotate"
          disabled={reducedMotion}
          onClick={() => setAutoRotate((value) => !value)}
        >
          <Rotate3D />
        </Button>

        <Button
          variant={showGrid ? 'secondary' : 'ghost'}
          size="icon"
          aria-label="Toggle reference grid"
          aria-pressed={showGrid}
          title="Reference grid"
          onClick={() => setShowGrid((value) => !value)}
        >
          <Grid3X3 />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Reset explorer"
          title="Reset explorer"
          onClick={reset}
        >
          <RotateCcw />
        </Button>
      </div>

      <div className="grid min-w-0 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="relative h-[440px] min-w-0 bg-porcelain sm:h-[580px]">
          <SceneErrorBoundary key={resetKey}>
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">
                  Loading anatomical studio...
                </div>
              }
            >
              <KneeScene
                mode={mode}
                visibility={visibility}
                selected={selected}
                selectedImplant={selectedImplant}
                opacity={opacity}
                flexion={flexion}
                wireframe={wireframe}
                reducedMotion={reducedMotion}
                autoRotate={autoRotate}
                showGrid={showGrid}
                onSelect={selectBone}
                onSelectImplant={selectImplant}
                onClear={() => {
                  setSelected(null);
                  setSelectedImplant(null);
                }}
              />
            </Suspense>
          </SceneErrorBoundary>

          <div className="pointer-events-none absolute left-4 top-4">
            <div className="type-label text-muted-foreground">ST / ANATOMY / 002</div>

            <div className="mt-2 font-mono text-[10px] uppercase text-electric">{mode} mode</div>
          </div>

          <div className="pointer-events-none absolute bottom-4 left-4 rounded-md bg-card/90 px-3 py-2 font-mono text-[9px] text-muted-foreground">
            DRAG / ORBIT · SCROLL / ZOOM
          </div>
        </div>

        <div className="space-y-6 border-t border-border p-5 xl:border-l xl:border-t-0">
          <div className="type-label text-muted-foreground">Visualization controls</div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <label htmlFor={`${uid}-opacity`} className="text-xs font-medium">
                Bone opacity
              </label>

              <span className="font-mono text-xs text-electric">{Math.round(opacity * 100)}%</span>
            </div>

            <input
              id={`${uid}-opacity`}
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={opacity}
              disabled={mode === 'implant'}
              onChange={(event) => setOpacity(Number(event.target.value))}
              className="w-full accent-electric disabled:opacity-40"
            />

            {mode === 'xray' && (
              <div className="mt-2 text-[10px] text-muted-foreground">
                X-ray mode caps opacity at 28%.
              </div>
            )}
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <label htmlFor={`${uid}-flexion`} className="text-xs font-medium">
                Illustrative flexion
              </label>

              <span className="font-mono text-xs text-electric">{flexion}°</span>
            </div>

            <input
              id={`${uid}-flexion`}
              type="range"
              min={0}
              max={90}
              step={1}
              value={flexion}
              disabled={mode !== 'anatomy'}
              onChange={(event) => setFlexion(Number(event.target.value))}
              className="w-full accent-electric disabled:opacity-40"
            />

            <div className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
              Anatomy-only demonstration. Not a biomechanical simulation.
            </div>
          </div>

          <div className="border-t border-border pt-5">
            <div className="type-label mb-4 text-muted-foreground">Anatomical layers</div>

            <div className="space-y-2">
              {bones.map((bone) => (
                <div
                  key={bone.id}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border p-2',
                    selected === bone.id
                      ? 'border-electric bg-electric-soft'
                      : 'border-border bg-card',
                  )}
                >
                  <span
                    className="size-3 shrink-0 rounded-full border border-border"
                    style={{ background: bone.color }}
                  />

                  <button
                    type="button"
                    disabled={mode === 'implant' || !visibility[bone.id]}
                    onClick={() => selectBone(bone.id)}
                    aria-pressed={selected === bone.id}
                    className="min-w-0 flex-1 border-0 bg-transparent px-1 py-1 text-left text-foreground disabled:opacity-40"
                  >
                    <div className="text-xs font-semibold">{bone.name}</div>

                    <div className="mt-1 text-[10px] text-muted-foreground">{bone.label}</div>
                  </button>

                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={mode === 'implant'}
                    aria-label={`Toggle ${bone.name} visibility`}
                    aria-pressed={visibility[bone.id]}
                    onClick={() => {
                      setVisibility((current) => ({
                        ...current,
                        [bone.id]: !current[bone.id],
                      }));

                      if (selected === bone.id) {
                        setSelected(null);
                      }
                    }}
                  >
                    {visibility[bone.id] ? <Eye /> : <EyeOff />}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {mode !== 'anatomy' && (
            <div className="border-t border-border pt-5">
              <div className="type-label mb-3 text-muted-foreground">Implant components</div>

              <div className="space-y-2">
                {implantComponents.map((part) => (
                  <Button
                    key={part.id}
                    variant={selectedImplant === part.id ? 'electric' : 'outline'}
                    aria-pressed={selectedImplant === part.id}
                    className="w-full justify-start"
                    onClick={() => selectImplant(part.id)}
                  >
                    <Box />
                    {part.name}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-border p-5">
        {selectedBone || implant ? (
          <div className="rounded-lg border border-electric/20 bg-electric-soft p-5">
            <div className="type-label text-electric">Structure inspection</div>

            <div className="mt-3 font-display text-xl font-semibold">
              {selectedBone?.name ?? implant?.name}
            </div>

            <div className="mt-3 text-sm leading-relaxed text-foreground">
              {selectedBone?.description ?? implant?.description}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-lg bg-secondary p-5">
            <Layers3 size={24} strokeWidth={1.5} className="text-muted-foreground" />

            <div>
              <div className="text-sm font-medium">Select a structure</div>

              <div className="mt-1 text-xs text-muted-foreground">
                Click the model or use the structure index.
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-border p-4 font-mono text-[10px] text-muted-foreground">
        PROCEDURAL ANATOMY / SYNTHETIC VISUALIZATION / NOT FOR CLINICAL USE
      </div>
    </Card>
  );
}
