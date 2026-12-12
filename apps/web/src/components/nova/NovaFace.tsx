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

interface Props { speaking: boolean; level: number; }

const SIZE = 600;
const MOUTH = { x: 318, y: 342, width: 117 };

export default function NovaFace({ speaking, level }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef(0);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const image = new Image();
    let frame = 0;
    let jaw = 0;

    const render = () => {
      frame = 0;
      if (!image.complete || !image.naturalWidth) return;
      jaw += (live.current - jaw) * 0.3;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.drawImage(image, 0, 0, SIZE, SIZE);
      const open = jaw * 16;
      if (open > 0.25) {
        const { x, y, width } = MOUTH;
        const radius = width * 0.56;
        const sx = image.naturalWidth / SIZE;
        const sy = image.naturalHeight / SIZE;
        // Push the lower lip down, strongest at the centre.
        for (let px = Math.floor(x - radius); px <= x + radius; px++) {
          const drop = open * Math.max(0, 1 - ((px - x) / radius) ** 2);
          for (let row = 0; row < 46; row++) {
            ctx.drawImage(image, px * sx, (y + row) * sy, sx, sy, px, y + row + drop * (1 - row / 46), 1.2, 1.5);
          }
        }
        const fill = ctx.createLinearGradient(x, y, x, y + open);
        fill.addColorStop(0, '#411b27');
        fill.addColorStop(0.5, '#210d17');
        fill.addColorStop(1, '#66333e');
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(x - width / 2, y);
        ctx.bezierCurveTo(x - width * 0.22, y - open * 0.12, x + width * 0.22, y - open * 0.12, x + width / 2, y);
        ctx.bezierCurveTo(x + width * 0.26, y + open, x - width * 0.26, y + open, x - width / 2, y);
        ctx.fill();
      }
      // Sleep once the mouth has settled; a new level wakes the loop.
      if (live.current > 0 || jaw > 0.01) frame = requestAnimationFrame(render);
    };

    wake.current = () => { if (!frame) frame = requestAnimationFrame(render); };
    image.onload = () => wake.current();
    image.src = '/nova/nova.webp';

    return () => {
      cancelAnimationFrame(frame);
      image.onload = null;
      wake.current = () => {};
    };
  }, []);

  useEffect(() => {
    live.current = speaking ? Math.max(0, Math.min(1, level)) : 0;
    wake.current();
  }, [speaking, level]);

  return (
    <canvas ref={canvasRef} width={SIZE} height={SIZE} role="img" aria-label="Nova, Manu’s assistant"
      className="absolute inset-0 h-full w-full" />
  );
}
