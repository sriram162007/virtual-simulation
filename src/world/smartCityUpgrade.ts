import * as THREE from 'three';
import type { DisposalBag } from './types';

export interface SmartCityRig {
  update: (dt: number, elapsed: number) => void;
}

/**
 * Generates a soft organic leaf sprite texture for drifting GPU leaf particles.
 */
function createLeafSpriteTexture(bag: DisposalBag): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 64);
  ctx.save();
  ctx.translate(32, 32);
  ctx.rotate(-0.55);
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2);
  const g = ctx.createLinearGradient(-22, 0, 22, 0);
  g.addColorStop(0, '#4ade80');
  g.addColorStop(0.55, '#fde047');
  g.addColorStop(1, '#22c55e');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 83, 45, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(20, 0);
  ctx.stroke();
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return bag.addTex(tex);
}

/**
 * Smart City Upgrade Layer (strictly iGPU-friendly — zero heavy post passes!):
 * 1. GPU-Instanced Yellow Taxis (#facc15) with glowing rooftop TAXI beacons
 *    cruising strictly inside the painted N/S/W/E asphalt downtown roads!
 * 2. Smart Avenue Infrastructure: zebra crosswalks at all 4 intersections +
 *    modern illuminated glass bus-stop shelters placed cleanly on sidewalks.
 * 3. Layered Twilight Height Fog / coastal sea-mist bands hugging y = 0.8..4.5.
 * 4. Drifting Tropical Leaf Particles floating gently across Central Park & avenues.
 * 5. GPU-Instanced Procedural Chamfered Rooftop/Avenue Planters & Solar Lamps.
 */
