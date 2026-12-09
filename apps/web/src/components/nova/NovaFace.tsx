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

import { useEffect, useRef } from 'react';

interface Props {
  speaking: boolean;
  level: number;
}

const SIZE = 600;

const MOUTH = {
  x: 318,
  y: 342,
  width: 117,
};

export default function NovaFace({ speaking, level }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ speaking, level });

  live.current = { speaking, level };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const source = document.createElement('canvas');
    source.width = SIZE;
    source.height = SIZE;

    const base = source.getContext('2d');
    if (!base) return;

    const image = new Image();

    let ready = false;
    let disposed = false;
    let frame = 0;
    let jaw = 0;

    image.onload = () => {
      if (disposed) return;
      base.drawImage(image, 0, 0, SIZE, SIZE);
      ready = true;
    };

    image.src = '/nova/nova.webp';

    function render() {
      if (disposed || !ctx) return;

      frame = requestAnimationFrame(render);

      if (!ready) return;

      const target = live.current.speaking ? Math.min(1, Math.max(0, live.current.level)) : 0;

      jaw += (target - jaw) * 0.32;

      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.drawImage(source, 0, 0);

      if (jaw < 0.015) return;

      const { x, y, width } = MOUTH;

      const radiusX = width * 0.56;
      const opening = jaw * 16;

      // Deform the lower lip and nearby skin.
      const left = Math.floor(x - radiusX);
      const right = Math.ceil(x + radiusX);

      for (let px = left; px <= right; px++) {
        const normalized = (px - x) / radiusX;

        const envelope = Math.max(0, 1 - normalized * normalized);

        const displacement = opening * envelope;

        for (let row = 0; row < 46; row++) {
          const blend = 1 - row / 46;

          ctx.drawImage(source, px, y + row, 1, 1, px, y + row + displacement * blend, 1.2, 1.5);
        }
      }

      // Render the visible mouth interior.
      ctx.save();

      ctx.beginPath();
      ctx.moveTo(x - width / 2, y);

      ctx.bezierCurveTo(
        x - width * 0.22,
        y - opening * 0.12,
        x + width * 0.22,
        y - opening * 0.12,
        x + width / 2,
        y,
      );

      ctx.bezierCurveTo(
        x + width * 0.26,
        y + opening,
        x - width * 0.26,
        y + opening,
        x - width / 2,
        y,
      );

      ctx.closePath();

      const interior = ctx.createLinearGradient(x, y, x, y + Math.max(1, opening));

      interior.addColorStop(0, '#411b27');
      interior.addColorStop(0.5, '#210d17');
      interior.addColorStop(1, '#66333e');

      ctx.fillStyle = interior;
      ctx.fill();

      ctx.restore();
    }

    frame = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      image.onload = null;
    };
  }, []);

  return (
    <div className="relative aspect-square overflow-hidden">
      <img
        src="/nova/nova.webp"
        alt="Nova — Manu's Assistant"
        className="absolute inset-0 h-full w-full"
        draggable={false}
      />

      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      />
    </div>
  );
}
