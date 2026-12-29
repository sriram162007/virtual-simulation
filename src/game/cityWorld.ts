import * as THREE from 'three';
import type { NpcId } from '../types/game';

export interface BuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface WorldNPC {
  id: NpcId;
  name: string;
  role: string;
  color: string;
  group: THREE.Group;
  position: THREE.Vector3;
  marker: THREE.Mesh;
}

export interface ArticulatedHuman {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  head: THREE.Group;
}

export interface BuiltWorld {
  scene: THREE.Scene;
  shameer: ArticulatedHuman;
  car: THREE.Group;
  carWheels: THREE.Mesh[];
  heli: THREE.Group;
  heliRotor: THREE.Group;
  yacht: THREE.Group;
  water: THREE.Mesh;
  npcs: WorldNPC[];
  colliders: BuildingCollider[];
  disposables: { dispose: () => void }[];
}

function makeTextTexture(
  text: string,
  opts: {
    bg?: string;
    fg?: string;
    accent?: string;
    width?: number;
    height?: number;
    fontSize?: number;
  } = {}
): THREE.CanvasTexture {
  const w = opts.width ?? 512;
  const h = opts.height ?? 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = opts.bg ?? '#0b1220';
  ctx.fillRect(0, 0, w, h);

  if (opts.accent) {
    ctx.strokeStyle = opts.accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, w - 12, h - 12);
  }

  ctx.font = `800 ${opts.fontSize ?? 52}px "Space Grotesk", Arial, sans-serif`;
  ctx.fillStyle = opts.fg ?? '#f5d77f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlassTexture(tint: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, tint);
  grad.addColorStop(1, '#1a2d47');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Crisp architectural window mullions + sunset specular reflections
  for (let r = 0; r < 24; r++) {
    for (let c = 0; c < 8; c++) {
      const lit = Math.random() > 0.35;
      ctx.fillStyle = lit
        ? `rgba(255, 224, 165, ${0.22 + Math.random() * 0.45})`
        : 'rgba(130, 185, 230, 0.16)';
      ctx.fillRect(c * 31 + 4, r * 21 + 4, 24, 14);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildHuman(opts: {
  skin: string;
  shirt: string;
  pants: string;
  hair: string;
  hasGlasses?: boolean;
  hasBeard?: boolean;
  hasPendant?: boolean;
  isShameer?: boolean;
}): ArticulatedHuman {
  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skin, roughness: 0.55 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirt, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pants, roughness: 0.72 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#11141c', roughness: 0.4 });
  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hair, roughness: 0.85 });

  // Torso (broad athletic founder silhouette)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.76, 0.34), shirtMat);
  torso.position.y = 1.24;
  torso.castShadow = true;
  group.add(torso);

  // Subtle jacket lapel / overcoat tail for Shameer
  if (opts.isShameer) {
    const coat = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.34, 0.38),
      new THREE.MeshStandardMaterial({ color: '#0d111a', roughness: 0.6 })
    );
    coat.position.y = 0.82;
    coat.castShadow = true;
    group.add(coat);
  }

  // Amethyst crystal pendant for Shameer!
  if (opts.hasPendant) {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.055, 0),
      new THREE.MeshStandardMaterial({
        color: '#c084fc',
        emissive: '#9333ea',
        emissiveIntensity: 1.2,
        roughness: 0.15,
      })
    );
    gem.position.set(0, 1.38, 0.2);
    group.add(gem);
  }

  // Head group
  const head = new THREE.Group();
  head.position.y = 1.82;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 18), skinMat);
  skull.castShadow = true;
  head.add(skull);

  // Hair / curly crown for Shameer
  if (opts.isShameer) {
    for (let i = 0; i < 14; i++) {
      const curl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), hairMat);
      const a = (i / 14) * Math.PI * 2;
      curl.position.set(Math.cos(a) * 0.15, 0.13 + (i % 3) * 0.03, Math.sin(a) * 0.14);
      head.add(curl);
    }
    const topHair = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), hairMat);
    topHair.position.set(0, 0.11, -0.02);
    head.add(topHair);
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      hairMat
    );
    hairCap.position.y = 0.02;
    head.add(hairCap);
  }

  // Full beard
  if (opts.hasBeard) {
    const beard = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.14, 0.16),
      hairMat
    );
    beard.position.set(0, -0.13, 0.1);
    head.add(beard);
  }

  // Double-bridge glasses
  if (opts.hasGlasses) {
    const frameMat = new THREE.MeshStandardMaterial({ color: '#111111', metalness: 0.7, roughness: 0.25 });
    const lLens = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.075, 0.03), frameMat);
    lLens.position.set(-0.075, 0.02, 0.195);
    const rLens = lLens.clone();
    rLens.position.x = 0.075;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.025), frameMat);
    bridge.position.set(0, 0.048, 0.198);
    head.add(lLens, rLens, bridge);
  }

  group.add(head);

  // Articulated legs
  const legGeo = new THREE.BoxGeometry(0.22, 0.76, 0.22);
  legGeo.translate(0, -0.38, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.15, 0.86, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.15, 0.86, 0);
  rightLeg.castShadow = true;

  const footGeo = new THREE.BoxGeometry(0.22, 0.1, 0.34);
  const lFoot = new THREE.Mesh(footGeo, shoeMat);
  lFoot.position.set(0, -0.78, 0.05);
  leftLeg.add(lFoot);
  const rFoot = new THREE.Mesh(footGeo, shoeMat);
  rFoot.position.set(0, -0.78, 0.05);
  rightLeg.add(rFoot);

  // Articulated arms
  const armGeo = new THREE.BoxGeometry(0.18, 0.68, 0.18);
  armGeo.translate(0, -0.3, 0);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.42, 1.54, 0);
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.42, 1.54, 0);
  rightArm.castShadow = true;

  const handGeo = new THREE.SphereGeometry(0.08, 8, 8);
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.y = -0.64;
  leftArm.add(lHand);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.y = -0.64;
  rightArm.add(rHand);

  group.add(leftLeg, rightLeg, leftArm, rightArm);

  return { group, leftLeg, rightLeg, leftArm, rightArm, head };
}

