import * as THREE from 'three';
import type { DisposalBag } from './types';

export interface LifestyleZonesRig {
  update: (dt: number, elapsed: number) => void;
}

/**
 * Adds the 3 iconic SHAMEERVERSE billionaire lifestyle districts directly into the
 * playable 3D open world so Shameer can WASD-walk right into them:
 * 1. VIP Rooftop Club (-28, 0, -20) — glowing DJ booth, equalizer bars, rotating club beams, sofas
 * 2. Amethyst Infinity Pool (22, 0, 26) — glowing turquoise pool, underwater LEDs, loungers & palms
 * 3. Private Beach Cove (-34, 0, 38) — golden sand shore, wooden deck, parasols, warm lanterns
 */
export function buildLifestyleZones(scene: THREE.Scene, bag: DisposalBag): LifestyleZonesRig {
  const obsidianMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#0d121d', metalness: 0.72, roughness: 0.22 })
  );
  const goldMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#dfb845', metalness: 0.92, roughness: 0.2 })
  );
  const glassRailMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#a5f3fc',
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.1,
    })
  );

  // ------------------------------------------------------------------
  // 1. VIP ROOFTOP CLUB at (-28, 0, -20)
  // ------------------------------------------------------------------
  const club = new THREE.Group();
  club.position.set(-28, 0, -20);
  scene.add(club);

  // Elevated club tower plinth
  const clubBase = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(20, 8, 16)), obsidianMat);
  clubBase.position.y = 4;
  clubBase.castShadow = true;
  clubBase.receiveShadow = true;
  club.add(clubBase);

  // Glossy club dance floor on top (y = 8.05)
  const deckY = 8.05;
  const floorMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#171026',
      emissive: '#4c1d95',
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.6,
    })
  );
  const clubFloor = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(19.6, 0.22, 15.6)), floorMat);
  clubFloor.position.y = deckY;
  club.add(clubFloor);

  // Neon perimeter LED strips
  const neonViolet = bag.addMat(new THREE.MeshBasicMaterial({ color: '#c084fc' }));
  const neonCyan = bag.addMat(new THREE.MeshBasicMaterial({ color: '#22d3ee' }));
  const edgeF = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(19.8, 0.14, 0.22)), neonViolet);
  edgeF.position.set(0, deckY + 0.1, 7.85);
  const edgeB = edgeF.clone();
  edgeB.position.z = -7.85;
  const edgeL = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.22, 0.14, 15.8)), neonCyan);
  edgeL.position.set(-9.85, deckY + 0.1, 0);
  const edgeR = edgeL.clone();
  edgeR.position.x = 9.85;
  club.add(edgeF, edgeB, edgeL, edgeR);

  // Glass safety railings
  const railF = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(19.4, 1.0, 0.08)), glassRailMat);
  railF.position.set(0, deckY + 0.6, 7.75);
  const railL = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.08, 1.0, 15.4)), glassRailMat);
  railL.position.set(-9.75, deckY + 0.6, 0);
  const railR = railL.clone();
  railR.position.x = 9.75;
  club.add(railF, railL, railR);

  // DJ Booth + animated equalizer backdrop
  const djBooth = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(5.8, 1.4, 2.1)), obsidianMat);
  djBooth.position.set(0, deckY + 0.78, -5.2);
  club.add(djBooth);
  const djTrim = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(6.0, 0.12, 2.25)), goldMat);
  djTrim.position.set(0, deckY + 1.5, -5.2);
  club.add(djTrim);

  const eqBars: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const barMat = bag.addMat(
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#a855f7' : '#22d3ee' })
    );
    const bar = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.42, 1.8, 0.25)), barMat);
    bar.position.set((i - 4) * 0.72, deckY + 2.3, -6.5);
    club.add(bar);
    eqBars.push(bar);
  }

  // VIP Lounge sofas + amber tables
  const sofaMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#1f2333', roughness: 0.75, metalness: 0.08 })
  );
  const tableGlowMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#fbbf24' }));
  [-5.8, 5.8].forEach((sx) => {
    const sofa = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(3.8, 0.75, 1.6)), sofaMat);
    sofa.position.set(sx, deckY + 0.45, 2.4);
    const back = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(3.8, 1.15, 0.42)), sofaMat);
    back.position.set(sx, deckY + 0.8, 3.1);
    const tbl = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 20)), obsidianMat);
    tbl.position.set(sx, deckY + 0.58, 0.6);
    const lamp = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.34, 12)), tableGlowMat);
    lamp.position.set(sx, deckY + 0.8, 0.6);
    club.add(sofa, back, tbl, lamp);
  });

  // Sweeping rooftop club light beams
  const beamMatA = bag.addMat(
    new THREE.MeshBasicMaterial({
      color: '#c084fc',
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const beamMatB = bag.addMat(
    new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const beamA = new THREE.Mesh(bag.addGeo(new THREE.ConeGeometry(2.6, 18, 14, 1, true)), beamMatA);
  beamA.position.set(-4.2, deckY + 9, -5.0);
  const beamB = new THREE.Mesh(bag.addGeo(new THREE.ConeGeometry(2.6, 18, 14, 1, true)), beamMatB);
  beamB.position.set(4.2, deckY + 9, -5.0);
  club.add(beamA, beamB);

  const clubLight = new THREE.PointLight('#c084fc', 55, 32, 1.4);
  clubLight.position.set(0, deckY + 4.5, 0);
  club.add(clubLight);

  // ------------------------------------------------------------------
  // 2. AMETHYST INFINITY POOL at (22, 0, 26)
  // ------------------------------------------------------------------
  const poolZone = new THREE.Group();
  poolZone.position.set(22, 0, 26);
  scene.add(poolZone);

  const stoneDeckMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#1b202c', roughness: 0.42, metalness: 0.25 })
  );
  const terrace = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(20, 0.85, 16)), stoneDeckMat);
  terrace.position.y = 0.42;
  terrace.receiveShadow = true;
  poolZone.add(terrace);

  // Glowing turquoise infinity water surface
  const poolWaterMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#06b6d4',
      emissive: '#0891b2',
      emissiveIntensity: 0.9,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.9,
    })
  );
  const poolWater = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(13.2, 0.18, 8.2)), poolWaterMat);
  poolWater.position.set(0, 0.88, -1.6);
  poolZone.add(poolWater);

  // Recessed cyan LED border
  const poolRim = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(13.6, 0.12, 8.6)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#67e8f9' }))
  );
  poolRim.position.set(0, 0.81, -1.6);
  poolZone.add(poolRim);

  // Luxury white sun loungers & dark umbrellas
  const loungerMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#eef2f6', roughness: 0.6, metalness: 0.05 })
  );
  const umbrellaMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.72, metalness: 0.1 })
  );
  [-5.2, -1.7, 1.8, 5.3].forEach((lx) => {
    const bed = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.15, 0.34, 2.7)), loungerMat);
    bed.position.set(lx, 1.04, 4.4);
    const pillow = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.05, 0.25, 0.65)), loungerMat);
    pillow.position.set(lx, 1.24, 5.35);
    pillow.rotation.x = -0.35;
    poolZone.add(bed, pillow);
  });
  [-3.4, 3.5].forEach((ux) => {
    const uPole = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 8)), goldMat);
    uPole.position.set(ux, 2.25, 4.4);
    const canopy = new THREE.Mesh(bag.addGeo(new THREE.ConeGeometry(2.15, 0.65, 12)), umbrellaMat);
    canopy.position.set(ux, 3.85, 4.4);
    poolZone.add(uPole, canopy);
  });

  const poolGlow = new THREE.PointLight('#22d3ee', 34, 24, 1.4);
  poolGlow.position.set(0, 2.4, -1.6);
  poolZone.add(poolGlow);

  // ------------------------------------------------------------------
  // 3. PRIVATE BEACH COVE at (-34, 0, 38)
  // ------------------------------------------------------------------
  const beach = new THREE.Group();
  beach.position.set(-34, 0, 38);
  scene.add(beach);

  // Soft multi-tiered natural shoreline slope with REAL CC0 Poly Haven beach sand PBR!
  const beachLoader = new THREE.TextureLoader();
  const sandDiff = bag.addTex(beachLoader.load('/textures/sand_diff.jpg'));
  sandDiff.wrapS = sandDiff.wrapT = THREE.RepeatWrapping;
  sandDiff.repeat.set(5, 4);
  sandDiff.colorSpace = THREE.SRGBColorSpace;
  const sandNor = bag.addTex(beachLoader.load('/textures/sand_nor.jpg'));
  sandNor.wrapS = sandNor.wrapT = THREE.RepeatWrapping;
  sandNor.repeat.set(5, 4);
  const wetSandMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      map: sandDiff,
      normalMap: sandNor,
      normalScale: new THREE.Vector2(0.7, 0.7),
      color: '#7a6348',
      roughness: 0.38,
      metalness: 0.15,
    })
  );
  const sandMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      map: sandDiff,
      normalMap: sandNor,
      normalScale: new THREE.Vector2(0.9, 0.9),
      color: '#d8bc90',
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const wetRim = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(14.8, 17.6, 0.35, 32)), wetSandMat);
  wetRim.scale.set(1.28, 1.0, 0.82);
  wetRim.position.y = -0.18;
  wetRim.receiveShadow = true;
  beach.add(wetRim);

  const sandPad = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(12.6, 15.2, 0.65, 32)), sandMat);
  sandPad.scale.set(1.22, 1.0, 0.78);
  sandPad.position.y = 0.12;
  sandPad.receiveShadow = true;
  beach.add(sandPad);

  // Coastal dark basalt rocks anchoring the beach shoreline
  const rockMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#2b303a', roughness: 0.86, metalness: 0.06 })
  );
  ([
    [-14.5, 0.25, 3.5, 2.2, 0.9, 1.8],
    [-12.2, 0.2, 6.2, 1.6, 0.7, 1.4],
    [14.2, 0.22, 2.8, 2.0, 0.85, 1.6],
    [11.8, 0.18, 5.8, 1.4, 0.6, 1.2],
  ] as [number, number, number, number, number, number][]).forEach(([rx, ry, rz, sx, sy, sz], i) => {
    const rock = new THREE.Mesh(bag.addGeo(new THREE.DodecahedronGeometry(1, 0)), rockMat);
    rock.scale.set(sx, sy, sz);
    rock.position.set(rx, ry, rz);
    rock.rotation.set(0.2 * i, 0.8 * i, 0.1 * i);
    beach.add(rock);
  });

  // Luxury wooden boardwalk deck
  const woodMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#5c4028', roughness: 0.78, metalness: 0.06 })
  );
  const boardwalk = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(14, 0.25, 4.2)), woodMat);
  boardwalk.position.set(0, 0.6, -4.4);
  beach.add(boardwalk);

  // Beach parasols, loungers & warm sunset lanterns
  const warmMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#fde68a' }));
  [-4.2, 0, 4.2].forEach((bx) => {
    const bp = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8)), woodMat);
    bp.position.set(bx, 1.9, 0.6);
    const para = new THREE.Mesh(
      bag.addGeo(new THREE.ConeGeometry(2.0, 0.6, 12)),
      bag.addMat(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.8 }))
    );
    para.position.set(bx, 3.4, 0.6);
    const chair = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.1, 0.28, 2.4)), loungerMat);
    chair.position.set(bx + 0.4, 0.68, 2.3);
    const lanternPost = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.05, 0.07, 0.9, 8)), woodMat);
    lanternPost.position.set(bx, 1.15, -2.55);
    const lantern = new THREE.Mesh(bag.addGeo(new THREE.SphereGeometry(0.18, 10, 10)), warmMat);
    lantern.position.set(bx, 1.7, -2.55);
    beach.add(bp, para, chair, lanternPost, lantern);
  });

  // Curved tropical palm silhouettes framing the beach
  const trunkMat = bag.addMat(new THREE.MeshStandardMaterial({ color: '#6b4c35', roughness: 0.9 }));
  const leafMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#155e4b', roughness: 0.65, side: THREE.DoubleSide })
  );
  const palmSpots: [number, number][] = [[-9.5, -3.5], [9.5, -3.5], [-11, 2.2]];
  palmSpots.forEach(([px, pz]) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, 0.45, pz);
    const trunk = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.16, 0.34, 6.2, 8)), trunkMat);
    trunk.position.y = 3.1;
    trunk.rotation.z = px < 0 ? -0.14 : 0.14;
    pGroup.add(trunk);
    const topX = px < 0 ? 0.42 : -0.42;
    for (let f = 0; f < 7; f++) {
      const ang = (f / 7) * Math.PI * 2;
      const blade = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.55, 0.06, 3.2)), leafMat);
      blade.position.set(topX + Math.sin(ang) * 1.3, 6.1, Math.cos(ang) * 1.3);
      blade.rotation.y = ang;
      blade.rotation.x = 0.38;
      pGroup.add(blade);
    }
    beach.add(pGroup);
  });

  const beachWarmLight = new THREE.PointLight('#ffd699', 26, 26, 1.4);
  beachWarmLight.position.set(0, 3.6, 0);
  beach.add(beachWarmLight);

  return {
    update(_dt: number, elapsed: number) {
      // Animated DJ equalizer bars
      eqBars.forEach((b, i) => {
        const s = 0.45 + 0.85 * Math.abs(Math.sin(elapsed * 4.2 + i * 0.65));
        b.scale.y = s;
        b.position.y = deckY + 1.55 + s * 0.72;
      });
      // Sweeping club light beams
      beamA.rotation.z = Math.sin(elapsed * 1.4) * 0.42;
      beamA.rotation.x = Math.cos(elapsed * 1.1) * 0.25;
      beamB.rotation.z = -Math.sin(elapsed * 1.3 + 0.8) * 0.42;
      beamB.rotation.x = Math.sin(elapsed * 0.95) * 0.25;
      // Subtle turquoise pool shimmer
      poolWaterMat.emissiveIntensity = 0.75 + Math.sin(elapsed * 2.1) * 0.22;
      // Gentle club pulse
      clubLight.intensity = 45 + Math.sin(elapsed * 3.4) * 18;
    },
  };
}
