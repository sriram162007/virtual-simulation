import * as THREE from 'three';
import type { DisposalBag } from './types';
import { tryLoadModelAsset, type ModelSlot } from './modelLoader';

export interface MansionInteriorRoom {
  id: string;
  label: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

// Dedicated Luxury Interior Suite Wing placed cleanly adjacent/behind the Estate
// at (-142, 0.25, -4). GLBs are LAZY-LOADED only when the user actually enters
// the Mansion so city boot stays fast and smooth on integrated GPUs!
const SUITE_X = -142;
const SUITE_Y = 0.25;
const SUITE_Z = -4;

export const MANSION_ROOMS: MansionInteriorRoom[] = [
  {
    id: 'living',
    label: 'Living Room',
    cameraPos: [SUITE_X - 18.0, SUITE_Y + 2.4, SUITE_Z + 4.4],
    cameraTarget: [SUITE_X - 18.0, SUITE_Y + 1.6, SUITE_Z - 3.2],
  },
  {
    id: 'studio',
    label: 'AI & Creator Studio',
    cameraPos: [SUITE_X - 1.5, SUITE_Y + 2.3, SUITE_Z + 3.6],
    cameraTarget: [SUITE_X + 0.0, SUITE_Y + 1.5, SUITE_Z - 3.0],
  },
  {
    id: 'cinema',
    label: 'Home Cinema',
    cameraPos: [SUITE_X + 18.0, SUITE_Y + 2.8, SUITE_Z + 5.2],
    cameraTarget: [SUITE_X + 18.0, SUITE_Y + 2.0, SUITE_Z - 4.0],
  },
  {
    id: 'bedroom',
    label: 'Master Bedroom',
    cameraPos: [SUITE_X + 35.5, SUITE_Y + 2.3, SUITE_Z + 4.1],
    cameraTarget: [SUITE_X + 36.0, SUITE_Y + 1.4, SUITE_Z - 2.6],
  },
];

export interface MansionInteriorRig {
  group: THREE.Group;
  setVisible: (visible: boolean) => void;
}

export function buildMansionInteriors(
  scene: THREE.Scene,
  bag: DisposalBag
): MansionInteriorRig {
  const g = new THREE.Group();
  g.name = 'MansionInteriorsGLB';
  g.position.set(SUITE_X, SUITE_Y, SUITE_Z);
  g.visible = false;
  scene.add(g);

  const slabMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#0e131e', roughness: 0.45, metalness: 0.35 })
  );
  const slab = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(74, 0.22, 18)), slabMat);
  slab.position.set(9, -0.12, 0);
  slab.receiveShadow = true;
  g.add(slab);

  const roomSpecs: {
    slot: ModelSlot;
    x: number;
    targetH: number;
    lightColor: string;
    lightIntensity: number;
  }[] = [
    { slot: 'mansion_living_room', x: -18, targetH: 5.4, lightColor: '#ffe3b3', lightIntensity: 32 },
    { slot: 'mansion_creator_studio', x: 0, targetH: 5.3, lightColor: '#a5f3fc', lightIntensity: 26 },
    { slot: 'mansion_home_cinema', x: 18, targetH: 5.3, lightColor: '#93c5fd', lightIntensity: 22 },
    { slot: 'mansion_master_bedroom', x: 36, targetH: 5.3, lightColor: '#ffdcb0', lightIntensity: 28 },
  ];

  roomSpecs.forEach(({ x, lightColor, lightIntensity }) => {
    const light = new THREE.PointLight(lightColor, lightIntensity, 20, 1.4);
    light.position.set(x, 4.3, 1.2);
    g.add(light);
  });

  let loaded = false;
  const ensureLoaded = () => {
    if (loaded) return;
    loaded = true;
    roomSpecs.forEach(({ slot, x, targetH }) => {
      tryLoadModelAsset(slot, targetH, 0.0).then((asset) => {
        if (!asset) return;
        asset.root.position.set(x, asset.root.position.y, 0);
        g.add(asset.root);
      });
    });
  };

  return {
    group: g,
    setVisible(visible: boolean) {
      g.visible = visible;
      if (visible) ensureLoaded();
    },
  };
}
