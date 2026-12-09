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

import type { ReactNode } from 'react';

import { RoundedBox } from '@react-three/drei';

import type { ZoneId } from './room-data';

type Point = [number, number, number];

interface SolidProps {
  position?: Point;
  size: Point;
  color: string;
  metalness?: number;
  roughness?: number;
  radius?: number;
}

function Solid({
  position = [0, 0, 0],
  size,
  color,
  metalness = 0.05,
  roughness = 0.5,
  radius = 0.04,
}: SolidProps) {
  return (
    <RoundedBox
      position={position}
      args={size}
      radius={Math.min(radius, ...size.map((n) => n / 3))}
      smoothness={3}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </RoundedBox>
  );
}

function MetalRod({
  position,
  height,
  radius = 0.06,
}: {
  position: Point;
  height: number;
  radius?: number;
}) {
  return (
    <mesh position={position} castShadow>
      <cylinderGeometry args={[radius, radius, height, 20]} />
      <meshStandardMaterial color="#a8b3ba" metalness={0.65} roughness={0.3} />
    </mesh>
  );
}

function Wheel({ position }: { position: Point }) {
  return (
    <mesh position={position} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.11, 0.11, 0.08, 20]} />
      <meshStandardMaterial color="#43494c" />
    </mesh>
  );
}

interface ZoneProps {
  id: ZoneId;
  selected: ZoneId | null;
  onSelect: (id: ZoneId) => void;
  position?: Point;
  children: ReactNode;
}

function EquipmentZone({ id, selected, onSelect, position = [0, 0, 0], children }: ZoneProps) {
  return (
    <group
      position={position}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(id);
      }}
    >
      {children}

      {selected === id && (
        <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.85, 0.9, 64]} />
          <meshBasicMaterial color="#2457ff" transparent opacity={0.8} />
        </mesh>
      )}
    </group>
  );
}

interface EquipmentProps {
  selected: ZoneId | null;
  onSelect: (id: ZoneId) => void;
}

