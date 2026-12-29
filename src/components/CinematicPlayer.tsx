import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  MapPin,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { EPISODE_META, EPISODE_SCENES, SHAMEER_PROFILE } from '../data/shameerEpisode';
import { NPCS } from '../data/npcs';
import type { ShameerExpression } from '../types/game';

const EXPR_PORTRAITS: Record<ShameerExpression, string> = {
  neutral: '/assets/portraits/shameer_neutral.jpg',
  smile: '/assets/portraits/shameer_smile.jpg',
  focused: '/assets/portraits/shameer_focused.jpg',
  speaking: '/assets/portraits/shameer_speaking.jpg',
};

export function CinematicPlayer() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [lineIdx, setLineIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [aspectMode, setAspectMode] = useState<'16:9' | '9:16'>('16:9');
  const [cleanRecMode, setCleanRecMode] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [progress, setProgress] = useState(0);

  const safeSceneIdx = Math.min(Math.max(0, sceneIdx), EPISODE_SCENES.length - 1);
  const scene = EPISODE_SCENES[safeSceneIdx];
  const safeLineIdx = Math.min(Math.max(0, lineIdx), scene.lines.length - 1);
  const line = scene.lines[safeLineIdx];
  const npc = line.npcId ? NPCS[line.npcId] : null;
  const isShameerSpeaking = line.speaker === 'SHAMEER';
  const isNarrator = line.speaker === 'NARRATOR';

  const goNextLine = () => {
    setProgress(0);
    if (safeLineIdx < scene.lines.length - 1) {
      setLineIdx(safeLineIdx + 1);
    } else if (safeSceneIdx < EPISODE_SCENES.length - 1) {
      setSceneIdx(safeSceneIdx + 1);
      setLineIdx(0);
    } else {
      setPlaying(false);
      setProgress(100);
    }
  };

  const goPrevLine = () => {
    setProgress(0);
    if (safeLineIdx > 0) {
      setLineIdx(safeLineIdx - 1);
    } else if (safeSceneIdx > 0) {
      const prevScene = EPISODE_SCENES[safeSceneIdx - 1];
      setSceneIdx(safeSceneIdx - 1);
      setLineIdx(prevScene.lines.length - 1);
    }
  };

  const jumpToScene = (idx: number) => {
    setSceneIdx(idx);
    setLineIdx(0);
    setProgress(0);
  };

  const handleRestart = () => {
    setSceneIdx(0);
    setLineIdx(0);
    setProgress(0);
    setPlaying(true);
  };

  // Auto-advance timer: clean interval that ONLY updates progress
  useEffect(() => {
    if (!playing) return;
    const tickMs = 80;
    const timer = setInterval(() => {
      setProgress((prev) => Math.min(100, prev + (tickMs / line.durationMs) * 100));
    }, tickMs);
    return () => clearInterval(timer);
  }, [playing, safeSceneIdx, safeLineIdx, line.durationMs]);

  // Safely advance to next line/scene OUTSIDE the state updater
  useEffect(() => {
    if (playing && progress >= 100) {
      goNextLine();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, playing]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  return (
    <div className="max-w-[1500px] mx-auto px-3 sm:px-6 py-4 space-y-4">
      {/* Top Toolbar (Hidden in Clean Recording Mode except Exit Button) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-amber-300 font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            {EPISODE_META.seriesName} · {EPISODE_META.episodeCode}
          </div>
          <h1 className="font-display text-lg sm:text-2xl font-bold text-white leading-tight">
            {EPISODE_META.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Aspect Ratio Switch */}
          <div className="flex items-center rounded-xl bg-slate-900/90 border border-white/10 p-1">
            <button
              onClick={() => setAspectMode('16:9')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                aspectMode === '16:9'
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              16:9 Cinema
            </button>
            <button
              onClick={() => setAspectMode('9:16')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                aspectMode === '9:16'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              9:16 Reel
            </button>
          </div>

          {/* Clean Screen-Record Toggle */}
          <button
            onClick={() => setCleanRecMode((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer border transition-all ${
              cleanRecMode
                ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                : 'glass-panel text-slate-200 hover:text-white'
            }`}
            title="Hide chrome for clean screen recording"
          >
            {cleanRecMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {cleanRecMode ? 'Recording View ON' : 'Clean Rec View'}
          </button>
        </div>
      </div>

      {/* Main Photorealistic Cinema Stage */}
      <div className="flex justify-center">
        <div
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setParallax({ x: 0, y: 0 })}
          className={`relative overflow-hidden rounded-3xl border border-amber-400/25 shadow-[0_30px_90px_-25px_rgba(0,0,0,0.95)] bg-[#07090f] select-none transition-all duration-500 ${
            aspectMode === '9:16'
              ? 'w-full max-w-[410px] aspect-[9/16]'
              : 'w-full aspect-[16/9] min-h-[420px] max-h-[70vh]'
          }`}
        >
          {/* Background Photorealistic 3D Scene Plate with Smooth Depth Parallax */}
          <div
            key={scene.id}
            className="absolute inset-[-4%] bg-cover bg-center transition-transform duration-700 ease-out"
            style={{
              backgroundImage: `url('${scene.backgroundImage}')`,
              transform: `translate(${parallax.x * -12}px, ${parallax.y * -8}px) scale(1.06)`,
            }}
          />

          {/* Cinematic Mood Lighting & Vignette */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 35%, ${scene.ambientGlow}, transparent 60%)`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05070c] via-[#05070c]/30 to-[#05070c]/65 pointer-events-none" />

          {/* Top Scene HUD: Time · Location · Live Metric */}
          <div className="relative z-10 flex items-start justify-between gap-2 p-4 sm:p-5">
            <div className="space-y-1.5 max-w-[75%]">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[10px] sm:text-xs font-mono-num text-amber-300 font-semibold">
                <Clock className="w-3 h-3" />
                <span>{scene.timeOfDay}</span>
                <span className="text-slate-500">·</span>
                <span className="text-cyan-300">SCENE {scene.number}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-200 font-medium drop-shadow">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{scene.location}</span>
              </div>
              {aspectMode === '16:9' && (
                <div className="inline-block px-2.5 py-1 rounded-lg bg-purple-950/55 border border-purple-400/30 backdrop-blur-sm text-[11px] text-purple-100">
                  <strong>Now:</strong> {scene.actionNow}
                </div>
              )}
            </div>

            <div className="text-right px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md border border-amber-400/30 shrink-0">
              <div className="text-[9px] uppercase tracking-widest text-amber-300/90 font-semibold">
                {scene.metricLabel}
              </div>
              <div className="font-mono-num text-xs sm:text-base font-bold text-white">
                {scene.metricValue}
              </div>
            </div>
          </div>

          {/* Floating Character Presence (with Opposite Parallax Depth) */}
          <div
            className={`absolute z-10 flex items-end justify-between pointer-events-none transition-transform duration-500 ease-out ${
              aspectMode === '9:16'
                ? 'left-4 right-4 bottom-[200px]'
                : 'left-6 right-6 bottom-[148px] sm:bottom-[155px]'
            }`}
            style={{
              transform: `translate(${parallax.x * 8}px, ${parallax.y * 5}px)`,
            }}
          >
            {/* Shameer Live 3D Avatar */}
            <div
              className={`flex items-end gap-3 transition-all duration-300 ${
                isShameerSpeaking ? 'opacity-100 scale-100' : isNarrator ? 'opacity-90 scale-95' : 'opacity-65 scale-90'
              }`}
            >
              <div
                className={`rounded-2xl overflow-hidden border-2 shadow-2xl bg-[#0e1118] ${
                  aspectMode === '9:16' ? 'w-20 h-28' : 'w-20 h-24 sm:w-28 sm:h-36'
                } ${isShameerSpeaking ? 'border-amber-400 shadow-[0_0_28px_rgba(212,175,55,0.45)]' : 'border-white/20'}`}
              >
                <img
                  src={
                    isShameerSpeaking
                      ? EXPR_PORTRAITS[line.shameerExpression]
                      : scene.shameerOutfit
                  }
                  alt="Shameer"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            {/* NPC Portrait (only when talking to an NPC) */}
            {npc && (
              <div className="transition-all duration-300 scale-100 opacity-100">
                <div
                  className={`rounded-2xl overflow-hidden border-2 shadow-2xl bg-[#0e1118] ${
                    aspectMode === '9:16' ? 'w-20 h-28' : 'w-20 h-24 sm:w-28 sm:h-36'
                  }`}
                  style={{
                    borderColor: npc.accentColor,
                    boxShadow: `0 0 28px ${npc.accentColor}55`,
                  }}
                >
                  <img
                    src={npc.portrait}
                    alt={npc.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Cinematic Tanglish Subtitle / Dialogue Plate */}
          <div className="absolute bottom-0 left-0 right-0 z-20 p-4 sm:p-6">
            <div className="rounded-2xl bg-[#070a12]/88 backdrop-blur-xl border border-white/15 p-4 sm:p-5 space-y-2 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-widest uppercase ${
                      isShameerSpeaking
                        ? 'bg-amber-400 text-slate-950'
                        : isNarrator
                        ? 'bg-purple-500/30 text-purple-200 border border-purple-400/40'
                        : 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                    }`}
                  >
                    {line.speaker}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-slate-400 truncate">
                    {line.speakerRole}
                  </span>
                </div>
                <span className="text-[10px] font-mono-num text-slate-500">
                  {lineIdx + 1}/{scene.lines.length}
                </span>
              </div>

              <p
                className={`text-white font-display font-medium leading-snug ${
                  aspectMode === '9:16' ? 'text-sm' : 'text-sm sm:text-lg'
                }`}
              >
                &ldquo;{line.text}&rdquo;
              </p>

              {/* Smooth subtitle progress bar */}
              <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden pt-0">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-400 transition-all duration-100"
                  style={{ width: `${Math.min(100, progress)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transport & Scene Scrubber (Hidden when Clean Rec View is active) */}
      {!cleanRecMode && (
        <div className="space-y-3">
          {/* Controls */}
          <div className="glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={handleRestart}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                title="Restart Episode"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={goPrevLine}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 cursor-pointer"
                title="Previous line"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPlaying((p) => !p)}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 text-slate-950 font-display font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer hover:brightness-110"
              >
                {playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                {playing ? 'Pause' : 'Play Episode'}
              </button>
              <button
                onClick={goNextLine}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 cursor-pointer"
                title="Next line"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-400 hidden md:block">
              <strong className="text-white">{SHAMEER_PROFILE.company}</strong> ·{' '}
              {SHAMEER_PROFILE.netWorthLabel} · {SHAMEER_PROFILE.teamSizeLabel}
            </div>
          </div>

          {/* 7-Scene Chapter Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {EPISODE_SCENES.map((s, idx) => {
              const active = idx === sceneIdx;
              return (
                <button
                  key={s.id}
                  onClick={() => jumpToScene(idx)}
                  className={`rounded-xl overflow-hidden text-left border transition-all cursor-pointer group ${
                    active
                      ? 'glass-gold ring-2 ring-amber-400/50'
                      : 'glass-panel hover:border-white/25 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="relative h-14 overflow-hidden bg-slate-900">
                    <img
                      src={s.backgroundImage}
                      alt={s.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07090f] via-transparent to-transparent" />
                    <span className="absolute bottom-1 left-2 text-[9px] font-mono-num font-bold text-amber-300">
                      {s.timeOfDay}
                    </span>
                  </div>
                  <div className="p-2">
                    <div className="text-[10px] font-bold text-white truncate">
                      {s.number}. {s.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
