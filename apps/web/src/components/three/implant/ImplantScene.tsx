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

import { Canvas, useThree } from '@react-three/fiber';

import { OrbitControls, Environment, Lightformer, ContactShadows, Grid } from '@react-three/drei';

import { Vector3 } from 'three';

import ImplantModel from './ImplantModel';

import { cameraPositions, type CameraView, type ComponentId } from './implant-data';

interface ImplantSceneProps {
  exploded: number;
  selected: ComponentId | null;
  wireframe: boolean;
  showMaterials: boolean;
  showGrid: boolean;
  autoRotate: boolean;
  reducedMotion: boolean;
  view: CameraView;
  resetKey: number;
  onSelect: (id: ComponentId) => void;
  onClearSelection: () => void;
}

function CameraController({
  view,
  resetKey,
  autoRotate,
  reducedMotion,
}: {
  view: CameraView;
  resetKey: number;
  autoRotate: boolean;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();

  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  useEffect(() => {
    const target = new Vector3(0, 0, 0);

    camera.position.set(...cameraPositions[view]);

    camera.lookAt(target);
    camera.updateProjectionMatrix();

    if (controlsRef.current) {
      controlsRef.current.target.copy(target);
      controlsRef.current.update();
    }
  }, [camera, view, resetKey]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan
      enableZoom
      enableRotate
      enableDamping={!reducedMotion}
      dampingFactor={0.08}
      autoRotate={autoRotate && !reducedMotion}
      autoRotateSpeed={0.8}
      minDistance={4}
      maxDistance={16}
      maxPolarAngle={Math.PI - 0.08}
      minPolarAngle={0.01}
    />
  );
}

function StudioEnvironment() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer
        intensity={3}
        color="#ffffff"
        position={[0, 5, -2]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[10, 6, 1]}
      />

      <Lightformer
        intensity={2}
        color="#ffffff"
        position={[-5, 1, 0]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[4, 8, 1]}
      />

      <Lightformer
        intensity={2.5}
        color="#e5efff"
        position={[5, 2, 3]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[5, 8, 1]}
      />

      <Lightformer
        intensity={1.2}
        color="#fff3e4"
        position={[0, 2, 7]}
        rotation={[0, Math.PI, 0]}
        scale={[6, 5, 1]}
      />
    </Environment>
  );
}

export default function ImplantScene(props: ImplantSceneProps) {
  return (
    <Canvas
      camera={{
        position: cameraPositions.perspective,
        fov: 38,
        near: 0.1,
        far: 100,
      }}
      dpr={[1, 1.75]}
      gl={{
        antialias: true,
        alpha: false,
      }}
      shadows
      onPointerMissed={props.onClearSelection}
      fallback={
        <div className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">
          WebGL is unavailable. Component information remains accessible in the inspection panel.
        </div>
      }
    >
      <color attach="background" args={['#f7f7f5']} />

      <ambientLight intensity={0.65} />

      <directionalLight position={[5, 8, 5]} intensity={2.2} />

      <directionalLight position={[-5, 3, -4]} intensity={1.2} color="#dce8ff" />

      <StudioEnvironment />

      <ImplantModel
        exploded={props.exploded}
        selected={props.selected}
        wireframe={props.wireframe}
        showMaterials={props.showMaterials}
        reducedMotion={props.reducedMotion}
        onSelect={props.onSelect}
      />

      {props.showGrid && (
        <Grid
          position={[0, -2.65, 0]}
          args={[10, 10]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#c8c8c4"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#a8a8a3"
          fadeDistance={14}
          fadeStrength={1.5}
        />
      )}

      <ContactShadows
        position={[0, -2.62, 0]}
        opacity={0.25}
        scale={12}
        blur={2.8}
        far={5}
        resolution={256}
        frames={Infinity}
      />

      <CameraController
        view={props.view}
        resetKey={props.resetKey}
        autoRotate={props.autoRotate}
        reducedMotion={props.reducedMotion}
      />
    </Canvas>
  );
}
