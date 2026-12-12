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

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import NovaFace from './NovaFace';

interface NovaAvatarProps {
  speaking: boolean;
  busy: boolean;
  level: number;
  videoRef?: RefObject<HTMLVideoElement | null>;
  videoPlaying?: boolean;
}

const QUERY = '(prefers-reduced-motion: reduce)';
const MEDIA = 'absolute inset-0 h-full w-full object-contain';

export default function NovaAvatar({ speaking, busy, level, videoRef, videoPlaying = false }: NovaAvatarProps) {
  const [still, setStill] = useState(() => window.matchMedia(QUERY).matches);
  const [idleReady, setIdleReady] = useState(false);
  const idle = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const query = window.matchMedia(QUERY);
    const update = () => setStill(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // The idle loop stays mounted, so it never reloads or flashes between replies.
  useEffect(() => {
    if (videoPlaying) idle.current?.pause();
    else void idle.current?.play().catch(() => {});
  }, [videoPlaying, still]);

  const state = speaking ? 'speaking' : busy ? 'thinking' : 'ready';
  const energy = speaking ? Math.max(0, Math.min(1, level || 0)) : 0;
  const showIdle = idleReady && (videoPlaying || !speaking);

  return (
    <div className={`nv nv-${state} mx-3 overflow-hidden rounded-3xl border border-neutral-200 bg-white p-2`}
      style={{ '--e': energy } as CSSProperties}>
      <style>{CSS}</style>
      <div className="nv-stage relative aspect-square overflow-hidden rounded-2xl bg-black">
        <NovaFace speaking={speaking && !videoPlaying && !still} level={energy} />
        {!still && (
          <video ref={idle} src="/nova/videos/idle.mp4" autoPlay loop muted playsInline preload="auto" aria-hidden="true"
            onCanPlay={() => setIdleReady(true)} onError={() => setIdleReady(false)}
            className={`${MEDIA} transition-opacity duration-300 ${showIdle ? 'opacity-100' : 'opacity-0'}`} />
        )}
        {videoRef && (
          <video ref={videoRef} playsInline preload="auto" aria-hidden="true"
            className={`${MEDIA} transition-opacity duration-300 ${videoPlaying ? 'opacity-100' : 'opacity-0'}`} />
        )}
        <div className="nv-aura" aria-hidden="true" />
        <div className="nv-floor" aria-hidden="true" />
        <div className="nv-ring" aria-hidden="true" />

        <div className="absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-neutral-800">
          <span className="nv-dot" />{speaking ? 'Speaking' : busy ? 'Thinking' : 'Ready'}
        </div>

        <div className="absolute inset-x-4 bottom-3 z-10 flex h-10 items-center justify-center gap-[3px]" aria-hidden="true">
          {Array.from({ length: 39 }, (_, i) => {
            const shape = Math.sin(((i + 1) / 40) * Math.PI);
            const ripple = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + energy * 9));
            return <span key={i} className="w-[3px] rounded-full"
              style={{ height: 3 + energy * shape * ripple * 40, transition: 'height 80ms linear',
                background: i < 13 ? '#a855f7' : i < 26 ? '#ec4899' : '#fb923c' }} />;
          })}
        </div>
      </div>
      <div className="flex items-baseline justify-between px-3 pb-1 pt-3">
        <h3 className="text-xl font-semibold tracking-tight text-neutral-900">Nova</h3>
        <p className="text-sm text-neutral-500">Manu’s assistant</p>
      </div>
    </div>
  );
}

const CSS = `
.nv { --c: #10b981; }
.nv-thinking { --c: #f59e0b; }
.nv-speaking { --c: #a855f7; }
.nv-stage { isolation: isolate; }
.nv-aura, .nv-floor, .nv-ring { position: absolute; inset: 0; pointer-events: none; }
.nv-aura { mix-blend-mode: screen; opacity: calc(.3 + var(--e) * .7); transition: opacity 90ms linear;
  background: radial-gradient(circle at 8% 45%, #7e22ce99, transparent 38%),
    radial-gradient(circle at 94% 40%, #db277788, transparent 38%),
    radial-gradient(circle at 50% 108%, #f9731688, transparent 44%); }
.nv-floor { top: 68%; background: linear-gradient(transparent, #000c 55%, #000); }
.nv-ring { border-radius: 1rem; box-shadow: inset 0 0 0 2px var(--c), inset 0 0 calc(14px + var(--e) * 34px) var(--c); transition: box-shadow 120ms; }
.nv-thinking .nv-ring { animation: nv-breathe 1.2s ease-in-out infinite; }
.nv-dot { width: 8px; height: 8px; border-radius: 99px; background: var(--c); box-shadow: 0 0 8px var(--c); }
@keyframes nv-breathe { 50% { opacity: .35; } }
@media (prefers-reduced-motion: reduce) { .nv * { animation: none !important; transition: none !important; } }
`;
