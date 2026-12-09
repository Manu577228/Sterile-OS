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

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

import type { Mesh, MeshBasicMaterial } from 'three';

import type { ZoneSignal } from './room-intelligence';

interface RoomSignalProps {
  position: [number, number, number];
  signal: ZoneSignal;
  reducedMotion: boolean;
}

export default function RoomSignal({ position, signal, reducedMotion }: RoomSignalProps) {
  const ringRef = useRef<Mesh>(null);
  const materialRef = useRef<MeshBasicMaterial>(null);

  const visible = signal.status !== 'idle';

  useFrame(({ clock }) => {
    if (!ringRef.current || !materialRef.current) {
      return;
    }

    const pulse = signal.status === 'critical' || signal.status === 'pending';

    const animation = pulse && !reducedMotion ? (Math.sin(clock.elapsedTime * 3) + 1) / 2 : 0.5;

    ringRef.current.scale.setScalar(1 + animation * 0.12);

    materialRef.current.opacity = 0.45 + animation * 0.4;
  });

  if (!visible) return null;

  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.09, 0]}>
        <circleGeometry args={[0.93, 64]} />

        <meshBasicMaterial color={signal.color} transparent opacity={0.12} depthWrite={false} />
      </mesh>

      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <ringGeometry args={[0.92, 1.02, 64]} />

        <meshBasicMaterial ref={materialRef} color={signal.color} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}
