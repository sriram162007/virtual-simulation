import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Car, Compass, MessageSquare, Plane, Send, X } from 'lucide-react';
import { buildGoldenHourCity, type BuiltWorld, type WorldNPC } from '../game/cityWorld';
import { NPCS } from '../data/npcs';
import type { NpcId } from '../types/game';

type PlayerMode = 'foot' | 'car' | 'heli';

const TANGLISH_NPC_LINES: Record<NpcId, { opener: string; replies: { q: string; a: string }[] }> = {
  vikram: {
    opener:
      'Va da Shameer! Golden hour-la city semma mass-ah irukku la? ZCloud Digitech lobby-ku velila un car ready-ah nikudhu — next move enna?',
    replies: [
      {
        q: 'Enna bro update?',
        a: 'Fortune 500 leads queue-la irukkanga thambi. Aarav kitta pesu, Tower-ku pinnadi wait pannitu irukkaru!',
      },
      {
        q: 'Car-la oru round polama?',
        a: 'Kandippa! Car kitta poi [F] press pannu, full sunset boulevard-la drive pannu. Speedometer check pannu da!',
      },
      {
        q: 'Helicopter fly panna mudiyuma?',
        a: 'East Helipad-la un ZCloud Chopper ready-ah irukku! Nadandhu illa drive panni poi [F] press pannu, city-ye mela irundhu paakalaam.',
      },
    ],
  },
  aarav: {
    opener:
      'Shameer! Correct time-ku vandhuta. ZCloud Digitech HQ paakave Hollywood level-la irukku bro. Enga global deal pathi pesalama?',
    replies: [
      {
        q: 'Deal confirm-a?',
        a: '₹24 Crore automation contract almost locked. Namma team-ku demo mattum kaatu, naalaikke sign pannidren!',
      },
      {
        q: 'Budget issue irukka?',
        a: 'ZCloud quality-ku budget issue illa Shameer. Clean-ah deliver pannu, next quarter ₹50 Cr project unakkudhaan!',
      },
    ],
  },
  elena: {
    opener:
      'Shameer, Meridian Capital unga growth pathu shock aagiduchu. Oru small cheque podalama illa full control un kittaye irukkanuma?',
    replies: [
      {
        q: 'Valuation enna?',
        a: 'Honest-ah sonna ₹2,400 Crore easily cross aagum. Neenga profitable-ah run pandringa — respect!',
      },
      {
        q: 'Global launch eppo?',
        a: 'Dubai & Singapore launch-ku ready-na sollu, enga global network-ah connect panni vidren.',
      },
    ],
  },
  rohan: {
    opener:
      'Dei Shameer! Marina view yacht ellam vaangitiya? Paravaillaye… orae night-la periya panakarar aagita pole!',
    replies: [
      {
        q: 'Race varriya bro?',
        a: 'Haha, un matte-black supercar-ah eppo venaalum challenge pannalaam. Aana client market-la enna beat panna mudiyadhu!',
      },
      {
        q: 'Yacht eppadi irukku?',
        a: 'Konjam jealous dhaan bro, unmai sollren. Next week party vekkum bodhu ennaiyum koopidu!',
      },
    ],
  },
};

