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
  // Rectangular closed loop road matching districts.ts (x=±34, z=-28..29)
  const loopPoints = [
    new THREE.Vector3(-34, 0.35, -28),
    new THREE.Vector3(34, 0.35, -28),
    new THREE.Vector3(34, 0.35, 29),
    new THREE.Vector3(-34, 0.35, 29),
  ];
  const outerCurve = new THREE.CatmullRomCurve3(loopPoints, true, 'catmullrom', 0.12);

  const count = 14;
  const bodyGeo = bag.addGeo(new THREE.BoxGeometry(1.15, 0.52, 2.45));
  const bodyMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#1a2232', metalness: 0.85, roughness: 0.25 })
  );
  const hlGeo = bag.addGeo(new THREE.BoxGeometry(0.9, 0.14, 0.12));
  const hlMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#fff3c4' }));
  const tlMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#ff3b5c' }));

  const bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, count);
  const heads = new THREE.InstancedMesh(hlGeo, hlMat, count);
  const tails = new THREE.InstancedMesh(hlGeo, tlMat, count);

  const cars = Array.from({ length: count }, (_, i) => ({
    t: i / count,
    speed: 0.022 + (i % 3) * 0.008,
    lane: i % 2 === 0 ? 1.45 : -1.45,
    dir: i % 2 === 0 ? 1 : -1,
  }));

  const dummy = new THREE.Object3D();
  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3();

  scene.add(bodies, heads, tails);

  // Floating subtle golden & amethyst ambient sky beacons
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
    update(dt: number, elapsed: number) {
      for (let i = 0; i < count; i++) {
        const c = cars[i];
        c.t = (c.t + dt * c.speed * c.dir + 1) % 1;
        outerCurve.getPointAt(c.t, pos);
        outerCurve.getTangentAt(c.t, tan).normalize();
        if (c.dir < 0) tan.negate();

        side.crossVectors(tan, up).normalize();
        pos.addScaledVector(side, c.lane);

        const yaw = Math.atan2(tan.x, tan.z);

        dummy.position.copy(pos);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        bodies.setMatrixAt(i, dummy.matrix);

        dummy.position.copy(pos).addScaledVector(tan, 1.24);
        dummy.position.y += 0.05;
        dummy.updateMatrix();
        heads.setMatrixAt(i, dummy.matrix);

        dummy.position.copy(pos).addScaledVector(tan, -1.24);
        dummy.position.y += 0.08;
        dummy.updateMatrix();
        tails.setMatrixAt(i, dummy.matrix);
      }
      bodies.instanceMatrix.needsUpdate = true;
      heads.instanceMatrix.needsUpdate = true;
      tails.instanceMatrix.needsUpdate = true;

      beacons.rotation.y = elapsed * 0.012;
    },
  };
}
