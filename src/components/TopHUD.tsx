import {
  Briefcase,
  Building2,
  Crown,
  FastForward,
  Globe2,
  LayoutDashboard,
  Pause,
  Play,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import type { GameState, GameView, SimSpeed } from '../types/game';
import { ONE_CRORE } from '../types/game';
import { formatINR, getFounderTier } from '../engine/format';
import { computeDailySummary } from '../engine/simulation';
import { AureonFlag } from './AureonFlag';

interface TopHUDProps {
  state: GameState;
  activeView: GameView;
  onChangeView: (view: GameView) => void;
  onChangeSpeed: (speed: SimSpeed) => void;
  onAdvanceDay: () => void;
}

const NAV_ITEMS: { id: GameView; label: string; icon: typeof Globe2 }[] = [
  { id: 'world', label: '3D World', icon: Globe2 },
  { id: 'hq', label: 'HQ', icon: Crown },
  { id: 'businesses', label: 'Ventures', icon: Briefcase },
  { id: 'properties', label: 'Assets', icon: Building2 },
  { id: 'npcs', label: 'Council', icon: Users },
  { id: 'character', label: 'Shameer', icon: UserCheck },
  { id: 'ledger', label: 'Ledger', icon: LayoutDashboard },
];

const SPEEDS: { value: SimSpeed; label: string }[] = [
  { value: 0, label: 'Pause' },
  { value: 1, label: '1x' },
  { value: 2, label: '2x' },
  { value: 5, label: '5x' },
];

export function TopHUD({
  state,
  activeView,
  onChangeView,
  onChangeSpeed,
  onAdvanceDay,
}: TopHUDProps) {
  const tier = getFounderTier(state.cumulativeEarnings);
  const summary = computeDailySummary(state);
  const progressPct = Math.min(100, (state.cumulativeEarnings / ONE_CRORE) * 100);
  const availableOpps = state.opportunities.length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#07090f]/88 backdrop-blur-xl">
      {/* Main Telemetry Row */}
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2.5">
        {/* Brand */}
        <button
          onClick={() => onChangeView('world')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <AureonFlag className="w-8 h-5" />
          <div className="text-left hidden sm:block">
            <div className="font-luxury text-sm font-bold tracking-[0.18em] text-gold-gradient leading-none">
              SHAMEERVERSE
            </div>
            <div className="text-[10px] text-slate-400 tracking-wider uppercase mt-0.5">
              Day {state.day} · {tier.label}
            </div>
          </div>
        </button>

        {/* Financial Metrics Strip */}
        <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar">
          <div className="px-2.5 py-1 rounded-lg bg-slate-900/80 border border-white/10 shrink-0">
            <div className="text-[9px] uppercase tracking-widest text-slate-400">Cash</div>
            <div className="font-mono-num text-xs sm:text-sm font-semibold text-white">
              {formatINR(state.cashBalance, state.cashBalance >= 100_000)}
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-lg bg-amber-950/35 border border-amber-400/25 shrink-0 min-w-[140px]">
            <div className="flex items-center justify-between text-[9px] uppercase tracking-widest text-amber-300/90">
              <span>₹1 Cr Goal</span>
              <span className="font-mono-num">{progressPct.toFixed(1)}%</span>
            </div>
            <div className="font-mono-num text-xs sm:text-sm font-bold text-amber-200 leading-tight">
              {formatINR(state.cumulativeEarnings, true)}
            </div>
            <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-400 transition-all duration-500"
                style={{ width: `${Math.max(1.5, progressPct)}%` }}
              />
            </div>
          </div>

          <div className="hidden md:block px-2.5 py-1 rounded-lg bg-slate-900/80 border border-white/10 shrink-0">
            <div className="text-[9px] uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <TrendingUp className="w-2.5 h-2.5" /> Net / Day
            </div>
            <div
              className={`font-mono-num text-xs sm:text-sm font-semibold ${
                summary.netDaily >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {summary.netDaily >= 0 ? '+' : ''}
              {formatINR(summary.netDaily, true)}
            </div>
          </div>
        </div>

        {/* Simulation Clock Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center rounded-lg bg-slate-900/90 border border-white/10 p-0.5">
            {SPEEDS.map((s) => {
              const active = state.speed === s.value;
              return (
                <button
                  key={s.value}
                  onClick={() => onChangeSpeed(s.value)}
                  title={`Simulation speed: ${s.label}`}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono-num font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                    active
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {s.value === 0 ? (
                    <Pause className="w-3 h-3" />
                  ) : s.value === 1 ? (
                    <Play className="w-3 h-3" />
                  ) : null}
                  {s.value > 0 && <span>{s.label}</span>}
                </button>
              );
            })}
          </div>
          <button
            onClick={onAdvanceDay}
            title="Advance 1 simulated day immediately"
            className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-cyan-200 text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer"
          >
            <FastForward className="w-3 h-3" />
            <span className="hidden sm:inline">+1 Day</span>
          </button>
          <button
            onClick={() => onChangeView('character')}
            className="w-8 h-8 rounded-full overflow-hidden border-2 border-purple-400/60 hover:border-amber-400 transition-colors cursor-pointer shrink-0"
            title={`Shameer — ${tier.label}`}
          >
            <img
              src="/assets/portraits/shameer_neutral.jpg"
              alt="Shameer"
              className="w-full h-full object-cover object-top"
            />
          </button>
        </div>
      </div>

      {/* Navigation Tabs Row */}
      <nav className="max-w-[1600px] mx-auto px-2 sm:px-5 flex items-center gap-1 overflow-x-auto pb-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-white/10 text-amber-200 border border-amber-400/35 shadow-[0_0_16px_rgba(212,175,55,0.14)]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {item.id === 'businesses' && availableOpps > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono-num">
                  {availableOpps}
                </span>
              )}
              {item.id === 'hq' && state.activeProjects.length > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              )}
            </button>
          );
        })}
        {/* Subtle day progress bar along the bottom edge */}
        <div className="ml-auto hidden lg:flex items-center gap-2 text-[10px] text-slate-500 font-mono-num pl-4">
          <span>DAY {state.day}</span>
          <div className="w-20 h-1 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-400/80 transition-all duration-150"
              style={{ width: `${Math.min(100, Math.round(state.dayProgress * 100))}%` }}
            />
          </div>
        </div>
      </nav>
    </header>
  );
}
