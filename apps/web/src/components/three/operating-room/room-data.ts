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

export type ZoneId =
  'table' | 'lights' | 'monitor' | 'anesthesia' | 'implants' | 'nurse' | 'documentation';

export type RoomView = 'isometric' | 'front' | 'side' | 'top';

export interface RoomZone {
  id: ZoneId;
  number: string;
  name: string;
  category: string;
  description: string;
  color: string;
  position: [number, number, number];
}

export const roomZones: RoomZone[] = [
  {
    id: 'table',
    number: '01',
    name: 'Operating table',
    category: 'Surgical workspace',
    description: 'Central operating surface in the illustrative room environment.',
    color: '#34846b',
    position: [0, 1.8, 0],
  },
  {
    id: 'lights',
    number: '02',
    name: 'Surgical lighting',
    category: 'Room equipment',
    description: 'Overhead articulated lighting fixtures represented by procedural geometry.',
    color: '#d89b42',
    position: [0, 4.2, 0],
  },
  {
    id: 'monitor',
    number: '03',
    name: 'Monitoring station',
    category: 'Monitoring equipment',
    description:
      'Illustrative monitoring equipment. Display graphics are synthetic and are not patient measurements.',
    color: '#2457ff',
    position: [-3.3, 2.8, -2.3],
  },
  {
    id: 'anesthesia',
    number: '04',
    name: 'Anesthesia station',
    category: 'Room equipment',
    description:
      'Conceptual equipment station. This visualization does not simulate anesthesia delivery.',
    color: '#64748b',
    position: [2.9, 2.5, -2.5],
  },
  {
    id: 'implants',
    number: '05',
    name: 'Implant trolley',
    category: 'Implant intelligence',
    description:
      'Illustrative preparation zone associated with the implant documentation workflow.',
    color: '#2457ff',
    position: [-3.1, 1.6, 1.7],
  },
  {
    id: 'nurse',
    number: '06',
    name: 'Staff coordination',
    category: 'Team workflow',
    description: 'Conceptual coordination zone for simulated staff requests and acknowledgements.',
    color: '#34846b',
    position: [3.1, 0.9, 1.8],
  },
  {
    id: 'documentation',
    number: '07',
    name: 'Documentation station',
    category: 'Digital workspace',
    description: 'Represents the digital implant ledger and voice-first transaction workspace.',
    color: '#2457ff',
    position: [3.4, 2.3, 0],
  },
];

export const roomCameraPositions: Record<RoomView, [number, number, number]> = {
  isometric: [12, 11, 14],
  front: [0, 6, 18],
  side: [18, 6, 0],
  top: [0, 22, 0.01],
};
