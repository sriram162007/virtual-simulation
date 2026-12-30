import type * as THREE from 'three';

export type LightingMood = 'daylight' | 'golden' | 'twilight' | 'night';

export type LandmarkId =
  | 'overview'
  | 'shameer'
  | 'spire'
  | 'zcloud'
  | 'flag'
  | 'currency'
  | 'club'
  | 'pool'
  | 'beach'
  | 'marina'
  | 'helipad'
  | 'estate'
  | 'airport'
  | 'park'
  | 'financial'
  | 'commercial'
  | 'residential'
  | 'industrial'
  | 'beach_nightlife';

export interface CameraPreset {
  id: LandmarkId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const LANDMARK_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Virex Bay',
    // Reference-photo coastal framing: full Amethyst Spire floating crystal + ocean horizon + monorail + HQ + Vault
    position: [6, 36, 98],
    target: [0, 24, -10],
  },
  {
    id: 'shameer',
    label: 'Shameer',
    // Shows Shameer full-height, hypercar & ZCLOUD DIGITECH sign clearly below toolbar
    position: [-12.6, 2.9, 39.2],
    target: [-10.4, 3.1, 23.0],
  },
  {
    id: 'spire',
    label: 'Amethyst Spire',
    position: [48, 38, 76],
    target: [0, 30, -12],
  },
  {
    id: 'flag',
    label: 'Flag Plaza',
    // Clear open air, stepped back so entire waving flag fits comfortably
    position: [-5, 14, 15],
    target: [-24, 16.5, 2],
  },
  {
    id: 'currency',
    label: 'Currency Vault',
    // Straight-on view between the open front colonnade pillars (zero pillar obstruction)
    position: [18, 5.2, 16.5],
    target: [18, 3.6, 1.5],
  },
  {
    id: 'club',
    label: 'Rooftop Club',
    position: [-14, 17, -4],
    target: [-28, 10.5, -20],
  },
  {
    id: 'pool',
    label: 'Infinity Pool',
    position: [34, 10, 40],
    target: [22, 1.5, 26],
  },
  {
    id: 'beach',
    label: 'Private Beach',
    position: [-64, 22, 162],
    target: [-64, 3.2, 112],
  },
  {
    id: 'zcloud',
    label: 'ZCloud HQ',
    position: [-2, 16, 62],
    target: [-10, 14, 18],
  },
  {
    id: 'marina',
    label: 'Marina',
    position: [76, 20, 148],
    target: [46, 2.5, 114],
  },
  {
    id: 'helipad',
    label: 'Helipad',
    position: [46, 30, 11],
    target: [28, 22.8, -6],
  },
  {
    id: 'estate',
    label: 'Private Estate',
    position: [-98, 20, 88],
    target: [-142, 5, 42],
  },
  {
    id: 'beach_nightlife',
    label: 'Beach & Pub',
    position: [-20, 14, 142],
    target: [-56, 3.5, 108],
  },
  {
    id: 'park',
    label: 'Central Park',
    position: [62, 22, 84],
    target: [16, 2, 46],
  },
  {
    id: 'financial',
    label: 'Financial',
    position: [168, 44, -8],
    target: [108, 16, -68],
  },
  {
    id: 'commercial',
    label: 'Commercial',
    position: [-138, 34, -8],
    target: [-92, 10, -62],
  },
  {
    id: 'residential',
    label: 'Residential',
    position: [-210, 42, -26],
    target: [-150, 10, -90],
  },
  {
    id: 'industrial',
    label: 'Industrial',
    position: [232, 38, -62],
    target: [172, 6, -118],
  },
  {
    id: 'airport',
    label: 'Airport',
    position: [238, 42, 106],
    target: [168, 8, 38],
  },
];

export interface DisposalBag {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  addGeo<T extends THREE.BufferGeometry>(g: T): T;
  addMat<T extends THREE.Material>(m: T): T;
  addTex<T extends THREE.Texture>(t: T): T;
  disposeAll(): void;
}

export function createDisposalBag(): DisposalBag {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  return {
    geometries,
    materials,
    textures,
    addGeo<T extends THREE.BufferGeometry>(g: T): T {
      geometries.push(g);
      return g;
    },
    addMat<T extends THREE.Material>(m: T): T {
      materials.push(m);
      return m;
    },
    addTex<T extends THREE.Texture>(t: T): T {
      textures.push(t);
      return t;
    },
    disposeAll() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      geometries.length = 0;
      materials.length = 0;
      textures.length = 0;
    },
  };
}
