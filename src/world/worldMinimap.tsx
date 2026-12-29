import { MEGA_DISTRICTS } from './megaCityLayout';
import type { LandmarkId } from './types';

interface WorldMinimapProps {
  playerPos: { x: number; z: number };
  driving: boolean;
  onJumpDistrict: (id: LandmarkId) => void;
}

const DISTRICT_TO_PRESET: Record<string, LandmarkId> = {
  downtown: 'overview',
  estate: 'estate',
  beach: 'beach_nightlife',
  marina: 'marina',
  residential: 'residential',
  financial: 'financial',
  commercial: 'commercial',
  industrial: 'industrial',
  park: 'park',
  airport: 'airport',
};

/**
 * Compact interactive 2D Mega City Radar Minimap showing all 10 districts,
 * connected arterial highways, and live Shameer/Hypercar position.
 */
export function WorldMinimap({ playerPos, driving, onJumpDistrict }: WorldMinimapProps) {
  // Map world bounds [-220..235] x [-165..140] -> SVG [0..160] x [0..112]
  const toX = (wx: number) => ((wx + 220) / 455) * 160;
  const toY = (wz: number) => ((wz + 165) / 305) * 112;

  return (
    <div className="hidden sm:block fixed bottom-20 left-3 z-20 w-[176px] rounded-2xl bg-[#060b14]/84 backdrop-blur-xl border border-amber-400/30 p-2 shadow-2xl">
      <div className="flex items-center justify-between px-1 pb-1 text-[9px] uppercase tracking-widest text-amber-300 font-bold">
        <span>Aureon Map</span>
        <span className="text-cyan-300">{driving ? 'DRIVING' : 'ON FOOT'}</span>
      </div>
      <svg viewBox="0 0 160 112" className="w-full h-auto rounded-lg bg-[#071f33]">
        {/* Connected Peninsula Landmass */}
        <rect
          x={toX(-217)}
          y={toY(-177)}
          width={((450 / 455) * 160)}
          height={((290 / 305) * 112)}
          rx="4"
          fill="#1b2434"
        />
        {/* Golden Beach */}
        <rect
          x={toX(-125)}
          y={toY(92)}
          width={(118 / 455) * 160}
          height={(44 / 305) * 112}
          rx="3"
          fill="#b8986b"
          opacity="0.7"
        />
        {/* Arterial Highways */}
        <line x1={toX(-200)} y1={toY(74)} x2={toX(218)} y2={toY(74)} stroke="#374151" strokeWidth="2" />
        <line x1={toX(-150)} y1={toY(-22)} x2={toX(160)} y2={toY(-22)} stroke="#374151" strokeWidth="1.6" />
        <line x1={toX(-150)} y1={toY(-110)} x2={toX(160)} y2={toY(-110)} stroke="#374151" strokeWidth="1.5" />
        <line x1={toX(-192)} y1={toY(-150)} x2={toX(-192)} y2={toY(74)} stroke="#374151" strokeWidth="1.6" />
        <line x1={toX(212)} y1={toY(-150)} x2={toX(212)} y2={toY(74)} stroke="#374151" strokeWidth="1.6" />

        {/* 10 Clickable District Nodes */}
        {MEGA_DISTRICTS.map((d) => {
          const preset = DISTRICT_TO_PRESET[d.id];
          return (
            <circle
              key={d.id}
              cx={toX(d.center[0])}
              cy={toY(d.center[1])}
              r={d.id === 'downtown' ? 4.2 : 3.1}
              fill={d.color}
              opacity="0.92"
              className="cursor-pointer hover:opacity-100"
              onClick={() => preset && onJumpDistrict(preset)}
            >
              <title>{d.name}</title>
            </circle>
          );
        })}

        {/* Live Shameer / Hypercar Dot */}
        <circle
          cx={toX(playerPos.x)}
          cy={toY(playerPos.z)}
          r={driving ? 4.0 : 3.2}
          fill={driving ? '#22d3ee' : '#f8fafc'}
          stroke="#d4af37"
          strokeWidth="1.4"
        />
      </svg>
    </div>
  );
}
