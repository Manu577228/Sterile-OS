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

import NovaFace from './NovaFace';

interface NovaAvatarProps {
  speaking: boolean;
  busy: boolean;
  level: number;
}

export default function NovaAvatar({ speaking, busy, level }: NovaAvatarProps) {
  const status = speaking ? 'Speaking' : busy ? 'Thinking' : 'Ready';

  const energy = speaking ? Math.max(0, Math.min(1, level || 0)) : 0;

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="relative overflow-hidden bg-neutral-50">
        <NovaFace speaking={speaking} level={energy} />

        <div className="absolute left-3 top-3 z-20 flex items-center gap-2 rounded-full border border-white bg-white/90 px-3 py-1.5">
          <span
            className={`h-2 w-2 rounded-full ${
              speaking
                ? 'animate-pulse bg-purple-500'
                : busy
                  ? 'animate-pulse bg-amber-500'
                  : 'bg-emerald-500'
            }`}
          />

          <span className="font-mono text-[10px] uppercase tracking-widest">{status}</span>
        </div>
      </div>

      <div className="border-t border-neutral-100 px-5 py-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-purple-600">
          Sterile Intelligence
        </p>

        <h2 className="mt-1 text-2xl font-semibold tracking-tight">Nova</h2>

        <p className="mt-1 text-sm text-neutral-500">Manu's Assistant</p>

        <div className="mt-3 flex h-7 items-center justify-center gap-[3px]">
          {Array.from({ length: 39 }, (_, i) => {
            const envelope = Math.sin((i / 38) * Math.PI);

            return (
              <span
                key={i}
                className="w-[3px] rounded-full"
                style={{
                  height: `${3 + energy * envelope * (14 + 24 * Math.abs(Math.sin(i * 1.7)))}px`,
                  background: i < 13 ? '#9333ea' : i < 26 ? '#db2777' : '#f97316',
                  transition: 'height 60ms linear',
                }}
              />
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="font-mono text-[9px] uppercase tracking-widest text-neutral-400">
            Mithi / Malini
          </span>
        </div>
      </div>
    </section>
  );
}
