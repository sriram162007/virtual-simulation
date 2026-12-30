import * as THREE from 'three';
import type { DisposalBag } from './types';

export interface MonorailSystem {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

/**
 * Iconic Virex Bay elevated ring monorail encircling the Amethyst Spire (0, 0, -12)
 * matching the futuristic skyline arc in public/assets/virex_bay_hero.jpg.
 * - Sleek brushed-silver & champagne-gold elevated track (radius 23m, height 14.5m)
 * - Slim architectural support pylons positioned clear of ZCloud HQ, Vault & Flag Plaza
 * - Two autonomous aerodynamic transit pods with glowing cyan windows & warm headlights
 */
export function buildSpireMonorail(
  scene: THREE.Scene,
  bag: DisposalBag
): MonorailSystem {
  const group = new THREE.Group();
  group.name = 'AureonRingMonorail';
  group.position.set(0, 0, -12);
  scene.add(group);

  const radius = 23.0;
  const trackY = 14.8;

  const trackMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#c8cdd6',
      metalness: 0.84,
      roughness: 0.22,
    })
  );
  const goldTrimMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#e6c57a',
      metalness: 0.9,
      roughness: 0.2,
    })
  );
  const cyanStripMat = bag.addMat(
    new THREE.MeshBasicMaterial({ color: '#ffecd1' })
  );

  // Main elevated guideway ring
  const railRing = new THREE.Mesh(
    bag.addGeo(new THREE.TorusGeometry(radius, 0.55, 10, 72)),
    trackMat
  );
  railRing.rotation.x = Math.PI / 2;
  railRing.position.y = trackY;
  railRing.castShadow = true;
  group.add(railRing);

  // Thin upper champagne-gold trim & subtle underside cyan light rail
  const goldBand = new THREE.Mesh(
    bag.addGeo(new THREE.TorusGeometry(radius + 0.56, 0.08, 6, 72)),
    goldTrimMat
  );
  goldBand.rotation.x = Math.PI / 2;
  goldBand.position.y = trackY + 0.24;
  group.add(goldBand);

  const cyanBand = new THREE.Mesh(
    bag.addGeo(new THREE.TorusGeometry(radius, 0.07, 6, 72)),
    cyanStripMat
  );
  cyanBand.rotation.x = Math.PI / 2;
  cyanBand.position.y = trackY - 0.54;
  group.add(cyanBand);

  // 4 sleek architectural pylons positioned CLEAR of Currency Vault (18,3), ZCloud HQ & Flag Plaza
  const pylonAngles = [0.18, 2.35, 3.85, 5.45];
  pylonAngles.forEach((a) => {
    const px = Math.cos(a) * radius;
    const pz = Math.sin(a) * radius;
    const pylon = new THREE.Mesh(
      bag.addGeo(new THREE.CylinderGeometry(0.32, 0.62, trackY - 0.3, 10)),
      trackMat
    );
    pylon.position.set(px, (trackY - 0.3) / 2, pz);
    pylon.castShadow = true;
    group.add(pylon);

    const collar = new THREE.Mesh(
      bag.addGeo(new THREE.CylinderGeometry(0.58, 0.58, 0.32, 10)),
      goldTrimMat
    );
    collar.position.set(px, trackY - 0.65, pz);
    group.add(collar);
  });

  // Two sleek 3-car white-glass panoramic Aureon Express monorail trains
  const podBodyMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.58,
      roughness: 0.16,
      clearcoat: 0.95,
    })
  );
  const podGlassMat = bag.addMat(
    new THREE.MeshBasicMaterial({ color: '#e0f2fe' })
  );
  const tailMat = bag.addMat(
    new THREE.MeshBasicMaterial({ color: '#f59e0b' })
  );

  const makePod = () => {
    const pod = new THREE.Group();
    [-4.3, 0, 4.3].forEach((cz, ci) => {
      const hull = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.18, 1.08, 3.9)), podBodyMat);
      hull.position.set(0, 0.82, cz);
      const glass = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.24, 0.48, 3.2)), podGlassMat);
      glass.position.set(0, 0.92, cz);
      pod.add(hull, glass);
      if (ci === 2) {
        const nose = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.06, 0.24, 0.18)), cyanStripMat);
        nose.position.set(0, 0.58, cz + 2.0);
        pod.add(nose);
      }
      if (ci === 0) {
        const tail = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.06, 0.22, 0.18)), tailMat);
        tail.position.set(0, 0.58, cz - 2.0);
        pod.add(tail);
      }
    });
    return pod;
  };

  const pods = [makePod(), makePod()];
  pods.forEach((p) => group.add(p));

  return {
    group,
    update(elapsed: number) {
      pods.forEach((pod, idx) => {
        const angle = elapsed * 0.22 + idx * Math.PI;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        pod.position.set(x, trackY + 0.18, z);
        // Orient forward tangent along counter-clockwise orbit
        pod.rotation.y = -angle;
      });
    },
  };
}