function buildSupercar(): { group: THREE.Group; wheels: THREE.Mesh[] } {
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: '#11151f',
    metalness: 0.88,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#1c2b3d',
    metalness: 0.9,
    roughness: 0.06,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: '#d4af37',
    metalness: 0.9,
    roughness: 0.25,
  });

  // Low-slung sculpted chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.62, 4.7), bodyMat);
  chassis.position.y = 0.58;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  car.add(chassis);

  // Aerodynamic cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.56, 2.2), glassMat);
  cabin.position.set(0, 1.08, -0.25);
  cabin.castShadow = true;
  car.add(cabin);

  // Rear spoiler
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 0.34), goldTrimMat);
  spoiler.position.set(0, 1.08, -2.18);
  car.add(spoiler);

  // Warm LED headlights
  const headMat = new THREE.MeshBasicMaterial({ color: '#fff3c4' });
  const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.1), headMat);
  hl1.position.set(-0.72, 0.62, 2.34);
  const hl2 = hl1.clone();
  hl2.position.x = 0.72;
  car.add(hl1, hl2);

  // Headlight glow beam
  const beam = new THREE.SpotLight('#ffe8a3', 18, 28, Math.PI / 5, 0.6);
  beam.position.set(0, 0.75, 2.3);
  beam.target.position.set(0, 0, 16);
  car.add(beam, beam.target);

  // Red taillights
  const tailMat = new THREE.MeshBasicMaterial({ color: '#ff2d55' });
  const tl1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.1, 0.08), tailMat);
  tl1.position.set(-0.62, 0.65, -2.35);
  const tl2 = tl1.clone();
  tl2.position.x = 0.62;
  car.add(tl1, tl2);

  // Gold side pinstripe
  const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 3.8), goldTrimMat);
  stripeL.position.set(-1.11, 0.45, 0);
  const stripeR = stripeL.clone();
  stripeR.position.x = 1.11;
  car.add(stripeL, stripeR);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.32, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.9, roughness: 0.2 });

  const wheels: THREE.Mesh[] = [];
  const wheelPositions: [number, number, number][] = [
    [-1.12, 0.4, 1.48],
    [1.12, 0.4, 1.48],
    [-1.12, 0.4, -1.48],
    [1.12, 0.4, -1.48],
  ];
  wheelPositions.forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 10).rotateZ(Math.PI / 2), rimMat);
    w.add(rim);
    w.position.set(x, y, z);
    w.castShadow = true;
    car.add(w);
    wheels.push(w);
  });

  return { group: car, wheels };
}

