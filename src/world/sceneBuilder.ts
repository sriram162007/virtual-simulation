import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { createDisposalBag, type DisposalBag, type LightingMood } from './types';
import { buildMonuments, type AnimatedMonuments } from './monuments';
import { buildDistrictsAndCoast, type AnimatedEnvironment } from './districts';
import { buildTrafficAndBeacons, type TrafficSystem } from './traffic';
import { buildLifestyleZones, type LifestyleZonesRig } from './lifestyleZones';
import { mountRealWorldAssets } from './realWorldAssets';
import { loadMoodHDRI } from './modelLoader';
import { buildMegaCityPeninsula, type MegaDistrictsRig } from './megaDistrictsBuilder';
import { buildShameerEstate } from './megaEstate';
import { buildMegaTraffic, type MegaTrafficSystem } from './megaTraffic';
import { buildMegaCrowd, type MegaCrowdSystem } from './megaCrowd';
import { buildMansionInteriors } from './mansionInterior';
import { buildDriveableHypercar, type DriveableVehicleRig } from './driveableVehicle';

export interface AureonWorldInstance {
  scene: THREE.Scene;
  bag: DisposalBag;
  shameerGroup: THREE.Group;
  hypercar: DriveableVehicleRig;
  setTrafficDensity: (scale: number) => void;
  applyMood: (mood: LightingMood) => void;
  setVaultOpen: (open: boolean) => void;
  isVaultOpen: () => boolean;
  isBlocked: (x: number, z: number) => boolean;
  update: (dt: number, elapsed: number, shameerWalking?: boolean, camera?: THREE.Camera) => void;
  dispose: () => void;
}

