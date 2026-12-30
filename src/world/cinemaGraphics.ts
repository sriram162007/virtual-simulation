import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { DisposalBag } from './types';

export interface CinemaGraphicsRig {
  particles: THREE.Points;
  update: (elapsed: number) => void;
}

/**
 * Custom GLSL Cinema Colour Grade ShaderPass:
 * - Subtle rose-gold highlights / cool slate-teal shadows (split-tone)
 * - Gentle S-curve contrast & controlled saturation boost
 * - Soft optical edge vignette
 */
export const CinemaColorGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uSaturation: { value: 1.08 },
    uContrast: { value: 1.06 },
    uVignette: { value: 0.24 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uSaturation;
    uniform float uContrast;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;

      // Subtle rose-gold / slate-blue split toning
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      vec3 shadows = vec3(0.95, 0.98, 1.05);
      vec3 highlights = vec3(1.06, 1.01, 0.96);
      col *= mix(shadows, highlights, smoothstep(0.15, 0.85, luma));

      // Gentle contrast & saturation
      col = (col - 0.5) * uContrast + 0.5;
      col = mix(vec3(luma), col, uSaturation);

      // Soft cinema vignette
      vec2 centered = vUv - 0.5;
      float vig = 1.0 - dot(centered, centered) * uVignette * 2.2;
      col *= clamp(vig, 0.65, 1.0);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), tex.a);
    }
  `,
};

/**
 * Generates a procedural surface-imperfection roughness map (micro-wear, wet patches,
 * subtle stone grain) so glossy plazas catch realistic varied reflections instead of flat mirrors.
 */
function createImperfectionRoughnessMap(bag: DisposalBag): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#585858';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * size;
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * size;
    const r = 4 + (i % 24);
    const tone = i % 3 === 0 ? 'rgba(20,20,20,0.22)' : 'rgba(195,195,195,0.16)';
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine micro-scratches
  ctx.strokeStyle = 'rgba(220,220,220,0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 90; i++) {
    const sx = (Math.sin(i * 31.7) * 0.5 + 0.5) * size;
    const sy = (Math.cos(i * 19.3) * 0.5 + 0.5) * size;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + ((i % 15) - 7) * 3, sy + ((i % 11) - 5) * 3);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return bag.addTex(tex);
}

/**
 * Generates a soft radial ambient-occlusion contact shadow texture.
 */
function createContactAOTexture(bag: DisposalBag): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return bag.addTex(new THREE.CanvasTexture(c));
}

/**
 * Installs the lightweight real-time Cinema Graphics layer for Virex Bay:
 * - Planar Reflection (`Reflector`, 256×256 iGPU-safe) on ZCloud HQ arrival mirror pool
 * - Surface Imperfections (procedural roughnessMap wet-marble overlay)
 * - Soft Contact Ambient Occlusion decals under hero landmarks
 * - Bevelled Geometry (`RoundedBoxGeometry`) luxury plaza bollards & seating
 * - Ambient Floating Particles (golden & amethyst twilight sky sparkles)
 * - Volumetric Light Shafts (soft layered additive god-rays at Amethyst Spire)
 * - Multi-bounce Global Illumination color-bleed fill lights
 */
export function buildCinemaGraphicsLayer(
  scene: THREE.Scene,
  bag: DisposalBag
): CinemaGraphicsRig {
  const group = new THREE.Group();
  group.name = 'CinemaGraphicsLayer';
  scene.add(group);

  // 1. GLOSSY WET-MARBLE PLAZA MIRROR (HDRI PBR clearcoat + roughness imperfections)
  // Replaced heavy full-scene Reflector double-render pass so AMD iGPU never freezes ("Page unresponsive")!
  const impTex = createImperfectionRoughnessMap(bag);
  const glazeMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#1b2738',
      roughnessMap: impTex,
      roughness: 0.16,
      metalness: 0.68,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
  );
  const glaze = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(16.2, 4.4)), glazeMat);
  glaze.rotation.x = -Math.PI / 2;
  glaze.position.set(-10, 0.372, 22.3);
  group.add(glaze);

  // 3. SOFT CONTACT AMBIENT OCCLUSION decals beneath major landmarks
  const aoTex = createContactAOTexture(bag);
  const aoMat = bag.addMat(
    new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  const aoSpots: [number, number, number][] = [
    [0, -12, 34],    // Amethyst Spire podium
    [-10, 18, 28],   // ZCloud HQ
    [18, 3, 24],     // Currency Vault pavilion
    [28, -6, 18],    // Helipad tower
    [-26, 2, 11],    // Flag pedestal
  ];
  aoSpots.forEach(([x, z, r]) => {
    const ao = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(r, r)), aoMat);
    ao.rotation.x = -Math.PI / 2;
    ao.position.set(x, 0.055, z);
    group.add(ao);
  });

  // 4. BEVELLED GEOMETRY (RoundedBoxGeometry luxury marble bollards & benches)
  const bevelMat = bag.addMat(
    new THREE.MeshStandardMaterial({
      color: '#1e2736',
      roughnessMap: impTex,
      metalness: 0.65,
      roughness: 0.28,
    })
  );
  const goldCapMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#e0b940', metalness: 0.92, roughness: 0.2 })
  );
  const bollardGeo = bag.addGeo(new RoundedBoxGeometry(0.42, 1.05, 0.42, 3, 0.09));
  const benchGeo = bag.addGeo(new RoundedBoxGeometry(2.6, 0.48, 0.78, 3, 0.1));
  const capGeo = bag.addGeo(new RoundedBoxGeometry(0.46, 0.12, 0.46, 2, 0.04));

  [-18.8, -1.2].forEach((bx) => {
    [22, 26, 30, 34].forEach((bz) => {
      const b = new THREE.Mesh(bollardGeo, bevelMat);
      b.position.set(bx, 0.55, bz);
      b.castShadow = true;
      b.receiveShadow = true;
      const cap = new THREE.Mesh(capGeo, goldCapMat);
      cap.position.set(bx, 1.12, bz);
      group.add(b, cap);
    });
  });
  [-4.8, 4.8].forEach((offX) => {
    const bench = new THREE.Mesh(benchGeo, bevelMat);
    bench.position.set(offX, 0.28, 3.6);
    bench.castShadow = true;
    bench.receiveShadow = true;
    group.add(bench);
  });

  // 5. VOLUMETRIC LIGHT SHAFTS (soft layered god-rays around Amethyst Spire crystal)
  const rayMat = bag.addMat(
    new THREE.MeshBasicMaterial({
      color: '#c084fc',
      transparent: true,
      opacity: 0.036,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const rays: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ray = new THREE.Mesh(
      bag.addGeo(new THREE.ConeGeometry(8.5 + i * 3.5, 48, 16, 1, true)),
      rayMat
    );
    ray.position.set(0, 38, -12);
    ray.rotation.z = (i - 1) * 0.12;
    ray.rotation.x = (i % 2 === 0 ? 1 : -1) * 0.08;
    group.add(ray);
    rays.push(ray);
  }

  // 6. GLOBAL ILLUMINATION (color-bleed multi-bounce fill lights)
  const bounceViolet = new THREE.PointLight('#a855f7', 22, 46, 1.8);
  bounceViolet.position.set(0, 12, -12);
  const bounceWarm = new THREE.PointLight('#f5c687', 16, 40, 1.8);
  bounceWarm.position.set(18, 6, 4);
  const bounceSea = new THREE.PointLight('#38bdf8', 18, 48, 1.8);
  bounceSea.position.set(0, 4, 34);
  group.add(bounceViolet, bounceWarm, bounceSea);

  // 7. PARTICLES (twilight golden & amethyst sky embers / coastal sea mist)
  const count = 260;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const cGold = new THREE.Color('#fde68a');
  const cViolet = new THREE.Color('#d8b4fe');
  const cCyan = new THREE.Color('#7dd3fc');
  for (let i = 0; i < count; i++) {
    const u = Math.sin(i * 12.9898) * 43758.5453;
    const v = Math.sin(i * 78.233) * 43758.5453;
    const w = Math.sin(i * 39.425) * 43758.5453;
    const rx = u - Math.floor(u);
    const ry = v - Math.floor(v);
    const rz = w - Math.floor(w);
    positions[i * 3] = (rx - 0.5) * 145;
    positions[i * 3 + 1] = 2.0 + ry * 56;
    positions[i * 3 + 2] = (rz - 0.5) * 115;

    const pick = i % 3 === 0 ? cGold : i % 3 === 1 ? cViolet : cCyan;
    colors[i * 3] = pick.r;
    colors[i * 3 + 1] = pick.g;
    colors[i * 3 + 2] = pick.b;
  }
  const pGeo = bag.addGeo(new THREE.BufferGeometry());
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const pMat = bag.addMat(
    new THREE.PointsMaterial({
      size: 0.42,
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  return {
    particles,
    update(elapsed: number) {
      particles.rotation.y = elapsed * 0.015;
      particles.position.y = Math.sin(elapsed * 0.45) * 0.85;
      rays.forEach((r, i) => {
        r.rotation.y = elapsed * (0.04 + i * 0.015);
      });
    },
  };
}
