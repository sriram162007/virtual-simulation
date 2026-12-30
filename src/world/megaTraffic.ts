import * as THREE from 'three';
import type { DisposalBag } from './types';
import { MEGA_ROAD_ROUTES } from './megaCityLayout';
import { tryLoadModelAsset } from './modelLoader';

interface MovingVehicle {
  obj: THREE.Object3D;
  wheels: THREE.Object3D[];
  curve: THREE.CatmullRomCurve3;
  curveLen: number;
  t: number;
  speed: number;
  lane: number;
  dir: number;
}

export interface MegaTrafficSystem {
  update: (dt: number) => void;
  setDensityScale: (scale: number) => void;
}

function collectWheelNodes(root: THREE.Object3D): THREE.Object3D[] {
  const wheels: THREE.Object3D[] = [];
  root.traverse((obj) => {
    if (/wheel/i.test(obj.name)) {
      wheels.push(obj);
    }
  });
  return wheels;
}

/**
 * Living pooled traffic system spanning ALL 3 connected arterial road loops:
 * - REAL GLB vehicle fleet (hypercar.glb, electric_suv.glb, luxury_mpv.glb, bike.glb)
 * - Auto-rotates real `wheel_*` child nodes proportionally to forward travel distance!
 * - Smooth traffic signal cycle pauses vehicles briefly near downtown intersections.
 * - Zero vehicles driving through buildings — strictly tracks road curves & lane offsets!
 */
