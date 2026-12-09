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

export type BoneId = 'femur' | 'tibia' | 'fibula' | 'patella';

export type AnatomyMode = 'anatomy' | 'implant' | 'combined' | 'xray';

export interface BoneInfo {
  id: BoneId;
  name: string;
  label: string;
  description: string;
  color: string;
}

export const bones: BoneInfo[] = [
  {
    id: 'femur',
    name: 'Femur',
    label: 'Upper leg',
    description: 'The thigh bone. Its distal end forms the upper portion of the knee joint.',
    color: '#e5d9bf',
  },
  {
    id: 'tibia',
    name: 'Tibia',
    label: 'Lower leg',
    description: 'The larger lower-leg bone, forming the lower articulating portion of the knee.',
    color: '#ddd0b5',
  },
  {
    id: 'fibula',
    name: 'Fibula',
    label: 'Lateral lower leg',
    description: 'The slender bone located alongside the tibia.',
    color: '#cec1a5',
  },
  {
    id: 'patella',
    name: 'Patella',
    label: 'Kneecap',
    description: 'A small bone located anterior to the knee joint.',
    color: '#eee4cf',
  },
];

export const initialVisibility: Record<BoneId, boolean> = {
  femur: true,
  tibia: true,
  fibula: true,
  patella: true,
};
