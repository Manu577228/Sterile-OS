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

import RoomSignal from './RoomSignal';
import type { RoomSignals } from './room-intelligence';
import { Html } from '@react-three/drei';

import RoomArchitecture from './RoomArchitecture';
import SurgicalEquipment from './SurgicalEquipment';

import { roomZones, type ZoneId } from './room-data';

interface RoomModelProps {
  signals: RoomSignals;
  reducedMotion: boolean;
  selected: ZoneId | null;
  showWalls: boolean;
  showFloorGrid: boolean;
  showHotspots: boolean;
  onSelect: (id: ZoneId) => void;
}

export default function RoomModel({
  signals,
  reducedMotion,
  selected,
  showWalls,
  showFloorGrid,
  showHotspots,
  onSelect,
}: RoomModelProps) {
  return (
    <group>
      <RoomArchitecture showWalls={showWalls} showFloorGrid={showFloorGrid} />

      <SurgicalEquipment selected={selected} onSelect={onSelect} />

      {(['implants', 'nurse', 'documentation'] as const).map((id) => {
        const zone = roomZones.find((item) => item.id === id)!;

        return (
          <RoomSignal
            key={id}
            position={[zone.position[0], 0, zone.position[2]]}
            signal={signals[id]}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {showHotspots &&
        roomZones.map((zone) => (
          <Html key={zone.id} position={zone.position} center zIndexRange={[20, 0]}>
            <button
              type="button"
              title={zone.name}
              aria-label={`Inspect ${zone.name}`}
              aria-pressed={selected === zone.id}
              onClick={(event) => {
                event.stopPropagation();
                onSelect(zone.id);
              }}
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                border: '2px solid white',
                background:
                  selected === zone.id
                    ? '#111111'
                    : signals[zone.id].status === 'idle'
                      ? zone.color
                      : signals[zone.id].color,
                color: '#ffffff',
                boxShadow: '0 3px 12px #00000025',
                fontFamily: 'IBM Plex Mono, monospace',
                fontSize: 10,
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {zone.number}
            </button>
          </Html>
        ))}
    </group>
  );
}
