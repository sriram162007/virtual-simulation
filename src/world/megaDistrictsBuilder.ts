import * as THREE from 'three';
import type { DisposalBag } from './types';
import { createAsphaltTexture, createSkyscraperWindowTextures } from './textures';
import { tryLoadModelAsset } from './modelLoader';

export interface MegaDistrictsRig {
  runwayLightsMat: THREE.MeshBasicMaterial;
  djStageLight: THREE.PointLight;
  update: (elapsed: number) => void;
}

/**
 * Expands the small floating island into a massive connected 460m x 300m coastal peninsula
 * hosting ALL 10 distinct districts with InstancedMesh urban density, roads, Central Park,
 * Beach & Nightlife Pub/DJ Stage, Industrial Logistics Yard, Residential Villas,
 * Commercial Shopping Atrium, Financial District & Aureon International Airport!
 */
export function buildMegaCityPeninsula(
  scene: THREE.Scene,
  bag: DisposalBag
): MegaDistrictsRig {
  const root = new THREE.Group();
  root.name = 'MegaCityPeninsula';
  scene.add(root);

  // 1. Expansive Coastal Mainland Terrain (replaces small floating island look!)
  const landMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#1b2330', roughness: 0.78, metalness: 0.14 })
  );
  const peninsula = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(450, 1.5, 290)), landMat);
  peninsula.position.set(8, -0.78, -32);
  peninsula.receiveShadow = true;
  root.add(peninsula);

  // Sandy Golden Beach Coastline Extension on South-West Shore
  const sandMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#c4a478', roughness: 0.94, metalness: 0.02 })
  );
  const beachStrip = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(118, 0.9, 44)), sandMat);
  beachStrip.position.set(-66, -0.42, 114);
  beachStrip.receiveShadow = true;
  root.add(beachStrip);

  // 2. Connected Multi-Lane Arterial Highway Network linking ALL 10 Districts
  const asphalt = createAsphaltTexture(bag);
  asphalt.repeat.set(18, 2);
  const roadMat = bag.addMat(
    new THREE.MeshStandardMaterial({ map: asphalt, color: '#161b25', roughness: 0.34, metalness: 0.4 })
  );
  const addRoad = (x: number, z: number, w: number, d: number) => {
    const r = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(w, d)), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set(x, 0.03, z);
    r.receiveShadow = true;
    root.add(r);
  };

  // Grand East-West Arterials
  addRoad(8, 74, 420, 12);     // Coastal Highway
  addRoad(4, -22, 310, 10);    // Cross-City Midtown Expressway
  addRoad(4, -110, 310, 10);   // North Bypass
  addRoad(8, -148, 415, 11);   // Outer Ring North

  // Grand North-South Arterials
  addRoad(-192, -38, 11, 230); // West Estate-Residential Ave
  addRoad(-140, -66, 9, 98);   // Commercial Connector
  addRoad(-56, -66, 9, 98);    // West Downtown Connector
  addRoad(62, -66, 9, 98);     // Financial Connector
  addRoad(148, -66, 9, 98);    // Logistics Connector
  addRoad(212, -38, 11, 230);  // East Airport-Industrial Ave

  // Real GLB Traffic Lights placed at major boulevard intersections
  tryLoadModelAsset('traffic_light', 6.2, 0.04).then((asset) => {
    if (!asset) return;
    const intersections: [number, number, number][] = [
      [-56, 74, 0],
      [62, 74, Math.PI],
      [-34, 29, 0],
      [34, 29, Math.PI],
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

  // 3. Instanced District Architecture (Financial, Residential, Commercial, Industrial)
  const dummy = new THREE.Object3D();
  const finTex = createSkyscraperWindowTextures('cyan', bag);
  const finMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#142033',
      map: finTex.map,
      emissiveMap: finTex.emissiveMap,
      emissive: new THREE.Color('#93c5fd'),
      emissiveIntensity: 0.72,
      metalness: 0.85,
      roughness: 0.18,
    })
  );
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

  // Financial District high-rises (East Midtown)
  const finInst = new THREE.InstancedMesh(boxGeo, finMat, 24);
  for (let i = 0; i < 24; i++) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 76 + col * 11 + ((i * 3) % 4);
    const z = -98 + row * 18;
    const h = 22 + ((i * 11.7) % 34);
    dummy.position.set(x, h / 2, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(7.2, h, 7.2);
    dummy.updateMatrix();
    finInst.setMatrixAt(i, dummy.matrix);
  }
  finInst.instanceMatrix.needsUpdate = true;
  root.add(finInst);

  // Residential District luxury apartments & villas (North-West)
  const resInst = new THREE.InstancedMesh(boxGeo, resMat, 28);
  for (let i = 0; i < 28; i++) {
    const col = i % 7;
    const row = Math.floor(i / 7);
    const x = -182 + col * 13;
    const z = -128 + row * 22;
    const h = 9 + ((i * 5.3) % 18);
    dummy.position.set(x, h / 2, z);
    dummy.scale.set(8.2, h, 7.6);
    dummy.updateMatrix();
    resInst.setMatrixAt(i, dummy.matrix);
  }
  resInst.instanceMatrix.needsUpdate = true;
  root.add(resInst);

  // Commercial District shopping mall atrium & retail blocks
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

  // Industrial & Logistics District — warehouses & shipping containers (North-East)
  const whMat = bag.addMat(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.72, metalness: 0.35 }));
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

  // 4. Central Public Park (Green sanctuary + reflecting pond + trees)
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

  // 5. Beach Club, Open-Air Pub & Animated DJ Stage (South-West Beachfront)
  const clubDeck = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(36, 0.6, 18)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#6b4f35', roughness: 0.78 }))
  );
  clubDeck.position.set(-68, 0.32, 102);
  root.add(clubDeck);

  const djStage = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(11, 4.2, 5)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#12151f', metalness: 0.7, roughness: 0.25 }))
  );
  djStage.position.set(-68, 2.5, 95);
  root.add(djStage);

  const djStageLight = new THREE.PointLight('#f59e0b', 55, 38, 1.4);
  djStageLight.position.set(-68, 5.2, 100);
  root.add(djStageLight);

  // 6. Aureon International Airport & Aviation District (East)
  const runway = new THREE.Mesh(
    bag.addGeo(new THREE.PlaneGeometry(18, 128)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#181c22', roughness: 0.58 }))
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(182, 0.06, 36);
  runway.receiveShadow = true;
  root.add(runway);

  // Runway centerline stripes & animated edge beacons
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

  // Modern Airport Terminal & ATC Tower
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
      // Subtle animated runway edge beacons & DJ stage warm/violet club pulse
      runwayLightsMat.color.setHex(Math.sin(elapsed * 3.2) > 0 ? 0x38bdf8 : 0xfde68a);
      djStageLight.color.setHSL((elapsed * 0.08) % 1, 0.85, 0.62);
      djStageLight.intensity = 42 + Math.sin(elapsed * 4.5) * 14;
    },
  };
}
