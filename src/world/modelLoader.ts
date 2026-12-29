import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import type { LightingMood } from './types';

export type ModelSlot =
  | 'shameer'
  | 'hypercar'
  | 'helicopter'
  | 'yacht'
  | 'palm'
  | 'skyscrapers'
  | 'tower_fins'
  | 'tower_ribbon'
  | 'bike'
  | 'electric_suv'
  | 'luxury_mpv'
  | 'npc_exec_man'
  | 'npc_exec_woman'
  | 'npc_pilot'
  | 'traffic_light'
  | 'city_avenue'
  | 'waterfront_road'
  | 'mansion_living_room'
  | 'mansion_creator_studio'
  | 'mansion_home_cinema'
  | 'mansion_master_bedroom'
  | 'resort_pool'
  | 'beach_pool_club'
  | 'pub';

export const EXPECTED_MODEL_FILES: Record<ModelSlot, string> = {
  shameer: 'shameer.glb',
  hypercar: 'hypercar.glb',
  helicopter: 'helicopter.glb',
  yacht: 'yacht.glb',
  palm: 'palm.glb',
  skyscrapers: 'skyscrapers.glb',
  tower_fins: 'tower_fins.glb',
  tower_ribbon: 'tower_ribbon.glb',
  bike: 'bike.glb',
  electric_suv: 'electric_suv.glb',
  luxury_mpv: 'luxury_mpv.glb',
  npc_exec_man: 'npc_exec_man.glb',
  npc_exec_woman: 'npc_exec_woman.glb',
  npc_pilot: 'npc_pilot.glb',
  traffic_light: 'traffic_light.glb',
  city_avenue: 'city_avenue.glb',
  waterfront_road: 'waterfront_road.glb',
  mansion_living_room: 'packs/interiors/mansion_living_room.glb',
  mansion_creator_studio: 'packs/interiors/mansion_creator_studio.glb',
  mansion_home_cinema: 'packs/interiors/mansion_home_cinema.glb',
  mansion_master_bedroom: 'packs/interiors/mansion_master_bedroom.glb',
  resort_pool: 'luxury/scenes/resort_pool.glb',
  beach_pool_club: 'packs/aureon/beach_pool_club.glb',
  pub: 'packs/aureon/pub.glb',
};

export const EXPECTED_HDRI_FILES: Record<LightingMood, string> = {
  golden: 'golden_hour.hdr',
  twilight: 'twilight.hdr',
  night: 'night_city.hdr',
  daylight: 'golden_hour.hdr',
};

export interface LoadedGLBAsset {
  root: THREE.Group;
  animations: THREE.AnimationClip[];
  dispose: () => void;
}

export interface CharacterAnimationController {
  mixer: THREE.AnimationMixer;
  hasIdle: boolean;
  hasWalk: boolean;
  setWalking: (walking: boolean) => void;
  update: (dt: number) => void;
  dispose: () => void;
}

export interface RotorHandles {
  mainRotor: THREE.Object3D | null;
  tailRotor: THREE.Object3D | null;
}

export type SlotLoadState = 'fallback' | 'loading' | 'loaded' | 'error';

export interface AssetStatusSnapshot {
  models: Record<ModelSlot, SlotLoadState>;
  hdri: Record<LightingMood, SlotLoadState>;
  activeHdriMood: LightingMood;
}

const status: AssetStatusSnapshot = {
  models: {
    shameer: 'fallback',
    hypercar: 'fallback',
    helicopter: 'fallback',
    yacht: 'fallback',
    palm: 'fallback',
    skyscrapers: 'fallback',
    tower_fins: 'fallback',
    tower_ribbon: 'fallback',
    bike: 'fallback',
    electric_suv: 'fallback',
    luxury_mpv: 'fallback',
    npc_exec_man: 'fallback',
    npc_exec_woman: 'fallback',
    npc_pilot: 'fallback',
    traffic_light: 'fallback',
    city_avenue: 'fallback',
    waterfront_road: 'fallback',
    mansion_living_room: 'fallback',
    mansion_creator_studio: 'fallback',
    mansion_home_cinema: 'fallback',
    mansion_master_bedroom: 'fallback',
    resort_pool: 'fallback',
    beach_pool_club: 'fallback',
    pub: 'fallback',
  },
  hdri: {
    daylight: 'fallback',
    golden: 'fallback',
    twilight: 'fallback',
    night: 'fallback',
  },
  activeHdriMood: 'twilight',
};

