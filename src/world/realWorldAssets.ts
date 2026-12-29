import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { DisposalBag } from './types';

function createLoader(): GLTFLoader {
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  loader.setDRACOLoader(draco);
  return loader;
}

function normalizeAndGround(root: THREE.Object3D, targetHeight: number, surfaceY = 0, castShadow = true) {
  root.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = castShadow;
      m.receiveShadow = true;
      const mat = m.material as THREE.MeshStandardMaterial | undefined;
      if (mat?.map) {
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.needsUpdate = true;
      }
    }
  });
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  if (size.y > 0.001) {
    root.scale.multiplyScalar(targetHeight / size.y);
    root.updateMatrixWorld(true);
  }
  const b2 = new THREE.Box3().setFromObject(root);
  if (Number.isFinite(b2.min.y)) {
    root.position.y += surfaceY - b2.min.y;
  }
}

async function fetchManifest(): Promise<string[]> {
  try {
    const res = await fetch('/models/manifest.json');
    if (!res.ok) return [];
    const data = (await res.json()) as { installed?: string[] };
    return Array.isArray(data.installed) ? data.installed : [];
  } catch {
    return [];
  }
}

/**
 * Progressively mounts verified real open-source GLB architecture, palms, bikes,
 * SUVs, luxury MPV, traffic lights, and executive/pilot NPCs from public/models/
 * (gated strictly by manifest.json — zero 404 console errors!).
 */
