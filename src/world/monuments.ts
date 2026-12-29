import * as THREE from 'three';
import type { DisposalBag } from './types';
import {
  createAureonFlagTexture,
  createSkyscraperWindowTextures,
  createZCloudSignTexture,
} from './textures';
import { buildShameerCharacter, type ShameerCharacterRig } from './shameerCharacter';
import { tryLoadModelAsset } from './modelLoader';
import { buildLuxuryCurrencyVault, type CurrencyVaultRig } from './currencyVault';

export interface AnimatedMonuments {
  shameer: ShameerCharacterRig;
  vault: CurrencyVaultRig;
  crystal: THREE.Mesh;
  beam: THREE.Mesh;
  flagGeo: THREE.PlaneGeometry;
  flagBasePos: Float32Array;
  spirePointLight: THREE.PointLight;
  zcloudSignMat: THREE.MeshBasicMaterial;
  spireMat: THREE.MeshStandardMaterial;
  zcloudGlassMat: THREE.MeshStandardMaterial;
  flagSpot: THREE.PointLight;
  vaultLight: THREE.PointLight;
}

/**
 * Builds the hero landmarks of the Sovereign Republic of Aureon:
 * 1. Amethyst Spire (tapered faceted obsidian tower + glowing violet crystal crown)
 * 2. ZCloud Digitech Global HQ + Sculpted Matte-Black Hypercar + 3D SHAMEER standing out front
 * 3. Waving 3D Flag of Aureon (silk sheen + upward spotlight)
 * 4. Bright, gleaming ◈ 1,000 Aureon Credit Currency Vault & heavy milled sovereign coin
 */
