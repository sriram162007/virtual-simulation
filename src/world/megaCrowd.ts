import * as THREE from 'three';
import { PEDESTRIAN_PATHS } from './megaCityLayout';
import { tryLoadModelAsset, bindCharacterAnimations, type CharacterAnimationController } from './modelLoader';

interface CrowdWalker {
  obj: THREE.Object3D;
  curve: THREE.CatmullRomCurve3;
  t: number;
  speed: number;
  anim?: CharacterAnimationController | null;
}

export interface MegaCrowdSystem {
  update: (dt: number) => void;
  dispose: () => void;
}

/**
 * Living 3D Pedestrian Crowd System using the REAL installed human GLB models:
 * - npc_exec_man.glb
 * - npc_exec_woman.glb
 * - npc_pilot.glb
 * Walkers respect sidewalks, beach promenade, marina piers, and Central Park paths.
 */
export function buildMegaCrowd(scene: THREE.Scene): MegaCrowdSystem {
  const group = new THREE.Group();
  group.name = 'MegaPedestrians';
  scene.add(group);

  const curves = PEDESTRIAN_PATHS.map(
    (pts) => new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.1)
  );
  const walkers: CrowdWalker[] = [];
  let disposed = false;

  const spawn = async () => {
    const slots: ('npc_exec_man' | 'npc_exec_woman' | 'npc_pilot')[] = [
      'npc_exec_man',
      'npc_exec_woman',
      'npc_pilot',
    ];

    for (let s = 0; s < slots.length; s++) {
      const asset = await tryLoadModelAsset(slots[s], 1.78, 0.08);
      if (!asset || disposed) continue;

      const perModel = slots[s] === 'npc_pilot' ? 2 : 3;
      for (let i = 0; i < perModel; i++) {
        const clone = i === 0 ? asset.root : asset.root.clone(true);
        const curveIdx = (s + i) % curves.length;
        const anim = i === 0 ? bindCharacterAnimations(clone, asset.animations) : null;
        anim?.setWalking(true);
        group.add(clone);
        walkers.push({
          obj: clone,
          curve: curves[curveIdx],
          t: (i * 0.31 + s * 0.14) % 1,
          speed: 0.016 + (i % 3) * 0.004,
          anim,
        });
      }
    }
  };
  spawn();

  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();

  return {
    update(dt: number) {
      for (const w of walkers) {
        w.t = (w.t + dt * w.speed) % 1;
        w.curve.getPointAt(w.t, pos);
        w.curve.getTangentAt(w.t, tan).normalize();
        w.obj.position.set(pos.x, 0.08, pos.z);
        w.obj.rotation.y = Math.atan2(tan.x, tan.z);
        w.anim?.update(dt);
      }
    },
    dispose() {
      disposed = true;
      walkers.forEach((w) => w.anim?.dispose());
      scene.remove(group);
    },
  };
}
