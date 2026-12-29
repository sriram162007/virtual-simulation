import * as THREE from 'three';

export interface MegaDistrictDef {
  id: string;
  name: string;
  center: [number, number];
  size: [number, number];
  color: string;
  description: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

/**
 * Complete 10-District Master Geography for SHAMEERVERSE Mega City
 * Peninsula landmass: ~460m x 360m (replaces the old tiny 110x88 floating island!)
 */
export const MEGA_DISTRICTS: MegaDistrictDef[] = [
  {
    id: 'downtown',
    name: 'Virex Downtown',
    center: [0, -28],
    size: [110, 86],
    color: '#a855f7',
    description: 'Amethyst Spire, ZCloud Digitech Global HQ & Flagship Glass Skyline.',
    cameraPos: [78, 48, 118],
    cameraTarget: [0, 24, -8],
  },
  {
    id: 'estate',
    name: "Shameer's Estate",
    center: [-142, 42],
    size: [72, 62],
    color: '#d4af37',
    description: 'Grand coastal mansion, gated driveway, infinity pool & glass supercar garage.',
    cameraPos: [-102, 22, 92],
    cameraTarget: [-142, 6, 40],
  },
  {
    id: 'beach',
    name: 'Beach & Nightlife',
    center: [-68, 110],
    size: [92, 46],
    color: '#f59e0b',
    description: 'Golden sand shoreline, beach club, open-air pub, DJ stage & palm promenade.',
    cameraPos: [-36, 18, 148],
    cameraTarget: [-68, 3, 108],
  },
  {
    id: 'marina',
    name: 'Marina District',
    center: [56, 114],
    size: [90, 48],
    color: '#22d3ee',
    description: 'Multi-pier yacht marina, promenade & moving coastal boats.',
    cameraPos: [108, 22, 152],
    cameraTarget: [52, 3, 106],
  },
  {
    id: 'residential',
    name: 'Residential',
    center: [-150, -90],
    size: [96, 86],
    color: '#34d399',
    description: 'Luxury apartment towers, villas, leafy avenues & community plaza.',
    cameraPos: [-210, 42, -26],
    cameraTarget: [-150, 10, -90],
  },
  {
    id: 'financial',
    name: 'Financial District',
    center: [108, -68],
    size: [86, 80],
    color: '#60a5fa',
    description: 'Corporate glass towers & Aureon Reserve financial corridor.',
    cameraPos: [168, 44, -8],
    cameraTarget: [108, 16, -68],
  },
  {
    id: 'commercial',
    name: 'Commercial',
    center: [-92, -62],
    size: [74, 68],
    color: '#fb923c',
    description: 'Flagship shopping mall atrium, retail streets, hotels & restaurants.',
    cameraPos: [-138, 34, -8],
    cameraTarget: [-92, 10, -62],
  },
  {
    id: 'industrial',
    name: 'Industrial & Logistics',
    center: [172, -118],
    size: [90, 74],
    color: '#94a3b8',
    description: 'Modern warehouses, shipping container yards & freight roads.',
    cameraPos: [232, 38, -62],
    cameraTarget: [172, 6, -118],
  },
  {
    id: 'park',
    name: 'Central Park',
    center: [16, 46],
    size: [66, 44],
    color: '#4ade80',
    description: 'Green urban sanctuary with reflecting pond, walking trails & trees.',
    cameraPos: [62, 22, 84],
    cameraTarget: [16, 2, 46],
  },
  {
    id: 'airport',
    name: 'Airport & Aviation',
    center: [168, 38],
    size: [110, 86],
    color: '#c084fc',
    description: 'International runway, terminal building, ATC tower & executive jet apron.',
    cameraPos: [238, 42, 106],
    cameraTarget: [168, 8, 38],
  },
];

export interface RoadRoute {
  name: string;
  points: THREE.Vector3[];
  closed: boolean;
  speedScale: number;
}

/**
 * Connected arterial road graph spanning the entire Mega City peninsula.
 * All traffic vehicles follow these exact lanes (zero random turns through buildings!).
 */
export const MEGA_ROAD_ROUTES: RoadRoute[] = [
  {
    name: 'Grand Coastal Highway',
    closed: true,
    speedScale: 1.15,
    points: [
      new THREE.Vector3(-190, 0.3, 68),
      new THREE.Vector3(-90, 0.3, 74),
      new THREE.Vector3(24, 0.3, 74),
      new THREE.Vector3(122, 0.3, 74),
      new THREE.Vector3(212, 0.3, 56),
      new THREE.Vector3(212, 0.3, -10),
      new THREE.Vector3(198, 0.3, -148),
      new THREE.Vector3(90, 0.3, -148),
      new THREE.Vector3(-60, 0.3, -148),
      new THREE.Vector3(-192, 0.3, -140),
      new THREE.Vector3(-192, 0.3, -20),
    ],
  },
  {
    name: 'Inner Downtown Ring',
    closed: true,
    speedScale: 0.9,
    points: [
      new THREE.Vector3(-34, 0.3, -28),
      new THREE.Vector3(34, 0.3, -28),
      new THREE.Vector3(34, 0.3, 29),
      new THREE.Vector3(-34, 0.3, 29),
    ],
  },
  {
    name: 'Cross-City Expressway',
    closed: true,
    speedScale: 1.05,
    points: [
      new THREE.Vector3(-140, 0.3, -22),
      new THREE.Vector3(-56, 0.3, -22),
      new THREE.Vector3(62, 0.3, -22),
      new THREE.Vector3(148, 0.3, -22),
      new THREE.Vector3(148, 0.3, -110),
      new THREE.Vector3(62, 0.3, -110),
      new THREE.Vector3(-56, 0.3, -110),
      new THREE.Vector3(-140, 0.3, -110),
    ],
  },
];

/** Sidewalk & promenade pedestrian patrol loops across key districts */
export const PEDESTRIAN_PATHS: THREE.Vector3[][] = [
  // Downtown ZCloud & Spire plaza walk
  [
    new THREE.Vector3(-24, 0.08, 25),
    new THREE.Vector3(24, 0.08, 25),
    new THREE.Vector3(24, 0.08, 12),
    new THREE.Vector3(-24, 0.08, 12),
  ],
  // Beach & nightlife promenade
  [
    new THREE.Vector3(-104, 0.08, 92),
    new THREE.Vector3(-28, 0.08, 92),
    new THREE.Vector3(-28, 0.08, 86),
    new THREE.Vector3(-104, 0.08, 86),
  ],
  // Marina waterfront promenade
  [
    new THREE.Vector3(20, 0.08, 88),
    new THREE.Vector3(88, 0.08, 88),
    new THREE.Vector3(88, 0.08, 82),
    new THREE.Vector3(20, 0.08, 82),
  ],
  // Central Park inner loop
  [
    new THREE.Vector3(-6, 0.08, 36),
    new THREE.Vector3(38, 0.08, 36),
    new THREE.Vector3(38, 0.08, 56),
    new THREE.Vector3(-6, 0.08, 56),
  ],
];
