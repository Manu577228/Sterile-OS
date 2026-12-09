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

import { Shape, ExtrudeGeometry } from 'three';

export function createFemoralCondyle() {
  const shape = new Shape();

  shape.moveTo(-0.96, 0.64);

  shape.bezierCurveTo(-1.34, 0.44, -1.32, -0.42, -0.84, -0.72);

  shape.bezierCurveTo(-0.36, -1.02, 0.45, -0.92, 0.87, -0.54);

  shape.bezierCurveTo(1.24, -0.18, 1.12, 0.42, 0.74, 0.72);

  shape.lineTo(0.43, 0.47);

  shape.bezierCurveTo(0.72, 0.17, 0.78, -0.12, 0.49, -0.34);

  shape.bezierCurveTo(0.15, -0.59, -0.4, -0.57, -0.68, -0.3);

  shape.bezierCurveTo(-0.95, -0.04, -0.93, 0.23, -0.68, 0.4);

  shape.closePath();

  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.54,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.075,
    bevelSegments: 6,
    curveSegments: 40,
    steps: 1,
  });

  geometry.translate(0, 0, -0.27);
  geometry.rotateY(Math.PI / 2);
  geometry.computeVertexNormals();

  return geometry;
}

export function createTibialOutline() {
  const shape = new Shape();

  shape.moveTo(0, -0.82);

  shape.bezierCurveTo(0.52, -1.12, 1.22, -0.93, 1.34, -0.32);

  shape.bezierCurveTo(1.55, 0.45, 0.9, 1.06, 0.35, 0.86);

  shape.quadraticCurveTo(0, 0.52, -0.35, 0.86);

  shape.bezierCurveTo(-0.9, 1.06, -1.55, 0.45, -1.34, -0.32);

  shape.bezierCurveTo(-1.22, -0.93, -0.52, -1.12, 0, -0.82);

  shape.closePath();

  return shape;
}

export function createTibialSurface(depth: number, scale = 1) {
  const geometry = new ExtrudeGeometry(createTibialOutline(), {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.055,
    bevelSegments: 5,
    curveSegments: 40,
    steps: 1,
  });

  geometry.translate(0, 0, -depth / 2);
  geometry.rotateX(-Math.PI / 2);
  geometry.scale(scale, 1, scale);
  geometry.computeVertexNormals();

  return geometry;
}
