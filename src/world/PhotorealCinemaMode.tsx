import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Sparkles } from 'lucide-react';

interface WorldScene {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  timeTag: string;
  startSec: number;
  endSec: number;
  image: string;
  backdrop: string;
  zoomFrom: number;
  zoomTo: number;
  panX: number;
  accent: string;
}

const TOTAL_SEC = 30;

const WORLD_SCENES: WorldScene[] = [
  {
    id: 'hq',
    label: 'AI HQ',
    title: 'ZCLOUD DIGITECH',
    subtitle: 'Global AI Empire · 540+ Builders',
    timeTag: '09:30 AM',
    startSec: 0,
    endSec: 4,
    image: '/assets/lifestyle/shameer_hq_lobby.jpg',
    backdrop: '/assets/zcloud_hq_lobby.jpg',
    zoomFrom: 1.0,
    zoomTo: 1.09,
    panX: -1.2,
    accent: 'from-amber-400/25',
  },
  {
    id: 'penthouse',
    label: 'Penthouse',
    title: '88TH FLOOR PENTHOUSE',
    subtitle: 'Morning Coffee Over Virex Bay',
    timeTag: '07:00 AM',
    startSec: 4,
    endSec: 7.5,
    image: '/assets/lifestyle/shameer_penthouse_morning.jpg',
    backdrop: '/assets/founder_hq_hero.jpg',
    zoomFrom: 1.06,
    zoomTo: 1.0,
    panX: 1.4,
    accent: 'from-amber-500/20',
  },
  {
    id: 'flag',
    label: 'Flag & ◈',
    title: 'AUREON FLAG & CURRENCY',
    subtitle: '◈ 1,000 Aureon Credit · Sovereign Republic',
    timeTag: 'WORLD IDENTITY',
    startSec: 7.5,
    endSec: 11.5,
    image: '/assets/lifestyle/shameer_flag_currency.jpg',
    backdrop: '/assets/virex_bay_hero.jpg',
    zoomFrom: 1.02,
    zoomTo: 1.1,
    panX: -0.8,
    accent: 'from-purple-500/25',
  },
  {
    id: 'supercar',
    label: 'Supercar',
    title: 'SUPERCAR ARRIVAL',
    subtitle: 'ZCloud Tower · Private Portico',
    timeTag: '11:00 AM',
    startSec: 11.5,
    endSec: 15,
    image: '/assets/lifestyle/shameer_supercar_arrival.jpg',
    backdrop: '/assets/virex_bay_hero.jpg',
    zoomFrom: 1.0,
    zoomTo: 1.08,
    panX: 1.2,
    accent: 'from-cyan-400/20',
  },
  {
    id: 'pool',
    label: 'Infinity Pool',
    title: 'AMETHYST INFINITY POOL',
    subtitle: 'Skyline Views · Virex Bay',
    timeTag: '04:30 PM',
    startSec: 15,
    endSec: 19,
    image: '/assets/lifestyle/shameer_infinity_pool.jpg',
    backdrop: '/assets/virex_bay_hero.jpg',
    zoomFrom: 1.07,
    zoomTo: 1.0,
    panX: -1.4,
    accent: 'from-cyan-400/25',
  },
  {
    id: 'beach',
    label: 'Private Beach',
    title: 'PRIVATE COAST & YACHTS',
    subtitle: 'Golden Sunset · Sovereign Island',
    timeTag: '06:00 PM',
    startSec: 19,
    endSec: 22.8,
    image: '/assets/lifestyle/shameer_private_beach.jpg',
    backdrop: '/assets/virex_bay_hero.jpg',
    zoomFrom: 1.0,
    zoomTo: 1.09,
    panX: 1.3,
    accent: 'from-amber-400/25',
  },
  {
    id: 'club',
    label: 'Rooftop Club',
    title: 'VIP ROOFTOP CLUB',
    subtitle: 'Midnight Celebration · Aureon Elite',
    timeTag: '10:30 PM',
    startSec: 22.8,
    endSec: 26.4,
    image: '/assets/lifestyle/shameer_rooftop_club.jpg',
    backdrop: '/assets/virex_bay_hero.jpg',
    zoomFrom: 1.06,
    zoomTo: 1.0,
    panX: -1.1,
    accent: 'from-purple-500/30',
  },
  {
    id: 'jet',
    label: 'Private Jet',
    title: '40,000 FT · SHAMEERVERSE',
    subtitle: 'Global Expansion · Own World. Own Legacy.',
    timeTag: 'GLOBAL FLIGHT',
    startSec: 26.4,
    endSec: 30,
    image: '/assets/lifestyle/shameer_private_jet.jpg',
    backdrop: '/assets/zcloud_private_jet.jpg',
    zoomFrom: 1.0,
    zoomTo: 1.08,
    panX: 1.1,
    accent: 'from-amber-500/25',
  },
];

