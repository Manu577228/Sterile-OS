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

import { useMemo } from 'react';
import { Vector2 } from 'three';

import { bones, type BoneId } from './anatomy-data';

interface BoneModelProps {
  id: BoneId;
  selected: boolean;
  opacity: number;
  wireframe: boolean;
  onSelect: (id: BoneId) => void;
}

const profiles: Record<BoneId, number[][]> = {
  femur: [
    [0, 0],
    [0.52, 0.04],
    [0.63, 0.22],
    [0.51, 0.48],
    [0.38, 0.85],
    [0.3, 1.25],
    [0.28, 1.7],
    [0.3, 2.15],
    [0.36, 2.45],
    [0.29, 2.55],
    [0, 2.55],
  ],
  tibia: [
    [0, 0],
    [0.34, 0.02],
    [0.29, 0.3],
    [0.26, 0.75],
    [0.3, 1.25],
    [0.4, 1.65],
    [0.65, 1.95],
    [0.72, 2.18],
    [0.55, 2.32],
    [0, 2.32],
  ],
  fibula: [
    [0, 0],
    [0.18, 0.08],
    [0.12, 0.42],
    [0.1, 0.9],
    [0.12, 1.45],
    [0.18, 1.85],
    [0.22, 2.02],
    [0.12, 2.15],
    [0, 2.15],
  ],
  patella: [],
};

export default function BoneModel({ id, selected, opacity, wireframe, onSelect }: BoneModelProps) {
  const info = bones.find((bone) => bone.id === id)!;

  const points = useMemo(() => profiles[id].map(([x, y]) => new Vector2(x, y)), [id]);

  function material() {
    return (
      <meshStandardMaterial
        color={selected ? '#2457ff' : info.color}
        roughness={0.58}
        metalness={0.02}
        transparent={opacity < 1}
        opacity={opacity}
        depthWrite={opacity >= 1}
        wireframe={wireframe}
        emissive={selected ? '#2457ff' : '#000000'}
        emissiveIntensity={selected ? 0.12 : 0}
      />
    );
  }

  return (
    <group
      onClick={(event) => {
        event.stopPropagation();
        onSelect(id);
      }}
    >
      {id !== 'patella' && (
        <mesh castShadow receiveShadow>
          <latheGeometry args={[points, 64]} />
          {material()}
        </mesh>
      )}

      {id === 'femur' && (
        <>
          {[-0.43, 0.43].map((x) => (
            <mesh key={x} position={[x, 0.16, 0]} scale={[0.55, 0.48, 0.7]} castShadow>
              <sphereGeometry args={[1, 48, 32]} />
              {material()}
            </mesh>
          ))}
        </>
      )}

      {id === 'tibia' && (
        <>
          {[-0.42, 0.42].map((x) => (
            <mesh key={x} position={[x, 2.12, 0]} scale={[0.57, 0.26, 0.66]} castShadow>
              <sphereGeometry args={[1, 48, 32]} />
              {material()}
            </mesh>
          ))}
        </>
      )}

      {id === 'fibula' && (
        <mesh position={[0, 2, 0]} scale={[0.24, 0.27, 0.23]}>
          <sphereGeometry args={[1, 32, 24]} />
          {material()}
        </mesh>
      )}

      {id === 'patella' && (
        <mesh scale={[0.4, 0.49, 0.23]} rotation={[0.15, 0, 0]} castShadow>
          <sphereGeometry args={[1, 48, 32]} />
          {material()}
        </mesh>
      )}
    </group>
  );
}
