import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { PEDESTRIAN_PATHS } from './megaCityLayout';
import {
  tryLoadModelAsset,
  bindCharacterAnimations,
  type CharacterAnimationController,
} from './modelLoader';

interface CrowdWalker {
  obj: THREE.Object3D;
  curve: THREE.CatmullRomCurve3;
  t: number;
  speed: number;
  idleTimer: number;
  nextPauseIn: number;
  anim: CharacterAnimationController | null;
}

export interface MegaCrowdSystem {
  update: (dt: number) => void;
  dispose: () => void;
}

/**
 * Living 3D Pedestrian Crowd System using ALL 3 REAL rigged human GLB models:
 * - npc_exec_man.glb   (SKIN=1, anims=['idle','run','talk','walk'])
 * - npc_exec_woman.glb (SKIN=1, anims=['idle','run','talk','walk'])
 * - npc_pilot.glb      (SKIN=1, anims=['idle','run','talk','walk'])
 *
 * Uses SkeletonUtils.clone() so EVERY pedestrian instance plays its own real
 * skeletal `walk` animation instead of freezing/sliding!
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
    const specs: {
      slot: 'npc_exec_man' | 'npc_exec_woman' | 'npc_pilot';
      count: number;
      preferredCurves: number[];
      height: number;
    }[] = [
      { slot: 'npc_exec_man', count: 4, preferredCurves: [0, 2, 3, 0], height: 1.78 },
      { slot: 'npc_exec_woman', count: 4, preferredCurves: [1, 0, 2, 1], height: 1.7 },
      { slot: 'npc_pilot', count: 2, preferredCurves: [2, 3], height: 1.8 },
    ];

    for (const sp of specs) {
      const asset = await tryLoadModelAsset(sp.slot, sp.height, 0.08);
      if (!asset || disposed) continue;

      for (let i = 0; i < sp.count; i++) {
        const instance = i === 0 ? asset.root : cloneSkinned(asset.root);
        const anim = bindCharacterAnimations(instance, asset.animations);
        anim?.setWalking(true);
        const curveIdx = sp.preferredCurves[i % sp.preferredCurves.length];
        group.add(instance);
        walkers.push({
          obj: instance,
          curve: curves[curveIdx],
          t: (i * 0.23 + curveIdx * 0.17) % 1,
          speed: 0.014 + (i % 3) * 0.004,
          idleTimer: 0,
          nextPauseIn: 5 + (i % 4) * 3.5,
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
        // Natural walk <-> idle pause cycle so NPCs feel alive instead of robotic loops
        if (w.idleTimer > 0) {
          w.idleTimer -= dt;
          if (w.idleTimer <= 0) {
            w.anim?.setWalking(true);
            w.nextPauseIn = 6 + Math.random() * 6;
          }
          w.anim?.update(dt);
          continue;
        }
        w.nextPauseIn -= dt;
        if (w.nextPauseIn <= 0) {
          w.idleTimer = 2.2 + Math.random() * 2.5;
          w.anim?.setWalking(false);
          w.anim?.update(dt);
          continue;
        }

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