const listeners = new Set<(snap: AssetStatusSnapshot) => void>();

function emitStatus() {
  const clone: AssetStatusSnapshot = {
    models: { ...status.models },
    hdri: { ...status.hdri },
    activeHdriMood: status.activeHdriMood,
  };
  listeners.forEach((fn) => fn(clone));
}

export function getAssetStatus(): AssetStatusSnapshot {
  return {
    models: { ...status.models },
    hdri: { ...status.hdri },
    activeHdriMood: status.activeHdriMood,
  };
}

export function subscribeAssetStatus(
  fn: (snap: AssetStatusSnapshot) => void
): () => void {
  listeners.add(fn);
  fn(getAssetStatus());
  return () => listeners.delete(fn);
}

let cachedModelManifest: string[] | null = null;
let inFlightModelManifest: Promise<string[]> | null = null;
let cachedEnvManifest: string[] | null = null;
let inFlightEnvManifest: Promise<string[]> | null = null;
let gltfLoaderInstance: GLTFLoader | null = null;
let dracoLoaderInstance: DRACOLoader | null = null;
let rgbeLoaderInstance: RGBELoader | null = null;

function getGLTFLoader(): GLTFLoader {
  if (!gltfLoaderInstance) {
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);
    gltfLoaderInstance = loader;
    dracoLoaderInstance = draco;
  }
  return gltfLoaderInstance;
}

function getRGBELoader(): RGBELoader {
  if (!rgbeLoaderInstance) {
    rgbeLoaderInstance = new RGBELoader();
  }
  return rgbeLoaderInstance;
}

export function disposeSharedLoaders() {
  dracoLoaderInstance?.dispose();
  dracoLoaderInstance = null;
  gltfLoaderInstance = null;
  rgbeLoaderInstance = null;
}

async function getInstalledModels(): Promise<string[]> {
  if (cachedModelManifest) return cachedModelManifest;
  if (inFlightModelManifest) return inFlightModelManifest;
  inFlightModelManifest = fetch('/models/manifest.json')
    .then(async (res) => {
      if (!res.ok) return [];
      const data = (await res.json()) as { installed?: string[] };
      cachedModelManifest = Array.isArray(data.installed) ? data.installed : [];
      return cachedModelManifest;
    })
    .catch(() => {
      cachedModelManifest = [];
      return [];
    });
  return inFlightModelManifest;
}

async function getInstalledHDRIs(): Promise<string[]> {
  if (cachedEnvManifest) return cachedEnvManifest;
  if (inFlightEnvManifest) return inFlightEnvManifest;
  inFlightEnvManifest = fetch('/env/manifest.json')
    .then(async (res) => {
      if (!res.ok) return [];
      const data = (await res.json()) as { installed?: string[] };
      cachedEnvManifest = Array.isArray(data.installed) ? data.installed : [];
      return cachedEnvManifest;
    })
    .catch(() => {
      cachedEnvManifest = [];
      return [];
    });
  return inFlightEnvManifest;
}

function normalizeObject(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      const std = m as THREE.MeshStandardMaterial;
      if (std.map) {
        std.map.colorSpace = THREE.SRGBColorSpace;
        std.map.needsUpdate = true;
      }
      if (std.emissiveMap) {
        std.emissiveMap.colorSpace = THREE.SRGBColorSpace;
        std.emissiveMap.needsUpdate = true;
      }
    });
  });
}

