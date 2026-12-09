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

export type ComponentId = 'femoral' | 'insert' | 'tibial';

export type CameraView = 'perspective' | 'front' | 'side' | 'top';

export interface ImplantComponent {
  id: ComponentId;
  name: string;
  reference: string;
  material: string;
  description: string;
  function: string;
  color: string;
  metalness: number;
  roughness: number;
}

export const implantComponents: ImplantComponent[] = [
  {
    id: 'femoral',
    name: 'Femoral component',
    reference: 'ST-FEM-001',
    material: 'Illustrative metallic alloy',
    description: 'Curved metallic component representing the distal femoral articulation.',
    function: 'Represents the upper articulating surface of the implant assembly.',
    color: '#b7c3ce',
    metalness: 0.92,
    roughness: 0.2,
  },
  {
    id: 'insert',
    name: 'Polyethylene insert',
    reference: 'ST-INS-002',
    material: 'Illustrative polyethylene',
    description: 'Polymer bearing positioned between the metallic components.',
    function: 'Represents the intermediate bearing surface.',
    color: '#e9e4d5',
    metalness: 0,
    roughness: 0.42,
  },
  {
    id: 'tibial',
    name: 'Tibial baseplate',
    reference: 'ST-TIB-003',
    material: 'Illustrative metallic alloy',
    description: 'Lower metallic platform with a central fixation stem.',
    function: 'Represents the supporting base of the implant assembly.',
    color: '#929fab',
    metalness: 0.85,
    roughness: 0.28,
  },
];

export const cameraPositions: Record<CameraView, [number, number, number]> = {
  perspective: [6, 4, 7],
  front: [0, 0, 9],
  side: [9, 0, 0],
  top: [0, 9, 0.01],
};
