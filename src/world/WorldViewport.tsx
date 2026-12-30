import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { CinemaColorGradeShader } from './cinemaGraphics';
import {
  Activity,
  Camera,
  Car,
  Clock,
  EyeOff,
  Footprints,
  Gamepad2,
  Home,
  Lock,
  Maximize2,
  Moon,
  Play,
  Smartphone,
  Square,
  Sun,
  Sunrise,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { createAmbientAudio, type AmbientAudioController } from './ambientAudio';
import { AureonFlag } from '../components/AureonFlag';
import { buildAureonWorld, type AureonWorldInstance } from './sceneBuilder';
import { MANSION_ROOMS } from './mansionInterior';
import { WorldMinimap } from './worldMinimap';
import {
  subscribeAssetStatus,
  getAssetStatus,
  type AssetStatusSnapshot,
  type ModelSlot,
} from './modelLoader';
import { PhotorealCinemaMode } from './PhotorealCinemaMode';
import {
  REEL_DURATION_SEC,
  sampleDirectorCamera,
} from './cameraDirector';
import {
  LANDMARK_PRESETS,
  type LandmarkId,
  type LightingMood,
} from './types';

interface WorldViewportProps {
  onOpenScript?: () => void;
  onOpenVault?: () => void;
}

type QualityTier = 'perf' | 'balanced' | 'cinema';

const MOODS: { id: LightingMood; label: string; icon: typeof Sun }[] = [
  { id: 'daylight', label: 'Day', icon: Sun },
  { id: 'golden', label: 'Golden', icon: Sunrise },
  { id: 'twilight', label: 'Twilight', icon: Sun },
  { id: 'night', label: 'Night', icon: Moon },
];

export function WorldViewport({ onOpenScript, onOpenVault }: WorldViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<AureonWorldInstance | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const audioRef = useRef<AmbientAudioController | null>(null);
  const qualityRef = useRef<QualityTier>('balanced');

  const lerpActiveRef = useRef(false);
  const lerpPosRef = useRef(new THREE.Vector3(66, 46, 98));
  const lerpTargetRef = useRef(new THREE.Vector3(0, 20, -4));
  const directorActiveRef = useRef(false);
  const directorTimeRef = useRef(0);
  const followShameerRef = useRef(false);
  const drivingRef = useRef(false);
  const hitStopUntilRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const triggerHitStop = (ms = 85) => {
    hitStopUntilRef.current = performance.now() + ms;
  };
  const touchDirRef = useRef({ x: 0, y: 0 });

  const [engineMode, setEngineMode] = useState<'3d' | 'cinema'>('3d');
  const [mood, setMood] = useState<LightingMood>('twilight');
  const [quality, setQuality] = useState<QualityTier>('balanced');
  const [aspectMode, setAspectMode] = useState<'16:9' | '9:16'>('16:9');
  const [activeLandmark, setActiveLandmark] = useState<LandmarkId>('overview');
  const [directorPlaying, setDirectorPlaying] = useState(false);
  const [directorProgress, setDirectorProgress] = useState(0);
  const [directorBeat, setDirectorBeat] = useState('Virex Bay');
  const [followShameer, setFollowShameer] = useState(false);
  const [driving, setDriving] = useState(false);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [trafficDensity, setTrafficDensity] = useState<'low' | 'med' | 'high'>('med');
  const [playerMapPos, setPlayerMapPos] = useState({ x: -11, z: 28 });
  const [insideMansion, setInsideMansion] = useState(false);
  const [showExploreControls, setShowExploreControls] = useState(false);
  const [autoCycle, setAutoCycle] = useState(false);
  const [cityMinutes, setCityMinutes] = useState(18 * 60 + 40); // Start at luminous Twilight 18:40
  const [vaultOpen, setVaultOpen] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [loading, setLoading] = useState(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [fps, setFps] = useState(0);
  const [audioOn, setAudioOn] = useState(false);
  const [gpuStats, setGpuStats] = useState({ calls: 0, tris: 0, tex: 0, geos: 0 });
  const [showStats, setShowStats] = useState(false);
  const [assetStatus, setAssetStatus] = useState<AssetStatusSnapshot>(() => getAssetStatus());

  useEffect(() => subscribeAssetStatus(setAssetStatus), []);

  // Live ticking Aureon city clock + optional smooth Auto Day → Golden → Twilight → Night cycle
  useEffect(() => {
    const id = window.setInterval(() => {
      setCityMinutes((prev) => {
        const step = autoCycle ? 12 : 1;
        const next = (prev + step) % (24 * 60);
        if (autoCycle) {
          const hour = next / 60;
          const nextMood: LightingMood =
            hour >= 6 && hour < 16
              ? 'daylight'
              : hour >= 16 && hour < 18.2
              ? 'golden'
              : hour >= 18.2 && hour < 20.5
              ? 'twilight'
              : 'night';
          setMood((cur) => {
            if (cur !== nextMood) {
              worldRef.current?.applyMood(nextMood);
            }
            return nextMood;
          });
        }
        return next;
      });
    }, autoCycle ? 900 : 4000);
    return () => window.clearInterval(id);
  }, [autoCycle]);

  const formattedCityTime = `${String(Math.floor(cityMinutes / 60)).padStart(2, '0')}:${String(
    cityMinutes % 60
  ).padStart(2, '0')}`;
  const loadedRealCount = Object.values(assetStatus.models).filter((s) => s === 'loaded').length;
  const activeLandmarkLabel =
    LANDMARK_PRESETS.find((p) => p.id === activeLandmark)?.label ?? 'Virex Bay';

  const flyToLandmark = (id: LandmarkId) => {
    const preset = LANDMARK_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    directorActiveRef.current = false;
    setDirectorPlaying(false);
    setInsideMansion(false);
    worldRef.current?.setMansionInteriorVisible(false);
    setActiveLandmark(id);

    if (id === 'shameer' && worldRef.current) {
      const sp = worldRef.current.shameerGroup.position;
      lerpPosRef.current.set(sp.x - 1.3, sp.y + 2.8, sp.z + 11.4);
      lerpTargetRef.current.set(sp.x + 1.1, sp.y + 3.1, sp.z - 5.2);
    } else if (id === 'currency') {
      // Unobstructed straight-on framing right between the open front colonnade pillars!
      lerpPosRef.current.set(18, 5.2, 16.5);
      lerpTargetRef.current.set(18, 3.6, 1.5);
    } else {
      lerpPosRef.current.set(...preset.position);
      lerpTargetRef.current.set(...preset.target);
    }
    lerpActiveRef.current = true;
  };

  const toggleVaultDoor = () => {
    const next = !vaultOpen;
    triggerHitStop(75);
    setVaultOpen(next);
    worldRef.current?.setVaultOpen(next);
    if (activeLandmark !== 'currency') {
      flyToLandmark('currency');
    }
  };

  const toggleAmbientAudio = () => {
    if (!audioRef.current) {
      audioRef.current = createAmbientAudio();
    }
    setAudioOn(audioRef.current.toggle());
  };

  const toggleFollowShameer = () => {
    const next = !followShameer;
    followShameerRef.current = next;
    setFollowShameer(next);
    if (next) {
      directorActiveRef.current = false;
      setDirectorPlaying(false);
      flyToLandmark('shameer');
    }
  };

  const toggleDirector = () => {
    if (directorActiveRef.current) {
      directorActiveRef.current = false;
      setDirectorPlaying(false);
    } else {
      lerpActiveRef.current = false;
      followShameerRef.current = false;
      setFollowShameer(false);
      directorTimeRef.current = 0;
      directorActiveRef.current = true;
      setDirectorPlaying(true);
      setDirectorProgress(0);
    }
  };

  const handleMoodChange = (nextMood: LightingMood) => {
    setMood(nextMood);
    worldRef.current?.applyMood(nextMood);
  };

  const cycleQuality = () => {
    const order: QualityTier[] = ['perf', 'balanced', 'cinema'];
    const next = order[(order.indexOf(quality) + 1) % order.length];
    qualityRef.current = next;
    setQuality(next);
  };

  const toggleDriving = () => {
    const w = worldRef.current;
    if (!w) return;
    const next = !drivingRef.current;
    drivingRef.current = next;
    setDriving(next);
    directorActiveRef.current = false;
    setDirectorPlaying(false);
    setInsideMansion(false);
    if (next) {
      followShameerRef.current = false;
      setFollowShameer(false);
      w.shameerGroup.visible = false;
    } else {
      w.shameerGroup.visible = true;
      w.shameerGroup.position.set(
        w.hypercar.group.position.x - 2.4,
        w.hypercar.group.position.y,
        w.hypercar.group.position.z
      );
    }
  };

  const enterMansionRoom = (roomId?: string) => {
    directorActiveRef.current = false;
    setDirectorPlaying(false);
    drivingRef.current = false;
    setDriving(false);
    setInsideMansion(true);
    worldRef.current?.setMansionInteriorVisible(true);
    const room = MANSION_ROOMS.find((r) => r.id === roomId) ?? MANSION_ROOMS[0];
    lerpPosRef.current.set(...room.cameraPos);
    lerpTargetRef.current.set(...room.cameraTarget);
    lerpActiveRef.current = true;
  };

  const cycleTraffic = (level: 'low' | 'med' | 'high') => {
    setTrafficDensity(level);
    worldRef.current?.setTrafficDensity(level === 'low' ? 0.45 : level === 'high' ? 1.45 : 1.0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === 'h') setHudHidden((v) => !v);
      if (k === 'f') {
        const w = worldRef.current;
        if (!w) return;
        const next = !drivingRef.current;
        drivingRef.current = next;
        setDriving(next);
        if (next) {
          followShameerRef.current = false;
          setFollowShameer(false);
          w.shameerGroup.visible = false;
        } else {
          w.shameerGroup.visible = true;
          w.shameerGroup.position.set(
            w.hypercar.group.position.x - 2.4,
            w.hypercar.group.position.y,
            w.hypercar.group.position.z
          );
        }
      }
      if (k === 'm') {
        enterMansionRoom('living');
      }
      if (k === 'o') {
        const w = worldRef.current;
        if (w) {
          const next = !w.isVaultOpen();
          w.setVaultOpen(next);
          setVaultOpen(next);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (engineMode !== '3d') {
      setLoading(false);
      return;
    }
    const container = containerRef.current;
    if (!container) return;

    setLoading(true);
    setWebglError(null);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL could not initialize on this device. Switch to Photoreal Cinema mode.');
      setLoading(false);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, qualityRef.current === 'cinema' ? 1.5 : 1.25));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.4, 1200);
    camera.position.set(78, 48, 118);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 1.15;
    controls.panSpeed = 0.9;
    controls.screenSpacePanning = true;
    controls.minDistance = 3.2;
    controls.maxDistance = 420;
    controls.maxPolarAngle = Math.PI / 2.02;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.target.set(0, 26, -8);
    controls.addEventListener('start', () => {
      lerpActiveRef.current = false;
      if (directorActiveRef.current) {
        directorActiveRef.current = false;
        setDirectorPlaying(false);
      }
    });
    controlsRef.current = controls;

    const world = buildAureonWorld(renderer, mood);
    worldRef.current = world;

    // Controlled Cinema Post-Processing — high threshold (1.2) eliminates ALL blinding white glare!
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(world.scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2))),
      0.1,
      0.25,
      1.25
    );
    composer.addPass(bloomPass);
    // Ultra-subtle Depth of Field (BokehPass) — keeps ZCloud HQ sign & hero skyline RAZOR-SHARP!
    const bokehPass = new BokehPass(world.scene, camera, {
      focus: 104.0,
      aperture: 0.000022,
      maxblur: 0.0012,
    });
    bokehPass.enabled = false;
    composer.addPass(bokehPass);
    // Custom GLSL Rose-Gold / Teal Cinema Colour Grade + Soft Vignette
    const colorGradePass = new ShaderPass(CinemaColorGradeShader);
    colorGradePass.enabled = false;
    composer.addPass(colorGradePass);
    // SMAA anti-aliasing keeps signs & text razor-sharp!
    const smaaPass = new SMAAPass();
    smaaPass.enabled = false;
    composer.addPass(smaaPass);
    composer.addPass(new OutputPass());

    setLoading(false);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.resolution.set(Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(h / 2)));
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let uiTimer = 0;
    let fpsFrames = 0;
    let fpsTimer = 0;
    const outPos = new THREE.Vector3();
    const outTarget = new THREE.Vector3();
    const camForward = new THREE.Vector3();
    const camRight = new THREE.Vector3();
    const moveVec = new THREE.Vector3();
    const upVec = new THREE.Vector3(0, 1, 0);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      // Hit-stop micro-freeze for crisp AAA impact on deals & vault actions
      const dt = now < hitStopUntilRef.current ? 0 : rawDt;
      elapsed += dt;
      fpsFrames += 1;
      fpsTimer += rawDt;
      if (fpsTimer >= 0.5) {
        setFps(Math.round(fpsFrames / fpsTimer));
        setGpuStats({
          calls: renderer.info.render.calls,
          tris: renderer.info.render.triangles,
          tex: renderer.info.memory.textures,
          geos: renderer.info.memory.geometries,
        });
        fpsFrames = 0;
        fpsTimer = 0;
      }

      let isWalking = false;
      if (!directorActiveRef.current) {
        const keys = keysRef.current;
        const mf =
          (keys['w'] || keys['arrowup'] ? 1 : 0) -
          (keys['s'] || keys['arrowdown'] ? 1 : 0) +
          touchDirRef.current.y;
        const mr =
          (keys['d'] || keys['arrowright'] ? 1 : 0) -
          (keys['a'] || keys['arrowleft'] ? 1 : 0) +
          touchDirRef.current.x;

        if (Math.abs(mf) > 0.05 || Math.abs(mr) > 0.05) {
          isWalking = true;
          camera.getWorldDirection(camForward);
          camForward.y = 0;
          camForward.normalize();
          camRight.crossVectors(camForward, upVec).normalize();

          moveVec.set(0, 0, 0).addScaledVector(camForward, mf).addScaledVector(camRight, mr).normalize();
          const speed = keys['shift'] ? 9.5 : 5.2;
          const sp = world.shameerGroup.position;
          const prevX = sp.x;
          const prevZ = sp.z;

          const nx = sp.x + moveVec.x * speed * dt;
          const nz = sp.z + moveVec.z * speed * dt;
          if (!world.isBlocked(nx, sp.z)) sp.x = nx;
          if (!world.isBlocked(sp.x, nz)) sp.z = nz;

          // Smoothly rotate Shameer to face his walking direction
          const targetYaw = Math.atan2(moveVec.x, moveVec.z);
          let diff = targetYaw - world.shameerGroup.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          world.shameerGroup.rotation.y += diff * Math.min(1, dt * 10);

          const onPortico = sp.x > -20 && sp.x < 0 && sp.z > 8.5 && sp.z < 24.5;
          sp.y = THREE.MathUtils.lerp(sp.y, onPortico ? 0.35 : 0.02, 0.25);

          if (followShameerRef.current) {
            camera.position.x += sp.x - prevX;
            camera.position.z += sp.z - prevZ;
            controls.target.set(sp.x, sp.y + 1.8, sp.z);
          }
        }
      }

      // Driveable Hypercar physics & chase camera
      world.hypercar.update(
        dt,
        drivingRef.current,
        keysRef.current,
        touchDirRef.current,
        world.isBlocked
      );
      if (drivingRef.current && !directorActiveRef.current) {
        const cp = world.hypercar.group.position;
        const ch = world.hypercar.group.rotation.y;
        const chaseX = cp.x - Math.sin(ch) * 9.2;
        const chaseZ = cp.z - Math.cos(ch) * 9.2;
        const sChase = 1 - Math.exp(-7.5 * dt);
        camera.position.lerp(new THREE.Vector3(chaseX, cp.y + 3.6, chaseZ), sChase);
        controls.target.lerp(new THREE.Vector3(cp.x, cp.y + 1.1, cp.z), Math.min(1, sChase * 1.15));
      }

      world.update(dt, elapsed, isWalking, camera);

      if (Math.floor(elapsed * 8) !== Math.floor((elapsed - dt) * 8)) {
        const activePos = drivingRef.current
          ? world.hypercar.group.position
          : world.shameerGroup.position;
        setPlayerMapPos({ x: activePos.x, z: activePos.z });
        if (drivingRef.current) setSpeedKmh(world.hypercar.getSpeedKmh());
      }

      if (directorActiveRef.current) {
        directorTimeRef.current += dt;
        const sample = sampleDirectorCamera(directorTimeRef.current, outPos, outTarget);
        camera.position.lerp(outPos, 0.14);
        controls.target.lerp(outTarget, 0.16);

        uiTimer += dt;
        if (uiTimer > 0.08) {
          uiTimer = 0;
          setDirectorProgress(sample.progress);
          setDirectorBeat(sample.beatLabel);
        }

        if (sample.finished) {
          directorActiveRef.current = false;
          setDirectorPlaying(false);
          setDirectorProgress(1);
        }
      } else if (lerpActiveRef.current) {
        // Silky GTA 5 frame-rate-independent exponential drone swoop!
        const swoopPos = 1 - Math.exp(-4.8 * dt);
        const swoopTgt = 1 - Math.exp(-5.6 * dt);
        camera.position.lerp(lerpPosRef.current, swoopPos);
        controls.target.lerp(lerpTargetRef.current, swoopTgt);
        if (camera.position.distanceTo(lerpPosRef.current) < 0.25) {
          lerpActiveRef.current = false;
        }
      }

      controls.update();
      world.updateShadowTarget(controls.target.x, controls.target.z);
      audioRef.current?.update(camera.position.x, camera.position.z);

      // ZERO-LAG adaptive rendering path: direct forward render in PERF & BALANCED!
      // Only run heavy multi-pass EffectComposer + UnrealBloomPass in CINEMA tier.
      const q = qualityRef.current;
      const targetDpr =
        q === 'cinema'
          ? Math.min(window.devicePixelRatio, 1.4)
          : q === 'balanced'
          ? Math.min(window.devicePixelRatio, 1.15)
          : 1.0;
      if (Math.abs(renderer.getPixelRatio() - targetDpr) > 0.05) {
        renderer.setPixelRatio(targetDpr);
      }
      if (q === 'cinema') {
        bloomPass.enabled = true;
        bloomPass.strength = 0.08;
        // Keep BokehPass & SMAAPass bypassed so AMD 2 GB iGPU stays responsive (zero "Page unresponsive"!)
        bokehPass.enabled = false;
        colorGradePass.enabled = true;
        smaaPass.enabled = false;
        composer.render();
      } else {
        bloomPass.enabled = false;
        bokehPass.enabled = false;
        colorGradePass.enabled = false;
        smaaPass.enabled = false;
        renderer.render(world.scene, camera);
      }
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      controls.dispose();
      composer.dispose();
      world.dispose();
      renderer.dispose();
      audioRef.current?.dispose();
      audioRef.current = null;
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      worldRef.current = null;
      controlsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engineMode]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#04060c] flex items-center justify-center select-none">
      {/* Primary Stage */}
      {engineMode === '3d' ? (
        <div
          className={`relative overflow-hidden transition-all duration-500 ${
            aspectMode === '9:16'
              ? 'h-full aspect-[9/16] max-w-full border-x border-amber-400/25 shadow-[0_0_80px_rgba(0,0,0,0.95)]'
              : 'w-full h-full'
          }`}
        >
          <div ref={containerRef} className="w-full h-full touch-none cursor-grab active:cursor-grabbing" />
          {loading && (
            <div className="absolute inset-0 z-30 bg-[#050810] flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-amber-400/30 border-t-amber-400 animate-spin" />
              <div className="font-luxury text-xs tracking-[0.28em] uppercase text-amber-200">
                Loading Virex Bay…
              </div>
            </div>
          )}
          {webglError && (
            <div className="absolute inset-0 z-30 bg-[#050810] flex flex-col items-center justify-center p-6 text-center gap-4">
              <p className="text-sm text-rose-300 max-w-md">{webglError}</p>
              <button
                onClick={() => setEngineMode('cinema')}
                className="px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Open Photoreal Cinema Mode
              </button>
            </div>
          )}
        </div>
      ) : (
        <PhotorealCinemaMode aspectMode={aspectMode} hudHidden={hudHidden} />
      )}

      {/* Reel Tour Scene Label Pill */}
      {engineMode === '3d' && directorPlaying && (
        <div className="pointer-events-none absolute top-[66px] left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-[#070b14]/75 backdrop-blur-md border border-amber-400/40 text-[11px] font-semibold tracking-[0.22em] uppercase text-amber-200 whitespace-nowrap shadow-xl">
          {directorBeat}
        </div>
      )}

      {/* Live Interactive 2D Mega City Minimap (Hidden cleanly with H) */}
      {engineMode === '3d' && !hudHidden && (
        <WorldMinimap
          playerPos={playerMapPos}
          driving={driving}
          onJumpDistrict={flyToLandmark}
        />
      )}

      {/* Mansion Interior Room Selector when inside Shameer's Estate */}
      {engineMode === '3d' && !hudHidden && insideMansion && (
        <div className="fixed top-[66px] right-3 z-30 flex items-center gap-1 rounded-xl bg-[#070b14]/90 backdrop-blur-xl border border-amber-400/40 p-1">
          {MANSION_ROOMS.map((r) => (
            <button
              key={r.id}
              onClick={() => enterMansionRoom(r.id)}
              className="px-2.5 py-1 rounded-lg text-[10px] font-semibold text-amber-200 hover:bg-amber-400/20 cursor-pointer whitespace-nowrap"
            >
              {r.label}
            </button>
          ))}
          <button
            onClick={() => {
              setInsideMansion(false);
              worldRef.current?.setMansionInteriorVisible(false);
              flyToLandmark('estate');
            }}
            className="px-2 py-1 rounded-lg text-[10px] font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            Exit
          </button>
        </div>
      )}

      {/* All UI Overlays (Hidden cleanly with 'H' key) */}
      {!hudHidden && (
        <>
          <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-[#070b14]/82 backdrop-blur-xl border border-amber-400/25 shadow-2xl shrink-0">
              <img
                src="/assets/portraits/shameer_tier4_sovereign.jpg"
                alt="Shameer"
                className="w-8 h-8 rounded-lg object-cover object-top border border-amber-400/50 shrink-0"
              />
              <div className="hidden sm:block whitespace-nowrap">
                <div className="flex items-center gap-1.5">
                  <AureonFlag className="w-5 h-3 shrink-0" />
                  <span className="font-luxury text-[11px] font-bold tracking-[0.15em] text-gold-gradient">
                    SHAMEERVERSE
                  </span>
                </div>
                <div className="text-[10px] text-slate-300 leading-tight mt-0.5 flex items-center gap-1.5">
                  <span>{activeLandmarkLabel}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-cyan-300 font-mono-num">{formattedCityTime}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-emerald-300 font-mono-num">{loadedRealCount} GLBs</span>
                </div>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center flex-nowrap whitespace-nowrap gap-1.5 overflow-x-auto">
              {engineMode === '3d' && (
                <>
                  <div className="flex items-center flex-nowrap rounded-xl bg-[#070b14]/82 backdrop-blur-xl border border-white/10 p-0.5 shrink-0">
                    {MOODS.map((m) => {
                      const Icon = m.icon;
                      const active = mood === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => handleMoodChange(m.id)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer transition-all ${
                            active
                              ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                              : 'text-slate-400 hover:text-white border border-transparent'
                          }`}
                        >
                          <Icon className="w-3 h-3 shrink-0" />
                          <span className="hidden lg:inline">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setAutoCycle((v) => !v)}
                    title="Auto-cycle city time: Day → Golden → Twilight → Night"
                    className={`px-2 py-1.5 rounded-xl backdrop-blur-xl border text-[10px] font-mono-num flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      autoCycle
                        ? 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                        : 'bg-[#070b14]/82 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Clock className="w-3 h-3 shrink-0" />
                    <span className="hidden xl:inline">{autoCycle ? 'Auto Cycle' : formattedCityTime}</span>
                  </button>

                  <button
                    onClick={cycleQuality}
                    title="Cycle graphics quality: Perf / Balanced / Cinema"
                    className="px-2 py-1.5 rounded-xl bg-[#070b14]/82 backdrop-blur-xl border border-white/10 text-[10px] font-mono-num uppercase text-cyan-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {quality}
                  </button>
                </>
              )}

              <div className="flex items-center flex-nowrap rounded-xl bg-[#070b14]/82 backdrop-blur-xl border border-white/10 p-0.5 shrink-0">
                <button
                  onClick={() => setAspectMode('16:9')}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    aspectMode === '16:9'
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <Maximize2 className="w-3 h-3 shrink-0" />
                  16:9
                </button>
                <button
                  onClick={() => setAspectMode('9:16')}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    aspectMode === '9:16'
                      ? 'bg-purple-500/20 text-purple-200 border border-purple-400/40'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <Smartphone className="w-3 h-3 shrink-0" />
                  9:16
                </button>
              </div>

              <button
                onClick={() => setHudHidden(true)}
                title="Clean Record Mode (Press H to toggle)"
                className="px-2 py-1.5 rounded-xl bg-[#070b14]/82 backdrop-blur-xl border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <EyeOff className="w-3 h-3 shrink-0" />
                <span className="hidden xl:inline">Hide (H)</span>
              </button>

              <button
                onClick={toggleAmbientAudio}
                title="Toggle location-based ambient sound (ocean, city, beach club, rotor)"
                className={`px-2 py-1.5 rounded-xl backdrop-blur-xl border text-[10px] font-mono-num flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  audioOn
                    ? 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                    : 'bg-[#070b14]/82 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {audioOn ? <Volume2 className="w-3 h-3 shrink-0" /> : <VolumeX className="w-3 h-3 shrink-0" />}
              </button>

              <button
                onClick={() => setShowStats((v) => !v)}
                title="Toggle FPS & Real Asset Status"
                className={`px-2 py-1.5 rounded-xl backdrop-blur-xl border text-[10px] font-mono-num flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  showStats
                    ? 'bg-emerald-950/90 border-emerald-400/70 text-emerald-300'
                    : 'bg-[#070b14]/82 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                <Activity className="w-3 h-3 shrink-0" />
                {fps > 0 ? `${fps}` : '--'}
              </button>

              {onOpenScript && (
                <button
                  onClick={onOpenScript}
                  className="px-2.5 py-1.5 rounded-xl bg-[#070b14]/82 backdrop-blur-xl border border-white/10 text-[11px] font-medium text-slate-300 hover:text-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Script
                </button>
              )}
              {onOpenVault && (
                <button
                  onClick={onOpenVault}
                  className="px-2.5 py-1.5 rounded-xl bg-[#070b14]/82 backdrop-blur-xl border border-white/10 text-[11px] font-medium text-slate-300 hover:text-cyan-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Vault
                </button>
              )}
            </div>
          </div>

          {/* Toggleable FPS & Active Model/HDRI Status Drawer */}
          {showStats && (
            <div className="absolute top-[60px] left-3 z-30 w-64 rounded-2xl bg-[#070b14]/92 backdrop-blur-xl border border-white/15 p-3.5 text-[11px] space-y-2 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <span className="font-semibold text-white uppercase tracking-wider text-[10px]">
                  GPU Profiler &amp; Assets
                </span>
                <span className="font-mono-num text-emerald-300 font-bold">{fps} FPS · {quality}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 py-1 border-b border-white/10 font-mono-num text-[10px]">
                <div className="bg-white/5 rounded-lg px-2 py-1 flex justify-between">
                  <span className="text-slate-400">Calls</span>
                  <span className="text-cyan-300 font-semibold">{gpuStats.calls}</span>
                </div>
                <div className="bg-white/5 rounded-lg px-2 py-1 flex justify-between">
                  <span className="text-slate-400">Tris</span>
                  <span className="text-amber-300 font-semibold">{(gpuStats.tris / 1000).toFixed(1)}K</span>
                </div>
                <div className="bg-white/5 rounded-lg px-2 py-1 flex justify-between">
                  <span className="text-slate-400">Textures</span>
                  <span className="text-purple-300 font-semibold">{gpuStats.tex}</span>
                </div>
                <div className="bg-white/5 rounded-lg px-2 py-1 flex justify-between">
                  <span className="text-slate-400">Geos</span>
                  <span className="text-emerald-300 font-semibold">{gpuStats.geos}</span>
                </div>
              </div>
              <div className="space-y-1">
                {(Object.keys(assetStatus.models) as ModelSlot[]).map((slot) => {
                  const st = assetStatus.models[slot];
                  return (
                    <div key={slot} className="flex items-center justify-between">
                      <span className="text-slate-400">{slot}.glb</span>
                      <span
                        className={`font-mono-num text-[10px] font-semibold ${
                          st === 'loaded'
                            ? 'text-emerald-400'
                            : st === 'error'
                            ? 'text-rose-400'
                            : 'text-amber-300/90'
                        }`}
                      >
                        {st === 'loaded' ? 'REAL GLB' : st === 'error' ? 'ERROR' : 'FALLBACK'}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="pt-1.5 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Traffic</span>
                  <div className="flex gap-1">
                    {(['low', 'med', 'high'] as const).map((lv) => (
                      <button
                        key={lv}
                        onClick={() => cycleTraffic(lv)}
                        className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold cursor-pointer ${
                          trafficDensity === lv
                            ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-400/50'
                            : 'bg-white/5 text-slate-400'
                        }`}
                      >
                        {lv}
                      </button>
                    ))}
                  </div>
                </div>
                <span className="text-slate-400">{assetStatus.activeHdriMood}.hdr</span>
                <span
                  className={`font-mono-num text-[10px] font-semibold ${
                    assetStatus.hdri[assetStatus.activeHdriMood] === 'loaded'
                      ? 'text-emerald-400'
                      : 'text-amber-300/90'
                  }`}
                >
                  {assetStatus.hdri[assetStatus.activeHdriMood] === 'loaded'
                    ? 'REAL HDRI'
                    : 'ROOM FALLBACK'}
                </span>
              </div>
            </div>
          )}

          {/* Mobile Touch D-Pad (shown on phones when walking Shameer OR driving!) */}
          {engineMode === '3d' && (followShameer || driving) && (
            <div className="fixed bottom-28 left-3 z-30 grid grid-cols-3 gap-1.5 sm:hidden touch-none">
              <div />
              <button
                onPointerDown={() => (touchDirRef.current.y = 1)}
                onPointerUp={() => (touchDirRef.current.y = 0)}
                onPointerLeave={() => (touchDirRef.current.y = 0)}
                className="w-11 h-11 rounded-xl bg-[#070b14]/85 border border-white/20 text-white font-bold"
              >
                ↑
              </button>
              <div />
              <button
                onPointerDown={() => (touchDirRef.current.x = -1)}
                onPointerUp={() => (touchDirRef.current.x = 0)}
                onPointerLeave={() => (touchDirRef.current.x = 0)}
                className="w-11 h-11 rounded-xl bg-[#070b14]/85 border border-white/20 text-white font-bold"
              >
                ←
              </button>
              <button
                onPointerDown={() => (touchDirRef.current.y = -1)}
                onPointerUp={() => (touchDirRef.current.y = 0)}
                onPointerLeave={() => (touchDirRef.current.y = 0)}
                className="w-11 h-11 rounded-xl bg-[#070b14]/85 border border-white/20 text-white font-bold"
              >
                ↓
              </button>
              <button
                onPointerDown={() => (touchDirRef.current.x = 1)}
                onPointerUp={() => (touchDirRef.current.x = 0)}
                onPointerLeave={() => (touchDirRef.current.x = 0)}
                className="w-11 h-11 rounded-xl bg-[#070b14]/85 border border-white/20 text-white font-bold"
              >
                →
              </button>
            </div>
          )}

          {/* Bottom Dock (3D Live World Mode) */}
          {engineMode === '3d' && (
            <div className="absolute bottom-4 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
              {directorPlaying && (
                <div className="w-full max-w-md px-3 py-1.5 rounded-full bg-[#070b14]/85 backdrop-blur-md border border-amber-400/40 flex items-center gap-3 pointer-events-auto">
                  <Camera className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 via-purple-400 to-cyan-400 transition-all duration-100"
                      style={{ width: `${Math.round(directorProgress * 100)}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-[10px] text-amber-200 shrink-0">
                    {Math.round(directorProgress * REEL_DURATION_SEC)}s / {REEL_DURATION_SEC}s
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-1.5 pointer-events-auto max-w-full">
                <button
                  onClick={toggleDirector}
                  className={`px-3.5 py-1.5 rounded-xl text-[11px] font-display font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-xl whitespace-nowrap ${
                    directorPlaying
                      ? 'bg-[#0b101b] text-amber-300 border-2 border-amber-400 hover:bg-amber-400/20'
                      : 'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 text-slate-950 hover:brightness-110'
                  }`}
                >
                  {directorPlaying ? (
                    <>
                      <Square className="w-3 h-3 fill-amber-300 text-amber-300" />
                      Stop Tour
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      30s Reel Tour
                    </>
                  )}
                </button>

                <button
                  onClick={toggleVaultDoor}
                  title="Open/Close the Reserve Bank Vault Door (Press O)"
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap border-2 transition-all ${
                    vaultOpen
                      ? 'bg-[#0b101b] text-amber-200 border-amber-400'
                      : 'bg-[#0b101b] text-amber-200 border-white/25 hover:border-amber-400'
                  }`}
                >
                  {vaultOpen ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {vaultOpen ? 'Close Vault' : 'Open Vault'}
                </button>

                <button
                  onClick={() => enterMansionRoom('living')}
                  title="Explore Shameer's Real GLB Mansion Interiors (Press M)"
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap border transition-all ${
                    insideMansion
                      ? 'bg-amber-400/25 text-amber-100 border-amber-400'
                      : 'bg-[#0b101b] text-amber-200 border-white/20 hover:border-amber-400'
                  }`}
                >
                  <Home className="w-3.5 h-3.5" />
                  Mansion
                </button>

                <button
                  onClick={toggleFollowShameer}
                  title="Walk Shameer around Virex Bay using WASD / Arrow Keys / Shift Sprint"
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap border transition-all ${
                    followShameer
                      ? 'bg-emerald-500/30 text-emerald-100 border-emerald-400 shadow-lg'
                      : 'bg-[#0b101b] text-emerald-300 border-emerald-400/40 hover:bg-emerald-500/20'
                  }`}
                >
                  <Footprints className="w-3.5 h-3.5" />
                  {followShameer ? 'Walking (WASD)' : 'Play Shameer'}
                </button>

                <button
                  onClick={() => setShowExploreControls((v) => !v)}
                  title="Show optional manual Drive / Walk controls"
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap border transition-all ${
                    showExploreControls || driving || followShameer
                      ? 'bg-purple-500/25 text-purple-100 border-purple-400/50'
                      : 'bg-[#070b14]/82 text-slate-300 border-white/15 hover:text-white'
                  }`}
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  Controls
                </button>

                {(showExploreControls || driving || followShameer) && (
                  <button
                    onClick={toggleDriving}
                    title="Drive Hypercar across the Mega City (Press F)"
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap border transition-all ${
                      driving
                        ? 'bg-cyan-500/30 text-cyan-100 border-cyan-400'
                        : 'bg-[#0b101b] text-cyan-200 border-white/20 hover:border-cyan-400'
                    }`}
                  >
                    <Car className="w-3.5 h-3.5" />
                    {driving ? `Exit Car (${speedKmh} km/h)` : 'Drive (F)'}
                  </button>
                )}

                <div className="flex items-center flex-nowrap gap-1 overflow-x-auto max-w-full rounded-xl bg-[#070b14]/82 backdrop-blur-xl border border-white/10 p-1">
                  {LANDMARK_PRESETS.map((p) => {
                    const active = !directorPlaying && activeLandmark === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => flyToLandmark(p.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-all ${
                          active
                            ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                            : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
