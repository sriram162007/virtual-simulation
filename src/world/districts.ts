import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import type { DisposalBag } from './types';
import {
  createSkyscraperWindowTextures,
} from './textures';
import { tryLoadModelAsset } from './modelLoader';

/**
 * Generates a tileable procedural normal-map ripple texture for Three.js Water
 * so the coastal bay genuinely ripples & reflects sky/landmarks with zero external fetches!
 */
function createWaterNormalsTexture(bag: DisposalBag): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      // Seamless trigonometric wave normals
      const nx =
        Math.sin(u * 4 + v * 2) * 0.35 +
        Math.cos(u * 7 - v * 3) * 0.22 +
        Math.sin(u * 12 + v * 5) * 0.12;
      const ny =
        Math.cos(v * 4 - u * 2) * 0.35 +
        Math.sin(v * 8 + u * 3) * 0.22 +
        Math.cos(v * 11 - u * 6) * 0.12;
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(128 + nx * 64);
      img.data[idx + 1] = Math.round(128 + ny * 64);
      img.data[idx + 2] = 240;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return bag.addTex(tex);
}

export interface AnimatedEnvironment {
  water: Water;
  yachts: THREE.Group[];
  cruisingBoats: { group: THREE.Group; t: number; speed: number }[];
  boatCurve: THREE.CatmullRomCurve3;
  palmCrowns: THREE.Group[];
  patrolHeli: THREE.Group;
  patrolMainRotor: THREE.Group;
  patrolTailRotor: THREE.Group;
  heliRotor: THREE.Group;
  heliTailRotor: THREE.Group;
  heliBeacons: THREE.MeshBasicMaterial;
  districtTowerMats: THREE.MeshStandardMaterial[];
}

/**
 * Builds the 5 multi-tier skyscraper districts (NO flat yellow roof caps!),
 * wet asphalt roads with crosswalks/lane markings, REAL animated Water shader,
 * seawall promenade, moored luxury superyachts, sculpted multi-part palm trees,
 * warm streetlamp light pools, and a curved executive helicopter on the helipad.
 */
