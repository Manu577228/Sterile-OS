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
import { OrbitControls } from '@react-three/drei';
export default function Scene() {
  return (
    <div style={{ height: 260 }}>
      <Canvas
        camera={{ position: [4, 3, 5], fov: 40 }}
        fallback={<p>WebGL unavailable — use the ledger for component information.</p>}
      >
        <ambientLight intensity={1.6} />
        <directionalLight position={[4, 5, 3]} intensity={2} />
        <mesh position={[0, 1, 0]}>
          <capsuleGeometry args={[0.55, 1, 12, 24]} />
          <meshStandardMaterial color="#dfd6c5" />
        </mesh>
        <mesh position={[0, -1, 0]}>
          <capsuleGeometry args={[0.48, 1, 12, 24]} />
          <meshStandardMaterial color="#dfd6c5" />
        </mesh>
        <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.55, 0.16, 16, 48]} />
          <meshStandardMaterial color="#2457ff" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.27, 0]}>
          <cylinderGeometry args={[0.66, 0.66, 0.12, 40]} />
          <meshStandardMaterial color="#9ca3af" />
        </mesh>
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
