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

import { useId } from 'react';

interface Props {
  busy: boolean;
}

export function IntelligenceOrb({ busy }: Props) {
  const gradientId = useId();

  return (
    <div className="relative flex flex-col items-center justify-center py-8">
      <svg
        viewBox="0 0 240 240"
        className="w-full max-w-[240px]"
        role="img"
        aria-label={busy ? 'AI processing instruction' : 'AI ready for instruction'}
      >
        <defs>
          <radialGradient id={gradientId}>
            <stop offset="0%" stopColor="#2457FF" stopOpacity=".15" />
            <stop offset="100%" stopColor="#2457FF" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="120" cy="120" r="110" fill={`url(#${gradientId})`} />

        {[108, 91, 74, 57].map((radius, index) => (
          <circle
            key={radius}
            cx="120"
            cy="120"
            r={radius}
            fill="none"
            stroke="#2457FF"
            strokeWidth="1"
            opacity={0.1 + index * 0.08}
            className={busy ? 'animate-pulse' : ''}
          />
        ))}

        <circle cx="120" cy="120" r="43" fill="#2457FF" opacity=".06" />

        {Array.from({ length: 19 }, (_, index) => {
          const height =
            8 + Math.abs(Math.sin(index * 1.7)) * Math.sin((index / 18) * Math.PI) * 35;

          return (
            <rect
              key={index}
              x={75 + index * 5}
              y={120 - height / 2}
              width="2.8"
              height={height}
              rx="1.4"
              fill="#2457FF"
              className={busy ? 'animate-pulse' : ''}
              style={{
                animationDelay: `${index * 45}ms`,
              }}
            />
          );
        })}
      </svg>

      <span className="mt-2 font-mono text-[10px] tracking-[0.25em] text-neutral-500">
        {busy ? 'PROCESSING' : 'READY FOR INPUT'}
      </span>

      <h3 className="mt-4 text-xl font-semibold tracking-tight">Sterile Intelligence</h3>

      <p className="mt-1 text-xs text-neutral-500">Groq / GPT-OSS 20B</p>
    </div>
  );
}