export function buildMonuments(scene: THREE.Scene, bag: DisposalBag): AnimatedMonuments {
  const goldMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#e0b940',
      metalness: 0.94,
      roughness: 0.18,
    })
  );
  const obsidianMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#0e131e',
      metalness: 0.78,
      roughness: 0.2,
    })
  );

  // ------------------------------------------------------------------
  // 1. AMETHYST SPIRE LANDMARK (CENTERPIECE) at (0, 0, -12)
  // ------------------------------------------------------------------
  const spireGroup = new THREE.Group();
  spireGroup.position.set(0, 0, -12);
  scene.add(spireGroup);

  const spireTex = createSkyscraperWindowTextures('violet', bag);
  const spireMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#171329',
      map: spireTex.map,
      emissiveMap: spireTex.emissiveMap,
      emissive: new THREE.Color('#d8b4fe'),
      emissiveIntensity: 0.95,
      metalness: 0.88,
      roughness: 0.14,
    })
  );

  // Stepped podium
  const podBase = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(9.2, 11.2, 2.2, 16)), obsidianMat);
  podBase.position.y = 1.1;
  podBase.receiveShadow = true;
  podBase.castShadow = true;
  spireGroup.add(podBase);

  const podMid = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(7.2, 8.8, 2.4, 12)), spireMat);
  podMid.position.y = 3.2;
  spireGroup.add(podMid);

  // Thin cyan podium ring accent
  const podRing = new THREE.Mesh(
    bag.addGeo(new THREE.TorusGeometry(9.3, 0.12, 8, 48)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#22d3ee' }))
  );
  podRing.rotation.x = Math.PI / 2;
  podRing.position.y = 2.22;
  spireGroup.add(podRing);

  // Lower tapered glass shaft + upper setback spire
  const shaftLower = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(3.8, 6.2, 26, 8)), spireMat);
  shaftLower.position.y = 16.2;
  shaftLower.castShadow = true;
  shaftLower.receiveShadow = true;
  spireGroup.add(shaftLower);

  const shaftUpper = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(1.85, 3.6, 18, 8)), spireMat);
  shaftUpper.position.y = 37.5;
  shaftUpper.castShadow = true;
  spireGroup.add(shaftUpper);

  // Sleek vertical architectural gold/cyan ribs
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const rib = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.32, 42, 1.35)), goldMat);
    rib.position.set(Math.cos(a) * 4.1, 24.5, Math.sin(a) * 4.1);
    rib.rotation.y = -a + Math.PI / 2;
    spireGroup.add(rib);
  }

  // Luminous collar crown
  const collar = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(2.6, 2.1, 1.2, 8)), goldMat);
  collar.position.y = 46.8;
  spireGroup.add(collar);

  const crystalMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#c997ff',
      emissive: '#9333ea',
      emissiveIntensity: 2.0,
      metalness: 0.22,
      roughness: 0.06,
      clearcoat: 1.0,
    })
  );
  const crystal = new THREE.Mesh(bag.addGeo(new THREE.OctahedronGeometry(3.15, 0)), crystalMat);
  crystal.scale.set(0.84, 1.95, 0.84);
  crystal.position.y = 53.5;
  spireGroup.add(crystal);

  // Refined architectural amethyst light shaft (subtle luxury glow — no giant purple cone!)
  const beamMat = bag.addMat(
    new THREE.MeshBasicMaterial({
      color: '#a855f7',
      transparent: true,
      opacity: 0.048,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const beam = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.18, 1.45, 34, 16, 1, true)), beamMat);
  beam.position.y = 69;
  spireGroup.add(beam);

  const spirePointLight = new THREE.PointLight('#a855f7', 125, 76, 1.4);
  spirePointLight.position.set(0, 53.5, 0);
  spireGroup.add(spirePointLight);

  // ------------------------------------------------------------------
  // 2. ZCLOUD DIGITECH GLOBAL HQ + HYPERCAR + SHAMEER at (-10, 0, 18)
  // ------------------------------------------------------------------
  const zqGroup = new THREE.Group();
  zqGroup.position.set(-10, 0, 18);
  scene.add(zqGroup);

  const zTex = createSkyscraperWindowTextures('cyan', bag);
  const zcloudGlassMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#102032',
      map: zTex.map,
      emissiveMap: zTex.emissiveMap,
      emissive: new THREE.Color('#80d4fc'),
      emissiveIntensity: 0.9,
      metalness: 0.9,
      roughness: 0.14,
    })
  );

  // Reflective dark Nero Marquina marble forecourt (real CC0 Poly Haven PBR!)
  const hqLoader = new THREE.TextureLoader();
  const hqMarbleDiff = bag.addTex(hqLoader.load('/textures/marble_diff.jpg'));
  hqMarbleDiff.wrapS = hqMarbleDiff.wrapT = THREE.RepeatWrapping;
  hqMarbleDiff.repeat.set(4, 4);
  hqMarbleDiff.colorSpace = THREE.SRGBColorSpace;
  const hqMarbleNor = bag.addTex(hqLoader.load('/textures/marble_nor.jpg'));
  hqMarbleNor.wrapS = hqMarbleNor.wrapT = THREE.RepeatWrapping;
  hqMarbleNor.repeat.set(4, 4);
  const forecourtMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      map: hqMarbleDiff,
      normalMap: hqMarbleNor,
      normalScale: new THREE.Vector2(0.45, 0.45),
      color: '#202633',
      metalness: 0.48,
      roughness: 0.16,
      clearcoat: 0.92,
    })
  );
  const forecourt = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(20, 0.35, 22)), forecourtMat);
  forecourt.position.set(0, 0.175, 1.5);
  forecourt.receiveShadow = true;
  zqGroup.add(forecourt);

  // Subtle gold LED curb edging on portico forecourt
  const fcEdge = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(20.1, 0.08, 0.18)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#d4af37' }))
  );
  fcEdge.position.set(0, 0.34, 12.5);
  zqGroup.add(fcEdge);

  // Multi-tier corporate tower (main shaft + setback executive sky-terrace crown)
  const zTower = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(14.6, 24, 12)), zcloudGlassMat);
  zTower.position.set(0, 12, -2);
  zTower.castShadow = true;
  zTower.receiveShadow = true;
  zqGroup.add(zTower);

  // Full-height champagne-gold vertical architectural louver fins (real luxury Dubai tower feel!)
  for (let fx = -6.4; fx <= 6.4; fx += 1.6) {
    if (Math.abs(fx) < 1.2) continue; // keep center clean for ZCLOUD DIGITECH sign
    const fin = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.16, 24.2, 0.42)), goldMat);
    fin.position.set(fx, 12.1, 4.18);
    fin.castShadow = true;
    zqGroup.add(fin);
  }
  [-7.4, 7.4].forEach((sideX) => {
    for (let fz = -6.8; fz <= 2.8; fz += 2.4) {
      const sideFin = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.36, 24.2, 0.16)), goldMat);
      sideFin.position.set(sideX, 12.1, fz);
      zqGroup.add(sideFin);
    }
  });

  // Double-height warm glowing glass lobby interior matching Shameer's real HQ sheet!
  const lobbyGlassMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#ffdca8',
      emissive: '#f59e0b',
      emissiveIntensity: 0.42,
      roughness: 0.14,
      metalness: 0.25,
      transparent: true,
      opacity: 0.72,
    })
  );
  const lobbyWall = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(11.4, 4.6)), lobbyGlassMat);
  lobbyWall.position.set(0, 2.55, 4.06);
  zqGroup.add(lobbyWall);

  // Twin vertical glowing amethyst crystal sconces flanking grand HQ doors
  const sconceMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#c084fc',
      emissive: '#9333ea',
      emissiveIntensity: 1.5,
      roughness: 0.1,
      metalness: 0.2,
    })
  );
  [-5.2, 5.2].forEach((sx) => {
    const sconce = new THREE.Mesh(bag.addGeo(new THREE.OctahedronGeometry(0.45, 0)), sconceMat);
    sconce.scale.set(0.65, 1.85, 0.65);
    sconce.position.set(sx, 2.8, 4.45);
    zqGroup.add(sconce);
  });

  // Dual reflecting marble fountain pools flanking the arrival forecourt
  const poolMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#0b4a6f',
      emissive: '#0891b2',
      emissiveIntensity: 0.35,
      roughness: 0.06,
      metalness: 0.35,
      clearcoat: 1.0,
    })
  );
  [-7.2, 7.2].forEach((px) => {
    const basin = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(3.8, 0.22, 6.2)), obsidianMat);
    basin.position.set(px, 0.4, 8.2);
    const waterTop = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(3.4, 5.8)), poolMat);
    waterTop.rotation.x = -Math.PI / 2;
    waterTop.position.set(px, 0.52, 8.2);
    zqGroup.add(basin, waterTop);
  });

  const zPenthouse = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(11.6, 5.2, 9.6)), zcloudGlassMat);
  zPenthouse.position.set(0, 26.6, -2.4);
  zPenthouse.castShadow = true;
  zqGroup.add(zPenthouse);

  // Executive rooftop sky-terrace glass parapet & warm crown strip
  const terraceGlass = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.32,
      roughness: 0.08,
      metalness: 0.2,
    })
  );
  const parapetF = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(14.5, 0.9, 0.1)), terraceGlass);
  parapetF.position.set(0, 24.55, 3.85);
  zqGroup.add(parapetF);

  // Sleek thin LED crown trim (NO solid yellow slab!)
  const ledCyanMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#22d3ee' }));
  const zLed1 = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(14.8, 0.16, 12.2)), ledCyanMat);
  zLed1.position.set(0, 24.08, -2);
  const zLed2 = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(11.8, 0.16, 9.8)), goldMat);
  zLed2.position.set(0, 29.25, -2.4);
  zqGroup.add(zLed1, zLed2);

  // Grand entrance portico canopy
  const canopy = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(10.6, 0.45, 5.2)), obsidianMat);
  canopy.position.set(0, 4.9, 6.4);
  canopy.castShadow = true;
  zqGroup.add(canopy);

  const canopyTrim = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(10.8, 0.12, 5.4)), goldMat);
  canopyTrim.position.set(0, 5.14, 6.4);
  zqGroup.add(canopyTrim);

  [-4.6, 4.6].forEach((cx) => {
    const col = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.24, 0.28, 4.9, 12)), goldMat);
    col.position.set(cx, 2.45, 8.5);
    zqGroup.add(col);
  });

  // Glowing brushed-gold & cyan "ZCLOUD DIGITECH" signs (proudly IN FRONT of vertical gold louvers!)
  const signTex = createZCloudSignTexture(bag);
  const zcloudSignMat = bag.addMat(new THREE.MeshBasicMaterial({ map: signTex }));
  const signPlaque = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(12.2, 3.25, 0.14)), obsidianMat);
  signPlaque.position.set(0, 11.4, 4.42);
  zqGroup.add(signPlaque);
  const signFront = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(11.8, 2.95)), zcloudSignMat);
  signFront.position.set(0, 11.4, 4.52);
  zqGroup.add(signFront);

  // Sit canopy sign cleanly ABOVE the canopy roof beam (zero clipping!)
  const signCanopy = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(7.2, 1.45)), zcloudSignMat);
  signCanopy.position.set(0, 6.08, 8.86);
  zqGroup.add(signCanopy);

  // Warm architectural facade wash & luxury lobby entrance lighting
  const lobbyLight = new THREE.PointLight('#ffe4b5', 28, 22, 1.4);
  lobbyLight.position.set(0, 4.0, 7.8);
  zqGroup.add(lobbyLight);

  const goldWashL = new THREE.PointLight('#f5c96e', 18, 20, 1.5);
  goldWashL.position.set(-5.8, 12.0, 7.4);
  const goldWashR = new THREE.PointLight('#38bdf8', 14, 20, 1.5);
  goldWashR.position.set(5.8, 12.0, 7.4);
  zqGroup.add(goldWashL, goldWashR);

  // Sculpted Matte-Black Luxury Hypercar parked beside Shameer
  const car = buildSculptedHypercar(bag, goldMat);
  car.position.set(2.3, 0.35, 9.8);
  car.rotation.y = Math.PI * 0.2;
  zqGroup.add(car);

  // 3D SHAMEER standing heroically beside his hypercar on the ZCloud portico!
  const shameer = buildShameerCharacter(bag);
  // Placed in world coordinates so WASD walking can move freely across Virex Bay!
  shameer.group.position.set(-11.3, 0.35, 27.6);
  shameer.group.rotation.y = 0.24;
  scene.add(shameer.group);

  // ------------------------------------------------------------------
  // 3. WAVING 3D FLAG OF AUREON at (-26, 0, 2)
  // ------------------------------------------------------------------
  const flagGroup = new THREE.Group();
  flagGroup.position.set(-26, 0, 2);
  scene.add(flagGroup);

  const fPedestal = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(2.8, 3.6, 1.35, 20)), obsidianMat);
  fPedestal.position.y = 0.68;
  fPedestal.receiveShadow = true;
  flagGroup.add(fPedestal);

  const fRing = new THREE.Mesh(bag.addGeo(new THREE.TorusGeometry(2.88, 0.13, 10, 40)), goldMat);
  fRing.rotation.x = Math.PI / 2;
  fRing.position.y = 1.36;
  flagGroup.add(fRing);

  const poleMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#d8e0eb', metalness: 0.94, roughness: 0.14 })
  );
  const pole = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.14, 0.24, 20, 14)), poleMat);
  pole.position.y = 11.2;
  pole.castShadow = true;
  flagGroup.add(pole);

  const finial = new THREE.Mesh(bag.addGeo(new THREE.OctahedronGeometry(0.48, 0)), crystalMat);
  finial.position.y = 21.5;
  flagGroup.add(finial);

  const flagGeo = bag.addGeo(new THREE.PlaneGeometry(9.2, 5.4, 30, 18));
  flagGeo.translate(4.6, 0, 0);
  const flagBasePos = new Float32Array(flagGeo.attributes.position.array);
  const flagTex = createAureonFlagTexture(bag);
  const flagMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      map: flagTex,
      side: THREE.DoubleSide,
      roughness: 0.34,
      metalness: 0.22,
      clearcoat: 0.35,
      emissive: new THREE.Color('#201c30'),
      emissiveMap: flagTex,
      emissiveIntensity: 0.38,
    })
  );
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0.16, 17.8, 0);
  flagMesh.castShadow = true;
  flagGroup.add(flagMesh);

  // Dedicated upward spotlight illuminating the waving flag dramatically
  const flagSpot = new THREE.PointLight('#fff0c8', 85, 36, 1.3);
  flagSpot.position.set(4.5, 16.5, 5.5);
  flagGroup.add(flagSpot);

  // ------------------------------------------------------------------
  // 4. LUXURY RESERVE BANK CURRENCY VAULT at (18, 0, 3)
  // ------------------------------------------------------------------
  const vault = buildLuxuryCurrencyVault(scene, bag);

  return {
    shameer,
    vault,
    crystal,
    beam,
    flagGeo,
    flagBasePos,
    spirePointLight,
    zcloudSignMat,
    spireMat,
    zcloudGlassMat,
    flagSpot,
    vaultLight: vault.vaultLight,
  };
}

