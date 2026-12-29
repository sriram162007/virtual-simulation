import * as THREE from 'three';
import type { DisposalBag } from './types';
import { tryLoadModelAsset } from './modelLoader';

export interface DriveableVehicleRig {
  group: THREE.Group;
  getSpeedKmh: () => number;
  resetPosition: () => void;
  update: (
    dt: number,
    active: boolean,
    keys: Record<string, boolean>,
    touch: { x: number; y: number },
    isBlocked: (x: number, z: number) => boolean
  ) => void;
}

/**
 * Player-driveable luxury hypercar parked beside Shameer at ZCloud Digitech HQ.
 * Uses REAL /models/hypercar.glb when installed (with crisp fallback shell until loaded).
 * Press F to enter/exit and drive across the entire 10-district Mega City peninsula!
 */
export function buildDriveableHypercar(
  scene: THREE.Scene,
  bag: DisposalBag
): DriveableVehicleRig {
  const group = new THREE.Group();
  group.name = 'PlayerDriveableHypercar';
  group.position.set(-7.2, 0.35, 29.8);
  group.rotation.y = Math.PI * 0.5;
  scene.add(group);

  // Instant sleek fallback until real hypercar.glb streams in
  const fallback = new THREE.Group();
  const body = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(2.15, 0.62, 4.6)),
    bag.addMat(
      new THREE.MeshPhysicalMaterial({
        color: '#10141c',
        metalness: 0.88,
        roughness: 0.18,
        clearcoat: 1.0,
      })
    )
  );
  body.position.y = 0.56;
  fallback.add(body);
  group.add(fallback);

  tryLoadModelAsset('hypercar', 1.38, 0).then((asset) => {
    if (!asset) return;
    fallback.visible = false;
    group.add(asset.root);
  });

  let speed = 0; // m/s
  let heading = Math.PI * 0.5;

  return {
    group,
    getSpeedKmh: () => Math.round(Math.abs(speed) * 3.6),
    resetPosition() {
      speed = 0;
      heading = Math.PI * 0.5;
      group.position.set(-7.2, 0.35, 29.8);
      group.rotation.y = heading;
    },
    update(dt, active, keys, touch, isBlocked) {
      if (!active) {
        speed *= Math.pow(0.15, dt);
        return;
      }

      const accelInput =
        (keys['w'] || keys['arrowup'] ? 1 : 0) -
        (keys['s'] || keys['arrowdown'] ? 1 : 0) +
        touch.y;
      const steerInput =
        (keys['a'] || keys['arrowleft'] ? 1 : 0) -
        (keys['d'] || keys['arrowright'] ? 1 : 0) -
        touch.x;
      const turbo = keys['shift'] ? 1.45 : 1.0;
      const handbrake = keys[' '];

      const maxSpeed = 38 * turbo;
      if (Math.abs(accelInput) > 0.05) {
        speed += accelInput * 26 * turbo * dt;
      } else {
        speed *= Math.pow(0.28, dt);
      }
      if (handbrake) speed *= Math.pow(0.06, dt);
      speed = Math.max(-14, Math.min(maxSpeed, speed));

      if (Math.abs(speed) > 0.35) {
        const turnDir = speed >= 0 ? 1 : -1;
        heading += steerInput * 1.95 * dt * turnDir;
      }

      const nx = group.position.x + Math.sin(heading) * speed * dt;
      const nz = group.position.z + Math.cos(heading) * speed * dt;
      if (!isBlocked(nx, nz)) {
        group.position.x = nx;
        group.position.z = nz;
      } else {
        speed *= -0.25;
      }

      // Smooth ground height transition off ZCloud portico
      const onPortico =
        group.position.x > -20 &&
        group.position.x < 0 &&
        group.position.z > 8.5 &&
        group.position.z < 30.5;
      group.position.y = THREE.MathUtils.lerp(group.position.y, onPortico ? 0.35 : 0.05, 0.25);
      group.rotation.y = heading;
    },
  };
}
