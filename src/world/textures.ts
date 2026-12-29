import * as THREE from 'three';
import type { DisposalBag, LightingMood } from './types';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

/**
 * Rich cinematic sky dome gradient tailored to each lighting mood.
 */
export function createSkyGradientTexture(mood: LightingMood, bag: DisposalBag): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);

  if (mood === 'golden') {
    g.addColorStop(0.0, '#1f4f8c');
    g.addColorStop(0.30, '#5a90c4');
    g.addColorStop(0.50, '#ebaa6c');
    g.addColorStop(0.62, '#ff8e57');
    g.addColorStop(0.75, '#734a5d');
    g.addColorStop(1.0, '#162438');
  } else if (mood === 'night') {
    g.addColorStop(0.0, '#02040a');
    g.addColorStop(0.34, '#080e1f');
    g.addColorStop(0.54, '#141e3c');
    g.addColorStop(0.66, '#261a42');
    g.addColorStop(1.0, '#03050a');
  } else {
    // Twilight default — dramatic blue-hour sapphire sky fading into warm amber rose
    g.addColorStop(0.0, '#09152d');
    g.addColorStop(0.32, '#16325c');
    g.addColorStop(0.52, '#3d3e72');
    g.addColorStop(0.62, '#c47b63');
    g.addColorStop(0.74, '#243152');
    g.addColorStop(1.0, '#070d1a');
  }

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return bag.addTex(tex);
}

/**
 * Refined high-resolution architectural glass curtain-wall facade (diffuse + emissive).
 * Features clean vertical aluminum mullions, tinted glass spandrels, and realistic
 * horizontal office floor lighting instead of noisy confetti dots.
 */
export function createSkyscraperWindowTextures(
  variant: 'obsidian' | 'cyan' | 'gold' | 'violet',
  bag: DisposalBag
): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const [cMap, ctxM] = makeCanvas(512, 1024);
  const [cEm, ctxE] = makeCanvas(512, 1024);

  const baseGlass =
    variant === 'obsidian'
      ? '#0d1524'
      : variant === 'cyan'
      ? '#0c1f30'
      : variant === 'gold'
      ? '#141620'
      : '#141126';

  ctxM.fillStyle = baseGlass;
  ctxM.fillRect(0, 0, 512, 1024);
  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, 512, 1024);

  const floorHeight = 24;
  const cols = 12;
  const colW = 512 / cols;

  // Vertical glass sky-reflection sheen
  const sheen = ctxM.createLinearGradient(0, 0, 512, 0);
  sheen.addColorStop(0, 'rgba(130, 180, 235, 0.08)');
  sheen.addColorStop(0.35, 'rgba(255, 220, 180, 0.03)');
  sheen.addColorStop(0.65, 'rgba(130, 180, 235, 0.10)');
  sheen.addColorStop(1, 'rgba(0,0,0,0)');
  ctxM.fillStyle = sheen;
  ctxM.fillRect(0, 0, 512, 1024);

  const accentHex =
    variant === 'cyan'
      ? '#38bdf8'
      : variant === 'violet'
      ? '#c084fc'
      : variant === 'gold'
      ? '#f5d06f'
      : '#7dd3fc';

  for (let r = 0; r < 1024 / floorHeight; r++) {
    const y = r * floorHeight;
    const isMechanicalFloor = r % 14 === 0 && r > 0;

    // Dark opaque floor spandrel band
    ctxM.fillStyle = '#070b12';
    ctxM.fillRect(0, y, 512, 6);

    if (isMechanicalFloor) {
      ctxM.fillStyle = accentHex;
      ctxE.fillStyle = accentHex;
      ctxM.globalAlpha = 0.55;
      ctxE.globalAlpha = 0.55;
      ctxM.fillRect(0, y + 8, 512, 4);
      ctxE.fillRect(0, y + 8, 512, 4);
      ctxM.globalAlpha = 1;
      ctxE.globalAlpha = 1;
      continue;
    }

    // Coherent realistic office suite lighting across contiguous panes
    const floorActive = Math.random() > 0.28;
    const warmTone = Math.random() > 0.25;
    let litRun = 0;
    let suiteAlpha = 0;
    for (let col = 0; col < cols; col++) {
      if (litRun <= 0) {
        const isSuiteLit = floorActive && Math.random() > 0.42;
        litRun = 2 + Math.floor(Math.random() * 4);
        suiteAlpha = isSuiteLit ? 0.22 + Math.random() * 0.46 : 0;
      }
      litRun--;

      const wx = col * colW + 2;
      const wy = y + 7;
      const ww = colW - 4;
      const wh = floorHeight - 9;

      if (suiteAlpha > 0.01) {
        const color = warmTone
          ? `rgba(255, 218, 152, ${suiteAlpha})`
          : variant === 'violet'
          ? `rgba(196, 148, 252, ${suiteAlpha * 0.8})`
          : `rgba(130, 222, 252, ${suiteAlpha * 0.72})`;
        ctxM.fillStyle = color;
        ctxE.fillStyle = color;
        ctxM.fillRect(wx, wy, ww, wh);
        ctxE.fillRect(wx, wy, ww, wh);
      } else {
        ctxM.fillStyle = 'rgba(20, 36, 58, 0.75)';
        ctxM.fillRect(wx, wy, ww, wh);
      }
    }
  }

  // Crisp metallic vertical mullions
  ctxM.fillStyle = 'rgba(200, 220, 245, 0.14)';
  for (let x = 0; x <= 512; x += colW) {
    ctxM.fillRect(x - 1, 0, 2, 1024);
  }

  const map = new THREE.CanvasTexture(cMap);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const emissiveMap = new THREE.CanvasTexture(cEm);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map: bag.addTex(map), emissiveMap: bag.addTex(emissiveMap) };
}