/**
 * Sculpted low-slung matte-black luxury hypercar with curved roofline,
 * glowing LED headlight/taillight bars, tinted cabin glass, and metallic rims.
 */
function buildSculptedHypercar(bag: DisposalBag, goldMat: THREE.Material): THREE.Group {
  const car = new THREE.Group();
  const fallback = new THREE.Group();
  car.add(fallback);
  const bodyMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#10141c',
      metalness: 0.82,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );
  const glassMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#0b1829',
      metalness: 0.94,
      roughness: 0.05,
      clearcoat: 1.0,
    })
  );

  // Lower sculpted body wedge
  const lower = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(2.14, 0.44, 4.6)), bodyMat);
  lower.position.y = 0.45;
  lower.castShadow = true;
  fallback.add(lower);

  // Front curved hood slope
  const hood = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(2.04, 0.22, 1.5)), bodyMat);
  hood.position.set(0, 0.65, 1.45);
  hood.rotation.x = 0.14;
  fallback.add(hood);

  // Sleek aerodynamic curved glass canopy
  const canopy = new THREE.Mesh(bag.addGeo(new THREE.SphereGeometry(0.96, 18, 12)), glassMat);
  canopy.scale.set(0.94, 0.56, 1.55);
  canopy.position.set(0, 0.84, -0.18);
  fallback.add(canopy);

  // Carbon/gold side skirts & rear diffuser wing
  const wing = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(2.06, 0.07, 0.36)), goldMat);
  wing.position.set(0, 0.95, -2.14);
  fallback.add(wing);

  [-0.78, 0.78].forEach((sx) => {
    const strut = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.08, 0.32, 0.2)), bodyMat);
    strut.position.set(sx, 0.78, -2.05);
    fallback.add(strut);
  });

  // Load real Ferrari 458 Italia PBR hypercar.glb if installed in manifest.json
  tryLoadModelAsset('hypercar', 1.32, 0).then((asset) => {
    if (!asset) return;
    asset.root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (!m.isMesh) return;
      const n = (m.name || '').toLowerCase();
      if (n.includes('body') || n.includes('paint')) {
        m.material = new THREE.MeshPhysicalMaterial({
          color: '#0e121a',
          metalness: 0.72,
          roughness: 0.28,
          clearcoat: 0.85,
          clearcoatRoughness: 0.12,
        });
      } else if (n.includes('trim') || n.includes('brake') || n.includes('yellow')) {
        m.material = new THREE.MeshStandardMaterial({
          color: '#d4af37',
          metalness: 0.9,
          roughness: 0.22,
        });
      }
    });
    fallback.visible = false;
    car.add(asset.root);
  });

  // Full-width glowing LED headlight & taillight bars
  const hlBar = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(1.75, 0.07, 0.08)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#fff7d6' }))
  );
  hlBar.position.set(0, 0.54, 2.31);
  fallback.add(hlBar);

  const tlBar = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(1.82, 0.07, 0.08)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#ff2952' }))
  );
  tlBar.position.set(0, 0.56, -2.31);
  fallback.add(tlBar);

  // Wheels with gleaming gold rims
  const wheelGeo = bag.addGeo(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 20));
  wheelGeo.rotateZ(Math.PI / 2);
  const tireMat = bag.addMat(new THREE.MeshStandardMaterial({ color: '#0f1115', roughness: 0.82 }));
  (
    [
      [-1.06, 0.38, 1.44],
      [1.06, 0.38, 1.44],
      [-1.06, 0.38, -1.44],
      [1.06, 0.38, -1.44],
    ] as [number, number, number][]
  ).forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    const rim = new THREE.Mesh(
      bag.addGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 12).rotateZ(Math.PI / 2)),
      goldMat
    );
    w.add(rim);
    w.position.set(x, y, z);
    fallback.add(w);
  });

  return car;
}
