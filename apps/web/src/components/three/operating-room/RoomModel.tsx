import { Html } from '@react-three/drei';

import RoomArchitecture from './RoomArchitecture';
import SurgicalEquipment from './SurgicalEquipment';

import { roomZones, type ZoneId } from './room-data';

interface RoomModelProps {
  selected: ZoneId | null;
  showWalls: boolean;
  showFloorGrid: boolean;
  showHotspots: boolean;
  onSelect: (id: ZoneId) => void;
}

export default function RoomModel({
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
                background: selected === zone.id ? '#111111' : zone.color,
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
