import * as THREE from 'three';
import type { DisposalBag } from './types';

export interface MansionInteriorRoom {
  id: string;
  label: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

// Estate origin is (-142, 0, 42); interior sits cleanly inside a dedicated wing
// slightly above the ground pad so zero Z-fighting occurs.
const OX = -142;
const OZ = 42;

export const MANSION_ROOMS: MansionInteriorRoom[] = [
  {
    id: 'living',
    label: 'Living Room',
    cameraPos: [OX - 12.5, 2.8, OZ + 1.8],
    cameraTarget: [OX - 6.0, 1.5, OZ - 4.2],
  },
  {
    id: 'studio',
    label: 'AI & Creator Studio',
    cameraPos: [OX - 1.0, 2.7, OZ + 1.6],
    cameraTarget: [OX + 3.2, 1.4, OZ - 4.5],
  },
  {
    id: 'cinema',
    label: 'Home Cinema',
    cameraPos: [OX - 13.8, 7.6, OZ + 0.6],
    cameraTarget: [OX - 6.8, 6.9, OZ - 5.2],
  },
  {
    id: 'bedroom',
    label: 'Master Bedroom',
    cameraPos: [OX + 1.8, 7.6, OZ + 0.8],
    cameraTarget: [OX + 6.4, 6.8, OZ - 4.8],
  },
];

/**
 * Adds detailed luxury furnished interiors inside Shameer's Private Estate mansion:
 * - Grand Entrance & Living Room (L-sectional sofa, marble coffee table, fireplace wall, rug)
 * - Personal Office / AI & Creator Studio (executive desk, dual curved monitors, amethyst crystal)
 * - Home Cinema (wide screen, tiered leather recliners)
 * - Master Bedroom (platform bed, warm pendant lamps, rug)
 */
export function buildMansionInteriors(scene: THREE.Scene, bag: DisposalBag) {
  const g = new THREE.Group();
  g.name = 'MansionInteriors';
  g.position.set(OX, 0, OZ);
  scene.add(g);

  const floorWood = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#3b2b20', roughness: 0.52, metalness: 0.08 })
  );
  const rugMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#27242c', roughness: 0.96 })
  );
  const sofaMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#d6cfc4', roughness: 0.82 })
  );
  const darkLeather = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#17181d', roughness: 0.45, metalness: 0.12 })
  );
  const marbleTop = bag.addMat(
    new THREE.MeshPhysicalMaterial({ color: '#e5e7eb', roughness: 0.16, metalness: 0.08, clearcoat: 0.8 })
  );
  const walnutMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#4a3222', roughness: 0.55 })
  );
  const screenGlow = bag.addMat(
    new THREE.MeshBasicMaterial({ color: '#38bdf8' })
  );
  const goldMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.9, roughness: 0.22 })
  );
  const amethystMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#c084fc',
      emissive: '#9333ea',
      emissiveIntensity: 1.4,
      roughness: 0.1,
    })
  );

  // Ground interior floor slab
  const gf = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(22.4, 0.18, 13.6)), floorWood);
  gf.position.set(-6, 0.34, -4);
  gf.receiveShadow = true;
  g.add(gf);

  // Upper interior floor slab (Cinema & Master Bedroom)
  const uf = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(26.4, 0.18, 12.2)), floorWood);
  uf.position.set(-4, 5.7, -3.6);
  g.add(uf);

  // --- 1. LIVING ROOM (West Ground Floor) ---
  const rugL = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(6.8, 0.04, 4.6)), rugMat);
  rugL.position.set(-8.5, 0.45, -3.6);
  g.add(rugL);

  const sofaMain = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(5.2, 0.72, 1.45)), sofaMat);
  sofaMain.position.set(-8.5, 0.84, -1.6);
  const sofaBack = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(5.2, 1.05, 0.34)), sofaMat);
  sofaBack.position.set(-8.5, 1.0, -0.92);
  const sofaSide = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.35, 0.72, 3.2)), sofaMat);
  sofaSide.position.set(-10.8, 0.84, -2.9);
  g.add(sofaMain, sofaBack, sofaSide);

  const coffeeTable = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(2.6, 0.42, 1.35)), marbleTop);
  coffeeTable.position.set(-8.2, 0.68, -3.7);
  g.add(coffeeTable);

  // Feature fireplace wall + warm flame glow
  const fireWall = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(6.2, 4.0, 0.5)), darkLeather);
  fireWall.position.set(-8.5, 2.4, -7.8);
  const flame = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(2.8, 0.45, 0.2)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#ff9233' }))
  );
  flame.position.set(-8.5, 1.05, -7.52);
  g.add(fireWall, flame);

  const livingLight = new THREE.PointLight('#ffe2b0', 22, 16, 1.5);
  livingLight.position.set(-8.5, 4.2, -3.2);
  g.add(livingLight);

  // --- 2. PERSONAL OFFICE / AI & CREATOR STUDIO (East Ground Floor) ---
  const desk = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(3.8, 0.14, 1.4)), walnutMat);
  desk.position.set(2.8, 1.28, -4.6);
  [-1.6, 1.6].forEach((lx) => {
    const leg = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.18, 0.86, 1.1)), goldMat);
    leg.position.set(2.8 + lx, 0.86, -4.6);
    g.add(leg);
  });
  const mon1 = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.3, 0.72, 0.08)), screenGlow);
  mon1.position.set(2.05, 1.82, -4.85);
  mon1.rotation.y = 0.16;
  const mon2 = mon1.clone();
  mon2.position.x = 3.55;
  mon2.rotation.y = -0.16;
  const crystal = new THREE.Mesh(bag.addGeo(new THREE.OctahedronGeometry(0.28, 0)), amethystMat);
  crystal.position.set(4.1, 1.62, -4.2);
  g.add(desk, mon1, mon2, crystal);

  const studioLight = new THREE.PointLight('#a5f3fc', 16, 12, 1.6);
  studioLight.position.set(2.8, 3.8, -3.8);
  g.add(studioLight);

  // --- 3. HOME CINEMA (Upper West) ---
  const cinemaScreen = new THREE.Mesh(
    bag.addGeo(new THREE.PlaneGeometry(7.2, 3.1)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#1e3a5f' }))
  );
  cinemaScreen.position.set(-8.8, 7.65, -7.8);
  g.add(cinemaScreen);

  // Two rows of dark leather cinema recliners
  [-4.6, -2.4].forEach((rz) => {
    [-11.0, -9.4, -7.8, -6.2].forEach((rx) => {
      const seat = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.15, 0.85, 1.1)), darkLeather);
      seat.position.set(rx, 6.24, rz);
      g.add(seat);
    });
  });

  const cinemaLight = new THREE.PointLight('#60a5fa', 16, 14, 1.6);
  cinemaLight.position.set(-8.8, 8.8, -3.8);
  g.add(cinemaLight);

  // --- 4. MASTER BEDROOM (Upper East) ---
  const bedBase = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(3.8, 0.45, 4.4)), walnutMat);
  bedBase.position.set(6.0, 6.02, -4.4);
  const mattress = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(3.5, 0.42, 4.1)), sofaMat);
  mattress.position.set(6.0, 6.45, -4.4);
  const headboard = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(4.2, 1.9, 0.3)), darkLeather);
  headboard.position.set(6.0, 6.75, -6.55);
  g.add(bedBase, mattress, headboard);

  const bedLight = new THREE.PointLight('#ffdca8', 18, 12, 1.5);
  bedLight.position.set(6.0, 8.8, -3.8);
  g.add(bedLight);

  return g;
}