export function buildDistrictsAndCoast(
  scene: THREE.Scene,
  bag: DisposalBag
): AnimatedEnvironment {
  // 1. REAL Animated Coastal Ocean Water extending past the atmospheric horizon (no square edge!)
  const waterGeo = bag.addGeo(new THREE.PlaneGeometry(2200, 2200));
  const waterNormals = createWaterNormalsTexture(bag);
  const water = new Water(waterGeo, {
    textureWidth: 128,
    textureHeight: 128,
    waterNormals,
    sunDirection: new THREE.Vector3(0.55, 0.35, -0.75).normalize(),
    sunColor: 0xffc09c,
    waterColor: 0x0a1e33,
    distortionScale: 0.65,
    fog: true,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.55;
  scene.add(water);

  // 2. Island landmass with REAL CC0 Poly Haven granite/marble PBR diffuse + normal map!
  const texLoader = new THREE.TextureLoader();
  const marbleDiff = bag.addTex(texLoader.load('/textures/marble_diff.jpg'));
  marbleDiff.wrapS = marbleDiff.wrapT = THREE.RepeatWrapping;
  marbleDiff.repeat.set(16, 13);
  marbleDiff.colorSpace = THREE.SRGBColorSpace;
  const marbleNor = bag.addTex(texLoader.load('/textures/marble_nor.jpg'));
  marbleNor.wrapS = marbleNor.wrapT = THREE.RepeatWrapping;
  marbleNor.repeat.set(16, 13);
  const islandMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      map: marbleDiff,
      normalMap: marbleNor,
      normalScale: new THREE.Vector2(0.75, 0.75),
      color: '#4b5568',
      metalness: 0.25,
      roughness: 0.42,
    })
  );
  const island = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(110, 1.4, 88)), islandMat);
  island.position.set(0, -0.7, -8);
  island.receiveShadow = true;
  scene.add(island);

  const seawallMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#263042', metalness: 0.45, roughness: 0.5 })
  );
  const seawall = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(112.5, 0.58, 90.5)), seawallMat);
  seawall.position.set(0, -0.22, -8);
  seawall.receiveShadow = true;
  scene.add(seawall);

  // Glowing waterfront curb accent along south marina edge
  const cyanLedMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#22d3ee' }));
  const curbLine = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(111, 0.12, 0.24)), cyanLedMat);
  curbLine.position.set(0, 0.09, 36.1);
  scene.add(curbLine);

  // 3. REAL CC0 Poly Haven Asphalt PBR Road Network (normal-mapped wet sheen!)
  const asphaltTex = bag.addTex(texLoader.load('/textures/asphalt_diff.jpg'));
  asphaltTex.wrapS = asphaltTex.wrapT = THREE.RepeatWrapping;
  asphaltTex.repeat.set(12, 1.5);
  asphaltTex.colorSpace = THREE.SRGBColorSpace;
  const asphaltNor = bag.addTex(texLoader.load('/textures/asphalt_nor.jpg'));
  asphaltNor.wrapS = asphaltNor.wrapT = THREE.RepeatWrapping;
  asphaltNor.repeat.set(12, 1.5);
  const roadMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      map: asphaltTex,
      normalMap: asphaltNor,
      normalScale: new THREE.Vector2(0.85, 0.85),
      color: '#11161f',
      metalness: 0.38,
      roughness: 0.32,
    })
  );

  const northRoad = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(76, 7.2)), roadMat);
  northRoad.rotation.x = -Math.PI / 2;
  northRoad.position.set(0, 0.09, -28);
  northRoad.receiveShadow = true;
  scene.add(northRoad);

  const southRoad = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(76, 7.2)), roadMat);
  southRoad.rotation.x = -Math.PI / 2;
  southRoad.position.set(0, 0.09, 29);
  southRoad.receiveShadow = true;
  scene.add(southRoad);

  const westRoad = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(7.2, 64)), roadMat);
  westRoad.rotation.x = -Math.PI / 2;
  westRoad.position.set(-34, 0.09, 0.5);
  westRoad.receiveShadow = true;
  scene.add(westRoad);

  const eastRoad = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(7.2, 64)), roadMat);
  eastRoad.rotation.x = -Math.PI / 2;
  eastRoad.position.set(34, 0.09, 0.5);
  eastRoad.receiveShadow = true;
  scene.add(eastRoad);

  // Crisp road lane markings on ALL 4 downtown roads (N/S/W/E) + white curb edge lines
  const markMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#f5d06f' }));
  const edgeMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#e2e8f0' }));
  for (let x = -28; x <= 28; x += 6) {
    const d1 = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(2.6, 0.16)), markMat);
    d1.rotation.x = -Math.PI / 2;
    d1.position.set(x, 0.105, 29);
    const d2 = d1.clone();
    d2.position.set(x, 0.105, -28);
    scene.add(d1, d2);
  }
  for (let z = -24; z <= 24; z += 6) {
    const dw = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(0.16, 2.6)), markMat);
    dw.rotation.x = -Math.PI / 2;
    dw.position.set(-34, 0.105, z);
    const de = dw.clone();
    de.position.set(34, 0.105, z);
    scene.add(dw, de);
  }
  [-37.4, -30.6, 30.6, 37.4].forEach((ex) => {
    const edge = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(0.14, 62)), edgeMat);
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(ex, 0.102, 0.5);
    scene.add(edge);
  });
  [-31.4, -24.6, 25.6, 32.4].forEach((ez) => {
    const edge = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(74, 0.14)), edgeMat);
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(0, 0.102, ez);
    scene.add(edge);
  });
  // Crosswalk stripes in front of ZCloud HQ portico
  for (let i = -3; i <= 3; i++) {
    const cw = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(0.42, 4.8)), markMat);
    cw.rotation.x = -Math.PI / 2;
    cw.position.set(-10 + i * 0.9, 0.06, 29);
    scene.add(cw);
  }

  // 4. Multi-Tier Realistic Skyscraper Districts (NO solid flat yellow roofs!)
  const districtCenters: {
    cx: number;
    cz: number;
    count: number;
    spread: number;
    minH: number;
    maxH: number;
    variant: 'obsidian' | 'cyan' | 'gold' | 'violet';
    ledColor: string;
  }[] = [
    { cx: 0, cz: -40, count: 12, spread: 19, minH: 15, maxH: 34, variant: 'obsidian', ledColor: '#38bdf8' },
    { cx: -46, cz: -24, count: 14, spread: 13, minH: 13, maxH: 30, variant: 'cyan', ledColor: '#22d3ee' },
    { cx: 46, cz: -26, count: 14, spread: 13, minH: 16, maxH: 36, variant: 'violet', ledColor: '#c084fc' },
    { cx: -46, cz: 15, count: 10, spread: 11, minH: 10, maxH: 22, variant: 'gold', ledColor: '#f5d06f' },
    { cx: 45, cz: 16, count: 9, spread: 10, minH: 9, maxH: 20, variant: 'gold', ledColor: '#f5d06f' },
  ];

  const boxGeo = bag.addGeo(new THREE.BoxGeometry(1, 1, 1));
  const octGeo = bag.addGeo(new THREE.CylinderGeometry(0.46, 0.54, 1, 8));
  const cylGeo = bag.addGeo(new THREE.CylinderGeometry(0.42, 0.5, 1, 16));
  const antennaGeo = bag.addGeo(new THREE.CylinderGeometry(0.03, 0.06, 1, 6));
  const darkRoofMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#0d121d', metalness: 0.78, roughness: 0.24 })
  );
  const metalFinMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.92, roughness: 0.18 })
  );
  const dummy = new THREE.Object3D();
  const districtTowerMats: THREE.MeshStandardMaterial[] = [];

  districtCenters.forEach((dc, dIdx) => {
    const tex = createSkyscraperWindowTextures(dc.variant, bag);
    const mat = bag.addMat(
      new THREE.MeshStandardMaterial({
        color: '#141e30',
        map: tex.map,
        emissiveMap: tex.emissiveMap,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.85,
        metalness: 0.88,
        roughness: 0.14,
      })
    );
    districtTowerMats.push(mat);

    const ledMat = bag.addMat(new THREE.MeshBasicMaterial({ color: dc.ledColor }));

    // Mix realistic tapered octagonal, cylindrical glass & stepped rectangular towers (no identical cubes!)
    const baseGeo = dIdx % 3 === 0 ? octGeo : dIdx % 3 === 1 ? cylGeo : boxGeo;
    const baseInst = new THREE.InstancedMesh(baseGeo, mat, dc.count);
    const midInst = new THREE.InstancedMesh(dIdx % 2 === 0 ? octGeo : cylGeo, mat, dc.count);
    const crownInst = new THREE.InstancedMesh(octGeo, darkRoofMat, dc.count);
    const ledInst = new THREE.InstancedMesh(octGeo, ledMat, dc.count);
    const spireInst = new THREE.InstancedMesh(antennaGeo, metalFinMat, dc.count);
    baseInst.castShadow = true;
    baseInst.receiveShadow = true;
    midInst.castShadow = true;

    for (let i = 0; i < dc.count; i++) {
      const a = (i / dc.count) * Math.PI * 2 + dc.cx * 0.05;
      const r = 3.2 + ((i * 7.1) % dc.spread);
      const x = THREE.MathUtils.clamp(dc.cx + Math.cos(a) * r, -52, 52);
      const z = THREE.MathUtils.clamp(dc.cz + Math.sin(a) * (r * 0.72), -48, 28);
      const w = 3.8 + ((i * 1.9) % 3.2);
      const d = 3.8 + ((i * 2.5) % 3.2);
      const h = dc.minH + ((i * 6.3) % (dc.maxH - dc.minH));
      const rotY = ((i % 4) * Math.PI) / 14;

      // Lower podium + main glass curtain-wall shaft (68% height)
      const lowerH = h * 0.68;
      dummy.position.set(x, lowerH / 2, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(w, lowerH, d);
      dummy.updateMatrix();
      baseInst.setMatrixAt(i, dummy.matrix);

      // Tapered upper setback shaft (32% height, slimmer architectural silhouette)
      const upperH = h * 0.34;
      dummy.position.set(x, lowerH + upperH / 2 - 0.1, z);
      dummy.scale.set(w * 0.76, upperH, d * 0.76);
      dummy.updateMatrix();
      midInst.setMatrixAt(i, dummy.matrix);

      // Sculpted crown mechanical cap
      const phH = 1.4 + (i % 3) * 1.1;
      dummy.position.set(x, h + phH / 2, z);
      dummy.scale.set(w * 0.56, phH, d * 0.56);
      dummy.updateMatrix();
      crownInst.setMatrixAt(i, dummy.matrix);

      // Thin sleek LED perimeter crown accent
      dummy.position.set(x, h + 0.08, z);
      dummy.scale.set(w * 0.8, 0.14, d * 0.8);
      dummy.updateMatrix();
      ledInst.setMatrixAt(i, dummy.matrix);

      // Slender architectural rooftop spire / antenna on taller towers
      const antH = i % 2 === 0 ? 3.2 + (i % 4) * 1.6 : 0.01;
      dummy.position.set(x, h + phH + antH / 2, z);
      dummy.scale.set(1, antH, 1);
      dummy.updateMatrix();
      spireInst.setMatrixAt(i, dummy.matrix);
    }

    baseInst.instanceMatrix.needsUpdate = true;
    midInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    ledInst.instanceMatrix.needsUpdate = true;
    spireInst.instanceMatrix.needsUpdate = true;
    // Plan 1: Procedural black/yellow cylinders disabled so ONLY cohesive real GLB skyscrapers render!
  });

  // Flanking left & right glass skylines OUTSIDE the central spire silhouette (keeps ocean sunset open!)
  const flankingClusters: { cx: number; cz: number; count: number; spread: number; minH: number; maxH: number; variant: 'obsidian' | 'cyan' | 'gold' | 'violet'; ledColor: string }[] = [
    { cx: -68, cz: -14, count: 6, spread: 14, minH: 18, maxH: 38, variant: 'obsidian', ledColor: '#f5d08a' },
    { cx: 70, cz: -12, count: 6, spread: 14, minH: 20, maxH: 42, variant: 'gold', ledColor: '#f5d08a' },
  ];
  flankingClusters.forEach((dc, dIdx) => {
    const tex = createSkyscraperWindowTextures(dc.variant, bag);
    const mat = bag.addMat(
      new THREE.MeshStandardMaterial({
        color: '#1b2434',
        map: tex.map,
        emissiveMap: tex.emissiveMap,
        emissive: new THREE.Color('#ffe5c4'),
        emissiveIntensity: 0.72,
        metalness: 0.85,
        roughness: 0.18,
      })
    );
    districtTowerMats.push(mat);
    const baseInst = new THREE.InstancedMesh(dIdx === 0 ? boxGeo : octGeo, mat, dc.count);
    const crownInst = new THREE.InstancedMesh(boxGeo, darkRoofMat, dc.count);
    baseInst.castShadow = true;
    baseInst.receiveShadow = true;
    for (let i = 0; i < dc.count; i++) {
      const x = dc.cx + (i - (dc.count - 1) / 2) * 8.5;
      const z = dc.cz + ((i % 2) * 2 - 1) * 7.5;
      const w = 6.2 + (i % 3) * 1.6;
      const d = 6.2 + ((i + 1) % 3) * 1.4;
      const h = dc.minH + ((i * 5.7) % (dc.maxH - dc.minH));
      dummy.position.set(x, h / 2, z);
      dummy.rotation.set(0, ((i % 3) - 1) * 0.12, 0);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      baseInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, h + 1.1, z);
      dummy.scale.set(w * 0.68, 2.2, d * 0.68);
      dummy.updateMatrix();
      crownInst.setMatrixAt(i, dummy.matrix);
    }
    baseInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    scene.add(baseInst, crownInst);
  });

  // 5. Elevated Executive Helipad Tower with Flared Saucer Deck + Curved Helicopter at (28, 0, -6)
  const heliTex = createSkyscraperWindowTextures('cyan', bag);
  const heliTowerMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#132033',
      map: heliTex.map,
      emissiveMap: heliTex.emissiveMap,
      emissive: new THREE.Color('#ffdca8'),
      emissiveIntensity: 0.72,
      metalness: 0.88,
      roughness: 0.16,
    })
  );
  const heliTower = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(4.4, 5.2, 20.4, 24)), heliTowerMat);
  heliTower.position.set(28, 10.2, -6);
  heliTower.castShadow = true;
  scene.add(heliTower);

  // Flared metallic saucer under-belly + landing deck
  const saucerSkirt = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(8.1, 4.45, 1.8, 32)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#c4ccd6', metalness: 0.88, roughness: 0.22 }))
  );
  saucerSkirt.position.set(28, 20.2, -6);
  scene.add(saucerSkirt);

  const heliPad = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(8.1, 7.6, 0.55, 32)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#1b2230', roughness: 0.48 }))
  );
  heliPad.position.set(28, 21.35, -6);
  heliPad.receiveShadow = true;
  scene.add(heliPad);

  const heliBeacons = bag.addMat(new THREE.MeshBasicMaterial({ color: '#f5d08a' }));
  const heliRing = new THREE.Mesh(bag.addGeo(new THREE.TorusGeometry(7.35, 0.14, 10, 48)), heliBeacons);
  heliRing.rotation.x = Math.PI / 2;
  heliRing.position.set(28, 21.68, -6);
  scene.add(heliRing);

  // Front-right sandy beach cove corner matching the reference waterfront
  const coveSandTex = bag.addTex(texLoader.load('/textures/sand_diff.jpg'));
  coveSandTex.colorSpace = THREE.SRGBColorSpace;
  coveSandTex.wrapS = coveSandTex.wrapT = THREE.RepeatWrapping;
  coveSandTex.repeat.set(3, 2);
  const coveSand = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(16, 18, 0.45, 20)),
    bag.addMat(new THREE.MeshStandardMaterial({ map: coveSandTex, color: '#e3c9a0', roughness: 0.94 }))
  );
  coveSand.position.set(42, -0.34, 41);
  coveSand.receiveShadow = true;
  scene.add(coveSand);

  const { heli, mainRotor: heliRotor, tailRotor: heliTailRotor } = buildCurvedHelicopter(bag);
  heli.position.set(28, 22.05, -6);
  heli.rotation.y = -0.35;
  scene.add(heli);

  // Flying Patrol Helicopter orbiting majestically around Amethyst Spire & Virex Bay
  const { heli: patrolHeli, mainRotor: patrolMainRotor, tailRotor: patrolTailRotor } = buildCurvedHelicopter(bag);
  patrolHeli.position.set(-48, 38, 12);
  scene.add(patrolHeli);

  // 6. Marina Piers, Dock Lights & Luxury White Superyachts (strictly in OPEN OCEAN z > 100!)
  const pierMat = bag.addMat(new THREE.MeshStandardMaterial({ color: '#5c422c', roughness: 0.82 }));
  const dockLightMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#fde68a' }));
  [24, 46, 68].forEach((px) => {
    const pier = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(2.8, 0.35, 22)), pierMat);
    pier.position.set(px, -0.04, 105);
    pier.receiveShadow = true;
    scene.add(pier);

    // Subtle warm dock bollards
    [98, 106, 114].forEach((pz) => {
      const b = new THREE.Mesh(bag.addGeo(new THREE.SphereGeometry(0.16, 8, 8)), dockLightMat);
      b.position.set(px, 0.45, pz);
      scene.add(b);
    });
  });

  const yachts: THREE.Group[] = [];
  const cruisingBoats: { group: THREE.Group; t: number; speed: number }[] = [];
  const boatCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(16, -0.45, 132),
      new THREE.Vector3(64, -0.45, 128),
      new THREE.Vector3(106, -0.45, 138),
      new THREE.Vector3(96, -0.45, 162),
      new THREE.Vector3(38, -0.45, 164),
      new THREE.Vector3(10, -0.45, 148),
    ],
    true
  );
  // Load REAL Blender-optimized Draco yacht.glb moored strictly in OPEN OCEAN water!
  tryLoadModelAsset('yacht', 9.5, -0.55).then((asset) => {
    if (!asset) return;
    const spots: [number, number, number][] = [
      [35, 114, 0.18],
      [57, 118, -0.15],
    ];
    spots.forEach(([yx, yz, rotY], i) => {
      const y = i === 0 ? asset.root : asset.root.clone(true);
      y.position.set(yx, -0.55, yz);
      y.rotation.y = rotY;
      scene.add(y);
      yachts.push(y);
    });
  });

  // Two sleek cruising bay speedboats following the harbor spline loop
  const boatHullMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({ color: '#f8fafc', metalness: 0.45, roughness: 0.16, clearcoat: 0.9 })
  );
  const boatGlassMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({ color: '#0c233a', metalness: 0.9, roughness: 0.08 })
  );
  for (let b = 0; b < 2; b++) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(2.2, 0.72, 6.2)), boatHullMat);
    hull.position.y = 0.25;
    const cabin = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.6, 0.58, 2.8)), boatGlassMat);
    cabin.position.set(0, 0.72, -0.2);
    const nav = new THREE.Mesh(
      bag.addGeo(new THREE.SphereGeometry(0.14, 8, 8)),
      bag.addMat(new THREE.MeshBasicMaterial({ color: b === 0 ? '#22d3ee' : '#fde68a' }))
    );
    nav.position.set(0, 0.65, 3.05);
    boat.add(hull, cabin, nav);
    scene.add(boat);
    cruisingBoats.push({ group: boat, t: b * 0.5, speed: 0.022 + b * 0.006 });
  }

  // 7. Sculpted Multi-Part Coastal Palm Trees with Stone Planters (keep ZCloud HQ & Shameer sightline clean!)
  const treePositions: [number, number][] = [];
  for (let x = -46; x <= 46; x += 10) {
    if (x >= -22 && x <= 4) continue;
    treePositions.push([x, 34.0]);
  }
  [-20, -8, 12].forEach((z) => {
    treePositions.push([-30.0, z], [30.0, z]);
  });

  const planterGeo = bag.addGeo(new THREE.BoxGeometry(1.4, 0.45, 1.4));
  const planterMat = bag.addMat(new THREE.MeshStandardMaterial({ color: '#1b2230', roughness: 0.6 }));
  const trunkMat = bag.addMat(new THREE.MeshStandardMaterial({ color: '#5c412d', roughness: 0.9 }));
  const frondMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#1e6340', roughness: 0.68, side: THREE.DoubleSide })
  );
  const frondGeo = bag.addGeo(new THREE.PlaneGeometry(0.65, 2.8, 1, 5));
  // Arch the palm frond realistically along Y/Z
  const fp = frondGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) {
    const y = fp.getY(i);
    const norm = (y + 1.4) / 2.8;
    fp.setZ(i, -Math.pow(norm, 1.9) * 1.15);
    fp.setX(i, fp.getX(i) * (1 - norm * 0.72));
  }
  frondGeo.computeVertexNormals();
  frondGeo.translate(0, 1.4, 0);

  const palmCrowns: THREE.Group[] = [];
  treePositions.forEach(([tx, tz], idx) => {
    const palm = new THREE.Group();
    palm.position.set(tx, 0, tz);
    palm.rotation.y = idx * 1.15;

    const planter = new THREE.Mesh(planterGeo, planterMat);
    planter.position.y = 0.22;
    palm.add(planter);

    // Curved segmented trunk
    let curY = 0.4;
    let leanX = 0;
    for (let s = 0; s < 5; s++) {
      const seg = new THREE.Mesh(
        bag.addGeo(new THREE.CylinderGeometry(0.14 - s * 0.015, 0.17 - s * 0.015, 1.0, 8)),
        trunkMat
      );
      leanX += 0.09;
      seg.position.set(leanX, curY + 0.5, 0);
      seg.rotation.z = -0.14;
      palm.add(seg);
      curY += 0.94;
    }

    // 7 arched fanned palm fronds
    const crown = new THREE.Group();
    crown.position.set(leanX + 0.1, curY, 0);
    for (let f = 0; f < 7; f++) {
      const frond = new THREE.Mesh(frondGeo, frondMat);
      frond.rotation.y = (f / 7) * Math.PI * 2;
      frond.rotation.x = 0.55 + (f % 2) * 0.22;
      crown.add(frond);
    }
    palm.add(crown);
    palmCrowns.push(crown);
    scene.add(palm);
  });

  // 8. Glowing Boulevard Streetlamps + Soft Warm Ground Light Pools
  const lampPositions: [number, number][] = [];
  for (let x = -28; x <= 28; x += 14) {
    // Skip lamps that would stand inside the Infinity Pool terrace (x=22 ± 10, z=26 ± 8)
    if (!(x >= 10 && x <= 34)) {
      lampPositions.push([x, 25.4]);
    }
    lampPositions.push([x, -24.4]);
  }
  const poleGeo = bag.addGeo(new THREE.CylinderGeometry(0.08, 0.1, 4.8, 8));
  const poleMat = bag.addMat(new THREE.MeshStandardMaterial({ color: '#2b3446', metalness: 0.85 }));
  const bulbGeo = bag.addGeo(new THREE.SphereGeometry(0.24, 8, 8));
  const bulbMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#ffe8a3' }));
  const poolGeo = bag.addGeo(new THREE.CircleGeometry(3.2, 18));
  const poolMat = bag.addMat(
    new THREE.MeshBasicMaterial({
      color: '#ffcf7d',
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );

  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampPositions.length);
  const pools = new THREE.InstancedMesh(poolGeo, poolMat, lampPositions.length);
  lampPositions.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 2.4, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx, 4.9, lz);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx, 0.06, lz);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    pools.setMatrixAt(i, dummy.matrix);
  });
  poles.instanceMatrix.needsUpdate = true;
  bulbs.instanceMatrix.needsUpdate = true;
  pools.instanceMatrix.needsUpdate = true;
  scene.add(poles, bulbs, pools);

  return {
    water,
    yachts,
    cruisingBoats,
    boatCurve,
    palmCrowns,
    patrolHeli,
    patrolMainRotor,
    patrolTailRotor,
    heliRotor,
    heliTailRotor,
    heliBeacons,
    districtTowerMats,
  };
}

