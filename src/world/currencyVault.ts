import * as THREE from 'three';
import type { DisposalBag } from './types';
import {
  createAureonBanknoteTexture,
  createSovereignCoinTexture,
} from './textures';

export interface CurrencyVaultRig {
  group: THREE.Group;
  doorPivot: THREE.Group;
  vaultWheel: THREE.Group;
  coinGroup: THREE.Group;
  vaultLight: THREE.PointLight;
  setOpen: (open: boolean) => void;
  isOpen: () => boolean;
  update: (dt: number, elapsed: number) => void;
}

/**
 * Complete Architectural Redesign of the Aureon Reserve Currency Vault:
 * - Stepped obsidian marble pavilion with 6 colonnade pillars & skylight crown
 * - Massive circular brushed-steel & gold bank vault door with rotating spoked wheel
 * - Interactive Open/Close door hinge animation
 * - Glass display cases containing physical stacked 24K gold bullion bars
 * - Physical bundled stacks of ◈ 1,000 Aureon Credit notes (NOT flat glowing slabs!)
 * - Encased centerpiece milled sovereign coin under warm museum spotlights
 */
export function buildLuxuryCurrencyVault(
  scene: THREE.Scene,
  bag: DisposalBag
): CurrencyVaultRig {
  const group = new THREE.Group();
  group.position.set(18, 0, 3);
  scene.add(group);

  let doorOpen = false;
  let doorAngle = 0; // 0 = closed, -1.65 = swung wide open
  let wheelAngle = 0;

  const obsidianMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#101520',
      metalness: 0.45,
      roughness: 0.24,
      clearcoat: 0.75,
    })
  );
  const darkStoneMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#181f2c',
      metalness: 0.28,
      roughness: 0.48,
    })
  );
  const brushedSteelMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#9aa4b4',
      metalness: 0.92,
      roughness: 0.26,
    })
  );
  const goldBullionMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#d89f26',
      metalness: 0.94,
      roughness: 0.24,
    })
  );
  const goldTrimMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#b88c24',
      metalness: 0.88,
      roughness: 0.28,
    })
  );
  const displayGlassMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#d8f1ff',
      metalness: 0.04,
      roughness: 0.05,
      transparent: true,
      opacity: 0.11,
      clearcoat: 1.0,
    })
  );
  const noteTex = createAureonBanknoteTexture(bag);
  const noteMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      map: noteTex,
      roughness: 0.56,
      metalness: 0.12,
    })
  );
  const paperEdgeMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#2b3342',
      roughness: 0.78,
      metalness: 0.12,
    })
  );
  const coinTex = createSovereignCoinTexture(bag);
  const coinFaceMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      map: coinTex,
      metalness: 0.85,
      roughness: 0.22,
    })
  );

  // 1. Stepped Luxury Marble Terrace
  const step1 = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(8.6, 9.4, 0.55, 32)),
    darkStoneMat
  );
  step1.position.y = 0.275;
  step1.receiveShadow = true;
  group.add(step1);

  const step2 = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(7.6, 8.2, 0.65, 32)),
    obsidianMat
  );
  step2.position.y = 0.875;
  step2.receiveShadow = true;
  group.add(step2);

  // Subtle brass floor trim rings
  const trim1 = new THREE.Mesh(bag.addGeo(new THREE.TorusGeometry(7.65, 0.055, 8, 56)), goldTrimMat);
  trim1.rotation.x = Math.PI / 2;
  trim1.position.y = 1.21;
  group.add(trim1);

  // 2. Curved Rear Reserve Bank Chamber Wall (open toward camera south-west for easy sightline)
  const backWall = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(6.8, 6.8, 6.4, 28, 1, true, Math.PI * 0.42, Math.PI * 1.16)),
    obsidianMat
  );
  backWall.position.y = 4.4;
  group.add(backWall);

  // Outer stone shell of chamber
  const backShell = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(7.15, 7.15, 6.4, 28, 1, true, Math.PI * 0.42, Math.PI * 1.16)),
    darkStoneMat
  );
  backShell.position.y = 4.4;
  group.add(backShell);

  // 6 Architectural Colonnade Pillars framing the vault opening
  for (let i = 0; i < 6; i++) {
    const angle = -Math.PI * 0.4 + (i / 5) * Math.PI * 0.8;
    const px = Math.sin(angle) * 6.95;
    const pz = Math.cos(angle) * 6.95;
    const pillar = new THREE.Mesh(
      bag.addGeo(new THREE.CylinderGeometry(0.32, 0.36, 6.4, 14)),
      darkStoneMat
    );
    pillar.position.set(px, 4.4, pz);
    pillar.castShadow = true;
    group.add(pillar);

    const cap = new THREE.Mesh(
      bag.addGeo(new THREE.CylinderGeometry(0.46, 0.34, 0.28, 14)),
      goldTrimMat
    );
    cap.position.set(px, 7.52, pz);
    group.add(cap);
  }

  // Roof Canopy Ring + Glass Skylight Oculus
  const roofRing = new THREE.Mesh(
    bag.addGeo(new THREE.TorusGeometry(7.05, 0.42, 12, 42)),
    obsidianMat
  );
  roofRing.rotation.x = Math.PI / 2;
  roofRing.position.y = 7.75;
  group.add(roofRing);

  const roofGold = new THREE.Mesh(
    bag.addGeo(new THREE.TorusGeometry(7.35, 0.08, 8, 48)),
    goldTrimMat
  );
  roofGold.rotation.x = Math.PI / 2;
  roofGold.position.y = 7.82;
  group.add(roofGold);

  const skylight = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(6.8, 6.8, 0.16, 32)),
    displayGlassMat
  );
  skylight.position.y = 7.8;
  group.add(skylight);

  // 3. MASSIVE INTERACTIVE CIRCULAR BANK VAULT DOOR (hinged on left jamb!)
  const doorFrame = new THREE.Mesh(
    bag.addGeo(new THREE.TorusGeometry(2.35, 0.24, 14, 36)),
    brushedSteelMat
  );
  doorFrame.position.set(0, 3.65, -2.55);
  group.add(doorFrame);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-2.25, 3.65, -2.52);
  group.add(doorPivot);

  const doorDisc = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(2.15, 2.15, 0.42, 32).rotateX(Math.PI / 2)),
    brushedSteelMat
  );
  doorDisc.position.set(2.25, 0, 0);
  doorDisc.castShadow = true;
  doorPivot.add(doorDisc);

  // Recessed dark bronze center plate
  const innerPlate = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(1.55, 1.55, 0.46, 28).rotateX(Math.PI / 2)),
    obsidianMat
  );
  innerPlate.position.set(2.25, 0, 0);
  doorPivot.add(innerPlate);

  // 8 Radial steel locking bolts around the door perimeter
  for (let b = 0; b < 8; b++) {
    const ba = (b / 8) * Math.PI * 2;
    const bolt = new THREE.Mesh(
      bag.addGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.65, 10)),
      goldTrimMat
    );
    bolt.position.set(2.25 + Math.cos(ba) * 1.98, Math.sin(ba) * 1.98, 0.12);
    bolt.rotation.z = ba + Math.PI / 2;
    doorPivot.add(bolt);
  }

  // Spoked rotating Vault Wheel
  const vaultWheel = new THREE.Group();
  vaultWheel.position.set(2.25, 0, 0.36);
  const wRim = new THREE.Mesh(
    bag.addGeo(new THREE.TorusGeometry(0.88, 0.085, 10, 28)),
    goldBullionMat
  );
  vaultWheel.add(wRim);
  for (let s = 0; s < 5; s++) {
    const spoke = new THREE.Mesh(
      bag.addGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.72, 8)),
      goldBullionMat
    );
    spoke.rotation.z = (s / 5) * Math.PI;
    vaultWheel.add(spoke);
  }
  const wHub = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.22, 16).rotateX(Math.PI / 2)),
    brushedSteelMat
  );
  vaultWheel.add(wHub);
  doorPivot.add(vaultWheel);

  // 4. LEFT GLASS DISPLAY CASE — Pyramid Stack of Physical 24K Gold Bullion Bars
  const leftCase = new THREE.Group();
  leftCase.position.set(-2.95, 1.2, 1.85);
  group.add(leftCase);

  const pedL = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(2.1, 1.15, 1.65)), obsidianMat);
  pedL.position.y = 0.575;
  leftCase.add(pedL);

  const glassL = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.98, 1.1, 1.52)), displayGlassMat);
  glassL.position.y = 1.7;
  leftCase.add(glassL);

  const barGeo = bag.addGeo(new THREE.BoxGeometry(0.5, 0.16, 0.26));
  // Realistic gold bullion pyramid (3 x 2 x 1 rows)
  const addBar = (x: number, y: number, z: number) => {
    const bar = new THREE.Mesh(barGeo, goldBullionMat);
    bar.position.set(x, y, z);
    bar.castShadow = true;
    leftCase.add(bar);
  };
  [-0.56, 0, 0.56].forEach((bx) => {
    [-0.18, 0.18].forEach((bz) => addBar(bx, 1.24, bz));
  });
  [-0.28, 0.28].forEach((bx) => addBar(bx, 1.41, 0));
  addBar(0, 1.58, 0);

  // 5. RIGHT GLASS DISPLAY CASE — Physical Bundled Stacks of ◈ 1,000 Aureon Credit Notes
  const rightCase = new THREE.Group();
  rightCase.position.set(2.95, 1.2, 1.85);
  group.add(rightCase);

  const pedR = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(2.1, 1.15, 1.65)), obsidianMat);
  pedR.position.y = 0.575;
  rightCase.add(pedR);

  const glassR = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.98, 1.1, 1.52)), displayGlassMat);
  glassR.position.y = 1.7;
  rightCase.add(glassR);

  const stackGeo = bag.addGeo(new THREE.BoxGeometry(0.86, 0.26, 0.42));
  const stackMats = [paperEdgeMat, paperEdgeMat, noteMat, paperEdgeMat, paperEdgeMat, paperEdgeMat];
  [-0.46, 0.46].forEach((sx) => {
    [-0.26, 0.26].forEach((sz) => {
      for (let layer = 0; layer < 2; layer++) {
        const stack = new THREE.Mesh(stackGeo, stackMats);
        stack.position.set(sx, 1.28 + layer * 0.27, sz);
        stack.rotation.y = (layer * 0.06) - 0.03;
        rightCase.add(stack);

        // Gold reserve band around each bundle
        const band = new THREE.Mesh(
          bag.addGeo(new THREE.BoxGeometry(0.14, 0.27, 0.44)),
          goldTrimMat
        );
        band.position.set(sx, 1.28 + layer * 0.27, sz);
        band.rotation.y = stack.rotation.y;
        rightCase.add(band);
      }
    });
  });

  // 6. CENTERPIECE PEDESTAL — Encased Milled Sovereign Coin & Ceremonial Banknote
  const centerGroup = new THREE.Group();
  centerGroup.position.set(0, 1.2, 2.35);
  group.add(centerGroup);

  const cPed = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(1.05, 1.25, 1.35, 24)),
    obsidianMat
  );
  cPed.position.y = 0.675;
  centerGroup.add(cPed);

  const cTrim = new THREE.Mesh(bag.addGeo(new THREE.TorusGeometry(1.06, 0.045, 8, 36)), goldTrimMat);
  cTrim.rotation.x = Math.PI / 2;
  cTrim.position.y = 1.36;
  centerGroup.add(cTrim);

  const cGlass = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(0.96, 0.96, 2.2, 24)),
    displayGlassMat
  );
  cGlass.position.y = 2.45;
  centerGroup.add(cGlass);

  const coinGroup = new THREE.Group();
  coinGroup.position.set(0, 2.48, 0);
  const coinGeo = bag.addGeo(new THREE.CylinderGeometry(0.68, 0.68, 0.14, 40));
  coinGeo.rotateX(Math.PI / 2);
  const coinMesh = new THREE.Mesh(coinGeo, [goldBullionMat, coinFaceMat, coinFaceMat]);
  coinGroup.add(coinMesh);
  centerGroup.add(coinGroup);

  // Warm museum interior lighting (controlled — zero glare blowout!)
  const vaultLight = new THREE.PointLight('#ffe2ad', 38, 26, 1.5);
  vaultLight.position.set(0, 6.2, 2.4);
  group.add(vaultLight);

  const doorLight = new THREE.PointLight('#c7e6ff', 14, 14, 1.6);
  doorLight.position.set(0, 4.8, -0.4);
  group.add(doorLight);

  const update = (dt: number, elapsed: number) => {
    const targetDoor = doorOpen ? -1.62 : 0;
    doorAngle = THREE.MathUtils.lerp(doorAngle, targetDoor, Math.min(1, dt * 3.2));
    doorPivot.rotation.y = doorAngle;

    const targetWheel = doorOpen ? Math.PI * 1.5 : 0;
    wheelAngle = THREE.MathUtils.lerp(wheelAngle, targetWheel, Math.min(1, dt * 4.5));
    vaultWheel.rotation.z = wheelAngle;

    coinGroup.rotation.y = elapsed * 0.65;
    coinGroup.position.y = 2.48 + Math.sin(elapsed * 1.4) * 0.08;
  };

  return {
    group,
    doorPivot,
    vaultWheel,
    coinGroup,
    vaultLight,
    setOpen(open: boolean) {
      doorOpen = open;
    },
    isOpen() {
      return doorOpen;
    },
    update,
  };
}