function buildHelicopter(): { group: THREE.Group; rotor: THREE.Group } {
  const heli = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: '#0e131f',
    metalness: 0.85,
    roughness: 0.2,
    clearcoat: 1,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.9, roughness: 0.25 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#1e3a5f', metalness: 0.9, roughness: 0.08 });

  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 4.4), bodyMat);
  fuselage.position.y = 1.4;
  fuselage.castShadow = true;
  heli.add(fuselage);

  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 12), glassMat);
  cockpit.scale.set(0.95, 0.72, 1.05);
  cockpit.position.set(0, 1.45, 2.0);
  heli.add(cockpit);

  const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 4.6), bodyMat);
  tailBoom.position.set(0, 1.65, -4.2);
  tailBoom.castShadow = true;
  heli.add(tailBoom);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.4, 0.8), goldMat);
  tailFin.position.set(0, 2.25, -6.2);
  heli.add(tailFin);

  // Skids
  const skidGeo = new THREE.BoxGeometry(0.14, 0.14, 4.2);
  const skidL = new THREE.Mesh(skidGeo, goldMat);
  skidL.position.set(-1.1, 0.18, 0.1);
  const skidR = skidL.clone();
  skidR.position.x = 1.1;
  heli.add(skidL, skidR);

  // Main rotor group
  const rotor = new THREE.Group();
  rotor.position.set(0, 2.55, 0);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.45, 12), goldMat);
  rotor.add(hub);
  const bladeMat = new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.6, roughness: 0.35 });
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.06, 0.32), bladeMat);
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 8.8), bladeMat);
  rotor.add(blade1, blade2);
  heli.add(rotor);

  return { group: heli, rotor };
}

function buildYacht(): THREE.Group {
  const yacht = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.2, roughness: 0.22 });
  const deckMat = new THREE.MeshStandardMaterial({ color: '#b47b45', roughness: 0.75 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#0e2a47', metalness: 0.9, roughness: 0.1 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.2, 18), whiteMat);
  hull.position.y = 0.8;
  hull.castShadow = true;
  yacht.add(hull);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.18, 17), deckMat);
  deck.position.y = 1.92;
  yacht.add(deck);

  const cabin1 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.1, 9.5), whiteMat);
  cabin1.position.set(0, 2.95, -0.5);
  yacht.add(cabin1);

  const winBand = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.72, 7.6), glassMat);
  winBand.position.set(0, 3.1, -0.5);
  yacht.add(winBand);

  const flyDeck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.4, 5.2), whiteMat);
  flyDeck.position.set(0, 4.6, -1.4);
  yacht.add(flyDeck);

  return yacht;
}

function buildPalmTree(): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#6b4f3a', roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#2d7a47', roughness: 0.75 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 6.2, 8), trunkMat);
  trunk.position.y = 3.1;
  trunk.castShadow = true;
  tree.add(trunk);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3.4, 5), leafMat);
    leaf.position.set(Math.cos(a) * 1.15, 6.0, Math.sin(a) * 1.15);
    leaf.rotation.z = -Math.cos(a) * 1.05;
    leaf.rotation.x = Math.sin(a) * 1.05;
    leaf.castShadow = true;
    tree.add(leaf);
  }
  return tree;
}