/**
 * Wet dark asphalt road texture with crisp double-center & lane markings.
 */
export function createAsphaltTexture(bag: DisposalBag): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#151a24';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const v = 18 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${v},${v + 3},${v + 9})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Wet specular tire-track sheen
  const sheen = ctx.createLinearGradient(0, 0, 512, 0);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.28, 'rgba(120,170,235,0.08)');
  sheen.addColorStop(0.72, 'rgba(235,190,90,0.07)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return bag.addTex(tex);
}

/**
 * Reflective dark obsidian marble plaza tile texture with delicate gold veining.
 */
export function createMarblePlazaTexture(bag: DisposalBag): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#111622';
  ctx.fillRect(0, 0, 512, 512);

  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const shade = 15 + Math.floor(Math.random() * 10);
      ctx.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 14})`;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.1)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    let vx = Math.random() * 512;
    let vy = Math.random() * 512;
    ctx.moveTo(vx, vy);
    for (let s = 0; s < 5; s++) {
      vx += (Math.random() - 0.5) * 90;
      vy += (Math.random() - 0.5) * 60;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.18)';
  ctx.lineWidth = 1.2;
  for (let p = 0; p <= 512; p += step) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 7);
  tex.colorSpace = THREE.SRGBColorSpace;
  return bag.addTex(tex);
}

/**
 * Silk flag texture matching src/components/AureonFlag.tsx.
 */
export function createAureonFlagTexture(bag: DisposalBag): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(768, 460);

  const bg = ctx.createLinearGradient(0, 0, 768, 460);
  bg.addColorStop(0, '#090f1c');
  bg.addColorStop(1, '#18243e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 460);

  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < 460; y += 6) ctx.fillRect(0, y, 768, 2);

  const goldGrad = ctx.createLinearGradient(0, 180, 768, 380);
  goldGrad.addColorStop(0, '#fce9a4');
  goldGrad.addColorStop(0.5, '#e2bb3d');
  goldGrad.addColorStop(1, '#b88b21');
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(0, 346);
  ctx.lineTo(384, 178);
  ctx.lineTo(768, 346);
  ctx.lineTo(768, 384);
  ctx.lineTo(384, 216);
  ctx.lineTo(0, 384);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(0, 410);
  ctx.lineTo(768, 410);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(252, 233, 164, 0.92)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(384, 192, 92, 0, Math.PI * 2);
  ctx.stroke();

  const crys = ctx.createLinearGradient(384, 92, 384, 290);
  crys.addColorStop(0, '#faf5ff');
  crys.addColorStop(0.45, '#b76cff');
  crys.addColorStop(1, '#6b21a8');
  ctx.fillStyle = crys;
  ctx.beginPath();
  ctx.moveTo(384, 92);
  ctx.lineTo(444, 192);
  ctx.lineTo(384, 292);
  ctx.lineTo(324, 192);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.moveTo(384, 92);
  ctx.lineTo(444, 192);
  ctx.lineTo(384, 192);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(226,187,61,0.65)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 758, 450);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return bag.addTex(tex);
}

/**
 * Bright gleaming ◈ 1,000 Aureon Credit banknote texture.
 */
export function createAureonBanknoteTexture(bag: DisposalBag): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 480);

  const bg = ctx.createLinearGradient(0, 0, 1024, 480);
  bg.addColorStop(0, '#121928');
  bg.addColorStop(0.5, '#1e2842');
  bg.addColorStop(1, '#101624');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 480);

  ctx.strokeStyle = 'rgba(245, 210, 100, 0.2)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.ellipse(512, 240, 190 + i * 26, 70 + i * 16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const strip = ctx.createLinearGradient(156, 0, 196, 480);
  strip.addColorStop(0, 'rgba(34,211,238,0.45)');
  strip.addColorStop(0.5, 'rgba(192,132,252,0.85)');
  strip.addColorStop(1, 'rgba(34,211,238,0.55)');
  ctx.fillStyle = strip;
  ctx.fillRect(156, 22, 36, 436);

  ctx.strokeStyle = '#f5d06f';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 988, 444);
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, 952, 408);

  ctx.save();
  ctx.translate(512, 224);
  ctx.strokeStyle = '#f5d06f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.stroke();
  const cg = ctx.createLinearGradient(0, -78, 0, 78);
  cg.addColorStop(0, '#ffffff');
  cg.addColorStop(0.45, '#c084fc');
  cg.addColorStop(1, '#6b21a8');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.lineTo(50, 0);
  ctx.lineTo(0, 78);
  ctx.lineTo(-50, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#fde68a';
  ctx.font = '700 30px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SOVEREIGN REPUBLIC OF AUREON', 512, 82);

  ctx.fillStyle = '#67e8f9';
  ctx.font = '600 22px "Space Grotesk", sans-serif';
  ctx.fillText('RESERVE BANK · VIREX BAY · SHAMEERVERSE', 512, 382);

  ctx.fillStyle = '#fff1b8';
  ctx.font = '700 88px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('◈ 1,000', 226, 268);

  ctx.textAlign = 'right';
  ctx.font = '700 54px "JetBrains Mono", monospace';
  ctx.fillText('◈ 1,000', 955, 118);

  ctx.fillStyle = '#f5d06f';
  ctx.font = '600 24px "Space Grotesk", sans-serif';
  ctx.fillText('AUREON CREDIT', 950, 412);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return bag.addTex(tex);
}

/**
 * Heavy milled sovereign coin face texture.
 */
export function createSovereignCoinTexture(bag: DisposalBag): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  const g = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
  g.addColorStop(0, '#fff2b8');
  g.addColorStop(0.62, '#e2bb3d');
  g.addColorStop(1, '#8c6614');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#5c410a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 218, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#2e1f06';
  ctx.font = '700 34px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('AUREON', 256, 118);
  ctx.fillText('1,000 ◈', 256, 418);

  const cg = ctx.createLinearGradient(256, 160, 256, 350);
  cg.addColorStop(0, '#faf5ff');
  cg.addColorStop(0.5, '#b76cff');
  cg.addColorStop(1, '#581c87');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(256, 160);
  ctx.lineTo(318, 256);
  ctx.lineTo(256, 352);
  ctx.lineTo(194, 256);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return bag.addTex(tex);
}

/**
 * Glowing ZCLOUD DIGITECH architectural signage texture.
 */
export function createZCloudSignTexture(bag: DisposalBag): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 256);
  ctx.fillStyle = '#090e18';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = 'rgba(34,211,238,0.75)';
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 1004, 236);

  ctx.font = '800 94px "Space Grotesk", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const grad = ctx.createLinearGradient(160, 0, 860, 0);
  grad.addColorStop(0, '#fff0b3');
  grad.addColorStop(0.52, '#e2bb3d');
  grad.addColorStop(1, '#67e8f9');
  ctx.fillStyle = grad;
  ctx.fillText('ZCLOUD DIGITECH', 512, 114);

  ctx.fillStyle = 'rgba(226,232,240,0.92)';
  ctx.font = '600 24px "Space Grotesk", sans-serif';
  ctx.fillText('GLOBAL HQ · VIREX BAY · SOVEREIGN EMPIRE', 512, 198);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return bag.addTex(tex);
}