export function mountRealWorldAssets(scene: THREE.Scene, _bag: DisposalBag) {
  const loader = createLoader();
  const group = new THREE.Group();
  group.name = 'RealWorldGLBAssets';
  scene.add(group);

  let disposed = false;

  const loadTemplate = (filename: string): Promise<THREE.Group | null> =>
    new Promise((resolve) => {
      loader.load(
        `/models/${filename}`,
        (gltf) => resolve(gltf.scene),
        undefined,
        () => resolve(null)
      );
    });

  fetchManifest().then(async (installed) => {
    if (disposed) return;

    // 1. Cohesive Real Glass Skyscraper Skyline (replaces ALL procedural cylinders/cubes!)
    const towerConfigs: { file: string; placements: [number, number, number, number][] }[] = [
      {
        file: 'skyscrapers.glb',
        placements: [
          [-34, -8, 32, 0.2],
          [44, -22, 34, -0.35],
          [-18, -36, 36, 0.1],
          [-48, -14, 26, 0.55],
          [48, -6, 28, -0.15],
          [-8, -46, 40, 0.0],
          [44, 18, 22, 0.3],
        ],
      },
      {
        file: 'tower_fins.glb',
        placements: [
          [18, -34, 38, 0.4],
          [-38, -28, 30, -0.2],
          [42, 12, 26, 0.55],
          [-48, 2, 24, 0.15],
          [26, -44, 34, -0.25],
          [-26, -44, 28, 0.35],
        ],
      },
      {
        file: 'tower_ribbon.glb',
        placements: [
          [3, -38, 42, 0.0],
          [-40, 6, 28, 0.25],
          [32, -32, 34, -0.4],
          [50, -34, 30, 0.2],
          [-50, -36, 25, -0.3],
          [14, -48, 36, 0.1],
        ],
      },
    ];

    for (const tc of towerConfigs) {
      if (!installed.includes(tc.file)) continue;
      const tpl = await loadTemplate(tc.file);
      if (!tpl || disposed) continue;
      tc.placements.forEach(([x, z, h, rotY]) => {
        const clone = tpl.clone(true);
        // Disable shadow casting on distant skyline clones for smooth 30+ FPS on 2 GB VRAM!
        normalizeAndGround(clone, h, 0, false);
        clone.position.x = x;
        clone.position.z = z;
        clone.rotation.y = rotY;
        group.add(clone);
      });
    }

    // 2. Real Coconut Palm Trees around Private Beach, Infinity Pool & Marina
    if (installed.includes('palm.glb')) {
      const tpl = await loadTemplate('palm.glb');
      if (tpl && !disposed) {
        const palmSpots: [number, number, number, number][] = [
          [-43, 34, 7.6, 0.2],
          [-24, 35, 7.2, 1.4],
          [-40, 44, 6.8, 2.1],
          [12, 22, 6.6, 0.8],
          [32, 22, 7.0, 2.6],
          [12, 33, 6.5, 1.9],
          [32, 33, 7.4, 0.4],
          [-2, 35, 6.8, 1.1],
          [18, 38, 6.4, 2.9],
        ];
        palmSpots.forEach(([x, z, h, rotY]) => {
          const clone = tpl.clone(true);
          normalizeAndGround(clone, h, 0);
          clone.position.x = x;
          clone.position.z = z;
          clone.rotation.y = rotY;
          group.add(clone);
        });
      }
    }

    // 3. Real Parked Sport Bike cleanly on HQ portico (clear of curb edge!)
    if (installed.includes('bike.glb')) {
      const tpl = await loadTemplate('bike.glb');
      if (tpl && !disposed) {
        normalizeAndGround(tpl, 1.28, 0.35);
        tpl.position.x = -14.2;
        tpl.position.z = 26.6;
        tpl.rotation.y = 0.65;
        group.add(tpl);
      }
    }

    // 4. Real Electric SUVs parked along Boulevard & Currency Vault
    if (installed.includes('electric_suv.glb')) {
      const tpl = await loadTemplate('electric_suv.glb');
      if (tpl && !disposed) {
        normalizeAndGround(tpl, 1.75, 0);
        tpl.position.x = 6.2;
        tpl.position.z = 21.5;
        tpl.rotation.y = -0.35;
        group.add(tpl);

        const suv2 = tpl.clone(true);
        suv2.position.set(-22.5, suv2.position.y, 29.8);
        suv2.rotation.y = Math.PI * 0.5;
        group.add(suv2);
      }
    }

    // 5. Real Luxury Executive MPV parked cleanly on flat boulevard asphalt
    if (installed.includes('luxury_mpv.glb')) {
      const tpl = await loadTemplate('luxury_mpv.glb');
      if (tpl && !disposed) {
        normalizeAndGround(tpl, 1.85, 0);
        tpl.position.x = -0.8;
        tpl.position.z = 29.2;
        tpl.rotation.y = Math.PI * 0.08;
        group.add(tpl);
      }
    }

    // 6. Real Traffic Lights along Virex Bay Boulevard curbs (clear of portico!)
    if (installed.includes('traffic_light.glb')) {
      const tpl = await loadTemplate('traffic_light.glb');
      if (tpl && !disposed) {
        const spots: [number, number, number][] = [
          [-19.5, 25.8, 0],
          [4, 25.8, Math.PI],
          [-19.5, -24.2, 0],
          [4, -24.2, Math.PI],
        ];
        spots.forEach(([x, z, rotY]) => {
          const clone = tpl.clone(true);
          normalizeAndGround(clone, 5.2, 0);
          clone.position.x = x;
          clone.position.z = z;
          clone.rotation.y = rotY;
          group.add(clone);
        });
      }
    }

    // 7. Real Executive & Pilot NPCs clearly visible on HQ portico, Club & Helipad
    if (installed.includes('npc_exec_man.glb')) {
      const tpl = await loadTemplate('npc_exec_man.glb');
      if (tpl && !disposed) {
        const man1 = tpl.clone(true);
        normalizeAndGround(man1, 2.25, 0.35);
        man1.position.x = -7.6;
        man1.position.z = 27.6;
        man1.rotation.y = -0.15;
        group.add(man1);

        const man2 = tpl.clone(true);
        normalizeAndGround(man2, 2.15, 0);
        man2.position.x = 13.8;
        man2.position.z = 12.2;
        man2.rotation.y = 0.65;
        group.add(man2);
      }
    }

    if (installed.includes('npc_exec_woman.glb')) {
      const tpl = await loadTemplate('npc_exec_woman.glb');
      if (tpl && !disposed) {
        const w1 = tpl.clone(true);
        normalizeAndGround(w1, 2.15, 0.35);
        w1.position.x = -13.6;
        w1.position.z = 27.2;
        w1.rotation.y = 0.25;
        group.add(w1);

        // VIP guest visibly standing on the Rooftop Club deck (y = 8.16)
        const w2 = tpl.clone(true);
        normalizeAndGround(w2, 2.15, 8.16);
        w2.position.x = -25.2;
        w2.position.z = -17.0;
        w2.rotation.y = 0.35;
        group.add(w2);
      }
    }

    if (installed.includes('npc_pilot.glb')) {
      const tpl = await loadTemplate('npc_pilot.glb');
      if (tpl && !disposed) {
        // Smart pilot standing on Helipad deck (y = 21.85) beside helicopter.glb
        normalizeAndGround(tpl, 2.15, 21.85);
        tpl.position.x = 25.0;
        tpl.position.z = -3.2;
        tpl.rotation.y = 0.85;
        group.add(tpl);
      }
    }
  });

  return {
    group,
    dispose() {
      disposed = true;
      scene.remove(group);
    },
  };
}
