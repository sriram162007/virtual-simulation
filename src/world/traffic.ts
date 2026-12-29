import * as THREE from 'three';
import type { DisposalBag } from './types';

export interface TrafficSystem {
  update: (dt: number, elapsed: number) => void;
}

/**
 * Instanced / lightweight moving luxury traffic cruising along the rectangular
 * Virex Bay boulevard loop + subtle floating golden/amethyst ambient sky beacons.
 */
export function buildTrafficAndBeacons(scene: THREE.Scene, bag: DisposalBag): TrafficSystem {
  // Procedural black-box traffic blocks removed so ZERO vehicles ever clip into Infinity Pool,
  // ZCloud HQ forecourt, Private Beach, or Shameer's real Ferrari 458!
  // Only subtle floating golden & amethyst ambient sky beacons remain here.
  const beaconCount = 90;
  const beaconPos = new Float32Array(beaconCount * 3);
  const beaconColors = new Float32Array(beaconCount * 3);
  const gold = new THREE.Color('#f5d06f');
  const purple = new THREE.Color('#c084fc');
  for (let i = 0; i < beaconCount; i++) {
    beaconPos[i * 3] = (Math.random() - 0.5) * 140;
    beaconPos[i * 3 + 1] = 14 + Math.random() * 58;
    beaconPos[i * 3 + 2] = (Math.random() - 0.5) * 120;
    const c = i % 3 === 0 ? purple : gold;
    beaconColors[i * 3] = c.r;
    beaconColors[i * 3 + 1] = c.g;
    beaconColors[i * 3 + 2] = c.b;
  }
  const bGeo = bag.addGeo(new THREE.BufferGeometry());
  bGeo.setAttribute('position', new THREE.BufferAttribute(beaconPos, 3));
  bGeo.setAttribute('color', new THREE.BufferAttribute(beaconColors, 3));
  const bMat = bag.addMat(
    new THREE.PointsMaterial({
      size: 0.55,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const beacons = new THREE.Points(bGeo, bMat);
  scene.add(beacons);

  return {
    update(_dt: number, elapsed: number) {
      beacons.rotation.y = elapsed * 0.012;
    },
  };
}
