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

import { Canvas } from '@react-three/fiber';

import { OrbitControls, Environment, Lightformer, Grid } from '@react-three/drei';

import KneeModel from './KneeModel';

import type { ComponentProps } from 'react';

type KneeSceneProps = ComponentProps<typeof KneeModel> & {
  autoRotate: boolean;
  showGrid: boolean;
  onClear: () => void;
};

export default function KneeScene({
  autoRotate,
  showGrid,
  onClear,
  ...modelProps
}: KneeSceneProps) {
  return (
    <Canvas
      camera={{
        position: [8, 3, 11],
        fov: 40,
        near: 0.1,
        far: 100,
      }}
      dpr={[1, 1.75]}
      gl={{ antialias: true }}
      onPointerMissed={onClear}
      fallback={
        <div className="flex h-full items-center justify-center p-6 text-sm">
          WebGL unavailable. Use the anatomical structure index.
        </div>
      }
    >
      <color attach="background" args={['#f7f7f5']} />

      <ambientLight intensity={1.1} />

      <directionalLight position={[5, 8, 5]} intensity={2.4} />

      <directionalLight position={[-5, 2, -4]} intensity={1.4} color="#dce8ff" />

      <Environment resolution={128} frames={1}>
        <Lightformer
          intensity={3}
          position={[0, 6, -2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 6, 1]}
        />

        <Lightformer
          intensity={2}
          position={[-6, 1, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[5, 8, 1]}
        />

        <Lightformer
          intensity={2}
          color="#e5efff"
          position={[6, 2, 3]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[5, 8, 1]}
        />
      </Environment>

      <KneeModel {...modelProps} />

      {showGrid && (
        <Grid
          position={[0, -3.35, 0]}
          args={[12, 12]}
          cellSize={0.5}
          cellColor="#d4d4ce"
          sectionSize={2}
          sectionColor="#a8a8a3"
          fadeDistance={20}
          fadeStrength={1.5}
        />
      )}

      <OrbitControls
        makeDefault
        enableDamping={!modelProps.reducedMotion}
        dampingFactor={0.08}
        autoRotate={autoRotate && !modelProps.reducedMotion}
        autoRotateSpeed={0.7}
        minDistance={4}
        maxDistance={24}
        target={[0, 0.25, 0]}
      />
    </Canvas>
  );
}
