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
      color: '#1b2434',
      metalness: 0.85,
      roughness: 0.22,
    })
  );
  const goldTrimMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#e0b940',
      metalness: 0.94,
      roughness: 0.18,
    })
  );
  const cyanStripMat = bag.addMat(
    new THREE.MeshBasicMaterial({ color: '#38bdf8' })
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

  // 4 sleek V-shaped architectural pylons placed cleanly clear of hero plaza landmarks
  const pylonAngles = [0.68, 2.35, 3.85, 5.45];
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

  // Two sleek autonomous Aureon Express transit pods
  const podBodyMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#e2e8f0',
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 0.9,
    })
  );
  const podGlassMat = bag.addMat(
    new THREE.MeshBasicMaterial({ color: '#7dd3fc' })
  );
  const tailMat = bag.addMat(
    new THREE.MeshBasicMaterial({ color: '#c084fc' })
  );

  const makePod = () => {
    const pod = new THREE.Group();
    const hull = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.15, 1.05, 5.6)), podBodyMat);
    hull.position.y = 0.78;
    const glass = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.2, 0.42, 4.4)), podGlassMat);
    glass.position.y = 0.88;
    const nose = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.0, 0.22, 0.18)), cyanStripMat);
    nose.position.set(0, 0.55, 2.86);
    const tail = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.0, 0.2, 0.18)), tailMat);
    tail.position.set(0, 0.55, -2.86);
    pod.add(hull, glass, nose, tail);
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