export function buildGoldenHourCity(): BuiltWorld {
  const scene = new THREE.Scene();
  const disposables: { dispose: () => void }[] = [];
  const colliders: BuildingCollider[] = [];

  // Bright Golden-Hour / Sunset Sky Gradient Dome (Miami / Dubai / GTA 6 vibe!)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 64;
  skyCanvas.height = 512;
  const sCtx = skyCanvas.getContext('2d')!;
  const skyGrad = sCtx.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0.0, '#1e4e8c'); // rich upper sky blue
  skyGrad.addColorStop(0.32, '#4f8dc9'); // crisp daytime horizon blue
  skyGrad.addColorStop(0.54, '#f5b06e'); // golden sunset glow
  skyGrad.addColorStop(0.68, '#ff8e61'); // warm coral horizon
  skyGrad.addColorStop(1.0, '#2c5364');
  sCtx.fillStyle = skyGrad;
  sCtx.fillRect(0, 0, 64, 512);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  disposables.push(skyTex);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(280, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
  );
  scene.add(skyDome);
  scene.fog = new THREE.Fog('#e6a982', 85, 245);

  // Glowing sunset sun orb
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(12, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#ffe4a1' })
  );
  sunOrb.position.set(140, 48, -145);
  scene.add(sunOrb);

  // Warm Golden-Hour Lighting Rig
  const hemi = new THREE.HemisphereLight('#bfe0ff', '#c99364', 1.15);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight('#ffd7a1', 2.2);
  sunLight.position.set(85, 62, -70);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -85;
  sunLight.shadow.camera.right = 85;
  sunLight.shadow.camera.top = 85;
  sunLight.shadow.camera.bottom = -85;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 260;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight('#7dd3fc', 0.65);
  fillLight.position.set(-60, 35, 65);
  scene.add(fillLight);

  // Ground: sunlit urban island + promenade
  const groundMat = new THREE.MeshStandardMaterial({ color: '#d8cfc2', roughness: 0.85 });
  const ground = new THREE.Mesh(new THREE.BoxGeometry(170, 1.2, 160), groundMat);
  ground.position.set(0, -0.6, -10);
  ground.receiveShadow = true;
  scene.add(ground);

  // Turquoise coastal bay water
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: '#0e7fa3',
    metalness: 0.25,
    roughness: 0.14,
    transmission: 0.1,
    clearcoat: 1,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.35;
  water.receiveShadow = true;
  scene.add(water);

  // Main Asphalt Boulevard & Cross Road
  const roadMat = new THREE.MeshStandardMaterial({ color: '#272d38', roughness: 0.88 });
  const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(16, 150), roadMat);
  mainRoad.rotation.x = -Math.PI / 2;
  mainRoad.position.set(0, 0.02, -5);
  mainRoad.receiveShadow = true;
  scene.add(mainRoad);

  const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(160, 14), roadMat);
  crossRoad.rotation.x = -Math.PI / 2;
  crossRoad.position.set(0, 0.025, 16);
  crossRoad.receiveShadow = true;
  scene.add(crossRoad);

  // Crisp white/gold lane dashes
  const dashMat = new THREE.MeshBasicMaterial({ color: '#f5d77f' });
  for (let z = -70; z <= 60; z += 8) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 3.6), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.04, z);
    scene.add(dash);
  }
  for (let x = -72; x <= 72; x += 8) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.35), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.042, 16);
    scene.add(dash);
  }

  // Flagship ZCLOUD DIGITECH HQ Tower (North of main road)
  const hqTex = makeGlassTexture('#183354');
  disposables.push(hqTex);
  const hqMat = new THREE.MeshPhysicalMaterial({
    map: hqTex,
    metalness: 0.72,
    roughness: 0.16,
    clearcoat: 1,
  });

  const zcloudTower = new THREE.Mesh(new THREE.BoxGeometry(26, 48, 22), hqMat);
  zcloudTower.position.set(0, 24, -46);
  zcloudTower.castShadow = true;
  zcloudTower.receiveShadow = true;
  scene.add(zcloudTower);
  colliders.push({ minX: -13.8, maxX: 13.8, minZ: -57.8, maxZ: -34.2 });

  // Glowing Gold & Cyan "ZCLOUD DIGITECH" Sign
  const logoTex = makeTextTexture('ZCLOUD DIGITECH', {
    bg: '#09101d',
    fg: '#f8df89',
    accent: '#22d3ee',
    width: 640,
    height: 150,
    fontSize: 54,
  });
  disposables.push(logoTex);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 4.2),
    new THREE.MeshBasicMaterial({ map: logoTex })
  );
  signMesh.position.set(0, 12.5, -34.9);
  scene.add(signMesh);

  // Rooftop gold trim
  const roofTrim = new THREE.Mesh(
    new THREE.BoxGeometry(26.8, 0.9, 22.8),
    new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.9, roughness: 0.25 })
  );
  roofTrim.position.set(0, 48.2, -46);
  scene.add(roofTrim);

  // Helipad Zone (East Plaza — easy to walk right up & fly!)
  const heliPad = new THREE.Mesh(
    new THREE.CylinderGeometry(8.2, 8.6, 0.25, 32),
    new THREE.MeshStandardMaterial({ color: '#2b3444', roughness: 0.7 })
  );
  heliPad.position.set(36, 0.12, -16);
  heliPad.receiveShadow = true;
  scene.add(heliPad);

  const heliRing = new THREE.Mesh(
    new THREE.RingGeometry(6.8, 7.4, 32),
    new THREE.MeshBasicMaterial({ color: '#f5d77f', side: THREE.DoubleSide })
  );
  heliRing.rotation.x = -Math.PI / 2;
  heliRing.position.set(36, 0.28, -16);
  scene.add(heliRing);

  const { group: heli, rotor: heliRotor } = buildHelicopter();
  heli.position.set(36, 0.25, -16);
  scene.add(heli);

  // Marina Wooden Pier & Luxury Yacht (South Coastal Bay!)
  const pierMat = new THREE.MeshStandardMaterial({ color: '#9c6e44', roughness: 0.85 });
  const pier = new THREE.Mesh(new THREE.BoxGeometry(8, 0.45, 28), pierMat);
  pier.position.set(0, 0.22, 80);
  pier.receiveShadow = true;
  scene.add(pier);

  const yacht = buildYacht();
  yacht.position.set(10, -0.1, 88);
  scene.add(yacht);

  // Surrounding Golden-Hour Glass Skyscrapers
  const skyConfigs: [number, number, number, number, number, string][] = [
    [-38, -42, 16, 36, 16, '#234a6e'],
    [-60, -24, 15, 28, 16, '#2b4f69'],
    [-36, -12, 14, 24, 14, '#1f425c'],
    [38, -46, 18, 42, 16, '#224563'],
    [62, -24, 16, 32, 16, '#2d536e'],
    [-38, 44, 16, 22, 14, '#244761'],
    [38, 44, 16, 26, 14, '#1c3e5a'],
    [-62, 42, 14, 18, 14, '#284a63'],
  ];
  skyConfigs.forEach(([x, z, w, h, d, tint]) => {
    const tex = makeGlassTexture(tint);
    disposables.push(tex);
    const mat = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.65, roughness: 0.22 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    b.position.set(x, h / 2, z);
    b.castShadow = true;
    b.receiveShadow = true;
    scene.add(b);
    colliders.push({
      minX: x - w / 2 - 0.8,
      maxX: x + w / 2 + 0.8,
      minZ: z - d / 2 - 0.8,
      maxZ: z + d / 2 + 0.8,
    });
  });

  // Palm Trees lining the Grand Boulevard & Waterfront
  const palmSpots: [number, number][] = [
    [-11, -24], [11, -24], [-11, -8], [11, -8], [-11, 4], [11, 4],
    [-11, 30], [11, 30], [-11, 46], [11, 46], [-24, 58], [24, 58],
    [-46, 58], [46, 58], [24, -18], [50, -18],
  ];
  palmSpots.forEach(([px, pz]) => {
    const tree = buildPalmTree();
    tree.position.set(px, 0, pz);
    tree.rotation.y = Math.random() * Math.PI * 2;
    scene.add(tree);
  });

  // Shameer — Playable 3D Avatar (Right outside ZCloud HQ!)
  const shameer = buildHuman({
    skin: '#c48f65',
    shirt: '#11151f',
    pants: '#181e2c',
    hair: '#141417',
    hasGlasses: true,
    hasBeard: true,
    hasPendant: true,
    isShameer: true,
  });
  shameer.group.position.set(0, 0, 2);
  scene.add(shameer.group);

  // Drivable Matte-Black Billionaire Supercar (parked right beside Shameer!)
  const { group: car, wheels: carWheels } = buildSupercar();
  car.position.set(5.5, 0, 6);
  car.rotation.y = -Math.PI * 0.25;
  scene.add(car);

  // 4 Interactive 3D NPCs standing around the city!
  const npcDefs: {
    id: NpcId;
    name: string;
    role: string;
    color: string;
    pos: [number, number, number];
    lookAtY: number;
    appearance: Parameters<typeof buildHuman>[0];
  }[] = [
    {
      id: 'vikram',
      name: 'Vikram Anna',
      role: 'Mentor · Advisor',
      color: '#22d3ee',
      pos: [-5.5, 0, -14],
      lookAtY: 0,
      appearance: { skin: '#b8825a', shirt: '#374151', pants: '#1f2937', hair: '#9ca3af', hasGlasses: true, hasBeard: true },
    },
    {
      id: 'aarav',
      name: 'Aarav Mehta',
      role: 'Enterprise Client',
      color: '#a855f7',
      pos: [10.5, 0, -28],
      lookAtY: -0.4,
      appearance: { skin: '#c18b62', shirt: '#1e3a5f', pants: '#111827', hair: '#18181b' },
    },
    {
      id: 'elena',
      name: 'Elena Vance',
      role: 'VC Investor',
      color: '#d4af37',
      pos: [18, 0, 22],
      lookAtY: Math.PI * 0.75,
      appearance: { skin: '#e6c2a8', shirt: '#18181b', pants: '#27272a', hair: '#2c1e16' },
    },
    {
      id: 'rohan',
      name: 'Rohan Malhotra',
      role: 'Rival CEO',
      color: '#f43f5e',
      pos: [-6, 0, 62],
      lookAtY: Math.PI,
      appearance: { skin: '#c8956e', shirt: '#111827', pants: '#0f172a', hair: '#1c1917', hasBeard: true },
    },
  ];

  const npcs: WorldNPC[] = npcDefs.map((def) => {
    const human = buildHuman(def.appearance);
    human.group.position.set(def.pos[0], def.pos[1], def.pos[2]);
    human.group.rotation.y = def.lookAtY;
    scene.add(human.group);

    // Floating glowing diamond mission/talk marker overhead
    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.35, 0),
      new THREE.MeshBasicMaterial({ color: def.color })
    );
    marker.position.set(def.pos[0], 2.75, def.pos[2]);
    scene.add(marker);

    return {
      id: def.id,
      name: def.name,
      role: def.role,
      color: def.color,
      group: human.group,
      position: new THREE.Vector3(def.pos[0], def.pos[1], def.pos[2]),
      marker,
    };
  });

  return {
    scene,
    shameer,
    car,
    carWheels,
    heli,
    heliRotor,
    yacht,
    water,
    npcs,
    colliders,
    disposables,
  };
}
