import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { createDisposalBag, type DisposalBag, type LightingMood } from './types';
import { buildMonuments, type AnimatedMonuments } from './monuments';
import { buildDistrictsAndCoast, type AnimatedEnvironment } from './districts';
import { loadMoodHDRI } from './modelLoader';
import { buildMegaCityPeninsula, type MegaDistrictsRig } from './megaDistrictsBuilder';
import { buildShameerEstate } from './megaEstate';
import { buildMegaTraffic, type MegaTrafficSystem } from './megaTraffic';
import { buildMegaCrowd, type MegaCrowdSystem } from './megaCrowd';
import { buildMansionInteriors } from './mansionInterior';
import { buildDriveableHypercar, type DriveableVehicleRig } from './driveableVehicle';
import { buildSpireMonorail } from './monorail';
import { buildCinemaGraphicsLayer } from './cinemaGraphics';
import { buildSmartCityUpgrade } from './smartCityUpgrade';

export interface AureonWorldInstance {
  scene: THREE.Scene;
  bag: DisposalBag;
  shameerGroup: THREE.Group;
  hypercar: DriveableVehicleRig;
  setTrafficDensity: (scale: number) => void;
  setMansionInteriorVisible: (visible: boolean) => void;
  applyMood: (mood: LightingMood) => void;
  setVaultOpen: (open: boolean) => void;
  isVaultOpen: () => boolean;
  isBlocked: (x: number, z: number) => boolean;
  update: (dt: number, elapsed: number, shameerWalking?: boolean, camera?: THREE.Camera) => void;
  updateShadowTarget: (x: number, z: number) => void;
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
  keyLight.shadow.camera.left = -52;
  keyLight.shadow.camera.right = 52;
  keyLight.shadow.camera.top = 52;
  keyLight.shadow.camera.bottom = -52;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.04;
  scene.add(keyLight);
  scene.add(keyLight.target);
  const keyOffset = new THREE.Vector3(78, 56, -48);

  const rimCyan = new THREE.DirectionalLight('#22d3ee', 0.85);
  rimCyan.position.set(-68, 34, 62);
  scene.add(rimCyan);

  const env: AnimatedEnvironment = buildDistrictsAndCoast(scene, bag);
  const monuments: AnimatedMonuments = buildMonuments(scene, bag);
  const megaCity: MegaDistrictsRig = buildMegaCityPeninsula(scene, bag);
  buildShameerEstate(scene, bag);
  const mansionInteriors = buildMansionInteriors(scene, bag);
  const monorail = buildSpireMonorail(scene, bag);
  const cinemaFX = buildCinemaGraphicsLayer(scene, bag);
  const smartCity = buildSmartCityUpgrade(scene, bag);
  const hypercar = buildDriveableHypercar(scene, bag);
  const megaTraffic: MegaTrafficSystem = buildMegaTraffic(scene, bag);
  const megaCrowd: MegaCrowdSystem = buildMegaCrowd(scene);

  // Smooth lighting transition targets (prevents jarring instant snaps on mood change!)
  const moodGoal = {
    fogColor: new THREE.Color('#3b3248'),
    fogDensity: 0.0044,
    hemiColor: new THREE.Color('#c9b5d6'),
    hemiGround: new THREE.Color('#222638'),
    hemiInt: 1.18,
    keyColor: new THREE.Color('#ffc4a3'),
    keyInt: 1.75,
    rimInt: 0.72,
    envInt: 0.7,
    towerEmissive: 0.72,
    spireEmissive: 0.92,
    zcloudEmissive: 0.88,
    spireLight: 135,
    flagSpot: 78,
    vaultLight: 42,
    shameerSpot: 7.5,
  };
  let moodInit = false;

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

      moodGoal.fogColor.set('#b7d3ec');
      moodGoal.fogDensity = 0.0018;
      moodGoal.hemiColor.set('#e0f2fe');
      moodGoal.hemiGround.set('#64748b');
      moodGoal.hemiInt = 1.5;
      moodGoal.keyColor.set('#fff5e0');
      moodGoal.keyInt = 2.6;
      keyOffset.set(88, 92, -60);
      moodGoal.rimInt = 0.4;
      moodGoal.envInt = 0.92;

      waterUniforms['sunDirection'].value.copy(sunVec).normalize();
      waterUniforms['sunColor'].value.setHex(0xffffff);
      waterUniforms['waterColor'].value.setHex(0x0c6b94);

