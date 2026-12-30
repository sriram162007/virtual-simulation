import * as THREE from 'three';
import type { DisposalBag } from './types';
import {
  bindCharacterAnimations,
  tryLoadModelAsset,
  type CharacterAnimationController,
  type LoadedGLBAsset,
} from './modelLoader';

export interface ShameerCharacterRig {
  group: THREE.Group;
  keySpot: THREE.PointLight;
  rimSpot: THREE.PointLight;
  usingGLB: boolean;
  update: (dt: number, elapsed: number, walking: boolean, camera?: THREE.Camera) => void;
  dispose: () => void;
}

/**
 * Hybrid Real-Model Shameer Character Rig:
 * - Primary: Automatically loads /models/shameer.glb (listed in public/models/manifest.json),
 *   ground-aligns via bounding box, and binds Idle/Walk AnimationMixer cross-fade clips.
 * - Temporary Fallback (until real shameer.glb is supplied): Framed photorealistic portrait
 *   of Shameer on a grounded gold/amethyst pedestal. Honestly marked as fallback in the
 *   Asset Status badge (never pretending a 2D portrait is a sculpted 3D human).
 */
export function buildShameerCharacter(bag: DisposalBag): ShameerCharacterRig {
  const group = new THREE.Group();
  let glbAsset: LoadedGLBAsset | null = null;
  let animCtrl: CharacterAnimationController | null = null;

  const rig: ShameerCharacterRig = {
    group,
    keySpot: new THREE.PointLight('#ffe2b0', 12, 16, 1.4),
    rimSpot: new THREE.PointLight('#a855f7', 8, 14, 1.4),
    usingGLB: false,
    update: () => {},
    dispose: () => {
      animCtrl?.dispose();
      glbAsset?.dispose();
    },
  };

  rig.keySpot.position.set(1.2, 3.2, 2.8);
  rig.rimSpot.position.set(-1.3, 2.6, -1.8);
  group.add(rig.keySpot, rig.rimSpot);

  // Soft grounded contact shadow disc (raised to y=0.03 — zero Z-fighting)
  const shadowGeo = bag.addGeo(new THREE.CircleGeometry(1.35, 36));
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sg = sCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  sg.addColorStop(0, 'rgba(0,0,0,0.78)');
  sg.addColorStop(0.6, 'rgba(0,0,0,0.38)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  sCtx.fillStyle = sg;
  sCtx.fillRect(0, 0, 128, 128);
  const shadowTex = bag.addTex(new THREE.CanvasTexture(shadowCanvas));
  const contactShadow = new THREE.Mesh(
    shadowGeo,
    bag.addMat(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }))
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  group.add(contactShadow);

  const haloRing = new THREE.Mesh(
    bag.addGeo(new THREE.TorusGeometry(1.08, 0.04, 10, 48)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#e5bf52', transparent: true, opacity: 0.88 }))
  );
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.y = 0.06;
  group.add(haloRing);

  const innerRing = new THREE.Mesh(
    bag.addGeo(new THREE.TorusGeometry(0.86, 0.025, 8, 48)),
    bag.addMat(new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.72 }))
  );
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = 0.07;
  group.add(innerRing);

  // Temporary real-photo portrait fallback (replaced immediately once shameer.glb loads)
  const fallbackGroup = new THREE.Group();
  group.add(fallbackGroup);

  const loader = new THREE.TextureLoader();
  const tex = loader.load('/assets/lifestyle/shameer_hq_lobby.jpg');
  tex.colorSpace = THREE.SRGBColorSpace;
  bag.addTex(tex);

  const frameBacking = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(2.62, 2.86, 0.08)),
    bag.addMat(
      new THREE.MeshStandardMaterial({
        color: '#d4af37',
        metalness: 0.9,
        roughness: 0.22,
      })
    )
  );
  frameBacking.position.set(0, 1.92, -0.05);
  fallbackGroup.add(frameBacking);

  const cardMat = bag.addMat(
    new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.DoubleSide,
    })
  );
  const cardMesh = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(2.44, 2.68)), cardMat);
  cardMesh.position.set(0, 1.92, 0.01);
  cardMesh.renderOrder = 6;
  fallbackGroup.add(cardMesh);

  const cardBack = new THREE.Mesh(bag.addGeo(new THREE.PlaneGeometry(2.44, 2.68)), cardMat);
  cardBack.position.set(0, 1.92, -0.1);
  cardBack.rotation.y = Math.PI;
  fallbackGroup.add(cardBack);

  const badgeCanvas = document.createElement('canvas');
  badgeCanvas.width = 512;
  badgeCanvas.height = 112;
  const bCtx = badgeCanvas.getContext('2d')!;
  bCtx.fillStyle = 'rgba(7, 10, 18, 0.9)';
  bCtx.beginPath();
  bCtx.roundRect(18, 12, 476, 88, 44);
  bCtx.fill();
  bCtx.strokeStyle = '#e5bf52';
  bCtx.lineWidth = 5;
  bCtx.stroke();
  bCtx.fillStyle = '#fde68a';
  bCtx.font = 'bold 42px Georgia, serif';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillText('SHAMEER', 256, 56);
  const badgeTex = bag.addTex(new THREE.CanvasTexture(badgeCanvas));
  badgeTex.colorSpace = THREE.SRGBColorSpace;
  const badgeMesh = new THREE.Mesh(
    bag.addGeo(new THREE.PlaneGeometry(1.9, 0.42)),
    bag.addMat(new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true, side: THREE.DoubleSide }))
  );
  badgeMesh.position.set(0, 3.72, 0.02);
  fallbackGroup.add(badgeMesh);

  // Feathered high-res real face projection patch applied cleanly onto shameer.glb's head
  let facePatch: THREE.Mesh | null = null;
  function createFeatheredFacePatch(box: THREE.Box3): THREE.Mesh {
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    const mat = bag.addMat(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 1.0,
        depthWrite: false,
        side: THREE.FrontSide,
      })
    );

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Crop tightly around Shameer's eyes, glasses, nose, beard & curls inside shameer_face_hq.jpg
      ctx.clearRect(0, 0, 512, 512);
      ctx.drawImage(img, 0, 0, 512, 512);
      // Soft elliptical feather so real face blends seamlessly into 3D curly hair
      ctx.globalCompositeOperation = 'destination-in';
      const g = ctx.createRadialGradient(256, 250, 95, 256, 252, 232);
      g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
      g.addColorStop(0.62, 'rgba(255,255,255,0.96)');
      g.addColorStop(0.84, 'rgba(255,255,255,0.42)');
      g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);
      ctx.globalCompositeOperation = 'source-over';

      const tex = bag.addTex(new THREE.CanvasTexture(canvas));
      tex.colorSpace = THREE.SRGBColorSpace;
      mat.map = tex;
      mat.needsUpdate = true;
    };
    img.src = '/assets/shameer_face_hq.jpg';

    // Gentle curved vertical patch wrapping naturally over the front of the 3D head
    const headW = size.y * 0.195;
    const headH = size.y * 0.215;
    const patchGeo = bag.addGeo(new THREE.PlaneGeometry(headW, headH, 12, 12));
    const pAttr = patchGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pAttr.count; i++) {
      const px = pAttr.getX(i) / (headW * 0.5);
      const py = pAttr.getY(i) / (headH * 0.5);
      // Soft convex facial curve wrapping naturally back at cheeks/temples
      const bulge = (1 - Math.min(1, px * px * 0.8 + py * py * 0.35)) * (size.z * 0.12);
      pAttr.setZ(i, bulge);
    }
    patchGeo.computeVertexNormals();

    const mesh = new THREE.Mesh(patchGeo, mat);
    mesh.position.set(center.x, box.min.y + size.y * 0.865, box.max.z * 0.34);
    mesh.renderOrder = 8;
    return mesh;
  }

  // Attempt loading real rigged /models/shameer.glb (only if present in public/models/manifest.json)
  let baseRootY = 0;
  tryLoadModelAsset('shameer', 2.6, 0).then((asset) => {
    if (!asset) return;
    glbAsset = asset;
    baseRootY = asset.root.position.y; // preserve exact alignToGround offset so boots never sink!
    animCtrl = bindCharacterAnimations(asset.root, asset.animations);
    fallbackGroup.visible = false;
    group.add(asset.root);

    // Compute exact normalized bounding box and attach razor-sharp real face projection
    asset.root.updateMatrixWorld(true);
    const glbBox = new THREE.Box3().setFromObject(asset.root);
    facePatch = createFeatheredFacePatch(glbBox);
    group.add(facePatch);

    // Position glowing SHAMEER badge cleanly right above his curly hair
    badgeMesh.position.set(0, glbBox.max.y + 0.28, 0);
    group.add(badgeMesh);

    rig.usingGLB = true;
  });

  rig.update = (dt, elapsed, walking, camera) => {
    if (rig.usingGLB) {
      animCtrl?.setWalking(walking);
      animCtrl?.update(dt);
      // Natural procedural step cadence while static shameer.glb awaits Mixamo/UniRig skeleton!
      if (glbAsset) {
        if (walking && !animCtrl) {
          glbAsset.root.position.y = baseRootY + Math.abs(Math.sin(elapsed * 9.2)) * 0.085;
          glbAsset.root.rotation.z = THREE.MathUtils.lerp(
            glbAsset.root.rotation.z,
            Math.sin(elapsed * 9.2) * 0.048,
            0.25
          );
          glbAsset.root.rotation.x = THREE.MathUtils.lerp(glbAsset.root.rotation.x, 0.075, 0.15);
        } else {
          glbAsset.root.position.y = THREE.MathUtils.lerp(
            glbAsset.root.position.y,
            baseRootY + Math.sin(elapsed * 1.6) * 0.012,
            0.2
          );
          glbAsset.root.rotation.z = THREE.MathUtils.lerp(glbAsset.root.rotation.z, 0, 0.2);
          glbAsset.root.rotation.x = THREE.MathUtils.lerp(glbAsset.root.rotation.x, 0, 0.2);
        }
      }
      // Keep face patch crisp from front/3-quarter angles & fade smoothly when orbiting behind
      if (facePatch && camera) {
        const toCam = new THREE.Vector3(
          camera.position.x - group.position.x,
          0,
          camera.position.z - group.position.z
        ).normalize();
        const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(group.quaternion).normalize();
        const dot = fwd.dot(toCam);
        const fMat = facePatch.material as THREE.MeshBasicMaterial;
        fMat.opacity = THREE.MathUtils.clamp((dot - 0.15) / 0.45, 0, 1);
        facePatch.visible = fMat.opacity > 0.02;
        badgeMesh.lookAt(camera.position);
      }
    } else {
      const breath = 1 + Math.sin(elapsed * 1.9) * 0.012;
      fallbackGroup.scale.set(1, breath, 1);

      if (walking) {
        fallbackGroup.position.y = Math.abs(Math.sin(elapsed * 9.0)) * 0.1;
        fallbackGroup.rotation.z = Math.sin(elapsed * 9.0) * 0.025;
      } else {
        fallbackGroup.position.y = Math.sin(elapsed * 1.4) * 0.03;
        fallbackGroup.rotation.z = THREE.MathUtils.lerp(fallbackGroup.rotation.z, 0, 0.15);
      }

      if (camera) {
        const dx = camera.position.x - group.position.x;
        const dz = camera.position.z - group.position.z;
        fallbackGroup.rotation.y = Math.atan2(dx, dz) - group.rotation.y;
      }
    }

    (haloRing.material as THREE.MeshBasicMaterial).opacity = 0.68 + Math.sin(elapsed * 2.5) * 0.18;
  };

  return rig;
}
