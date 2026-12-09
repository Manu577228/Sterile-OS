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

import type { RoomSignals } from './room-intelligence';
import { useEffect, useRef } from 'react';

import { Canvas, useThree } from '@react-three/fiber';

import { OrbitControls, Environment, Lightformer, ContactShadows } from '@react-three/drei';

import RoomModel from './RoomModel';

import { roomCameraPositions, type RoomView, type ZoneId } from './room-data';

interface SceneProps {
  signals: RoomSignals;
  selected: ZoneId | null;
  showWalls: boolean;
  showFloorGrid: boolean;
  showHotspots: boolean;
  autoRotate: boolean;
  reducedMotion: boolean;
  view: RoomView;
  resetKey: number;
  onSelect: (id: ZoneId) => void;
  onClear: () => void;
}

function RoomCamera({
  view,
  resetKey,
  autoRotate,
  reducedMotion,
}: Pick<SceneProps, 'view' | 'resetKey' | 'autoRotate' | 'reducedMotion'>) {
  const { camera } = useThree();

  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  useEffect(() => {
    camera.position.set(...roomCameraPositions[view]);

    if (controlsRef.current) {
      controlsRef.current.target.set(0, 1.5, 0);
      controlsRef.current.update();
    }

    camera.updateProjectionMatrix();
  }, [camera, view, resetKey]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[0, 1.5, 0]}
      enableDamping={!reducedMotion}
      autoRotate={autoRotate && !reducedMotion}
      autoRotateSpeed={0.55}
      minZoom={15}
      maxZoom={130}
      minPolarAngle={0.01}
      maxPolarAngle={Math.PI / 2 - 0.03}
    />
  );
}

export default function OperatingRoomScene(props: SceneProps) {
  return (
    <Canvas
      orthographic
      camera={{
        position: roomCameraPositions.isometric,
        zoom: 37,
        near: 0.1,
        far: 150,
      }}
      dpr={[1, 1.5]}
      gl={{ antialias: true }}
      shadows
      onPointerMissed={props.onClear}
      fallback={
        <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">
          WebGL unavailable. Use the equipment index.
        </div>
      }
    >
      <color attach="background" args={['#f7f7f5']} />

      <ambientLight intensity={1.3} />

      <directionalLight
        position={[5, 12, 7]}
        intensity={2.4}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-normalBias={0.03}
      />

      <directionalLight position={[-6, 5, -3]} intensity={0.8} color="#dce8ff" />

      <Environment resolution={64} frames={1}>
        <Lightformer
          intensity={2}
          position={[0, 8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 12, 1]}
        />

        <Lightformer
          intensity={1.5}
          position={[9, 3, 4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[8, 8, 1]}
        />
      </Environment>

      <RoomModel
        signals={props.signals}
        reducedMotion={props.reducedMotion}
        selected={props.selected}
        showWalls={props.showWalls}
        showFloorGrid={props.showFloorGrid}
        showHotspots={props.showHotspots}
        onSelect={props.onSelect}
      />

      <ContactShadows
        position={[0, -0.42, 0]}
        opacity={0.25}
        blur={3}
        scale={18}
        far={8}
        resolution={256}
        frames={1}
      />

      <RoomCamera
        view={props.view}
        resetKey={props.resetKey}
        autoRotate={props.autoRotate}
        reducedMotion={props.reducedMotion}
      />
    </Canvas>
  );
}
