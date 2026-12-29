import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Briefcase, Building2, Crown, Eye, MapPin, Navigation, Sparkles } from 'lucide-react';
import { DISTRICTS, WORLD_LORE } from '../data/world';
import type { DistrictId, GameState, GameView } from '../types/game';
import { AureonFlag } from './AureonFlag';

interface WorldMap3DProps {
  state: GameState;
  onSelectDistrict: (id: DistrictId) => void;
  onNavigate: (view: GameView) => void;
}

/** Creates a procedural illuminated obsidian skyscraper window texture. */
function createBuildingTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cols = 8;
  const rows = 26;
  for (let r = 0; r < rows; r++) {
    const litRow = Math.random() > 0.25;
    for (let c = 0; c < cols; c++) {
      if (litRow && Math.random() > 0.35) {
        const warm = Math.random() > 0.32;
        ctx.fillStyle = warm
          ? `rgba(245, 200, 100, ${0.28 + Math.random() * 0.55})`
          : accentHex;
        ctx.globalAlpha = warm ? 1 : 0.45 + Math.random() * 0.4;
        ctx.fillRect(c * 15 + 4, r * 9 + 4, 9, 4);
      }
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function WorldMap3D({
  state,
  onSelectDistrict,
  onNavigate,
}: WorldMap3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetCamPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 22, 34));
  const targetLookAtRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 2, 0));
  const shouldLerpRef = useRef<boolean>(false);

  const [viewMode, setViewMode] = useState<'3d' | 'aerial'>('3d');
  const [selectedId, setSelectedId] = useState<DistrictId>(state.activeDistrict);

  const selectedDistrict = DISTRICTS.find((d) => d.id === selectedId) ?? DISTRICTS[0];

  // Focus camera whenever district changes via pill or raycast
  const focusDistrict = (id: DistrictId) => {
    const d = DISTRICTS.find((x) => x.id === id);
    if (!d) return;
    setSelectedId(id);
    onSelectDistrict(id);
    targetLookAtRef.current.set(d.position[0], 1.8, d.position[2]);
    targetCamPosRef.current.set(
      d.cameraOffset[0],
      d.cameraOffset[1],
      d.cameraOffset[2]
    );
    shouldLerpRef.current = true;
  };

  const resetOverview = () => {
    targetLookAtRef.current.set(0, 1.5, 0);
    targetCamPosRef.current.set(0, 22, 34);
    shouldLerpRef.current = true;
  };

  useEffect(() => {
    if (viewMode !== '3d') return;
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 560;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060911');
    scene.fog = new THREE.FogExp2('#070c18', 0.0155);

    // Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 220);
    camera.position.copy(targetCamPosRef.current);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minDistance = 8;
    controls.maxDistance = 58;
    controls.target.copy(targetLookAtRef.current);
    controls.addEventListener('start', () => {
      shouldLerpRef.current = false;
    });

    // Lighting — twilight coastal cinematic rig
    const hemi = new THREE.HemisphereLight('#5b8ec9', '#121826', 0.8);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#ffd79a', 1.4);
    keyLight.position.set(28, 36, 22);
    scene.add(keyLight);

    const rimCyan = new THREE.DirectionalLight('#22d3ee', 0.9);
    rimCyan.position.set(-30, 18, -24);
    scene.add(rimCyan);

    const spireLight = new THREE.PointLight('#a855f7', 55, 32, 1.5);
    spireLight.position.set(0, 15.5, 0);
    scene.add(spireLight);

    // Ocean plane
    const oceanGeo = new THREE.PlaneGeometry(240, 240, 24, 24);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: '#071426',
      metalness: 0.88,
      roughness: 0.16,
      emissive: '#040a14',
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.3;
    scene.add(ocean);

    // Subtle grid ring on ocean
    const grid = new THREE.GridHelper(110, 44, '#1e3a5f', '#0d1b2e');
    grid.position.y = -0.26;
    scene.add(grid);

    // District islands & skyscrapers
    const clickableBeacons: THREE.Object3D[] = [];
    const animatedRings: THREE.Mesh[] = [];
    const disposables: { dispose: () => void }[] = [oceanGeo, oceanMat];

    DISTRICTS.forEach((district) => {
      const group = new THREE.Group();
      group.position.set(district.position[0], 0, district.position[2]);
      scene.add(group);

      const accent = new THREE.Color(district.accentColor);
      const radius = district.id === 'virex-bay' ? 8.2 : 5.8;

      // Obsidian landmass pad
      const baseGeo = new THREE.CylinderGeometry(radius, radius + 0.9, 0.7, 36);
      const baseMat = new THREE.MeshStandardMaterial({
        color: '#0f1626',
        metalness: 0.4,
        roughness: 0.65,
      });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.y = 0;
      group.add(baseMesh);
      disposables.push(baseGeo, baseMat);

      // Glowing coastal rim ring
      const ringGeo = new THREE.RingGeometry(radius - 0.15, radius + 0.12, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: accent,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.37;
      group.add(ring);
      animatedRings.push(ring);
      disposables.push(ringGeo, ringMat);

      // Procedural glass skyscraper texture
      const bTex = createBuildingTexture(district.accentColor);
      disposables.push(bTex);

      const towerMat = new THREE.MeshStandardMaterial({
        color: '#1b2436',
        map: bTex,
        emissiveMap: bTex,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.95,
        metalness: 0.75,
        roughness: 0.22,
      });
      disposables.push(towerMat);

      const count = district.id === 'virex-bay' ? 18 : 11;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (district.id.length * 0.3);
        const dist = 1.6 + Math.random() * (radius - 2.6);
        const bw = 0.8 + Math.random() * 1.15;
        const bd = 0.8 + Math.random() * 1.15;
        const bh = 1.6 + Math.random() * (district.id === 'virex-bay' ? 6.8 : 4.8);

        const bGeo = new THREE.BoxGeometry(bw, bh, bd);
        const mesh = new THREE.Mesh(bGeo, towerMat);
        mesh.position.set(Math.cos(angle) * dist, bh / 2 + 0.35, Math.sin(angle) * dist);
        mesh.rotation.y = Math.random() * 0.5;
        group.add(mesh);
        disposables.push(bGeo);

        // Subtle roof accent cap
        if (bh > 3.5) {
          const capGeo = new THREE.BoxGeometry(bw * 0.86, 0.12, bd * 0.86);
          const capMat = new THREE.MeshBasicMaterial({
            color: accent,
            transparent: true,
            opacity: 0.65,
          });
          const cap = new THREE.Mesh(capGeo, capMat);
          cap.position.set(mesh.position.x, bh + 0.42, mesh.position.z);
          cap.rotation.y = mesh.rotation.y;
          group.add(cap);
          disposables.push(capGeo, capMat);
        }
      }

      // Iconic central Amethyst Spire in Virex Bay
      if (district.id === 'virex-bay') {
        const spireGeo = new THREE.CylinderGeometry(0.45, 1.55, 13.5, 8);
        const spireMat = new THREE.MeshStandardMaterial({
          color: '#141b2d',
          map: bTex,
          emissiveMap: bTex,
          emissive: new THREE.Color('#c4b5fd'),
          emissiveIntensity: 0.9,
          metalness: 0.85,
          roughness: 0.18,
        });
        const spire = new THREE.Mesh(spireGeo, spireMat);
        spire.position.y = 7.1;
        group.add(spire);
        disposables.push(spireGeo, spireMat);

        // Glowing floating amethyst crystal crown
        const crystalGeo = new THREE.OctahedronGeometry(1.35, 0);
        const crystalMat = new THREE.MeshPhysicalMaterial({
          color: '#c084fc',
          emissive: '#9333ea',
          emissiveIntensity: 1.8,
          metalness: 0.25,
          roughness: 0.08,
          clearcoat: 1,
        });
        const crystal = new THREE.Mesh(crystalGeo, crystalMat);
        crystal.position.y = 15.6;
        crystal.scale.set(0.85, 1.45, 0.85);
        crystal.name = 'amethyst-crystal';
        group.add(crystal);
        disposables.push(crystalGeo, crystalMat);
      }

      // Clickable beacon hitbox + floating diamond pin
      const hitGeo = new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 8, 12);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = 4;
      hitMesh.userData = { districtId: district.id };
      group.add(hitMesh);
      clickableBeacons.push(hitMesh);
      disposables.push(hitGeo, hitMat);
    });

    // Transit light arcs connecting Virex Bay to other 4 districts
    const trafficDots: { curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; speed: number; t: number }[] = [];
    const dotGeo = new THREE.SphereGeometry(0.16, 8, 8);
    disposables.push(dotGeo);

    DISTRICTS.slice(1).forEach((d, idx) => {
      const start = new THREE.Vector3(0, 0.9, 0);
      const end = new THREE.Vector3(d.position[0], 0.9, d.position[2]);
      const mid = start.clone().lerp(end, 0.5);
      mid.y = 2.6;
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts = curve.getPoints(32);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({
        color: d.accentColor,
        transparent: true,
        opacity: 0.45,
      });
      scene.add(new THREE.Line(lineGeo, lineMat));
      disposables.push(lineGeo, lineMat);

      // Moving transit capsules
      for (let j = 0; j < 2; j++) {
        const dotMat = new THREE.MeshBasicMaterial({ color: j === 0 ? '#fde68a' : d.accentColor });
        const dot = new THREE.Mesh(dotGeo, dotMat);
        scene.add(dot);
        disposables.push(dotMat);
        trafficDots.push({
          curve,
          mesh: dot,
          speed: 0.08 + idx * 0.015 + j * 0.02,
          t: j * 0.5,
        });
      }
    });

    // Stars / atmospheric dust
    const starCount = 320;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 140;
      starPos[i * 3 + 1] = 10 + Math.random() * 48;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 140;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: '#c7d2fe', size: 0.25, transparent: true, opacity: 0.55 });
    scene.add(new THREE.Points(starGeo, starMat));
    disposables.push(starGeo, starMat);

    // Raycaster for clicking districts
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore drags
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableBeacons, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.districtId as DistrictId;
        if (hitId) focusDistrict(hitId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize handler
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // Rotate Amethyst Spire crystal
      const crystal = scene.getObjectByName('amethyst-crystal');
      if (crystal) {
        crystal.rotation.y = t * 0.55;
        crystal.position.y = 15.6 + Math.sin(t * 1.6) * 0.35;
      }

      // Pulse coastal rings
      animatedRings.forEach((ring, i) => {
        const mat = ring.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.38 + Math.sin(t * 2 + i) * 0.18;
      });

      // Animate transit capsules
      trafficDots.forEach((d) => {
        d.t = (d.t + dt * d.speed) % 1;
        d.curve.getPoint(d.t, d.mesh.position);
      });

      // Smooth camera fly-to when a district is selected
      if (shouldLerpRef.current) {
        camera.position.lerp(targetCamPosRef.current, 0.05);
        controls.target.lerp(targetLookAtRef.current, 0.06);
        if (camera.position.distanceTo(targetCamPosRef.current) < 0.25) {
          shouldLerpRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode]);

  const ownedInDistrict = state.ownedProperties.filter((pid) => {
    const p = pid.includes('pod') || pid.includes('amethyst')
      ? 'virex-bay'
      : pid.includes('kora')
      ? 'nova-kora'
      : pid.includes('helios')
      ? 'helios-exchange'
      : pid.includes('marina')
      ? 'solace-marina'
      : 'obsidian-spire';
    return p === selectedDistrict.id;
  }).length;

  return (
    <div className="relative w-full h-[calc(100vh-112px)] min-h-[540px] overflow-hidden bg-[#060911]">
      {/* Live 3D Three.js Canvas OR Photorealistic Aerial Plate */}
      {viewMode === '3d' ? (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      ) : (
        <div
          className="w-full h-full bg-cover bg-center relative"
          style={{ backgroundImage: `url('/assets/virex_bay_hero.jpg')` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#07090f]/80 via-transparent to-[#07090f]/35" />
        </div>
      )}

      {/* Top Left: Country Identity Pill */}
      <div className="absolute top-4 left-4 z-10 glass-panel rounded-2xl px-4 py-3 max-w-xs hidden sm:block">
        <div className="flex items-center gap-3">
          <AureonFlag className="w-9 h-5 shrink-0" />
          <div>
            <h2 className="font-display text-sm font-bold text-white leading-tight">
              {WORLD_LORE.countryName}
            </h2>
            <p className="text-[11px] text-slate-400">
              Capital: {WORLD_LORE.capital} · Pop. {WORLD_LORE.population}
            </p>
          </div>
        </div>
      </div>

      {/* Top Right: Mode Toggle & Reset Camera */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        {viewMode === '3d' && (
          <button
            onClick={resetOverview}
            className="px-3 py-2 rounded-xl glass-panel text-xs font-medium text-slate-200 hover:text-amber-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Overview</span>
          </button>
        )}
        <button
          onClick={() => setViewMode((m) => (m === '3d' ? 'aerial' : '3d'))}
          className="px-3 py-2 rounded-xl glass-gold text-xs font-semibold text-amber-200 flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{viewMode === '3d' ? 'Aerial 3D Plate' : 'Live 3D Map'}</span>
        </button>
      </div>

      {/* District Quick-Selector Pills */}
      <div className="absolute bottom-4 left-4 right-4 lg:right-[360px] z-10 flex items-center gap-2 overflow-x-auto pb-1">
        {DISTRICTS.map((d) => {
          const active = d.id === selectedId;
          return (
            <button
              key={d.id}
              onClick={() => focusDistrict(d.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'glass-gold text-amber-200 scale-[1.02]'
                  : 'glass-panel text-slate-300 hover:text-white'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: d.accentColor, boxShadow: `0 0 8px ${d.accentColor}` }}
              />
              {d.name}
            </button>
          );
        })}
      </div>

      {/* Right Floating District Intelligence Card */}
      <div className="absolute right-4 bottom-20 lg:bottom-4 z-10 w-[calc(100%-2rem)] sm:w-[328px] glass-panel rounded-2xl p-4 space-y-3 border-white/15">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold" style={{ color: selectedDistrict.accentColor }}>
              <MapPin className="w-3 h-3" />
              {selectedDistrict.subtitle}
            </div>
            <h3 className="font-display text-xl font-bold text-white mt-0.5">
              {selectedDistrict.name}
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-mono-num text-slate-300">
            {selectedDistrict.population}
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          {selectedDistrict.description}
        </p>

        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-lg bg-slate-900/70 border border-white/5 p-2">
            <div className="text-slate-400">Specialty</div>
            <div className="text-white font-medium mt-0.5 truncate">{selectedDistrict.specialty}</div>
          </div>
          <div className="rounded-lg bg-slate-900/70 border border-white/5 p-2">
            <div className="text-slate-400">Assets Owned</div>
            <div className="text-amber-300 font-mono-num font-semibold mt-0.5">{ownedInDistrict}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            onClick={() => onNavigate('hq')}
            className="px-2.5 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/35 text-purple-200 text-[11px] font-semibold flex flex-col items-center gap-1 cursor-pointer"
          >
            <Crown className="w-3.5 h-3.5" />
            Enter HQ
          </button>
          <button
            onClick={() => onNavigate('businesses')}
            className="px-2.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-200 text-[11px] font-semibold flex flex-col items-center gap-1 cursor-pointer"
          >
            <Briefcase className="w-3.5 h-3.5" />
            Ventures
          </button>
          <button
            onClick={() => onNavigate('properties')}
            className="px-2.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/35 text-amber-200 text-[11px] font-semibold flex flex-col items-center gap-1 cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5" />
            Assets
          </button>
        </div>

        {state.opportunities.length > 0 && (
          <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-cyan-950/40 border border-cyan-400/20 text-cyan-200">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              {state.opportunities.length} active client deal(s) waiting
            </span>
            <button
              onClick={() => onNavigate('businesses')}
              className="underline font-semibold cursor-pointer"
            >
              Open
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
