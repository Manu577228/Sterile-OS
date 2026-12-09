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

import { useEffect, useMemo, useRef } from 'react';

import { useFrame } from '@react-three/fiber';

import { Group, MathUtils } from 'three';

import { implantComponents, type ComponentId } from './implant-data';

import { createFemoralCondyle, createTibialSurface } from './implant-geometry';

interface ImplantModelProps {
  exploded: number;
  selected: ComponentId | null;
  wireframe: boolean;
  showMaterials: boolean;
  reducedMotion: boolean;
  onSelect: (id: ComponentId) => void;
}

export default function ImplantModel({
  exploded,
  selected,
  wireframe,
  showMaterials,
  reducedMotion,
  onSelect,
}: ImplantModelProps) {
  const femoralRef = useRef<Group>(null);
  const insertRef = useRef<Group>(null);
  const tibialRef = useRef<Group>(null);

  const geometries = useMemo(
    () => ({
      condyle: createFemoralCondyle(),
      insert: createTibialSurface(0.24, 0.96),
      tibial: createTibialSurface(0.16),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((geometry) => geometry.dispose());
    };
  }, [geometries]);

  useFrame((_, delta) => {
    const targets = [
      {
        ref: femoralRef,
        y: 1.03 + exploded * 1.05,
      },
      {
        ref: insertRef,
        y: 0.02,
      },
      {
        ref: tibialRef,
        y: -0.27 - exploded * 1.05,
      },
    ];

    for (const { ref, y } of targets) {
      if (!ref.current) continue;

      ref.current.position.y = reducedMotion
        ? y
        : MathUtils.damp(ref.current.position.y, y, 7, delta);
    }
  });

  function material(id: ComponentId) {
    const part = implantComponents.find((item) => item.id === id)!;

    const highlighted = selected === id;

    return (
      <meshStandardMaterial
        color={highlighted ? '#2457ff' : showMaterials ? part.color : '#bfc4c9'}
        metalness={showMaterials ? part.metalness : 0}
        roughness={highlighted ? 0.34 : part.roughness}
        emissive={highlighted ? '#2457ff' : '#000000'}
        emissiveIntensity={highlighted ? 0.12 : 0}
        wireframe={wireframe}
        envMapIntensity={1.3}
      />
    );
  }

  return (
    <group position={[0, 0.1, 0]}>
      {/* Femoral component */}

      <group
        ref={femoralRef}
        position={[0, 1.03, 0]}
        onClick={(event) => {
          event.stopPropagation();
          onSelect('femoral');
        }}
      >
        <mesh geometry={geometries.condyle} position={[-0.66, 0, 0]} castShadow>
          {material('femoral')}
        </mesh>

        <mesh geometry={geometries.condyle} position={[0.66, 0, 0]} castShadow>
          {material('femoral')}
        </mesh>

        <mesh position={[0, 0.47, 0.62]}>
          <boxGeometry args={[1.35, 0.26, 0.38]} />
          {material('femoral')}
        </mesh>
      </group>

      {/* Polyethylene insert */}

      <group
        ref={insertRef}
        onClick={(event) => {
          event.stopPropagation();
          onSelect('insert');
        }}
      >
        <mesh geometry={geometries.insert}>{material('insert')}</mesh>

        {[-0.66, 0.66].map((x) => (
          <mesh key={x} position={[x, 0.12, 0]} scale={[0.58, 0.09, 0.73]}>
            <sphereGeometry args={[1, 32, 24]} />
            {material('insert')}
          </mesh>
        ))}
      </group>

      {/* Tibial baseplate */}

      <group
        ref={tibialRef}
        position={[0, -0.27, 0]}
        onClick={(event) => {
          event.stopPropagation();
          onSelect('tibial');
        }}
      >
        <mesh geometry={geometries.tibial}>{material('tibial')}</mesh>

        <mesh position={[0, -0.55, 0]}>
          <cylinderGeometry args={[0.34, 0.23, 0.98, 48]} />
          {material('tibial')}
        </mesh>

        {[-1, 1].map((direction) => (
          <mesh
            key={direction}
            position={[direction * 0.28, -0.37, 0]}
            rotation={[0, 0, direction * -0.3]}
          >
            <boxGeometry args={[0.13, 0.48, 0.58]} />
            {material('tibial')}
          </mesh>
        ))}
      </group>
    </group>
  );
}
