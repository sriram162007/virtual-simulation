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

  // Real PBR Asphalt Texture from public/textures/
  const asphaltDiff = bag.addTex(texLoader.load('/textures/asphalt_diff.jpg'));
  asphaltDiff.colorSpace = THREE.SRGBColorSpace;
  asphaltDiff.wrapS = asphaltDiff.wrapT = THREE.RepeatWrapping;

  // Real PBR Golden Sand Texture Pair from public/textures/
  const sandDiff = bag.addTex(texLoader.load('/textures/sand_diff.jpg'));
  sandDiff.colorSpace = THREE.SRGBColorSpace;
  sandDiff.wrapS = sandDiff.wrapT = THREE.RepeatWrapping;
  sandDiff.repeat.set(10, 4);
  const sandNor = bag.addTex(texLoader.load('/textures/sand_nor.jpg'));
  sandNor.wrapS = sandNor.wrapT = THREE.RepeatWrapping;
  sandNor.repeat.set(10, 4);

  // 1. Sculpted Coastal Bay Mainland (keeps ocean horizon OPEN behind Amethyst Spire x:-75..+75, z<-42!)
  const landMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#1b2330', roughness: 0.82, metalness: 0.1 })
  );
  // Central south waterfront base (behind/under Virex Bay peninsula, stops at z=-46 so sunset sea opens cleanly!)
  const southMainland = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(450, 1.5, 140)), landMat);
  southMainland.position.set(8, -0.78, 24); // z: -46 .. +94
  southMainland.receiveShadow = true;
  root.add(southMainland);

  // Far-left coastal wing (Commercial / Residential districts)
  const westWing = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(142, 1.5, 110)), landMat);
  westWing.position.set(-146, -0.78, -101); // x: -217 .. -75, z: -156 .. -46
  westWing.receiveShadow = true;
  root.add(westWing);

  // Far-right coastal wing (Financial / Industrial districts)
  const eastWing = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(158, 1.5, 110)), landMat);
  eastWing.position.set(154, -0.78, -101); // x: +75 .. +233, z: -156 .. -46
  eastWing.receiveShadow = true;
  root.add(eastWing);

  // Sandy Golden Beach Coastline strictly south of the road (z: 94..138 — zero overlap with peninsula or road!)
  const sandMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      map: sandDiff,
      normalMap: sandNor,
      color: '#e6cfa3',
      roughness: 0.94,
      metalness: 0.02,
    })
  );
  const beachStrip = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(132, 0.85, 44)), sandMat);
  beachStrip.position.set(-64, -0.36, 116); // top sits cleanly at y=+0.065
  beachStrip.receiveShadow = true;
  root.add(beachStrip);

  // Sloped golden sand shoreline edge melting smoothly into ocean water
  const shoreMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#c4ab7d', roughness: 0.92 })
  );
  const shoreEdge = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(134, 0.45, 10)), shoreMat);
  shoreEdge.position.set(-64, -0.45, 141);
  shoreEdge.rotation.x = 0.08;
  root.add(shoreEdge);

  // 2. Crisp Multi-Lane Arterial Highway Network (NO 88K×3 GLB stall — razor-sharp procedural lane markings, curbs & sidewalks!)
  const sidewalkMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#3b4252', roughness: 0.78, metalness: 0.08 })
  );
  const laneWhiteMat = bag.addMat(
    new THREE.MeshBasicMaterial({ color: '#e5e7eb' })
  );
  const laneGoldMat = bag.addMat(
    new THREE.MeshBasicMaterial({ color: '#f5c542' })
  );

  const addRoad = (x: number, z: number, w: number, d: number, yOffset = 0) => {
    const isEW = w >= d;
    const roadY = 0.04 + yOffset;

    // Concrete sidewalk / raised curb bed slightly wider than asphalt
    const walk = new THREE.Mesh(
      bag.addGeo(new THREE.BoxGeometry(isEW ? w : w + 3.2, 0.14, isEW ? d + 3.2 : d)),
      sidewalkMat
    );
    walk.position.set(x, -0.02 + yOffset, z);
    walk.receiveShadow = true;
    root.add(walk);

    // Properly aspect-ratio tiled dark asphalt surface (zero stretched textures!)
    const rDiff = bag.addTex(asphaltDiff.clone());
    rDiff.needsUpdate = true;
    rDiff.wrapS = rDiff.wrapT = THREE.RepeatWrapping;
    rDiff.repeat.set(Math.max(1, Math.round(w / 10)), Math.max(1, Math.round(d / 10)));
    const rMat = bag.addMat(
      new THREE.MeshStandardMaterial({
        map: rDiff,
        color: '#1e2430',
        roughness: 0.48,
        metalness: 0.18,
      })
    );
    const r = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(w, d)), rMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set(x, roadY, z);
    r.receiveShadow = true;
    root.add(r);

    // Double amber-gold center divider line
    const div = new THREE.Mesh(
      bag.addGeo(new THREE.PlaneGeometry(isEW ? w - 2 : 0.22, isEW ? 0.22 : d - 2)),
      laneGoldMat
    );
    div.rotation.x = -Math.PI / 2;
    div.position.set(x, roadY + 0.015, z);
    root.add(div);

    // White dashed lane dividers on both sides (instanced for ultra-high FPS!)
    const len = isEW ? w : d;
    const count = Math.max(1, Math.floor((len - 8) / 8));
    const dashGeo = bag.addGeo(new THREE.PlaneGeometry(isEW ? 3.2 : 0.18, isEW ? 0.18 : 3.2));
    const dashInst = new THREE.InstancedMesh(dashGeo, laneWhiteMat, count * 2);
    const dm = new THREE.Object3D();
    let idx = 0;
    const laneOffset = (isEW ? d : w) * 0.27;
    for (let i = 0; i < count; i++) {
      const along = -len / 2 + 6 + i * 8;
      [-laneOffset, laneOffset].forEach((side) => {
        dm.position.set(
          isEW ? x + along : x + side,
          roadY + 0.015,
          isEW ? z + side : z + along
        );
        dm.rotation.set(-Math.PI / 2, 0, 0);
        dm.scale.setScalar(1);
        dm.updateMatrix();
        dashInst.setMatrixAt(idx++, dm.matrix);
      });
    }
    dashInst.instanceMatrix.needsUpdate = true;
    root.add(dashInst);
  };

  addRoad(8, 74, 420, 12, 0.01);     // Coastal Highway
  addRoad(4, -22, 310, 10, 0.01);    // Cross-City Midtown Expressway
  addRoad(4, -110, 310, 10, 0.01);   // North Bypass
  addRoad(8, -148, 415, 11, 0.01);   // Outer Ring North
  addRoad(-192, -38, 11, 230, 0.0);  // West Estate-Residential Ave
  addRoad(-140, -66, 9, 98, 0.0);    // Commercial Connector
  addRoad(-56, -66, 9, 98, 0.0);     // West Downtown Connector
  addRoad(62, -66, 9, 98, 0.0);      // Financial Connector
  addRoad(148, -66, 9, 98, 0.0);     // Logistics Connector
  addRoad(212, -38, 11, 230, 0.0);   // East Airport-Industrial Ave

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

  // Central Public Park (sits strictly SOUTH of southRoad z=32.6 — zero clipping with HQ or Shameer!)
  const parkGrass = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(54, 0.2, 28)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#1f5133', roughness: 0.94 }))
  );
  parkGrass.position.set(17, 0.08, 48.5);
  parkGrass.receiveShadow = true;
  root.add(parkGrass);

  const pond = new THREE.Mesh(
    bag.addGeo(new THREE.CylinderGeometry(8.0, 8.0, 0.16, 28)),
    bag.addMat(new THREE.MeshPhysicalMaterial({ color: '#0e7490', roughness: 0.1, metalness: 0.4 }))
  );
  pond.position.set(17, 0.16, 48.5);
  root.add(pond);

  // Beach Club, Luxury Pub, DJ Lounge & Real Resort Pool Complex (all clearly visible on golden sand!)
  const djStageLight = new THREE.PointLight('#f59e0b', 65, 42, 1.35);
  djStageLight.position.set(-88, 6.2, 108);
  root.add(djStageLight);

  const pubLight = new THREE.PointLight('#ff6ad5', 45, 34, 1.4);
  pubLight.position.set(-34, 6.0, 108);
  root.add(pubLight);

  // Subtle glowing sign board above Aureon Beach Club & Pub
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 128;
  const sCtx = signCanvas.getContext('2d')!;
  sCtx.fillStyle = '#090d16';
  sCtx.fillRect(0, 0, 512, 128);
  sCtx.strokeStyle = '#f5c542';
  sCtx.lineWidth = 6;
  sCtx.strokeRect(8, 8, 496, 112);
  sCtx.fillStyle = '#fde68a';
  sCtx.font = 'bold 40px sans-serif';
  sCtx.textAlign = 'center';
  sCtx.fillText('AUREON BEACH CLUB', 256, 62);
  sCtx.fillStyle = '#67e8f9';
  sCtx.font = '600 24px sans-serif';
  sCtx.fillText('LUXURY PUB · POOL · LOUNGE', 256, 98);
  const clubSignTex = bag.addTex(new THREE.CanvasTexture(signCanvas));
  clubSignTex.colorSpace = THREE.SRGBColorSpace;
  const clubSign = new THREE.Mesh(
    bag.addGeo(new THREE.PlaneGeometry(14, 3.5)),
    bag.addMat(new THREE.MeshBasicMaterial({ map: clubSignTex, side: THREE.DoubleSide }))
  );
  clubSign.position.set(-64, 9.5, 96);
  root.add(clubSign);

  // Subtle teak boardwalk connecting road crosswalk directly to the sand beach club
  const boardwalk = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(118, 0.22, 6.5)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#6b4f35', roughness: 0.78 }))
  );
  boardwalk.position.set(-64, 0.14, 93.2);
  boardwalk.receiveShadow = true;
  root.add(boardwalk);

  // Real Resort Pool GLB centered on golden sand
  tryLoadModelAsset('resort_pool', 10.5, 0.08).then((asset) => {
    if (!asset) return;
    asset.root.position.set(-64, asset.root.position.y, 116);
    root.add(asset.root);
  });

  // Real Beach Pool Club GLB on the west side of the cove
  tryLoadModelAsset('beach_pool_club', 7.8, 0.08).then((asset) => {
    if (!asset) return;
    asset.root.position.set(-100, asset.root.position.y, 108);
    asset.root.rotation.y = 0.22;
    root.add(asset.root);
  });

  // Real Luxury Pub GLB on the east side of the cove
  tryLoadModelAsset('pub', 7.4, 0.08).then((asset) => {
    if (!asset) return;
    asset.root.position.set(-28, asset.root.position.y, 108);
    asset.root.rotation.y = -0.22;
    root.add(asset.root);
  });

  // Warm beach string-light bollards along boardwalk
  const bollardGeo = bag.addGeo(new THREE.CylinderGeometry(0.12, 0.14, 1.3, 8));
  const bollardMat = bag.addMat(new THREE.MeshStandardMaterial({ color: '#27303f', metalness: 0.8 }));
  const bollardTopMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#ffd98e' }));
  const bTopGeo = bag.addGeo(new THREE.SphereGeometry(0.18, 8, 8));
  for (let bx = -114; bx <= -14; bx += 12) {
    const post = new THREE.Mesh(bollardGeo, bollardMat);
    post.position.set(bx, 0.72, 96.2);
    const bulb = new THREE.Mesh(bTopGeo, bollardTopMat);
    bulb.position.set(bx, 1.48, 96.2);
    root.add(post, bulb);
  }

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