export function alignToGround(
  root: THREE.Object3D,
  targetHeight?: number,
  surfaceY = 0
) {
  root.updateMatrixWorld(true);
  if (targetHeight && targetHeight > 0) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    if (size.y > 0.001) {
      root.scale.multiplyScalar(targetHeight / size.y);
      root.updateMatrixWorld(true);
    }
  }
  const alignedBox = new THREE.Box3().setFromObject(root);
  if (Number.isFinite(alignedBox.min.y)) {
    root.position.y += surfaceY - alignedBox.min.y;
  }
}

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      const std = m as THREE.MeshStandardMaterial;
      std.map?.dispose();
      std.normalMap?.dispose();
      std.roughnessMap?.dispose();
      std.metalnessMap?.dispose();
      std.emissiveMap?.dispose();
      std.aoMap?.dispose();
      m.dispose();
    });
  });
}

export async function tryLoadModelAsset(
  slot: ModelSlot,
  targetHeight?: number,
  surfaceY = 0
): Promise<LoadedGLBAsset | null> {
  const filename = EXPECTED_MODEL_FILES[slot];
  const installed = await getInstalledModels();
  if (!installed.includes(filename)) {
    status.models[slot] = 'fallback';
    emitStatus();
    return null;
  }

  status.models[slot] = 'loading';
  emitStatus();

  return new Promise((resolve) => {
    getGLTFLoader().load(
      `/models/${filename}`,
      (gltf) => {
        const root = gltf.scene;
        normalizeObject(root);
        alignToGround(root, targetHeight, surfaceY);
        status.models[slot] = 'loaded';
        emitStatus();
        resolve({
          root,
          animations: gltf.animations ?? [],
          dispose: () => disposeObjectTree(root),
        });
      },
      undefined,
      () => {
        status.models[slot] = 'error';
        emitStatus();
        resolve(null);
      }
    );
  });
}

export function bindCharacterAnimations(
  root: THREE.Object3D,
  animations: THREE.AnimationClip[]
): CharacterAnimationController | null {
  if (!animations.length) return null;
  const mixer = new THREE.AnimationMixer(root);

  const idleClip = animations.find((c) => /idle/i.test(c.name)) ?? animations[0];
  const walkClip = animations.find((c) => /walk|run/i.test(c.name));

  const idleAction = idleClip ? mixer.clipAction(idleClip) : null;
  const walkAction = walkClip ? mixer.clipAction(walkClip) : null;

  let currentlyWalking = false;
  if (idleAction) idleAction.play();

  return {
    mixer,
    hasIdle: Boolean(idleAction),
    hasWalk: Boolean(walkAction),
    setWalking(walking: boolean) {
      if (walking === currentlyWalking) return;
      currentlyWalking = walking;
      if (walking && walkAction && idleAction) {
        walkAction.reset().fadeIn(0.22).play();
        idleAction.fadeOut(0.22);
      } else if (!walking && idleAction && walkAction) {
        idleAction.reset().fadeIn(0.24).play();
        walkAction.fadeOut(0.24);
      }
    },
    update(dt: number) {
      mixer.update(dt);
    },
    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
    },
  };
}

export function findHelicopterRotors(root: THREE.Object3D): RotorHandles {
  let mainRotor: THREE.Object3D | null = null;
  let tailRotor: THREE.Object3D | null = null;
  root.traverse((obj) => {
    if (/main[_-]?rotor/i.test(obj.name)) mainRotor = obj;
    if (/tail[_-]?rotor/i.test(obj.name)) tailRotor = obj;
  });
  return { mainRotor, tailRotor };
}

export async function loadMoodHDRI(
  mood: LightingMood,
  renderer: THREE.WebGLRenderer
): Promise<THREE.WebGLRenderTarget | null> {
  status.activeHdriMood = mood;
  const filename = EXPECTED_HDRI_FILES[mood];
  const installed = await getInstalledHDRIs();
  if (!installed.includes(filename)) {
    status.hdri[mood] = 'fallback';
    emitStatus();
    return null;
  }

  status.hdri[mood] = 'loading';
  emitStatus();

  return new Promise((resolve) => {
    getRGBELoader().load(
      `/env/${filename}`,
      (hdrTex) => {
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const target = pmrem.fromEquirectangular(hdrTex);
        hdrTex.dispose();
        pmrem.dispose();
        status.hdri[mood] = 'loaded';
        emitStatus();
        resolve(target);
      },
      undefined,
      () => {
        status.hdri[mood] = 'error';
        emitStatus();
        resolve(null);
      }
    );
  });
}