interface PhotorealCinemaModeProps {
  aspectMode: '16:9' | '9:16';
  hudHidden: boolean;
}

/**
 * Photoreal SHAMEERVERSE World:
 * True real-life cinema experience starring Shameer across all 8 locations of his
 * Sovereign Republic of Aureon (AI HQ, Penthouse, Flag & Currency, Supercar,
 * Infinity Pool, Private Beach, Rooftop Club, and Private Jet).
 */
export function PhotorealCinemaMode({ aspectMode, hudHidden }: PhotorealCinemaModeProps) {
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.06;
        return next >= TOTAL_SEC ? 0 : next;
      });
    }, 60);
    return () => clearInterval(t);
  }, [playing]);

  const activeScene =
    WORLD_SCENES.find((s) => elapsed >= s.startSec && elapsed < s.endSec) ?? WORLD_SCENES[0];
  const localT = (elapsed - activeScene.startSec) / (activeScene.endSec - activeScene.startSec);
  const scale = activeScene.zoomFrom + (activeScene.zoomTo - activeScene.zoomFrom) * localT;
  const shiftX = activeScene.panX * localT;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setParallax({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    });
  };

  const jumpToScene = (scene: WorldScene) => {
    setElapsed(scene.startSec + 0.05);
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      className={`relative overflow-hidden bg-[#04060c] flex items-center justify-center transition-all duration-500 ${
        aspectMode === '9:16'
          ? 'h-full aspect-[9/16] max-w-full border-x border-amber-400/30 shadow-[0_0_90px_rgba(0,0,0,0.95)]'
          : 'w-full h-full'
      }`}
    >
      {/* Full-bleed atmospheric backdrop (fills wide 16:9 margins seamlessly with depth blur) */}
      <div
        className="absolute inset-[-10%] bg-cover bg-center scale-110 blur-2xl opacity-45 transition-all duration-700"
        style={{
          backgroundImage: `url('${activeScene.backdrop}')`,
          transform: `translate(${parallax.x * -1.2}%, ${parallax.y * -0.8}%) scale(1.14)`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#04060b] via-[#04060b]/25 to-[#04060b]/70 pointer-events-none" />
      <div
        className={`absolute inset-0 bg-gradient-to-tr ${activeScene.accent} via-transparent to-cyan-500/10 pointer-events-none transition-all duration-700`}
      />

      {/* Main Real-Life Cinema Shot (Full vertical focus in 9:16, IMAX hero frame in 16:9) */}
      {aspectMode === '9:16' ? (
        <div className="absolute inset-0 overflow-hidden">
          <img
            key={activeScene.id}
            src={activeScene.image}
            alt={activeScene.title}
            className="w-full h-full object-cover object-center transition-transform duration-150 ease-linear"
            style={{
              transform: `translate(${shiftX + parallax.x * -1.2}%, ${parallax.y * -0.8}%) scale(${scale})`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05070c]/90 via-transparent to-[#05070c]/45 pointer-events-none" />
        </div>
      ) : (
        <div className="relative z-10 w-full h-full flex items-center justify-center px-6 pt-16 pb-28">
          <div
            className="relative h-full max-h-[680px] aspect-[410/435] rounded-3xl overflow-hidden border border-amber-400/40 shadow-[0_30px_100px_rgba(0,0,0,0.85),0_0_50px_rgba(168,85,247,0.18)]"
            style={{
              transform: `perspective(1200px) rotateY(${parallax.x * 3}deg) rotateX(${parallax.y * -2.2}deg)`,
              transition: 'transform 160ms ease-out',
            }}
          >
            <img
              key={activeScene.id}
              src={activeScene.image}
              alt={activeScene.title}
              className="w-full h-full object-cover object-center"
              style={{
                transform: `translate(${shiftX}%, 0%) scale(${scale})`,
                transition: 'transform 150ms linear',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#05070c]/85 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-amber-400/40 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase text-amber-200">
              <Sparkles className="w-3 h-3" />
              {activeScene.timeTag}
            </div>
          </div>

          {/* Floating Cinema Title Panel (Right side on 16:9 widescreen) */}
          <div className="hidden lg:flex flex-col justify-center pl-10 max-w-md space-y-3">
            <div className="text-[11px] font-semibold tracking-[0.28em] uppercase text-cyan-300">
              What If… · Sovereign Republic of Aureon
            </div>
            <h2 className="font-luxury text-4xl xl:text-5xl font-bold tracking-wider text-gold-gradient leading-tight">
              {activeScene.title}
            </h2>
            <p className="text-sm text-slate-300 tracking-wide">
              {activeScene.subtitle}
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-widest text-amber-200">
                Real Cinema World
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-widest text-cyan-200">
                Zero Dialogue · Song Ready
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Title Overlay for 9:16 Reel or smaller screens */}
      {(aspectMode === '9:16' || true) && (
        <div
          className={`pointer-events-none absolute left-4 right-4 z-20 text-center ${
            aspectMode === '9:16' ? 'bottom-[138px]' : 'bottom-[110px] lg:hidden'
          }`}
        >
          <div className="inline-block px-4 py-2 rounded-2xl bg-black/50 backdrop-blur-md border border-amber-400/30">
            <div className="text-[9px] font-bold tracking-[0.24em] uppercase text-cyan-300">
              {activeScene.timeTag}
            </div>
            <div className="font-luxury text-base sm:text-lg font-bold tracking-[0.14em] text-gold-gradient">
              {activeScene.title}
            </div>
            <div className="text-[10px] text-slate-200 tracking-[0.12em] uppercase mt-0.5">
              {activeScene.subtitle}
            </div>
          </div>
        </div>
      )}

      {/* Interactive 8-Location World Dock + 30s Timeline (hidden with 'H' key) */}
      {!hudHidden && (
        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 max-w-[96vw]">
          {/* Location Switcher Pills */}
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#070b14]/82 backdrop-blur-xl border border-white/12 overflow-x-auto max-w-[94vw]">
            {WORLD_SCENES.map((s) => {
              const isActive = s.id === activeScene.id;
              return (
                <button
                  key={s.id}
                  onClick={() => jumpToScene(s)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-400/30 to-purple-500/30 text-amber-200 border border-amber-400/50 shadow-[0_0_16px_rgba(245,158,11,0.2)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          {/* 30s Play/Pause Progress Bar */}
          <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#070b14]/82 backdrop-blur-xl border border-amber-400/35">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="p-0.5 text-amber-200 hover:text-white cursor-pointer"
              title={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            </button>
            <div className="w-40 sm:w-56 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-purple-400 to-cyan-400"
                style={{ width: `${(elapsed / TOTAL_SEC) * 100}%` }}
              />
            </div>
            <span className="font-mono-num text-[10px] text-amber-200 whitespace-nowrap">
              {Math.floor(elapsed)}s / {TOTAL_SEC}s
            </span>
            <button
              onClick={() => setElapsed(0)}
              className="p-0.5 text-slate-300 hover:text-white cursor-pointer"
              title="Restart 30s Reel"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
