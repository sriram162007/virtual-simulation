import * as THREE from 'three';
import type { DisposalBag } from './types';
import { createSkyscraperWindowTextures } from './textures';
import { tryLoadModelAsset } from './modelLoader';

export interface MegaDistrictsRig {
  runwayLightsMat: THREE.MeshBasicMaterial;
  djStageLight: THREE.PointLight;
  update: (elapsed: number) => void;
}

/**
 * Expands the city into a massive connected 450m x 290m coastal peninsula using:
 * - REAL PBR ground textures from public/textures/ (asphalt_diff/nor, sand_diff/nor)
 * - REAL ultra-light GLB skyscrapers (skyscrapers.glb, tower_fins.glb, tower_ribbon.glb)
 * - REAL GLB coconut palm groves (palm.glb) across Beach, Marina & Central Park
 * - REAL GLB traffic lights (traffic_light.glb) at major intersections
 */
export function buildMegaCityPeninsula(
  scene: THREE.Scene,
  bag: DisposalBag
): MegaDistrictsRig {
  const root = new THREE.Group();
  root.name = 'MegaCityPeninsula';
  scene.add(root);

  const texLoader = new THREE.TextureLoader();

  // Real PBR Asphalt Texture Pair from public/textures/
  const asphaltDiff = bag.addTex(texLoader.load('/textures/asphalt_diff.jpg'));
  asphaltDiff.colorSpace = THREE.SRGBColorSpace;
  asphaltDiff.wrapS = asphaltDiff.wrapT = THREE.RepeatWrapping;
  asphaltDiff.repeat.set(16, 2);
  const asphaltNor = bag.addTex(texLoader.load('/textures/asphalt_nor.jpg'));
  asphaltNor.wrapS = asphaltNor.wrapT = THREE.RepeatWrapping;
  asphaltNor.repeat.set(16, 2);

  // Real PBR Golden Sand Texture Pair from public/textures/
  const sandDiff = bag.addTex(texLoader.load('/textures/sand_diff.jpg'));
  sandDiff.colorSpace = THREE.SRGBColorSpace;
  sandDiff.wrapS = sandDiff.wrapT = THREE.RepeatWrapping;
  sandDiff.repeat.set(10, 4);
  const sandNor = bag.addTex(texLoader.load('/textures/sand_nor.jpg'));
  sandNor.wrapS = sandNor.wrapT = THREE.RepeatWrapping;
  sandNor.repeat.set(10, 4);

  // 1. Expansive Coastal Mainland Terrain
  const landMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#1b2330', roughness: 0.78, metalness: 0.14 })
  );
  const peninsula = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(450, 1.5, 290)), landMat);
  peninsula.position.set(8, -0.78, -32);
  peninsula.receiveShadow = true;
  root.add(peninsula);

  // Sandy Golden Beach Coastline using REAL PBR sand textures
  const sandMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      map: sandDiff,
      normalMap: sandNor,
      roughness: 0.94,
      metalness: 0.02,
    })
  );
  const beachStrip = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(118, 0.9, 44)), sandMat);
  beachStrip.position.set(-66, -0.42, 114);
  beachStrip.receiveShadow = true;
  root.add(beachStrip);

  // 2. Connected Multi-Lane Arterial Highway Network using REAL PBR asphalt
  const roadMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      map: asphaltDiff,
      normalMap: asphaltNor,
      roughness: 0.42,
      metalness: 0.25,
    })
  );
  const addRoad = (x: number, z: number, w: number, d: number) => {
    const r = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(w, d)), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set(x, 0.03, z);
    r.receiveShadow = true;
    root.add(r);
  };

  addRoad(8, 74, 420, 12);     // Coastal Highway
  addRoad(4, -22, 310, 10);    // Cross-City Midtown Expressway
  addRoad(4, -110, 310, 10);   // North Bypass
  addRoad(8, -148, 415, 11);   // Outer Ring North
  addRoad(-192, -38, 11, 230); // West Estate-Residential Ave
  addRoad(-140, -66, 9, 98);   // Commercial Connector
  addRoad(-56, -66, 9, 98);    // West Downtown Connector
  addRoad(62, -66, 9, 98);     // Financial Connector
  addRoad(148, -66, 9, 98);    // Logistics Connector
  addRoad(212, -38, 11, 230);  // East Airport-Industrial Ave

  // Real Blender-optimized Street & Waterfront Promenade Hero Segments (Draco GLB)
  // Kept to 3 hero segments each to stay crisp & lightweight on integrated GPUs.
  tryLoadModelAsset('city_avenue', 1.42, 0.04).then((asset) => {
    if (!asset) return;
    [-24, 0, 24].forEach((ax, i) => {
      const seg = i === 0 ? asset.root : asset.root.clone(true);
      seg.position.set(ax, 0.04, 74);
      seg.rotation.y = Math.PI / 2;
      root.add(seg);
    });
  });

  tryLoadModelAsset('waterfront_road', 1.16, 0.04).then((asset) => {
    if (!asset) return;
    [34, 46, 58].forEach((wx, i) => {
      const seg = i === 0 ? asset.root : asset.root.clone(true);
      seg.position.set(wx, 0.04, 86.5);
      root.add(seg);
    });
  });

  // Real GLB Traffic Lights at major boulevard intersections
  tryLoadModelAsset('traffic_light', 6.2, 0.04).then((asset) => {
    if (!asset) return;
    const intersections: [number, number, number][] = [
      [-56, 74, 0],
      [62, 74, Math.PI],
      [-42, 34, 0],
      [42, 34, Math.PI],
      [-56, -22, Math.PI / 2],
      [62, -22, -Math.PI / 2],
      [148, -22, Math.PI / 2],
    ];
    intersections.forEach(([tx, tz, rot], i) => {
      const clone = i === 0 ? asset.root : asset.root.clone(true);
      clone.position.set(tx, 0.04, tz);
      clone.rotation.y = rot;
      root.add(clone);
    });
  });

  // REAL GLB Glass Skyscrapers across Financial, Commercial & Downtown edges (ultra-light ~0.4 MB each!)
  const realTowerPlacements: {
    slot: 'skyscrapers' | 'tower_fins' | 'tower_ribbon';
    spots: [number, number, number, number][];
  }[] = [
    {
      slot: 'skyscrapers',
      spots: [
        [82, -46, 44, 0.1],
        [114, -76, 48, 0.4],
        [-78, -42, 34, -0.25],
        [-132, -88, 28, 0.0],
      ],
    },
    {
      slot: 'tower_fins',
      spots: [
        [98, -52, 52, 0.3],
        [132, -52, 38, -0.3],
        [-114, -44, 30, 0.5],
        [-152, -76, 26, 0.2],
      ],
    },
    {
      slot: 'tower_ribbon',
      spots: [
        [106, -92, 46, -0.15],
        [76, -84, 36, 0.25],
        [-84, -84, 32, -0.4],
      ],
    },
  ];

  realTowerPlacements.forEach(({ slot, spots }) => {
    tryLoadModelAsset(slot, 40, 0).then((asset) => {
      if (!asset) return;
      spots.forEach(([x, z, targetH, rotY], i) => {
        const clone = i === 0 ? asset.root : asset.root.clone(true);
        const s = targetH / 40;
        clone.scale.multiplyScalar(s);
        clone.position.set(x, 0, z);
        clone.rotation.y = rotY;
        root.add(clone);
      });
    });
  });

  // REAL GLB Coconut Palm Groves along Beach Club, Marina & Central Park
  tryLoadModelAsset('palm', 7.2, 0.04).then((asset) => {
    if (!asset) return;
    const spots: [number, number, number][] = [
      [-104, 102, 0.3], [-92, 108, 1.4], [-52, 106, 2.2], [-34, 102, 0.8],
      [-22, 108, 1.9], [28, 86, 0.5], [48, 86, 1.6], [68, 86, 2.8],
      [2, 40, 0.2], [30, 40, 1.3], [2, 56, 2.5], [30, 56, 0.7],
    ];
    spots.forEach(([x, z, rot], i) => {
      const clone = i === 0 ? asset.root : asset.root.clone(true);
      clone.position.set(x, 0.04, z);
      clone.rotation.y = rot;
      root.add(clone);
    });
  });

  // 3. Instanced Secondary Fill Architecture (Residential, Financial perimeter, Industrial)
  const dummy = new THREE.Object3D();
  const resTex = createSkyscraperWindowTextures('gold', bag);
  const resMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#20222e',
      map: resTex.map,
      emissiveMap: resTex.emissiveMap,
      emissive: new THREE.Color('#ffe0a8'),
      emissiveIntensity: 0.65,
      metalness: 0.55,
      roughness: 0.34,
    })
  );
  const boxGeo = bag.addGeo(new THREE.BoxGeometry(1, 1, 1));

  const resInst = new THREE.InstancedMesh(boxGeo, resMat, 24);
  for (let i = 0; i < 24; i++) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = -182 + col * 14;
    const z = -128 + row * 22;
    const h = 9 + ((i * 5.3) % 18);
    dummy.position.set(x, h / 2, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(8.2, h, 7.6);
    dummy.updateMatrix();
    resInst.setMatrixAt(i, dummy.matrix);
  }
  resInst.instanceMatrix.needsUpdate = true;
  root.add(resInst);

  // Commercial District shopping mall atrium & skylight
  const mall = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(46, 12, 26)),
    bag.addMat(new THREE.MeshPhysicalMaterial({ color: '#1b2435', metalness: 0.72, roughness: 0.22 }))
  );
  mall.position.set(-96, 6, -62);
  mall.castShadow = true;
  root.add(mall);
  const mallSkylight = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(36, 1.4, 16)),
    bag.addMat(
      new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        emissive: '#f59e0b',
        emissiveIntensity: 0.45,
        roughness: 0.25,
      })
    )
  );
  mallSkylight.position.set(-96, 12.6, -62);
  root.add(mallSkylight);

  // Industrial & Logistics District — warehouses & shipping containers
  const whMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.72, metalness: 0.35 })
  );
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const wh = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(20, 7.5, 16)), whMat);
    wh.position.set(162 + col * 24, 3.75, -126 + row * 24);
    wh.receiveShadow = true;
    root.add(wh);
  }
  const containerColors = ['#dc2626', '#2563eb', '#eab308', '#059669'];
  containerColors.forEach((hex, ci) => {
    const cMat = bag.addMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.65 }));
    for (let k = 0; k < 4; k++) {
      const box = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(5.5, 2.6, 2.4)), cMat);
      box.position.set(160 + ci * 12, 1.3 + (k % 2) * 2.65, -88 - Math.floor(k / 2) * 3.2);
      root.add(box);
    }
  });

  // Central Public Park
  const parkGrass = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(58, 0.2, 34)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#1f5133', roughness: 0.94 }))
  );
  parkGrass.position.set(16, 0.08, 48);
  parkGrass.receiveShadow = true;
  root.add(parkGrass);

  const pond = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(8.5, 8.5, 0.16, 28)),
    bag.addMat(new THREE.MeshPhysicalMaterial({ color: '#0e7490', roughness: 0.1, metalness: 0.4 }))
  );
  pond.position.set(16, 0.16, 48);
  root.add(pond);

  // Beach Club, Open-Air Pub, DJ Stage & Real Resort Pool Complex (GLB)
  const djStageLight = new THREE.PointLight('#f59e0b', 55, 38, 1.4);
  djStageLight.position.set(-68, 5.2, 100);
  root.add(djStageLight);

  // Subtle wooden fallback deck removed cleanly once real resort_pool.glb lands
  const fallbackDeck = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(36, 0.4, 18)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#6b4f35', roughness: 0.78 }))
  );
  fallbackDeck.position.set(-68, 0.22, 104);
  root.add(fallbackDeck);

  tryLoadModelAsset('resort_pool', 11.2, 0.05).then((asset) => {
    if (!asset) return;
    fallbackDeck.visible = false;
    asset.root.position.set(-68, asset.root.position.y, 114);
    root.add(asset.root);
  });

  // Aureon International Airport & Aviation District
  const runway = new THREE.Mesh(
    bag.addGeo(new THREE.PlaneGeometry(18, 128)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#181c22', roughness: 0.58 }))
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(182, 0.06, 36);
  runway.receiveShadow = true;
  root.add(runway);

  const stripeMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#f1f5f9' }));
  for (let z = -20; z <= 92; z += 12) {
    const s = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(0.9, 6)), stripeMat);
    s.rotation.x = -Math.PI / 2;
    s.position.set(182, 0.08, z);
    root.add(s);
  }
  const runwayLightsMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
  for (let z = -22; z <= 94; z += 14) {
    [-9.6, 9.6].forEach((ox) => {
      const b = new THREE.Mesh(bag.addGeo(new THREE.SphereGeometry(0.32, 6, 6)), runwayLightsMat);
      b.position.set(182 + ox, 0.35, z);
      root.add(b);
    });
  }

  const terminal = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(28, 10, 56)),
    bag.addMat(new THREE.MeshPhysicalMaterial({ color: '#1e293b', metalness: 0.78, roughness: 0.2 }))
  );
  terminal.position.set(148, 5, 36);
  terminal.castShadow = true;
  root.add(terminal);

  const atcShaft = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(2.4, 3.6, 32, 12)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.35, roughness: 0.5 }))
  );
  atcShaft.position.set(154, 16, -2);
  const atcCab = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(5.2, 3.6, 4.4, 12)),
    bag.addMat(new THREE.MeshPhysicalMaterial({ color: '#0f2744', metalness: 0.9, roughness: 0.1 }))
  );
  atcCab.position.set(154, 33, -2);
  root.add(atcShaft, atcCab);

  return {
    runwayLightsMat,
    djStageLight,
    update(elapsed: number) {
      runwayLightsMat.color.setHex(Math.sin(elapsed * 3.2) > 0 ? 0x38bdf8 : 0xfde68a);
      djStageLight.color.setHSL((elapsed * 0.08) % 1, 0.85, 0.62);
      djStageLight.intensity = 42 + Math.sin(elapsed * 4.5) * 14;
    },
  };
}
