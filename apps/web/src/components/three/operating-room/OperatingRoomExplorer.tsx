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

import { useDemoSession } from '@/hooks/useDemoSession';
import { deriveRoomSignals } from './room-intelligence';
import RoomControlPanel from './RoomControlPanel';
import { lazy, Suspense, useState } from 'react';

import {
  Box,
  Eye,
  Grid3X3,
  MapPin,
  Rotate3D,
  RotateCcw,
  Maximize2,
  Minimize2,
  MousePointer2,
} from 'lucide-react';

import { useReducedMotion } from 'motion/react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';

import SceneErrorBoundary from '../implant/SceneErrorBoundary';

import { roomZones, type ZoneId, type RoomView } from './room-data';

const OperatingRoomScene = lazy(() => import('./OperatingRoomScene'));

const views: {
  id: RoomView;
  label: string;
}[] = [
  { id: 'isometric', label: '3D' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'top', label: 'Top' },
];

export default function OperatingRoomExplorer() {
  const session = useDemoSession();

  const connected = session.online && session.ready;

  const signals = deriveRoomSignals(session.state, connected);

  const reducedMotion = useReducedMotion() ?? false;

  const [selected, setSelected] = useState<ZoneId | null>(null);

  const [view, setView] = useState<RoomView>('isometric');

  const [showWalls, setShowWalls] = useState(true);
  const [showFloorGrid, setShowFloorGrid] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const activeZone = roomZones.find((zone) => zone.id === selected);

  function reset() {
    setSelected(null);
    setView('isometric');
    setShowWalls(true);
    setShowFloorGrid(true);
    setShowHotspots(true);
    setAutoRotate(false);
    setExpanded(false);
    setResetKey((key) => key + 1);
  }

  return (
    <div className="space-y-5">
      <Card className="gap-0 overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
          <div className="flex items-center gap-3">
            <Box size={24} className="text-electric" />

            <div>
              <div className="font-display text-lg font-semibold">Operating room explorer</div>

              <div className="mt-1 text-xs text-muted-foreground">
                Interactive spatial workspace / OR-04
              </div>
            </div>
          </div>

          <StatusBadge>Illustrative environment</StatusBadge>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          <Button
            size="sm"
            variant={showWalls ? 'secondary' : 'outline'}
            aria-pressed={showWalls}
            onClick={() => setShowWalls((value) => !value)}
          >
            <Eye />
            Walls
          </Button>

          <Button
            size="sm"
            variant={showHotspots ? 'electric' : 'outline'}
            aria-pressed={showHotspots}
            onClick={() => setShowHotspots((value) => !value)}
          >
            <MapPin />
            Hotspots
          </Button>

          <Button
            size="sm"
            variant={showFloorGrid ? 'secondary' : 'outline'}
            aria-pressed={showFloorGrid}
            onClick={() => setShowFloorGrid((value) => !value)}
          >
            <Grid3X3 />
            Grid
          </Button>

          <div className="flex-1" />

          <Button
            size="icon"
            variant={autoRotate ? 'electric' : 'ghost'}
            disabled={reducedMotion}
            aria-label="Toggle automatic rotation"
            aria-pressed={autoRotate && !reducedMotion}
            onClick={() => setAutoRotate((value) => !value)}
          >
            <Rotate3D />
          </Button>

          <Button size="icon" variant="ghost" aria-label="Reset operating room" onClick={reset}>
            <RotateCcw />
          </Button>
        </div>

        <div className="grid min-w-0 2xl:grid-cols-[minmax(0,1fr)_280px]">
          <div
            className={cn(
              'relative min-w-0 bg-porcelain',
              expanded ? 'h-[720px]' : 'h-[460px] sm:h-[580px]',
            )}
          >
            <SceneErrorBoundary key={resetKey}>
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">
                    Initializing operating room...
                  </div>
                }
              >
                <OperatingRoomScene
                  signals={signals}
                  selected={selected}
                  showWalls={showWalls}
                  showFloorGrid={showFloorGrid}
                  showHotspots={showHotspots}
                  autoRotate={autoRotate}
                  reducedMotion={reducedMotion}
                  view={view}
                  resetKey={resetKey}
                  onSelect={setSelected}
                  onClear={() => setSelected(null)}
                />
              </Suspense>
            </SceneErrorBoundary>

            <div className="pointer-events-none absolute left-4 top-4 z-30">
              <div className="type-label text-muted-foreground">ST / ROOM / 003</div>

              <div className="mt-2 font-mono text-[10px] uppercase text-electric">{view} view</div>
            </div>

            <div className="absolute bottom-4 left-4 z-30 flex gap-1 rounded-lg border border-border bg-card/95 p-1 shadow-panel">
              {views.map((item) => (
                <Button
                  key={item.id}
                  size="sm"
                  variant={view === item.id ? 'electric' : 'ghost'}
                  aria-pressed={view === item.id}
                  onClick={() => setView(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </div>

            <div className="absolute bottom-4 right-4 z-30">
              <Button
                size="icon"
                variant="outline"
                aria-label="Toggle expanded viewport"
                aria-expanded={expanded}
                onClick={() => setExpanded((value) => !value)}
              >
                {expanded ? <Minimize2 /> : <Maximize2 />}
              </Button>
            </div>
          </div>

          <div className="border-t border-border p-5 2xl:border-l 2xl:border-t-0">
            <div className="type-label mb-4 text-muted-foreground">Equipment index / 07</div>

            <div className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-1">
              {roomZones.map((zone) => (
                <button
                  type="button"
                  key={zone.id}
                  aria-pressed={selected === zone.id}
                  onClick={() => setSelected(zone.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border p-3 text-left',
                    selected === zone.id
                      ? 'border-electric bg-electric-soft'
                      : 'border-border bg-card hover:bg-secondary',
                  )}
                >
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] text-white"
                    style={{ background: zone.color }}
                  >
                    {zone.number}
                  </span>

                  <div className="min-w-0">
                    <div className="text-xs font-semibold">{zone.name}</div>

                    <div className="mt-1 text-[10px] text-muted-foreground">
                      {zone.category}

                      <span
                        className="mt-2 block font-mono text-[10px]"
                        style={{ color: signals[zone.id].color }}
                      >
                        {signals[zone.id].label}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-border p-5">
          {activeZone ? (
            <div className="rounded-lg border border-electric/20 bg-electric-soft p-5">
              <div className="type-label text-electric">
                Equipment inspection / {activeZone.number}
              </div>

              <div className="mt-3 font-display text-2xl font-semibold">{activeZone.name}</div>

              <div className="mt-2 text-xs text-muted-foreground">{activeZone.category}</div>

              <div className="mt-4 max-w-2xl text-sm leading-relaxed">
                {activeZone.description}

                <div
                  className="mt-4 font-mono text-xs"
                  style={{ color: signals[activeZone.id].color }}
                >
                  {signals[activeZone.id].label}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-lg bg-secondary p-5">
              <MousePointer2 size={24} className="text-muted-foreground" />

              <div>
                <div className="text-sm font-semibold">Explore the operating room</div>

                <div className="mt-1 text-xs text-muted-foreground">
                  Select equipment or a numbered hotspot.
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-border p-4 font-mono text-[10px] text-muted-foreground">
          PROCEDURAL 3D / SYNTHETIC ENVIRONMENT / NOT FOR CLINICAL USE
        </div>
      </Card>
      <RoomControlPanel
        state={session.state}
        connected={connected}
        busy={session.busy}
        error={session.error}
        execute={session.execute}
      />
    </div>
  );
}
