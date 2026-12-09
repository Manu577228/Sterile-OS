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
import { Group, MathUtils } from 'three';

import BoneModel from './BoneModel';
import ImplantModel from '../implant/ImplantModel';

import type { AnatomyMode, BoneId } from './anatomy-data';

import type { ComponentId } from '../implant/implant-data';

interface KneeModelProps {
  mode: AnatomyMode;
  visibility: Record<BoneId, boolean>;
  selected: BoneId | null;
  selectedImplant: ComponentId | null;
  opacity: number;
  flexion: number;
  wireframe: boolean;
  reducedMotion: boolean;
  onSelect: (id: BoneId) => void;
  onSelectImplant: (id: ComponentId) => void;
}

export default function KneeModel({
  mode,
  visibility,
  selected,
  selectedImplant,
  opacity,
  flexion,
  wireframe,
  reducedMotion,
  onSelect,
  onSelectImplant,
}: KneeModelProps) {
  const lowerRef = useRef<Group>(null);

  const showBones = mode !== 'implant';
  const showImplant = mode !== 'anatomy';

  const boneOpacity = mode === 'xray' ? Math.min(opacity, 0.28) : opacity;

  useFrame((_, delta) => {
    if (!lowerRef.current) return;

    const target = mode === 'anatomy' ? MathUtils.degToRad(flexion) : 0;

    lowerRef.current.rotation.x = reducedMotion
      ? target
      : MathUtils.damp(lowerRef.current.rotation.x, target, 7, delta);
  });

  function bone(id: BoneId) {
    return (
      <BoneModel
        id={id}
        selected={selected === id}
        opacity={boneOpacity}
        wireframe={wireframe}
        onSelect={onSelect}
      />
    );
  }

  const combined = mode === 'combined' || mode === 'xray';

  return (
    <group>
      {showBones && (
        <>
          {visibility.femur && (
            <group position={[0, combined ? 1.3 : 0.45, 0]}>{bone('femur')}</group>
          )}

          <group ref={lowerRef}>
            {visibility.tibia && (
              <group position={[0, combined ? -3.05 : -2.57, 0]}>{bone('tibia')}</group>
            )}

            {visibility.fibula && (
              <group position={[0.96, combined ? -3.05 : -2.57, -0.12]}>{bone('fibula')}</group>
            )}
          </group>

          {visibility.patella && (
            <group position={[0, combined ? 0.7 : 0.2, 0.86]}>{bone('patella')}</group>
          )}
        </>
      )}

      {showImplant && (
        <group scale={0.85}>
          <ImplantModel
            exploded={0}
            selected={selectedImplant}
            wireframe={wireframe}
            showMaterials
            reducedMotion={reducedMotion}
            onSelect={onSelectImplant}
          />
        </group>
      )}
    </group>
  );
}