export function buildSmartCityUpgrade(
  scene: THREE.Scene,
  bag: DisposalBag
): SmartCityRig {
  const group = new THREE.Group();
  group.name = 'SmartCityUpgrade';
  scene.add(group);

  // -------------------------------------------------------------------------
  // 1. GPU-INSTANCED YELLOW TAXIS cruising strictly inside painted asphalt lanes
  // -------------------------------------------------------------------------
  const taxiRoute = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-34, 0.14, -28),
      new THREE.Vector3(34, 0.14, -28),
      new THREE.Vector3(34, 0.14, 29),
      new THREE.Vector3(-34, 0.14, 29),
    ],
    true,
    'catmullrom',
    0.0 // Exact 90° intersection turns — zero cutting across buildings!
  );

  const taxiCount = 12;
  const bodyGeo = bag.addGeo(new THREE.BoxGeometry(1.72, 0.68, 3.85));
  const cabinGeo = bag.addGeo(new THREE.BoxGeometry(1.48, 0.52, 2.05));
  const signGeo = bag.addGeo(new THREE.BoxGeometry(0.62, 0.22, 0.34));
  const hlGeo = bag.addGeo(new THREE.BoxGeometry(1.36, 0.14, 0.12));

  const taxiYellowMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#facc15',
      metalness: 0.42,
      roughness: 0.22,
      clearcoat: 0.85,
    })
  );
  const taxiGlassMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#0f172a',
      metalness: 0.88,
      roughness: 0.1,
    })
  );
  const taxiSignMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#fef9c3' }));
  const hlMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#fff7d6' }));
  const tlMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#ff3b5c' }));

  const taxiBodies = new THREE.InstancedMesh(bodyGeo, taxiYellowMat, taxiCount);
  const taxiCabins = new THREE.InstancedMesh(cabinGeo, taxiGlassMat, taxiCount);
  const taxiSigns = new THREE.InstancedMesh(signGeo, taxiSignMat, taxiCount);
  const taxiHeads = new THREE.InstancedMesh(hlGeo, hlMat, taxiCount);
  const taxiTails = new THREE.InstancedMesh(hlGeo, tlMat, taxiCount);
  taxiBodies.castShadow = true;
  // Real-only vehicle mode: keep blocky box taxis hidden until a real taxi GLB is installed
  taxiBodies.visible = false;
  taxiCabins.visible = false;
  taxiSigns.visible = false;
  taxiHeads.visible = false;
  taxiTails.visible = false;
  group.add(taxiBodies, taxiCabins, taxiSigns, taxiHeads, taxiTails);

  const taxis = Array.from({ length: taxiCount }, (_, i) => ({
    t: i / taxiCount,
    speed: 0.022 + (i % 3) * 0.005,
    lane: i % 2 === 0 ? 1.55 : -1.55,
    dir: i % 2 === 0 ? 1 : -1,
  }));

  // -------------------------------------------------------------------------
  // 2. SMART AVENUE INTERSECTION CROSSWALKS & GLASS BUS SHELTERS
  // -------------------------------------------------------------------------
  const stripeGeo = bag.addGeo(new THREE.PlaneGeometry(0.45, 4.6));
  const stripeMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#f1f5f9' }));
  const corners: [number, number][] = [
    [-34, -28],
    [34, -28],
    [34, 29],
    [-34, 29],
  ];
  const cwCount = corners.length * 6;
  const crosswalks = new THREE.InstancedMesh(stripeGeo, stripeMat, cwCount);
  const dummy = new THREE.Object3D();
  let cwIdx = 0;
  corners.forEach(([cx, cz]) => {
    for (let s = -2.5; s <= 2.5; s += 1) {
      dummy.position.set(cx + s * 0.92, 0.112, cz + (cz > 0 ? -4.2 : 4.2));
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      crosswalks.setMatrixAt(cwIdx++, dummy.matrix);
    }
  });
  crosswalks.instanceMatrix.needsUpdate = true;
  group.add(crosswalks);

  // Sleek modern glass bus-stop shelters on outer sidewalks (zero road blocking!)
  const shelterSpots: [number, number, number][] = [
    [-22, 34.4, 0],
    [12, 34.4, 0],
    [-39.2, 6, Math.PI / 2],
    [39.2, 6, -Math.PI / 2],
  ];
  const steelMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.85, roughness: 0.25 })
  );
  const shelterGlassMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.2,
    })
  );
  const shelterLightMat = bag.addMat(new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
  shelterSpots.forEach(([sx, sz, rot]) => {
    const sh = new THREE.Group();
    sh.position.set(sx, 0.05, sz);
    sh.rotation.y = rot;
    const roof = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(4.2, 0.14, 1.8)), steelMat);
    roof.position.y = 2.55;
    const back = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(4.0, 2.3, 0.08)), shelterGlassMat);
    back.position.set(0, 1.35, -0.82);
    const strip = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(3.8, 0.08, 0.1)), shelterLightMat);
    strip.position.set(0, 2.46, 0.72);
    [-1.85, 1.85].forEach((px) => {
      const post = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.55, 8)), steelMat);
      post.position.set(px, 1.275, -0.78);
      sh.add(post);
    });
    sh.add(roof, back, strip);
    group.add(sh);
  });

  // -------------------------------------------------------------------------
  // 3. LAYERED HEIGHT FOG (Soft coastal sea-mist hugging low elevations)
  // -------------------------------------------------------------------------
  const mistMat = bag.addMat(
    new THREE.MeshBasicMaterial({
      color: '#b8a5c9',
      transparent: true,
      opacity: 0.045,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const mistLayers: THREE.Mesh[] = [];
  [0.9, 2.2, 3.8].forEach((my, idx) => {
    const m = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(360, 240)), mistMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, my, 42 + idx * 14);
    group.add(m);
    mistLayers.push(m);
  });

  // -------------------------------------------------------------------------
  // 4. DRIFTING TROPICAL LEAF PARTICLES (GPU Points sprite buffer)
  // -------------------------------------------------------------------------
  const leafCount = 120;
  const leafPos = new Float32Array(leafCount * 3);
  const leafVel = new Float32Array(leafCount);
  for (let i = 0; i < leafCount; i++) {
    const rx = Math.sin(i * 12.9898) * 43758.5453;
    const ry = Math.sin(i * 78.233) * 43758.5453;
    const rz = Math.sin(i * 39.425) * 43758.5453;
    leafPos[i * 3] = ((rx - Math.floor(rx)) - 0.5) * 140;
    leafPos[i * 3 + 1] = 2.5 + (ry - Math.floor(ry)) * 16;
    leafPos[i * 3 + 2] = ((rz - Math.floor(rz)) - 0.5) * 120 + 22;
    leafVel[i] = 0.65 + (i % 5) * 0.22;
  }
  const leafGeo = bag.addGeo(new THREE.BufferGeometry());
  leafGeo.setAttribute('position', new THREE.BufferAttribute(leafPos, 3));
  const leafMat = bag.addMat(
    new THREE.PointsMaterial({
      map: createLeafSpriteTexture(bag),
      size: 0.72,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      alphaTest: 0.1,
    })
  );
  const leafPoints = new THREE.Points(leafGeo, leafMat);
  group.add(leafPoints);

  const p = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  return {
    update(dt: number, elapsed: number) {
      // Update GPU-instanced yellow taxis along exact road lanes
      for (let i = 0; i < taxis.length; i++) {
        const tx = taxis[i];
        tx.t = (tx.t + dt * tx.speed * tx.dir + 1) % 1;
        taxiRoute.getPointAt(tx.t, p);
        taxiRoute.getTangentAt(tx.t, tan).normalize();
        side.crossVectors(tan, up).normalize();
        const yaw = Math.atan2(tan.x * tx.dir, tan.z * tx.dir);

        const lx = p.x + side.x * tx.lane;
        const lz = p.z + side.z * tx.lane;

        dummy.position.set(lx, 0.44, lz);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        taxiBodies.setMatrixAt(i, dummy.matrix);

        dummy.position.set(lx, 0.96, lz);
        dummy.updateMatrix();
        taxiCabins.setMatrixAt(i, dummy.matrix);

        dummy.position.set(lx, 1.32, lz);
        dummy.updateMatrix();
        taxiSigns.setMatrixAt(i, dummy.matrix);

        const fx = Math.sin(yaw);
        const fz = Math.cos(yaw);
        dummy.position.set(lx + fx * 1.94, 0.48, lz + fz * 1.94);
        dummy.updateMatrix();
        taxiHeads.setMatrixAt(i, dummy.matrix);

        dummy.position.set(lx - fx * 1.94, 0.48, lz - fz * 1.94);
        dummy.updateMatrix();
        taxiTails.setMatrixAt(i, dummy.matrix);
      }
      taxiBodies.instanceMatrix.needsUpdate = true;
      taxiCabins.instanceMatrix.needsUpdate = true;
      taxiSigns.instanceMatrix.needsUpdate = true;
      taxiHeads.instanceMatrix.needsUpdate = true;
      taxiTails.instanceMatrix.needsUpdate = true;

      // Subtle height-fog breeze drift
      mistLayers.forEach((m, i) => {
        m.position.x = Math.sin(elapsed * 0.08 + i) * 14;
      });

      // Drifting leaf particles swaying gently down & sideways
      const attr = leafGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < leafCount; i++) {
        let lx = attr.getX(i) + Math.sin(elapsed * 0.7 + i) * dt * 0.85;
        let ly = attr.getY(i) - dt * leafVel[i] * 0.42;
        if (ly < 0.4) {
          ly = 16.5 + (i % 4);
          lx = Math.sin(i * 19.3 + elapsed) * 62;
        }
        attr.setXY(i, lx, ly);
      }
      attr.needsUpdate = true;
    },
  };
}
