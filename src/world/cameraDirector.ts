import * as THREE from 'three';

export interface DirectorBeat {
  startSec: number;
  endSec: number;
  label: string;
  position: THREE.Vector3;
  target: THREE.Vector3;
}

export const REEL_DURATION_SEC = 30;

/**
 * Upgraded 30-second Cinema Auto-Director (No Dialogue) featuring Shameer:
 * 0–4s:     Wide sweeping aerial entry showing FULL glowing Amethyst Spire crown, ocean, yachts & skyline
 * 4–8.5s:   Dramatic orbit around spotlighted waving Flag of Aureon
 * 8.5–13s:  Smooth glide into bright gleaming ◈ 1,000 Aureon Credit Currency Vault & spinning coin
 * 13–19.5s: Low-angle Hollywood push-in toward Shameer standing heroically beside hypercar & ZCLOUD DIGITECH HQ
 * 19.5–25s: Crane rise past glass curtain-wall towers to curved executive helicopter on rooftop helipad
 * 25–30s:   Majestic pull-back panorama framing entire glowing Sovereign Republic of Aureon coastline
 */
export const DIRECTOR_BEATS: DirectorBeat[] = [
  {
    startSec: 0,
    endSec: 4,
    label: 'Virex Bay · Amethyst Spire',
    position: new THREE.Vector3(6, 36, 98),
    target: new THREE.Vector3(0, 24, -10),
  },
  {
    startSec: 4,
    endSec: 8.5,
    label: 'Flag of Aureon',
    // Kept clearly in open north-east plaza air so spline NEVER cuts behind ZCloud HQ wall
    position: new THREE.Vector3(-4, 16, 10),
    target: new THREE.Vector3(-25, 16.5, 2),
  },
  {
    startSec: 8.5,
    endSec: 13,
    label: 'Currency Vault',
    position: new THREE.Vector3(18, 5.8, 17.5),
    target: new THREE.Vector3(18, 3.6, 1.5),
  },
  {
    startSec: 13,
    endSec: 19.5,
    label: 'Shameer × ZCloud Digitech',
    position: new THREE.Vector3(-12.6, 2.9, 39.2),
    target: new THREE.Vector3(-10.4, 3.1, 23.0),
  },
  {
    startSec: 19.5,
    endSec: 25,
    label: 'Executive Helipad',
    position: new THREE.Vector3(46, 31, 14),
    target: new THREE.Vector3(24, 22.8, -6),
  },
  {
    startSec: 25,
    endSec: 30,
    label: 'Sovereign Republic of Aureon',
    position: new THREE.Vector3(-44, 42, 110),
    target: new THREE.Vector3(0, 24, -10),
  },
];

const posCurve = new THREE.CatmullRomCurve3(
  DIRECTOR_BEATS.map((b) => b.position),
  false,
  'catmullrom',
  0.42
);
const targetCurve = new THREE.CatmullRomCurve3(
  DIRECTOR_BEATS.map((b) => b.target),
  false,
  'catmullrom',
  0.42
);

export function sampleDirectorCamera(
  elapsedSec: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3
): { progress: number; beatLabel: string; finished: boolean } {
  const clamped = Math.min(elapsedSec, REEL_DURATION_SEC);
  const t = clamped / REEL_DURATION_SEC;

  const eased = t < 0.04 ? t * (t / 0.04) : t;
  posCurve.getPointAt(Math.min(1, eased), outPos);
  targetCurve.getPointAt(Math.min(1, eased), outTarget);

  const beat =
    DIRECTOR_BEATS.find((b) => clamped >= b.startSec && clamped < b.endSec) ??
    DIRECTOR_BEATS[DIRECTOR_BEATS.length - 1];

  return {
    progress: t,
    beatLabel: beat.label,
    finished: elapsedSec >= REEL_DURATION_SEC,
  };
}
