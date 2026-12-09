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

interface RoomArchitectureProps {
  showWalls: boolean;
  showFloorGrid: boolean;
}

export default function RoomArchitecture({ showWalls, showFloorGrid }: RoomArchitectureProps) {
  return (
    <group>
      {/* Architectural foundation */}

      <mesh position={[0, -0.2, 0]} receiveShadow>
        <boxGeometry args={[10, 0.4, 8]} />
        <meshStandardMaterial color="#bac4bf" roughness={0.8} />
      </mesh>

      {/* Floor surface */}

      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[9.9, 0.06, 7.9]} />
        <meshStandardMaterial color="#e5e8e2" roughness={0.75} />
      </mesh>

      {/* Floor tile divisions */}

      {showFloorGrid && (
        <group>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={`x-${i}`} position={[i - 4, 0.051, 0]}>
              <boxGeometry args={[0.012, 0.002, 7.9]} />
              <meshStandardMaterial color="#c5cec7" />
            </mesh>
          ))}

          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={`z-${i}`} position={[0, 0.051, i - 3]}>
              <boxGeometry args={[9.9, 0.002, 0.012]} />
              <meshStandardMaterial color="#c5cec7" />
            </mesh>
          ))}
        </group>
      )}

      {showWalls && (
        <group>
          {/* Back wall */}

          <mesh position={[0, 1.8, -3.95]} receiveShadow>
            <boxGeometry args={[10, 3.6, 0.16]} />
            <meshStandardMaterial color="#fafbf9" />
          </mesh>

          {/* Left wall */}

          <mesh position={[-4.95, 1.8, 0]} receiveShadow>
            <boxGeometry args={[0.16, 3.6, 8]} />
            <meshStandardMaterial color="#eef2ed" />
          </mesh>

          {/* Protective wall panels */}

          <mesh position={[0, 0.85, -3.84]}>
            <boxGeometry args={[9.7, 1.65, 0.08]} />
            <meshStandardMaterial color="#b6c9bd" />
          </mesh>

          <mesh position={[-4.84, 0.85, 0]}>
            <boxGeometry args={[0.08, 1.65, 7.8]} />
            <meshStandardMaterial color="#b6c9bd" />
          </mesh>

          {/* Wall trim */}

          <mesh position={[0, 1.72, -3.78]}>
            <boxGeometry args={[9.7, 0.09, 0.08]} />
            <meshStandardMaterial color="#a1adb5" metalness={0.4} roughness={0.4} />
          </mesh>

          {/* Door frame */}

          <mesh position={[3.25, 1.45, -3.76]}>
            <boxGeometry args={[2.3, 2.9, 0.12]} />
            <meshStandardMaterial color="#8e9f9b" />
          </mesh>

          {/* Sliding door */}

          {[-0.51, 0.51].map((offset) => (
            <group key={offset} position={[3.25 + offset, 1.42, -3.66]}>
              <mesh>
                <boxGeometry args={[0.98, 2.72, 0.08]} />
                <meshStandardMaterial color="#e4ebe7" />
              </mesh>

              <mesh position={[0, 0.43, 0.05]}>
                <boxGeometry args={[0.42, 0.66, 0.035]} />
                <meshStandardMaterial color="#9dbdc1" roughness={0.2} metalness={0.1} />
              </mesh>
            </group>
          ))}

          {/* Frosted architectural window */}

          <mesh position={[-1.2, 2.5, -3.81]}>
            <boxGeometry args={[3.1, 1.35, 0.1]} />
            <meshStandardMaterial color="#a8b7bd" />
          </mesh>

          {[-0.96, 0, 0.96].map((x) => (
            <mesh key={x} position={[-1.2 + x, 2.5, -3.74]}>
              <boxGeometry args={[0.88, 1.18, 0.05]} />
              <meshStandardMaterial color="#c7dce0" roughness={0.35} />
            </mesh>
          ))}

          {/* Overhead equipment rail */}

          <mesh position={[0, 3.85, -3.4]}>
            <boxGeometry args={[9.6, 0.22, 0.3]} />
            <meshStandardMaterial color="#e7ebe9" />
          </mesh>
        </group>
      )}
    </group>
  );
}