export function buildMegaTraffic(scene: THREE.Scene, bag: DisposalBag): MegaTrafficSystem {
  const curves = MEGA_ROAD_ROUTES.map(
    (r) => new THREE.CatmullRomCurve3(r.points, r.closed, 'catmullrom', 0.0)
  );
  const curveLens = curves.map((c) => c.getLength());

  const vehicles: MovingVehicle[] = [];
  const realGroup = new THREE.Group();
  realGroup.name = 'MegaRealTraffic';
  scene.add(realGroup);

  // Instant pooled fallback fleet (cars + buses) so city has traffic on frame 1
  const poolCount = 16;
  const carGeo = bag.addGeo(new THREE.BoxGeometry(1.85, 0.78, 4.1));
  const carMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#1b2434', metalness: 0.85, roughness: 0.24 })
  );
  const hlGeo = bag.addGeo(new THREE.BoxGeometry(1.4, 0.16, 0.14));
  const hlMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#fff3c4' }));
  const tlMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#ff3b5c' }));

  const bodies = new THREE.InstancedMesh(carGeo, carMat, poolCount);
  const heads = new THREE.InstancedMesh(hlGeo, hlMat, poolCount);
  const tails = new THREE.InstancedMesh(hlGeo, tlMat, poolCount);
  // Real-only vehicle mode: hide blocky placeholder box cars so ONLY real GLB vehicles render!
  bodies.visible = false;
  heads.visible = false;
  tails.visible = false;
  scene.add(bodies, heads, tails);

  const pooled = Array.from({ length: poolCount }, (_, i) => ({
    curveIdx: i % curves.length,
    t: (i * 0.13) % 1,
    speed: (0.011 + (i % 4) * 0.003) * MEGA_ROAD_ROUTES[i % curves.length].speedScale,
    lane: i % 2 === 0 ? 1.55 : -1.55,
    dir: i % 2 === 0 ? 1 : -1,
    isBus: i % 9 === 0,
  }));

  // Spawn REAL GLB vehicles with rotating wheel nodes
  const spawnRealFleet = async () => {
    const specs: {
      slot: 'electric_suv' | 'luxury_mpv' | 'hypercar' | 'bike';
      h: number;
      count: number;
    }[] = [
      { slot: 'electric_suv', h: 1.75, count: 4 },
      { slot: 'luxury_mpv', h: 1.9, count: 3 },
      { slot: 'hypercar', h: 1.32, count: 3 },
      { slot: 'bike', h: 1.25, count: 4 },
    ];

    for (const sp of specs) {
      const asset = await tryLoadModelAsset(sp.slot, sp.h, 0.08);
      if (!asset) continue;
      for (let i = 0; i < sp.count; i++) {
        const clone = i === 0 ? asset.root : asset.root.clone(true);
        const curveIdx = (i + sp.count) % curves.length;
        realGroup.add(clone);
        vehicles.push({
          obj: clone,
          wheels: collectWheelNodes(clone),
          curve: curves[curveIdx],
          curveLen: curveLens[curveIdx],
          t: (i * 0.27 + 0.08) % 1,
          speed:
            (sp.slot === 'bike' ? 0.022 : sp.slot === 'hypercar' ? 0.02 : 0.014) *
            MEGA_ROAD_ROUTES[curveIdx].speedScale,
          lane: i % 2 === 0 ? 1.55 : -1.55,
          dir: i % 2 === 0 ? 1 : -1,
        });
      }
    }
  };
  spawnRealFleet();

  let densityScale = 1.0;
  let clockSec = 0;
  const dummy = new THREE.Object3D();
  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  return {
    setDensityScale(scale: number) {
      densityScale = Math.max(0.2, Math.min(1.5, scale));
    },
    update(dt: number) {
      clockSec += dt;
      // 18-second traffic light cycle (12s green, 6s red at x≈±34, z≈29)
      const isRedEW = (clockSec % 18) > 12;

      for (let i = 0; i < poolCount; i++) {
        const c = pooled[i];
        const curve = curves[c.curveIdx];
        c.t = (c.t + dt * c.speed * c.dir * densityScale + 1) % 1;
        curve.getPointAt(c.t, pos);
        curve.getTangentAt(c.t, tan).normalize();
        if (c.dir < 0) tan.negate();
        side.crossVectors(tan, up).normalize();
        pos.addScaledVector(side, c.lane);

        const yaw = Math.atan2(tan.x, tan.z);
        dummy.position.copy(pos);
        if (c.isBus) dummy.position.y += 0.55;
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(c.isBus ? 1.25 : 1, c.isBus ? 2.4 : 1, c.isBus ? 2.3 : 1);
        dummy.updateMatrix();
        bodies.setMatrixAt(i, dummy.matrix);

        const offset = c.isBus ? 4.7 : 2.1;
        dummy.position.copy(pos).addScaledVector(tan, offset);
        dummy.position.y += 0.1;
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        heads.setMatrixAt(i, dummy.matrix);

        dummy.position.copy(pos).addScaledVector(tan, -offset);
        dummy.position.y += 0.1;
        dummy.updateMatrix();
        tails.setMatrixAt(i, dummy.matrix);
      }
      bodies.instanceMatrix.needsUpdate = true;
      heads.instanceMatrix.needsUpdate = true;
      tails.instanceMatrix.needsUpdate = true;

      // Update REAL GLB vehicles + spin wheel nodes + obey red signal near downtown junction
      for (const v of vehicles) {
        const distAt = v.curve.getPointAt(v.t, pos);
        const nearSignal =
          isRedEW && Math.abs(distAt.z - 29) < 3.5 && Math.abs(distAt.x) > 36 && Math.abs(distAt.x) < 42;

        const step = nearSignal ? 0 : dt * v.speed * v.dir * densityScale;
        v.t = (v.t + step + 1) % 1;
        v.curve.getPointAt(v.t, pos);
        v.curve.getTangentAt(v.t, tan).normalize();
        if (v.dir < 0) tan.negate();
        side.crossVectors(tan, up).normalize();
        pos.addScaledVector(side, v.lane);
        v.obj.position.set(pos.x, 0.08, pos.z);
        v.obj.rotation.y = Math.atan2(tan.x, tan.z);

        // Rotate real wheel child nodes proportionally to meters travelled
        const meters = Math.abs(step) * v.curveLen;
        if (meters > 0 && v.wheels.length > 0) {
          const dAngle = meters / 0.36;
          for (const w of v.wheels) {
            w.rotation.x += dAngle;
          }
        }
      }
    },
  };
}