export function buildAureonWorld(
  renderer: THREE.WebGLRenderer,
  initialMood: LightingMood = 'twilight'
): AureonWorldInstance {
  const bag = createDisposalBag();
  const scene = new THREE.Scene();

  // Default synthetic RoomEnvironment fallback (used silently until public/env/*.hdr is installed)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  let envTarget: THREE.WebGLRenderTarget | null = pmrem.fromScene(roomEnv, 0.04);
  let activeIsHDRI = false;
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.65;
  roomEnv.dispose();
  pmrem.dispose();

  // Real Atmospheric Scattering Sky Shader (Three.js Sky)
  const sky = new Sky();
  sky.scale.setScalar(460);
  scene.add(sky);
  const skyUniforms = sky.material.uniforms;
  const sunVec = new THREE.Vector3();

  // Atmospheric fog
  const fog = new THREE.FogExp2('#162340', 0.0036);
  scene.fog = fog;

  // Lighting rig
  const hemi = new THREE.HemisphereLight('#85b9f2', '#1a1f30', 1.0);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight('#ffd7a1', 1.65);
  keyLight.position.set(78, 66, -42);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -65;
  keyLight.shadow.camera.right = 65;
  keyLight.shadow.camera.top = 65;
  keyLight.shadow.camera.bottom = -65;
  scene.add(keyLight);

  const rimCyan = new THREE.DirectionalLight('#22d3ee', 0.85);
  rimCyan.position.set(-68, 34, 62);
  scene.add(rimCyan);

  const env: AnimatedEnvironment = buildDistrictsAndCoast(scene, bag);
  const monuments: AnimatedMonuments = buildMonuments(scene, bag);
  const traffic: TrafficSystem = buildTrafficAndBeacons(scene, bag);
  const lifestyle: LifestyleZonesRig = buildLifestyleZones(scene, bag);
  const megaCity: MegaDistrictsRig = buildMegaCityPeninsula(scene, bag);
  buildShameerEstate(scene, bag);
  buildMansionInteriors(scene, bag);
  const hypercar = buildDriveableHypercar(scene, bag);
  const megaTraffic: MegaTrafficSystem = buildMegaTraffic(scene, bag);
  const megaCrowd: MegaCrowdSystem = buildMegaCrowd(scene);
  const realAssets = mountRealWorldAssets(scene, bag);

  const applyMood = (mood: LightingMood) => {
    const waterUniforms = env.water.material.uniforms;

    // Attempt loading real 1K CC0 outdoor HDRI from public/env/ (disposing previous PMREM target cleanly!)
    loadMoodHDRI(mood, renderer).then((hdriTarget) => {
      if (hdriTarget) {
        envTarget?.dispose();
        envTarget = hdriTarget;
        scene.environment = hdriTarget.texture;
        activeIsHDRI = true;
      } else if (activeIsHDRI) {
        // Revert cleanly to synthetic RoomEnvironment fallback if mood HDRI is missing
        const p = new THREE.PMREMGenerator(renderer);
        const re = new RoomEnvironment();
        const fb = p.fromScene(re, 0.04);
        envTarget?.dispose();
        envTarget = fb;
        scene.environment = fb.texture;
        activeIsHDRI = false;
        re.dispose();
        p.dispose();
      }
    });

    if (mood === 'daylight') {
      skyUniforms['turbidity'].value = 3.2;
      skyUniforms['rayleigh'].value = 1.6;
      skyUniforms['mieCoefficient'].value = 0.004;
      skyUniforms['mieDirectionalG'].value = 0.78;
      sunVec.setFromSphericalCoords(1, THREE.MathUtils.degToRad(52), THREE.MathUtils.degToRad(138));
      skyUniforms['sunPosition'].value.copy(sunVec);

      fog.color.set('#b7d3ec');
      fog.density = 0.0018;
      hemi.color.set('#e0f2fe');
      hemi.groundColor.set('#64748b');
      hemi.intensity = 1.5;
      keyLight.color.set('#fff5e0');
      keyLight.intensity = 2.6;
      keyLight.position.set(88, 92, -60);
      rimCyan.intensity = 0.4;
      scene.environmentIntensity = 0.92;

      waterUniforms['sunDirection'].value.copy(sunVec).normalize();
      waterUniforms['sunColor'].value.setHex(0xffffff);
      waterUniforms['waterColor'].value.setHex(0x0c6b94);

      env.districtTowerMats.forEach((m) => (m.emissiveIntensity = 0.14));
      monuments.spireMat.emissiveIntensity = 0.22;
      monuments.zcloudGlassMat.emissiveIntensity = 0.16;
      monuments.spirePointLight.intensity = 28;
      monuments.flagSpot.intensity = 20;
      monuments.vaultLight.intensity = 24;
      monuments.shameer.keySpot.intensity = 3.2;
    } else if (mood === 'golden') {
      skyUniforms['turbidity'].value = 10;
      skyUniforms['rayleigh'].value = 3.2;
      skyUniforms['mieCoefficient'].value = 0.008;
      skyUniforms['mieDirectionalG'].value = 0.88;
      sunVec.setFromSphericalCoords(1, THREE.MathUtils.degToRad(86.2), THREE.MathUtils.degToRad(142));
      skyUniforms['sunPosition'].value.copy(sunVec);

      fog.color.set('#c48155');
      fog.density = 0.003;
      hemi.color.set('#cfe4ff');
      hemi.groundColor.set('#996b49');
      hemi.intensity = 1.3;
      keyLight.color.set('#ffd599');
      keyLight.intensity = 2.25;
      keyLight.position.set(95, 42, -80);
      rimCyan.intensity = 0.45;
      scene.environmentIntensity = 0.82;

      waterUniforms['sunDirection'].value.copy(sunVec).normalize();
      waterUniforms['sunColor'].value.setHex(0xffd8a0);
      waterUniforms['waterColor'].value.setHex(0x0b4c6b);

      env.districtTowerMats.forEach((m) => (m.emissiveIntensity = 0.42));
      monuments.spireMat.emissiveIntensity = 0.55;
      monuments.zcloudGlassMat.emissiveIntensity = 0.48;
      monuments.spirePointLight.intensity = 70;
      monuments.flagSpot.intensity = 45;
      monuments.vaultLight.intensity = 30;
      monuments.shameer.keySpot.intensity = 5.5;
    } else if (mood === 'night') {
      skyUniforms['turbidity'].value = 2;
      skyUniforms['rayleigh'].value = 0.35;
      skyUniforms['mieCoefficient'].value = 0.002;
      skyUniforms['mieDirectionalG'].value = 0.6;
      sunVec.setFromSphericalCoords(1, THREE.MathUtils.degToRad(104), THREE.MathUtils.degToRad(142));
      skyUniforms['sunPosition'].value.copy(sunVec);

      fog.color.set('#050914');
      fog.density = 0.0044;
      hemi.color.set('#3d5a99');
      hemi.groundColor.set('#090b12');
      hemi.intensity = 0.58;
      keyLight.color.set('#9ab8f5');
      keyLight.intensity = 0.78;
      keyLight.position.set(-40, 58, -60);
      rimCyan.intensity = 1.2;
      scene.environmentIntensity = 0.48;

      waterUniforms['sunDirection'].value.set(0.3, 0.25, -0.8).normalize();
      waterUniforms['sunColor'].value.setHex(0x93c5fd);
      waterUniforms['waterColor'].value.setHex(0x030b16);

      env.districtTowerMats.forEach((m) => (m.emissiveIntensity = 1.2));
      monuments.spireMat.emissiveIntensity = 1.35;
      monuments.zcloudGlassMat.emissiveIntensity = 1.25;
      monuments.spirePointLight.intensity = 170;
      monuments.flagSpot.intensity = 105;
      monuments.vaultLight.intensity = 52;
      monuments.shameer.keySpot.intensity = 9.5;
    } else {
      // Twilight (Default) — luminous sapphire blue-hour horizon melting sea into sky
      skyUniforms['turbidity'].value = 3.8;
      skyUniforms['rayleigh'].value = 2.4;
      skyUniforms['mieCoefficient'].value = 0.0038;
      skyUniforms['mieDirectionalG'].value = 0.8;
      sunVec.setFromSphericalCoords(1, THREE.MathUtils.degToRad(86.5), THREE.MathUtils.degToRad(142));
      skyUniforms['sunPosition'].value.copy(sunVec);

      fog.color.set('#1a2b4a');
      fog.density = 0.0046;
      hemi.color.set('#9ec5f8');
      hemi.groundColor.set('#1e2638');
      hemi.intensity = 1.15;
      keyLight.color.set('#ffd0a1');
      keyLight.intensity = 1.55;
      keyLight.position.set(78, 56, -48);
      rimCyan.intensity = 0.9;
      scene.environmentIntensity = 0.65;

      waterUniforms['sunDirection'].value.set(0.55, 0.22, -0.75).normalize();
      waterUniforms['sunColor'].value.setHex(0xffbe88);
      waterUniforms['waterColor'].value.setHex(0x07263d);

      env.districtTowerMats.forEach((m) => (m.emissiveIntensity = 0.85));
      monuments.spireMat.emissiveIntensity = 0.95;
      monuments.zcloudGlassMat.emissiveIntensity = 0.9;
      monuments.spirePointLight.intensity = 120;
      monuments.flagSpot.intensity = 78;
      monuments.vaultLight.intensity = 42;
      monuments.shameer.keySpot.intensity = 7.5;
    }
  };

  applyMood(initialMood);

  const update = (dt: number, elapsed: number, shameerWalking = false, camera?: THREE.Camera) => {
    // 3D / Photoreal Shameer subtle breathing & camera-facing sway
    monuments.shameer.update(dt, elapsed, shameerWalking, camera);

    // Amethyst Spire crystal & subtle light beam pulse
    monuments.crystal.rotation.y = elapsed * 0.52;
    monuments.crystal.position.y = 53.5 + Math.sin(elapsed * 1.35) * 0.7;
    (monuments.beam.material as THREE.MeshBasicMaterial).opacity =
      0.038 + Math.sin(elapsed * 1.6) * 0.014;

    // Vertex-animated waving silk Flag of Aureon
    const posAttr = monuments.flagGeo.attributes.position as THREE.BufferAttribute;
    const base = monuments.flagBasePos;
    for (let i = 0; i < posAttr.count; i++) {
      const bx = base[i * 3];
      const by = base[i * 3 + 1];
      const waveFactor = bx / 9.2;
      const ripple =
        Math.sin(bx * 0.9 - elapsed * 4.0 + by * 0.32) * 0.44 * waveFactor +
        Math.sin(bx * 1.85 - elapsed * 6.2) * 0.14 * waveFactor;
      posAttr.setZ(i, ripple);
    }
    posAttr.needsUpdate = true;
    monuments.flagGeo.computeVertexNormals();

    // Update interactive Luxury Reserve Currency Vault (door hinge, wheel, coin)
    monuments.vault.update(dt, elapsed);

    // Coastal yachts bobbing gently
    env.yachts.forEach((y, i) => {
      y.position.y = -0.22 + Math.sin(elapsed * 1.05 + i * 1.7) * 0.12;
      y.rotation.z = Math.sin(elapsed * 0.7 + i) * 0.018;
    });

    // Executive helicopter main + tail rotor spinning & beacon pulse
    env.heliRotor.rotation.y += dt * 11;
    env.heliTailRotor.rotation.x += dt * 18;
    env.heliBeacons.color.setHex(Math.sin(elapsed * 4) > 0 ? 0xf8e3a1 : 0x22d3ee);

    // REAL Water shader wave animation
    env.water.material.uniforms['time'].value += dt * 0.55;

    // Moving boulevard cars, Mega City highway traffic, pedestrians & ambient beacons
    traffic.update(dt, elapsed);
    lifestyle.update(dt, elapsed);
    megaTraffic.update(dt);
    megaCrowd.update(dt);
    megaCity.update(elapsed);
  };

  // Expanded peninsula collision bounds so Shameer can explore Estate, Beach, Park, Airport & Downtown!
  const isBlocked = (x: number, z: number): boolean => {
    if (x < -210 || x > 224 || z < -165 || z > 130) return true;
    // ZCloud Digitech main tower footprint at (-10, 16)
    if (x > -18.2 && x < -1.8 && z > 9.5 && z < 23.0) return true;
    // Amethyst Spire podium at (0, -12)
    if (Math.hypot(x - 0, z + 12) < 11.4) return true;
    // Helipad tower base at (28, -6)
    if (Math.hypot(x - 28, z + 6) < 6.4) return true;
    // Currency Vault rear wall
    const dv = Math.hypot(x - 18, z - 3);
    if (dv < 8.0 && dv > 4.2 && z < 1.5) return true;
    // Flag pedestal at (-26, 2)
    if (Math.hypot(x + 26, z - 2) < 3.6) return true;
    return false;
  };

  return {
    scene,
    bag,
    shameerGroup: monuments.shameer.group,
    hypercar,
    setTrafficDensity: (scale: number) => megaTraffic.setDensityScale(scale),
    applyMood,
    setVaultOpen: (open: boolean) => monuments.vault.setOpen(open),
    isVaultOpen: () => monuments.vault.isOpen(),
    isBlocked,
    update,
    dispose() {
      scene.environment = null;
      envTarget?.dispose();
      envTarget = null;
      megaCrowd.dispose();
      monuments.shameer.dispose();
      realAssets.dispose();
      sky.geometry.dispose();
      (sky.material as THREE.Material).dispose();
      bag.disposeAll();
    },
  };
}
