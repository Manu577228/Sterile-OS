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

import { motion } from 'motion/react';

interface VoiceOrbProps {
  active?: boolean;
  online?: boolean;
}

const PARTICLE_COUNT = 420;

const particles = Array.from({ length: PARTICLE_COUNT }, (_, index) => {
  const angle = index * 2.399963229728653;

  const phi = Math.acos(1 - (2 * (index + 0.5)) / PARTICLE_COUNT);

  return {
    x: Math.sin(phi) * Math.cos(angle),
    y: Math.cos(phi),
    z: Math.sin(phi) * Math.sin(angle),
  };
});

export default function VoiceOrb({ active = false, online = true }: VoiceOrbProps) {
  const color = online ? '#2457ff' : '#a3a3a3';

  return (
    <div className="relative mx-auto flex w-full max-w-[360px] items-center justify-center">
      <svg viewBox="0 0 320 240" className="w-full" aria-hidden="true">
        <circle cx="160" cy="120" r="104" fill={color} opacity="0.025" />

        {[68, 86, 104].map((radius) => (
          <circle
            key={radius}
            cx="160"
            cy="120"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="0.7"
            strokeDasharray="2 6"
            opacity="0.2"
          />
        ))}

        <motion.g
          initial={false}
          animate={{
            scale: active ? [1, 1.08, 1] : 1,
            opacity: online ? 1 : 0.45,
          }}
          transition={{
            duration: 1.5,
            repeat: active ? Infinity : 0,
            ease: 'easeInOut',
          }}
          style={{
            transformOrigin: '160px 120px',
          }}
        >
          {particles.map((particle, index) => (
            <circle
              key={index}
              cx={160 + particle.x * 74}
              cy={120 + particle.y * 74}
              r={1.2 + (particle.z + 1) * 0.42}
              fill={color}
              opacity={0.22 + (particle.z + 1) * 0.32}
            />
          ))}
        </motion.g>

        <circle
          cx="160"
          cy="120"
          r="116"
          stroke={color}
          strokeWidth="0.5"
          fill="none"
          opacity="0.08"
        />

        <path
          d="M160 0V14 M160 226V240 M40 120H54 M266 120H280"
          stroke={color}
          strokeWidth="1"
          opacity="0.3"
        />
      </svg>
    </div>
  );
}