export default function SurgicalEquipment({ selected, onSelect }: EquipmentProps) {
  return (
    <group>
      {/* 01 — Operating table */}

      <EquipmentZone id="table" selected={selected} onSelect={onSelect}>
        <Solid
          position={[0, 0.18, 0]}
          size={[1.25, 0.25, 1.9]}
          color="#c2cbd0"
          metalness={0.35}
          radius={0.09}
        />

        <Solid position={[0, 0.74, 0]} size={[0.65, 0.95, 0.7]} color="#cbd4d7" metalness={0.3} />

        <Solid position={[0, 1.25, 0]} size={[1.25, 0.16, 3.4]} color="#b8c3c9" metalness={0.45} />

        {[-1.13, 0, 1.13].map((z, index) => (
          <Solid
            key={z}
            position={[0, 1.42, z]}
            size={[index === 0 ? 1.0 : 1.18, 0.22, 1.08]}
            color="#67988a"
            radius={0.1}
          />
        ))}

        {[-0.69, 0.69].map((x) => (
          <Solid
            key={x}
            position={[x, 1.22, 0.15]}
            size={[0.08, 0.09, 2.3]}
            color="#9caab3"
            metalness={0.65}
          />
        ))}
      </EquipmentZone>

      {/* 02 — Surgical lights */}

      <EquipmentZone id="lights" selected={selected} onSelect={onSelect}>
        <group position={[0, 4.8, -0.45]}>
          <mesh>
            <cylinderGeometry args={[0.42, 0.42, 0.16, 32]} />
            <meshStandardMaterial color="#d5dcdf" />
          </mesh>

          <MetalRod position={[0, -0.4, 0]} height={0.7} radius={0.1} />

          {[-1, 1].map((direction) => (
            <group key={direction}>
              <Solid
                position={[direction * 0.8, -0.7, 0]}
                size={[1.6, 0.13, 0.16]}
                color="#e1e6e8"
                metalness={0.2}
              />

              <group position={[direction * 1.5, -1.13, 0.3]}>
                <MetalRod position={[0, 0.2, 0]} height={0.5} />

                <mesh>
                  <cylinderGeometry args={[0.7, 0.64, 0.2, 48]} />
                  <meshStandardMaterial color="#f2f4f5" />
                </mesh>

                <mesh position={[0, -0.12, 0]}>
                  <cylinderGeometry args={[0.56, 0.56, 0.06, 48]} />
                  <meshStandardMaterial
                    color="#f5f1d8"
                    emissive="#fff1bf"
                    emissiveIntensity={0.45}
                  />
                </mesh>

                {Array.from({ length: 7 }, (_, i) => {
                  const angle = (i * Math.PI * 2) / 7;

                  return (
                    <mesh
                      key={i}
                      position={[Math.cos(angle) * 0.35, -0.16, Math.sin(angle) * 0.35]}
                    >
                      <sphereGeometry args={[0.095, 16, 12]} />
                      <meshStandardMaterial
                        color="#ffffff"
                        emissive="#fff4cc"
                        emissiveIntensity={0.7}
                      />
                    </mesh>
                  );
                })}

                <MetalRod position={[0, -0.24, 0]} height={0.22} radius={0.06} />
              </group>
            </group>
          ))}
        </group>
      </EquipmentZone>

      {/* 03 — Monitoring station */}

      <EquipmentZone
        id="monitor"
        selected={selected}
        onSelect={onSelect}
        position={[-3.3, 0, -2.3]}
      >
        <Solid position={[0, 0.2, 0]} size={[1.05, 0.22, 0.8]} color="#bdc8ce" />

        <MetalRod position={[0, 1.15, 0]} height={1.9} radius={0.085} />

        <Solid position={[0, 2.2, 0]} size={[1.5, 0.95, 0.15]} color="#e5e9eb" radius={0.08} />

        <Solid position={[0, 2.2, 0.09]} size={[1.32, 0.77, 0.04]} color="#263a42" />

        {/* Abstract synthetic display graphics */}

        {[0, 1, 2].map((row) => (
          <group key={row} position={[-0.5, 2.45 - row * 0.22, 0.12]}>
            {Array.from({ length: 11 }, (_, i) => (
              <mesh key={i} position={[i * 0.075, 0, 0]}>
                <boxGeometry
                  args={[0.035, 0.035 + Math.abs(Math.sin(i * 1.7 + row)) * 0.11, 0.01]}
                />
                <meshBasicMaterial color={row === 1 ? '#6eb8ed' : '#87c7a0'} />
              </mesh>
            ))}
          </group>
        ))}

        {[-0.4, 0.4].map((x) => (
          <Wheel key={x} position={[x, 0.11, 0.3]} />
        ))}
      </EquipmentZone>

      {/* 04 — Anesthesia equipment */}

      <EquipmentZone
        id="anesthesia"
        selected={selected}
        onSelect={onSelect}
        position={[2.9, 0, -2.5]}
      >
        <Solid position={[0, 0.75, 0]} size={[1.45, 1.3, 0.95]} color="#e8ecec" radius={0.08} />

        <Solid position={[0, 1.46, 0]} size={[1.6, 0.12, 1.05]} color="#b4c4c9" />

        {[0.45, 0.82, 1.18].map((y) => (
          <group key={y}>
            <Solid position={[0, y, 0.49]} size={[1.28, 0.28, 0.06]} color="#cfdadb" />

            <Solid
              position={[0, y, 0.54]}
              size={[0.42, 0.05, 0.05]}
              color="#8f9fa5"
              metalness={0.4}
            />
          </group>
        ))}

        <Solid position={[0, 1.95, -0.3]} size={[1.1, 0.75, 0.17]} color="#dce3e6" />

        <Solid position={[0, 1.95, -0.2]} size={[0.92, 0.56, 0.035]} color="#334b55" />

        {[-0.43, -0.15, 0.13, 0.41].map((x) => (
          <mesh key={x} position={[x, 1.5, 0.34]}>
            <cylinderGeometry args={[0.07, 0.07, 0.055, 20]} />
            <meshStandardMaterial color="#607b86" />
          </mesh>
        ))}

        {[-0.6, 0.6].map((x) => (
          <Wheel key={x} position={[x, 0.11, 0.4]} />
        ))}
      </EquipmentZone>

      {/* 05 — Implant preparation trolley */}

      <EquipmentZone
        id="implants"
        selected={selected}
        onSelect={onSelect}
        position={[-3.1, 0, 1.7]}
      >
        {[0.28, 1.25].map((y) => (
          <Solid
            key={y}
            position={[0, y, 0]}
            size={[1.7, 0.1, 0.95]}
            color="#b7c4cc"
            metalness={0.6}
          />
        ))}

        {[-0.72, 0.72].flatMap((x) =>
          [-0.36, 0.36].map((z) => (
            <group key={`${x}-${z}`}>
              <MetalRod position={[x, 0.76, z]} height={1.05} radius={0.045} />

              <Wheel position={[x, 0.11, z]} />
            </group>
          )),
        )}

        <Solid position={[0, 1.34, 0]} size={[1.45, 0.08, 0.78]} color="#81a9a0" />

        {/* Illustrative implant packages */}

        {[-0.45, 0, 0.45].map((x, index) => (
          <group key={x} position={[x, 1.48, 0]}>
            <Solid size={[0.37, 0.21, 0.52]} color="#f7f7f3" />

            <Solid
              position={[0, 0.11, 0]}
              size={[0.31, 0.012, 0.1]}
              color={index === 1 ? '#34846b' : '#2457ff'}
            />
          </group>
        ))}
      </EquipmentZone>

      {/* 06 — Staff coordination zone */}

      <EquipmentZone id="nurse" selected={selected} onSelect={onSelect} position={[3.1, 0, 1.8]}>
        <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.95, 64]} />
          <meshStandardMaterial color="#a9c4b4" transparent opacity={0.55} />
        </mesh>

        {/* Abstract staff representation */}

        <mesh position={[0, 1.58, 0]}>
          <sphereGeometry args={[0.21, 24, 20]} />
          <meshStandardMaterial color="#d9c5ad" />
        </mesh>

        <mesh position={[0, 1.07, 0]}>
          <capsuleGeometry args={[0.29, 0.45, 12, 24]} />
          <meshStandardMaterial color="#699f95" />
        </mesh>

        {[-0.15, 0.15].map((x) => (
          <Solid key={x} position={[x, 0.36, 0]} size={[0.22, 0.62, 0.24]} color="#557f77" />
        ))}

        {[-0.34, 0.34].map((x) => (
          <mesh position={[x, 1.0, 0]} key={x}>
            <capsuleGeometry args={[0.095, 0.38, 8, 16]} />
            <meshStandardMaterial color="#699f95" />
          </mesh>
        ))}
      </EquipmentZone>

      {/* 07 — Documentation station */}

      <EquipmentZone
        id="documentation"
        selected={selected}
        onSelect={onSelect}
        position={[3.4, 0, 0]}
      >
        <Solid position={[0, 0.15, 0]} size={[1.25, 0.18, 0.75]} color="#b8c3c7" />

        <MetalRod position={[0, 0.85, 0]} height={1.3} radius={0.085} />

        <Solid position={[0, 1.48, 0]} size={[1.4, 0.12, 0.8]} color="#d8e1e2" />

        <Solid position={[0, 1.98, -0.22]} size={[1.15, 0.7, 0.12]} color="#c9d3d8" />

        <Solid position={[0, 1.98, -0.14]} size={[1.02, 0.57, 0.035]} color="#f0f4f8" />

        {[0.18, 0.08, -0.02, -0.12].map((y, index) => (
          <Solid
            key={y}
            position={[-0.08, 1.98 + y, -0.11]}
            size={[0.63 - index * 0.06, 0.035, 0.012]}
            color={index === 0 ? '#2457ff' : '#abbcc9'}
            radius={0.005}
          />
        ))}

        <Solid position={[0, 1.57, 0.2]} size={[0.85, 0.04, 0.28]} color="#a5b4bd" />
      </EquipmentZone>
    </group>
  );
}