export function GTAWorldGame() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<BuiltWorld | null>(null);

  // Mutable live game state refs for 60 FPS loop without React re-render lag
  const modeRef = useRef<PlayerMode>('foot');
  const keysRef = useRef<Record<string, boolean>>({});
  const yawRef = useRef(0); // Camera horizontal orbit angle
  const pitchRef = useRef(0.32);
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });
  const playerYawRef = useRef(Math.PI);
  const playerVelYRef = useRef(0);
  const carSpeedRef = useRef(0);
  const carHeadingRef = useRef(-Math.PI * 0.25);
  const heliVelYRef = useRef(0);
  const heliHeadingRef = useRef(0);

  // Light UI state
  const [mode, setMode] = useState<PlayerMode>('foot');
  const [speedKmh, setSpeedKmh] = useState(0);
  const [altitudeM, setAltitudeM] = useState(0);
  const [promptText, setPromptText] = useState<string | null>(null);
  const [activeNpc, setActiveNpc] = useState<WorldNPC | null>(null);
  const [chatLog, setChatLog] = useState<{ sender: 'npc' | 'you'; text: string }[]>([]);
  const [chatInput, setChatInput] = useState('');

  const openNpcChat = (npc: WorldNPC) => {
    setActiveNpc(npc);
    setChatLog([{ sender: 'npc', text: TANGLISH_NPC_LINES[npc.id].opener }]);
  };

  const closeNpcChat = () => {
    setActiveNpc(null);
    setChatInput('');
  };

  const sendNpcMessage = (text: string) => {
    if (!activeNpc || !text.trim()) return;
    const preset = TANGLISH_NPC_LINES[activeNpc.id].replies.find((r) => r.q === text);
    const reply =
      preset?.a ??
      `${activeNpc.name.split(' ')[0]}: "${text}" — semma point bro! Indha city-la ZCloud Digitech name-ah innum perusa kondu polam. Eppo next meeting vekkalaam?`;
    setChatLog((prev) => [
      ...prev,
      { sender: 'you', text },
      { sender: 'npc', text: reply },
    ]);
    setChatInput('');
  };

  // Instant Teleport Helper (optional quick travel!)
  const teleportTo = (target: 'hq' | 'car' | 'heli' | 'marina') => {
    const w = worldRef.current;
    if (!w) return;
    modeRef.current = 'foot';
    setMode('foot');
    carSpeedRef.current = 0;
    if (target === 'hq') w.shameer.group.position.set(0, 0, -24);
    if (target === 'car') {
      w.shameer.group.position.set(w.car.position.x - 2.6, 0, w.car.position.z);
    }
    if (target === 'heli') {
      w.shameer.group.position.set(w.heli.position.x - 3.6, 0, w.heli.position.z + 2);
    }
    if (target === 'marina') w.shameer.group.position.set(0, 0, 74);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.2, 420);
    const world = buildGoldenHourCity();
    worldRef.current = world;

    const checkCollision = (x: number, z: number) => {
      if (Math.abs(x) > 80 || z < -78 || z > 90) return true;
      for (const c of world.colliders) {
        if (x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) return true;
      }
      return false;
    };

    const handleInteractF = () => {
      const m = modeRef.current;
      if (m === 'car') {
        modeRef.current = 'foot';
        setMode('foot');
        world.shameer.group.visible = true;
        world.shameer.group.position.set(
          world.car.position.x - Math.cos(carHeadingRef.current) * 2.5,
          0,
          world.car.position.z + Math.sin(carHeadingRef.current) * 2.5
        );
        carSpeedRef.current = 0;
        return;
      }
      if (m === 'heli') {
        modeRef.current = 'foot';
        setMode('foot');
        world.shameer.group.visible = true;
        world.shameer.group.position.set(
          world.heli.position.x - 3.6,
          Math.max(0, world.heli.position.y),
          world.heli.position.z
        );
        world.heli.position.y = Math.max(0.25, world.heli.position.y);
        return;
      }

      const pPos = world.shameer.group.position;
      if (pPos.distanceTo(world.car.position) < 5.5) {
        modeRef.current = 'car';
        setMode('car');
        world.shameer.group.visible = false;
      } else if (pPos.distanceTo(world.heli.position) < 7.5) {
        modeRef.current = 'heli';
        setMode('heli');
        world.shameer.group.visible = false;
      }
    };

    const handleInteractE = () => {
      if (modeRef.current !== 'foot') return;
      const pPos = world.shameer.group.position;
      const nearest = world.npcs.find((n) => pPos.distanceTo(n.position) < 5.0);
      if (nearest) {
        openNpcChat(nearest);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === 'f') handleInteractF();
      if (k === 'e') handleInteractE();
      if (k === 'escape') closeNpcChat();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    const onMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastMouseRef.current.x;
      const dy = e.clientY - lastMouseRef.current.y;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
      yawRef.current -= dx * 0.0055;
      pitchRef.current = Math.max(0.08, Math.min(1.05, pitchRef.current + dy * 0.004));
    };
    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 60 FPS Animation & Physics Loop (uses performance.now — zero deprecated THREE.Clock!)
    let rafId = 0;
    let lastTime = performance.now();
    let hudTimer = 0;
    const smoothCamTarget = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;
      const keys = keysRef.current;

      // Ambient animations
      world.yacht.position.y = -0.1 + Math.sin(t * 1.1) * 0.14;
      world.yacht.rotation.z = Math.sin(t * 0.7) * 0.015;
      world.heliRotor.rotation.y += dt * (modeRef.current === 'heli' ? 22 : 3.5);
      world.npcs.forEach((n, i) => {
        n.marker.rotation.y = t * 1.8 + i;
        n.marker.position.y = 2.7 + Math.sin(t * 2.5 + i) * 0.18;
      });

      const currentMode = modeRef.current;
      let nextPrompt: string | null = null;
      let focusPos = world.shameer.group.position;

      if (currentMode === 'foot') {
        const moveF = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0);
        const moveR = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
        const sprinting = keys['shift'];
        const moveSpeed = sprinting ? 13.5 : 7.0;

        if (moveF !== 0 || moveR !== 0) {
          const forwardX = -Math.sin(yawRef.current);
          const forwardZ = -Math.cos(yawRef.current);
          const rightX = Math.cos(yawRef.current);
          const rightZ = -Math.sin(yawRef.current);

          let dx = forwardX * moveF + rightX * moveR;
          let dz = forwardZ * moveF + rightZ * moveR;
          const len = Math.hypot(dx, dz) || 1;
          dx = (dx / len) * moveSpeed * dt;
          dz = (dz / len) * moveSpeed * dt;

          const nx = world.shameer.group.position.x + dx;
          const nz = world.shameer.group.position.z + dz;
          if (!checkCollision(nx, world.shameer.group.position.z)) world.shameer.group.position.x = nx;
          if (!checkCollision(world.shameer.group.position.x, nz)) world.shameer.group.position.z = nz;

          playerYawRef.current = Math.atan2(dx, dz);
          world.shameer.group.rotation.y = playerYawRef.current;

          // Smooth limb swing animation
          const swing = Math.sin(t * (sprinting ? 16 : 10)) * (sprinting ? 0.72 : 0.45);
          world.shameer.leftLeg.rotation.x = swing;
          world.shameer.rightLeg.rotation.x = -swing;
          world.shameer.leftArm.rotation.x = -swing * 0.85;
          world.shameer.rightArm.rotation.x = swing * 0.85;
        } else {
          // Relaxed idle pose
          world.shameer.leftLeg.rotation.x *= 0.85;
          world.shameer.rightLeg.rotation.x *= 0.85;
          world.shameer.leftArm.rotation.x *= 0.85;
          world.shameer.rightArm.rotation.x *= 0.85;
        }

        // Jump
        if (keys[' '] && world.shameer.group.position.y <= 0.02) {
          playerVelYRef.current = 8.2;
        }
        playerVelYRef.current -= 22 * dt;
        world.shameer.group.position.y = Math.max(0, world.shameer.group.position.y + playerVelYRef.current * dt);

        // Context prompts
        const p = world.shameer.group.position;
        const nearNpc = world.npcs.find((n) => p.distanceTo(n.position) < 5.0);
        if (p.distanceTo(world.car.position) < 5.5) {
          nextPrompt = '[F] Drive Billionaire Supercar';
        } else if (p.distanceTo(world.heli.position) < 7.5) {
          nextPrompt = '[F] Fly ZCloud Helicopter';
        } else if (nearNpc) {
          nextPrompt = `[E] Talk to ${nearNpc.name} (${nearNpc.role})`;
        }

        focusPos = world.shameer.group.position;
      } else if (currentMode === 'car') {
        const accel = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0);
        const steer = (keys['a'] || keys['arrowleft'] ? 1 : 0) - (keys['d'] || keys['arrowright'] ? 1 : 0);
        const maxSpeed = keys['shift'] ? 44 : 29;
        const handbrake = keys[' '];

        if (accel !== 0) {
          carSpeedRef.current += accel * 24 * dt;
        } else {
          carSpeedRef.current *= Math.pow(0.25, dt);
        }
        if (handbrake) carSpeedRef.current *= Math.pow(0.08, dt);
        carSpeedRef.current = Math.max(-14, Math.min(maxSpeed, carSpeedRef.current));

        if (Math.abs(carSpeedRef.current) > 0.4) {
          const turnDir = carSpeedRef.current >= 0 ? 1 : -1;
          carHeadingRef.current += steer * 1.9 * dt * turnDir;
        }

        const nx = world.car.position.x + Math.sin(carHeadingRef.current) * carSpeedRef.current * dt;
        const nz = world.car.position.z + Math.cos(carHeadingRef.current) * carSpeedRef.current * dt;
        if (!checkCollision(nx, nz)) {
          world.car.position.x = nx;
          world.car.position.z = nz;
        } else {
          carSpeedRef.current *= -0.3;
        }
        world.car.rotation.y = carHeadingRef.current;
        world.carWheels.forEach((wheel) => {
          wheel.rotation.x += carSpeedRef.current * dt * 0.9;
        });

        // Follow camera smoothly behind car
        yawRef.current = THREE.MathUtils.lerp(yawRef.current, carHeadingRef.current + Math.PI, 0.045);
        focusPos = world.car.position;
        nextPrompt = '[F] Exit Supercar · [Shift] Turbo · [Space] Brake';
      } else {
        // Helicopter Flight Mode!
        const moveF = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0);
        const turn = (keys['a'] || keys['arrowleft'] ? 1 : 0) - (keys['d'] || keys['arrowright'] ? 1 : 0);
        const lift = (keys[' '] ? 1 : 0) - (keys['shift'] ? 1 : 0);

        heliHeadingRef.current += turn * 1.6 * dt;
        heliVelYRef.current = lift * 14;
        world.heli.position.y = Math.max(0.25, Math.min(95, world.heli.position.y + heliVelYRef.current * dt));

        const flySpeed = moveF * 30;
        world.heli.position.x += Math.sin(heliHeadingRef.current) * flySpeed * dt;
        world.heli.position.z += Math.cos(heliHeadingRef.current) * flySpeed * dt;
        world.heli.rotation.y = heliHeadingRef.current;
        world.heli.rotation.x = THREE.MathUtils.lerp(world.heli.rotation.x, moveF * 0.14, 0.08);
        world.heli.rotation.z = THREE.MathUtils.lerp(world.heli.rotation.z, turn * 0.18, 0.08);

        yawRef.current = THREE.MathUtils.lerp(yawRef.current, heliHeadingRef.current + Math.PI, 0.035);
        focusPos = world.heli.position;
        nextPrompt = '[Space] Ascend · [Shift] Descend · [F] Exit Chopper';
      }

      // Third-person GTA orbit camera
      const dist = currentMode === 'heli' ? 16 : currentMode === 'car' ? 10.5 : 6.8;
      const heightOff = currentMode === 'heli' ? 5.2 : currentMode === 'car' ? 3.2 : 2.3;
      const camX = focusPos.x + Math.sin(yawRef.current) * Math.cos(pitchRef.current) * dist;
      const camZ = focusPos.z + Math.cos(yawRef.current) * Math.cos(pitchRef.current) * dist;
      const camY = Math.max(1.2, focusPos.y + heightOff + Math.sin(pitchRef.current) * dist * 0.45);

      camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.16);
      smoothCamTarget.lerp(new THREE.Vector3(focusPos.x, focusPos.y + 1.5, focusPos.z), 0.18);
      camera.lookAt(smoothCamTarget);

      renderer.render(sceneOrFallback(world), camera);

      // Update React HUD smoothly ~10 times/sec
      hudTimer += dt;
      if (hudTimer > 0.09) {
        hudTimer = 0;
        setPromptText(nextPrompt);
        setSpeedKmh(Math.round(Math.abs(carSpeedRef.current) * 4.2));
        setAltitudeM(Math.round(Math.max(0, world.heli.position.y - 0.25)));
        drawMinimap(minimapRef.current, world, focusPos);
      }
    };

    const sceneOrFallback = (w: BuiltWorld) => w.scene;
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', onResize);
      world.disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#1e4e8c] select-none">
      {/* Live 3D Golden-Hour GTA World Canvas */}
      <div ref={mountRef} className="w-full h-full cursor-crosshair" />

      {/* Top Left: Shameer & ZCloud Digitech Billionaire Tag */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-slate-950/70 backdrop-blur-md border border-amber-400/40 shadow-xl">
        <img
          src="/assets/portraits/shameer_neutral.jpg"
          alt="Shameer"
          className="w-11 h-11 rounded-xl object-cover object-top border border-amber-400/60"
        />
        <div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-cyan-300 font-bold">
            ZCloud Digitech · Founder
          </div>
          <div className="font-display text-sm font-bold text-white leading-tight">
            Shameer · <span className="text-amber-300 font-mono-num">₹1,840 Cr</span>
          </div>
        </div>
      </div>

      {/* Top Right: Quick Teleport & Controls Legend */}
      <div className="absolute top-4 right-4 z-20 flex flex-wrap justify-end gap-1.5 max-w-[340px]">
        <button
          onClick={() => teleportTo('hq')}
          className="px-3 py-1.5 rounded-lg bg-slate-950/75 hover:bg-slate-900 border border-white/15 text-[11px] font-semibold text-amber-200 backdrop-blur-md cursor-pointer"
        >
          ZCloud HQ
        </button>
        <button
          onClick={() => teleportTo('car')}
          className="px-3 py-1.5 rounded-lg bg-slate-950/75 hover:bg-slate-900 border border-white/15 text-[11px] font-semibold text-cyan-200 backdrop-blur-md flex items-center gap-1 cursor-pointer"
        >
          <Car className="w-3 h-3" /> Car
        </button>
        <button
          onClick={() => teleportTo('heli')}
          className="px-3 py-1.5 rounded-lg bg-slate-950/75 hover:bg-slate-900 border border-white/15 text-[11px] font-semibold text-purple-200 backdrop-blur-md flex items-center gap-1 cursor-pointer"
        >
          <Plane className="w-3 h-3" /> Chopper
        </button>
        <button
          onClick={() => teleportTo('marina')}
          className="px-3 py-1.5 rounded-lg bg-slate-950/75 hover:bg-slate-900 border border-white/15 text-[11px] font-semibold text-emerald-200 backdrop-blur-md cursor-pointer"
        >
          Marina Yacht
        </button>
        <div className="w-full text-right text-[10px] text-white/90 bg-slate-950/55 rounded-lg px-2.5 py-1 backdrop-blur-sm">
          <strong>WASD</strong> Move · <strong>Mouse Drag</strong> Look · <strong>Shift</strong> Sprint · <strong>F</strong> Drive/Fly · <strong>E</strong> Talk
        </div>
      </div>

      {/* Bottom Left: GTA-Style Circular Minimap Radar */}
      <div className="absolute bottom-5 left-5 z-20 flex items-end gap-3">
        <div className="relative w-32 h-32 rounded-full overflow-hidden border-2 border-amber-400/70 bg-slate-950/80 shadow-2xl">
          <canvas ref={minimapRef} width={128} height={128} className="w-full h-full" />
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-amber-300 flex items-center gap-0.5">
            <Compass className="w-2.5 h-2.5" /> N
          </div>
        </div>
      </div>

      {/* Bottom Right: Speedometer / Altitude HUD when Driving or Flying */}
      {mode === 'car' && (
        <div className="absolute bottom-5 right-5 z-20 px-5 py-3 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-cyan-400/50 text-right">
          <div className="text-[10px] uppercase tracking-widest text-cyan-300 font-bold">
            Obsidian GT
          </div>
          <div className="font-mono-num text-3xl font-bold text-white leading-none">
            {speedKmh} <span className="text-xs text-slate-400">KM/H</span>
          </div>
        </div>
      )}
      {mode === 'heli' && (
        <div className="absolute bottom-5 right-5 z-20 px-5 py-3 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-amber-400/50 text-right">
          <div className="text-[10px] uppercase tracking-widest text-amber-300 font-bold">
            ZCloud Chopper
          </div>
          <div className="font-mono-num text-3xl font-bold text-white leading-none">
            {altitudeM} <span className="text-xs text-slate-400">M ALT</span>
          </div>
        </div>
      )}

      {/* Center-Bottom Context Action Prompt */}
      {promptText && !activeNpc && (
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 px-5 py-2 rounded-full bg-slate-950/85 backdrop-blur-md border border-amber-400/60 text-xs sm:text-sm font-semibold text-amber-200 shadow-2xl whitespace-nowrap">
          {promptText}
        </div>
      )}

      {/* Live Tanglish NPC Conversation Drawer */}
      {activeNpc && (
        <div className="absolute right-5 bottom-5 z-30 w-[calc(100%-2.5rem)] max-w-md rounded-3xl bg-slate-950/92 backdrop-blur-xl border border-amber-400/40 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-3">
              <img
                src={NPCS[activeNpc.id].portrait}
                alt={activeNpc.name}
                className="w-11 h-11 rounded-xl object-cover object-top border border-amber-400/50"
              />
              <div>
                <div className="text-[10px] uppercase tracking-widest font-bold" style={{ color: activeNpc.color }}>
                  {activeNpc.role}
                </div>
                <div className="font-display text-sm font-bold text-white flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  {activeNpc.name}
                </div>
              </div>
            </div>
            <button onClick={closeNpcChat} className="p-1.5 rounded-lg bg-white/10 text-slate-300 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-2.5 max-h-56 overflow-y-auto">
            {chatLog.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'you' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm ${
                    m.sender === 'you'
                      ? 'bg-amber-400/20 border border-amber-400/40 text-amber-100'
                      : 'bg-slate-900 border border-white/10 text-slate-100'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {TANGLISH_NPC_LINES[activeNpc.id].replies.map((r) => (
              <button
                key={r.q}
                onClick={() => sendNpcMessage(r.q)}
                className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-cyan-500/20 border border-white/15 text-[11px] text-cyan-200 cursor-pointer"
              >
                {r.q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendNpcMessage(chatInput);
            }}
            className="p-3 border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Tanglish-la type pannunga..."
              className="flex-1 bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            />
            <button type="submit" className="p-2 rounded-xl bg-amber-400 text-slate-950 cursor-pointer">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function drawMinimap(
  canvas: HTMLCanvasElement | null,
  world: BuiltWorld,
  focus: THREE.Vector3
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = '#0c1f33';
  ctx.fillRect(0, 0, 128, 128);

  const scale = 0.72;
  const toMap = (wx: number, wz: number) => [
    64 + (wx - focus.x) * scale,
    64 + (wz - focus.z) * scale,
  ];

  // Main roads
  ctx.fillStyle = '#2d3748';
  const [rx] = toMap(0, 0);
  const [, rz] = toMap(0, 16);
  ctx.fillRect(rx - 5, 0, 10, 128);
  ctx.fillRect(0, rz - 4, 128, 8);

  // ZCloud HQ marker
  const [hqx, hqz] = toMap(0, -46);
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(hqx - 7, hqz - 6, 14, 12);

  // Car dot (cyan)
  const [cx, cz] = toMap(world.car.position.x, world.car.position.z);
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(cx, cz, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Heli dot (purple)
  const [hx, hz] = toMap(world.heli.position.x, world.heli.position.z);
  ctx.fillStyle = '#c084fc';
  ctx.beginPath();
  ctx.arc(hx, hz, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // NPCs
  world.npcs.forEach((n) => {
    const [nx, nz] = toMap(n.position.x, n.position.z);
    ctx.fillStyle = n.color;
    ctx.beginPath();
    ctx.arc(nx, nz, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Player center dot
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 4, 0, Math.PI * 2);
  ctx.fill();
}