/**
 * Sleek curved executive helicopter (rounded fuselage, tinted cockpit canopy,
 * tapered tail boom, fin, skids, spinning main & tail rotors, nav lights).
 */
function buildCurvedHelicopter(bag: DisposalBag): {
  heli: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
} {
  const heli = new THREE.Group();
  const fallback = new THREE.Group();
  heli.add(fallback);
  const bodyMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#0e131d',
      metalness: 0.88,
      roughness: 0.18,
      clearcoat: 1.0,
    })
  );
  const goldMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.92, roughness: 0.2 })
  );
  const glassMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#0c2138',
      metalness: 0.92,
      roughness: 0.06,
      clearcoat: 1.0,
    })
  );

  // Curved teardrop fuselage
  const fuselage = new THREE.Mesh(bag.addGeo(new THREE.SphereGeometry(1.18, 20, 14)), bodyMat);
  fuselage.scale.set(0.92, 0.82, 1.95);
  fuselage.position.set(0, 1.25, 0.2);
  fuselage.castShadow = true;
  fallback.add(fuselage);

  // Tinted panoramic cockpit windshield
  const cockpit = new THREE.Mesh(bag.addGeo(new THREE.SphereGeometry(1.04, 16, 12)), glassMat);
  cockpit.scale.set(0.88, 0.65, 1.15);
  cockpit.position.set(0, 1.32, 1.25);
  fallback.add(cockpit);

  // Gold stripe trim
  const stripe = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(2.12, 0.1, 2.2)), goldMat);
  stripe.position.set(0, 1.12, 0.0);
  fallback.add(stripe);

  // Tapered tail boom + vertical stabilizer
  const tailBoom = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.14, 0.34, 4.4, 12)), bodyMat);
  tailBoom.rotation.x = Math.PI / 2;
  tailBoom.position.set(0, 1.48, -3.4);
  fallback.add(tailBoom);

  const tailFin = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.14, 1.25, 0.72)), goldMat);
  tailFin.position.set(0, 2.02, -5.45);
  tailFin.rotation.x = -0.22;
  fallback.add(tailFin);

  // Load real helicopter.glb if installed in manifest.json
  tryLoadModelAsset('helicopter', 2.8, 0).then((asset) => {
    if (!asset) return;
    fallback.visible = false;
    mainRotor.visible = false;
    tailRotor.visible = false;
    heli.add(asset.root);
  });

  // Landing skids
  [-0.95, 0.95].forEach((sx) => {
    const skid = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.06, 0.06, 3.8, 8)), goldMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.12, 0.25);
    fallback.add(skid);

    [-0.7, 1.0].forEach((sz) => {
      const strut = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.9, 8)), bodyMat);
      strut.position.set(sx * 0.78, 0.52, sz);
      strut.rotation.z = sx > 0 ? -0.35 : 0.35;
      fallback.add(strut);
    });
  });

  // Navigation lights
  const redNav = new THREE.Mesh(
    bag.addGeo(new THREE.SphereGeometry(0.09, 8, 8)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#ff3b5c' }))
  );
  redNav.position.set(-1.08, 1.25, 0.6);
  const greenNav = new THREE.Mesh(
    bag.addGeo(new THREE.SphereGeometry(0.09, 8, 8)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#22c55e' }))
  );
  greenNav.position.set(1.08, 1.25, 0.6);
  fallback.add(redNav, greenNav);

  // Spinning main rotor (4 blades)
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 2.48, 0.15);
  const hub = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.48, 12)), goldMat);
  mainRotor.add(hub);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(3.8, 0.045, 0.22)), bodyMat);
    blade.position.set(Math.cos((i * Math.PI) / 2) * 1.9, 0.18, Math.sin((i * Math.PI) / 2) * 1.9);
    blade.rotation.y = -(i * Math.PI) / 2;
    mainRotor.add(blade);
  }
  heli.add(mainRotor);

  // Spinning tail rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.2, 2.15, -5.55);
  const tb = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.06, 1.1, 0.14)), goldMat);
  tailRotor.add(tb);
  heli.add(tailRotor);

  return { heli, mainRotor, tailRotor };
}