      moodGoal.towerEmissive = 0.14;
      moodGoal.spireEmissive = 0.22;
      moodGoal.zcloudEmissive = 0.16;
      moodGoal.spireLight = 28;
      moodGoal.flagSpot = 20;
      moodGoal.vaultLight = 24;
      moodGoal.shameerSpot = 3.2;
    } else if (mood === 'golden') {
      skyUniforms['turbidity'].value = 10;
      skyUniforms['rayleigh'].value = 3.2;
      skyUniforms['mieCoefficient'].value = 0.008;
      skyUniforms['mieDirectionalG'].value = 0.88;
      sunVec.setFromSphericalCoords(1, THREE.MathUtils.degToRad(86.2), THREE.MathUtils.degToRad(142));
      skyUniforms['sunPosition'].value.copy(sunVec);

      moodGoal.fogColor.set('#c48155');
      moodGoal.fogDensity = 0.0042;
      moodGoal.hemiColor.set('#cfe4ff');
      moodGoal.hemiGround.set('#996b49');
      moodGoal.hemiInt = 1.3;
      moodGoal.keyColor.set('#ffd599');
      moodGoal.keyInt = 2.25;
      keyOffset.set(95, 42, -80);
      moodGoal.rimInt = 0.45;
      moodGoal.envInt = 0.82;

      waterUniforms['sunDirection'].value.copy(sunVec).normalize();
      waterUniforms['sunColor'].value.setHex(0xffd8a0);
      waterUniforms['waterColor'].value.setHex(0x0b4c6b);

      moodGoal.towerEmissive = 0.42;
      moodGoal.spireEmissive = 0.55;
      moodGoal.zcloudEmissive = 0.48;
      moodGoal.spireLight = 70;
      moodGoal.flagSpot = 45;
      moodGoal.vaultLight = 30;
      moodGoal.shameerSpot = 5.5;
    } else if (mood === 'night') {
      skyUniforms['turbidity'].value = 2;
      skyUniforms['rayleigh'].value = 0.35;
      skyUniforms['mieCoefficient'].value = 0.002;
      skyUniforms['mieDirectionalG'].value = 0.6;
      sunVec.setFromSphericalCoords(1, THREE.MathUtils.degToRad(104), THREE.MathUtils.degToRad(142));
      skyUniforms['sunPosition'].value.copy(sunVec);

      // Clearly readable Night preset: moonlight + ambient fill + lit windows + warm lamps
      moodGoal.fogColor.set('#081022');
      moodGoal.fogDensity = 0.0048;
      moodGoal.hemiColor.set('#4f6cb0');
      moodGoal.hemiGround.set('#121826');
      moodGoal.hemiInt = 0.72;
      moodGoal.keyColor.set('#b4ccf8');
      moodGoal.keyInt = 0.98;
      keyOffset.set(-40, 58, -60);
      moodGoal.rimInt = 1.25;
      moodGoal.envInt = 0.55;

      waterUniforms['sunDirection'].value.set(0.3, 0.25, -0.8).normalize();
      waterUniforms['sunColor'].value.setHex(0x93c5fd);
      waterUniforms['waterColor'].value.setHex(0x051020);

      moodGoal.towerEmissive = 1.25;
      moodGoal.spireEmissive = 1.35;
      moodGoal.zcloudEmissive = 1.25;
      moodGoal.spireLight = 170;
      moodGoal.flagSpot = 110;
      moodGoal.vaultLight = 58;
      moodGoal.shameerSpot = 9.5;
    } else {
      // Twilight (Default) — pastel rose-gold / peach / slate-violet sunset over calm open bay
      skyUniforms['turbidity'].value = 6.2;
      skyUniforms['rayleigh'].value = 3.1;
      skyUniforms['mieCoefficient'].value = 0.0065;
      skyUniforms['mieDirectionalG'].value = 0.86;
      sunVec.setFromSphericalCoords(1, THREE.MathUtils.degToRad(88.2), THREE.MathUtils.degToRad(156));
      skyUniforms['sunPosition'].value.copy(sunVec);

      moodGoal.fogColor.set('#3b3248');
      moodGoal.fogDensity = 0.0044;
      moodGoal.hemiColor.set('#c9b5d6');
      moodGoal.hemiGround.set('#222638');
      moodGoal.hemiInt = 1.18;
      moodGoal.keyColor.set('#ffc4a3');
      moodGoal.keyInt = 1.75;
      keyOffset.set(82, 46, -68);
      rimCyan.color.set('#9ec5f8');
      moodGoal.rimInt = 0.72;
      moodGoal.envInt = 0.7;

      waterUniforms['sunDirection'].value.copy(sunVec).normalize();
      waterUniforms['sunColor'].value.setHex(0xffb899);
      waterUniforms['waterColor'].value.setHex(0x0a1c2e);

      moodGoal.towerEmissive = 0.72;
      moodGoal.spireEmissive = 0.92;
      moodGoal.zcloudEmissive = 0.88;
      moodGoal.spireLight = 135;
      moodGoal.flagSpot = 78;
      moodGoal.vaultLight = 42;
      moodGoal.shameerSpot = 7.5;
    }

    if (!moodInit) {
      moodInit = true;
      fog.color.copy(moodGoal.fogColor);
      fog.density = moodGoal.fogDensity;
      hemi.color.copy(moodGoal.hemiColor);
      hemi.groundColor.copy(moodGoal.hemiGround);
      hemi.intensity = moodGoal.hemiInt;
      keyLight.color.copy(moodGoal.keyColor);
      keyLight.intensity = moodGoal.keyInt;
      rimCyan.intensity = moodGoal.rimInt;
      scene.environmentIntensity = moodGoal.envInt;
      env.districtTowerMats.forEach((m) => (m.emissiveIntensity = moodGoal.towerEmissive));
      monuments.spireMat.emissiveIntensity = moodGoal.spireEmissive;
      monuments.zcloudGlassMat.emissiveIntensity = moodGoal.zcloudEmissive;
      monuments.spirePointLight.intensity = moodGoal.spireLight;
      monuments.flagSpot.intensity = moodGoal.flagSpot;
      monuments.vaultLight.intensity = moodGoal.vaultLight;
      monuments.shameer.keySpot.intensity = moodGoal.shameerSpot;
    }
  };

  applyMood(initialMood);

  const update = (dt: number, elapsed: number, shameerWalking = false, camera?: THREE.Camera) => {
    // Smooth physically-based lighting preset interpolation
    const lr = 1 - Math.exp(-3.2 * dt);
    fog.color.lerp(moodGoal.fogColor, lr);
    fog.density = THREE.MathUtils.lerp(fog.density, moodGoal.fogDensity, lr);
    hemi.color.lerp(moodGoal.hemiColor, lr);
    hemi.groundColor.lerp(moodGoal.hemiGround, lr);
    hemi.intensity = THREE.MathUtils.lerp(hemi.intensity, moodGoal.hemiInt, lr);
    keyLight.color.lerp(moodGoal.keyColor, lr);
    keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, moodGoal.keyInt, lr);
    rimCyan.intensity = THREE.MathUtils.lerp(rimCyan.intensity, moodGoal.rimInt, lr);
    scene.environmentIntensity = THREE.MathUtils.lerp(scene.environmentIntensity, moodGoal.envInt, lr);
    env.districtTowerMats.forEach((m) => {
      m.emissiveIntensity = THREE.MathUtils.lerp(m.emissiveIntensity, moodGoal.towerEmissive, lr);
    });
    monuments.spireMat.emissiveIntensity = THREE.MathUtils.lerp(monuments.spireMat.emissiveIntensity, moodGoal.spireEmissive, lr);
    monuments.zcloudGlassMat.emissiveIntensity = THREE.MathUtils.lerp(monuments.zcloudGlassMat.emissiveIntensity, moodGoal.zcloudEmissive, lr);
    monuments.spirePointLight.intensity = THREE.MathUtils.lerp(monuments.spirePointLight.intensity, moodGoal.spireLight, lr);
    monuments.flagSpot.intensity = THREE.MathUtils.lerp(monuments.flagSpot.intensity, moodGoal.flagSpot, lr);
    monuments.vaultLight.intensity = THREE.MathUtils.lerp(monuments.vaultLight.intensity, moodGoal.vaultLight, lr);
    monuments.shameer.keySpot.intensity = THREE.MathUtils.lerp(monuments.shameer.keySpot.intensity, moodGoal.shameerSpot, lr);

    // 3D / Photoreal Shameer subtle breathing & camera-facing sway
    monuments.shameer.update(dt, elapsed, shameerWalking, camera);

    // Amethyst Spire crystal & subtle light beam pulse
    monuments.crystal.rotation.y = elapsed * 0.52;
    monuments.crystal.position.y = 55.2 + Math.sin(elapsed * 1.35) * 0.7;
    (monuments.beam.material as THREE.MeshBasicMaterial).opacity =
      0.038 + Math.sin(elapsed * 1.6) * 0.014;

    // Upgraded multi-harmonic cloth simulation (wind gusts + trailing flutter + gravity sag!)
    const posAttr = monuments.flagGeo.attributes.position as THREE.BufferAttribute;
    const base = monuments.flagBasePos;
    const gust = 1.0 + Math.sin(elapsed * 0.72) * 0.34;
    for (let i = 0; i < posAttr.count; i++) {
      const bx = base[i * 3];
      const by = base[i * 3 + 1];
      const waveFactor = bx / 9.2;
      const ripple =
        (Math.sin(bx * 0.92 - elapsed * 4.2 + by * 0.32) * 0.48 +
          Math.sin(bx * 1.95 - elapsed * 6.8 - by * 0.5) * 0.16 +
          Math.cos(by * 1.1 + elapsed * 3.1) * 0.08) *
        waveFactor *
        gust;
      const sag = -Math.pow(waveFactor, 1.7) * 0.34;
      posAttr.setY(i, by + sag);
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

    // Flying patrol helicopter orbiting smoothly around Virex Bay with banking tilt
    const hAngle = elapsed * 0.16;
    const hNext = hAngle + 0.04;
    const hx = Math.cos(hAngle) * 64;
    const hz = Math.sin(hAngle) * 44 - 8;
    const hy = 38 + Math.sin(elapsed * 0.55) * 2.4;
    env.patrolHeli.position.set(hx, hy, hz);
    env.patrolHeli.lookAt(Math.cos(hNext) * 64, hy, Math.sin(hNext) * 44 - 8);
    env.patrolHeli.rotation.z = 0.16; // gentle bank into the turn
    env.patrolMainRotor.rotation.y += dt * 16;
    env.patrolTailRotor.rotation.x += dt * 24;

    // Cruising marina speedboats gliding along coastal bay spline loop
    env.cruisingBoats.forEach((b) => {
      b.t = (b.t + dt * b.speed) % 1;
      const p = env.boatCurve.getPointAt(b.t);
      const ahead = env.boatCurve.getPointAt((b.t + 0.015) % 1);
      b.group.position.set(p.x, -0.45 + Math.sin(elapsed * 1.8 + b.t * 10) * 0.09, p.z);
      b.group.lookAt(ahead.x, b.group.position.y, ahead.z);
    });

    // Gentle coastal breeze swaying sculpted palm crowns
    env.palmCrowns.forEach((crown, idx) => {
      crown.rotation.z = Math.sin(elapsed * 1.15 + idx * 0.8) * 0.045;
      crown.rotation.x = Math.cos(elapsed * 0.9 + idx * 0.6) * 0.03;
    });

    // REAL Water shader wave animation
    env.water.material.uniforms['time'].value += dt * 0.55;

    // Single unified traffic fleet, rigged walking pedestrians & animated districts (zero duplicate layers!)
    monorail.update(elapsed);
    cinemaFX.update(elapsed);
    smartCity.update(dt, elapsed);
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
    // Shameer Private Estate Mega Mansion footprint
    if (x > -168 && x < -118 && z > 22 && z < 64) return true;
    // Flanking left & right skyline clusters
    if (x > -92 && x < -44 && z > -24 && z < -4) return true;
    if (x > 46 && x < 94 && z > -22 && z < -2) return true;
    // Beach Club & Pub buildings
    if (x > -108 && x < -92 && z > 100 && z < 116) return true;
    if (x > -36 && x < -20 && z > 100 && z < 116) return true;
    return false;
  };

  return {
    scene,
    bag,
    shameerGroup: monuments.shameer.group,
    hypercar,
    setTrafficDensity: (scale: number) => megaTraffic.setDensityScale(scale),
    setMansionInteriorVisible: (visible: boolean) => mansionInteriors.setVisible(visible),
    applyMood,
    setVaultOpen: (open: boolean) => monuments.vault.setOpen(open),
    isVaultOpen: () => monuments.vault.isOpen(),
    isBlocked,
    update,
    updateShadowTarget(x: number, z: number) {
      keyLight.target.position.set(x, 0, z);
      keyLight.position.set(x + keyOffset.x, keyOffset.y, z + keyOffset.z);
    },
    dispose() {
      scene.environment = null;
      envTarget?.dispose();
      envTarget = null;
      megaCrowd.dispose();
      monuments.shameer.dispose();
      sky.geometry.dispose();
      (sky.material as THREE.Material).dispose();
      bag.disposeAll();
    },
  };
}
