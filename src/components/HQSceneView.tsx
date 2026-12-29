import { ArrowRight, Briefcase, CheckCircle2, Clock, Crown, Shield, Sparkles, Users } from 'lucide-react';
import type { GameState, GameView } from '../types/game';
import { formatINR, getFounderTier } from '../engine/format';
import { computeDailySummary, getMissionProgress } from '../engine/simulation';

interface HQSceneViewProps {
  state: GameState;
  onNavigate: (view: GameView) => void;
  onClaimMission: (missionId: string) => void;
}

export function HQSceneView({ state, onNavigate, onClaimMission }: HQSceneViewProps) {
  const tier = getFounderTier(state.cumulativeEarnings);
  const summary = computeDailySummary(state);

  const claimableMissions = state.missions.filter(
    (m) => !m.claimed && getMissionProgress(state, m.id) >= m.targetValue
  );
  const activeMissions = state.missions.filter((m) => !m.claimed).slice(0, 3);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-6">
      {/* Cinematic Interactive Penthouse HQ Stage */}
      <div className="relative rounded-3xl overflow-hidden border border-amber-400/25 shadow-[0_25px_70px_-20px_rgba(0,0,0,0.9)] min-h-[380px] sm:min-h-[460px] flex items-end">
        <img
          src="/assets/founder_hq_hero.jpg"
          alt="Shameer's Penthouse HQ — Virex Bay"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090f] via-[#07090f]/45 to-[#07090f]/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090f]/80 via-transparent to-[#07090f]/60" />

        {/* Interactive Spatial Hotspots */}
        <button
          onClick={() => onNavigate('businesses')}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-300/60 backdrop-blur-md text-xs font-semibold text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.45)] absolute left-[46%] top-[44%] transition-transform hover:scale-105 cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-cyan-300 animate-ping" />
          Holographic Deal Desk ({state.opportunities.length})
        </button>

        <button
          onClick={() => onNavigate('character')}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/25 hover:bg-purple-500/40 border border-purple-300/60 backdrop-blur-md text-xs font-semibold text-purple-100 shadow-[0_0_24px_rgba(168,85,247,0.45)] absolute right-[13%] top-[42%] transition-transform hover:scale-105 cursor-pointer"
        >
          <Sparkles className="w-3 h-3" />
          Amethyst Identity Vault
        </button>

        <button
          onClick={() => onNavigate('npcs')}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/25 hover:bg-amber-500/40 border border-amber-300/60 backdrop-blur-md text-xs font-semibold text-amber-100 shadow-[0_0_24px_rgba(212,175,55,0.45)] absolute right-[16%] bottom-[26%] transition-transform hover:scale-105 cursor-pointer"
        >
          <Users className="w-3 h-3" />
          Executive Lounge
        </button>

        {/* Bottom Overlay: Shameer Live Avatar + Executive Brief */}
        <div className="relative z-10 w-full p-5 sm:p-7 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-5">
          <div className="flex items-end gap-4">
            <div className="w-20 h-28 sm:w-28 sm:h-36 rounded-2xl overflow-hidden border-2 border-amber-400/50 shadow-2xl bg-[#0e1118] shrink-0">
              <img
                src={tier.portrait}
                alt={`Shameer ${tier.label}`}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[10px] uppercase tracking-widest text-amber-200 font-semibold">
                <Crown className="w-3 h-3" />
                Tier {tier.tier} · {tier.label}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                Virex Bay Penthouse HQ
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md">
                Day {state.day} executive command deck. Direct your ventures, close active
                contracts, and scale toward <strong className="text-amber-300">₹1,00,00,000</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate('businesses')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 hover:brightness-110 transition-all cursor-pointer"
            >
              <Briefcase className="w-4 h-4" />
              Open Deal Desk
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('ledger')}
              className="px-4 py-2.5 rounded-xl glass-panel text-slate-100 text-xs sm:text-sm font-medium hover:border-amber-400/40 transition-all cursor-pointer"
            >
              View P&amp;L Ledger
            </button>
          </div>
        </div>
      </div>

      {/* Executive Grid */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Left: Active Projects in Delivery */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Active Client Deliveries</h2>
              <p className="text-xs text-slate-400">
                Projects currently in execution across your businesses
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-mono-num">
              {state.activeProjects.length} Active
            </span>
          </div>

          {state.activeProjects.length === 0 ? (
            <div className="rounded-xl bg-slate-900/60 border border-dashed border-white/15 p-6 text-center space-y-3">
              <Clock className="w-7 h-7 text-slate-500 mx-auto" />
              <p className="text-sm text-slate-300">No projects currently in execution.</p>
              <p className="text-xs text-slate-500">
                Launch a business and accept a client opportunity to start earning revenue.
              </p>
              <button
                onClick={() => onNavigate('businesses')}
                className="px-4 py-2 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 text-xs font-semibold cursor-pointer"
              >
                Browse Client Deals
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {state.activeProjects.map((p) => {
                const pct = Math.round(((p.totalDays - p.daysRemaining) / p.totalDays) * 100);
                return (
                  <div
                    key={p.id}
                    className="rounded-xl bg-slate-900/75 border border-white/10 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-white">{p.serviceName}</div>
                        <div className="text-xs text-slate-400">{p.clientCompany} · {p.clientName}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono-num text-sm font-bold text-emerald-400">
                          +{formatINR(p.quotedPrice)}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center justify-end gap-1">
                          <Shield className="w-3 h-3 text-cyan-400" />
                          {Math.round(p.successProbability * 100)}% success
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-400 font-mono-num">
                        <span>Delivery Progress</span>
                        <span>{p.daysRemaining} day(s) remaining</span>
                      </div>
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 to-purple-400 transition-all duration-300"
                          style={{ width: `${Math.max(8, pct)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Cashflow Strip */}
          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/10">
            <div className="rounded-xl bg-slate-900/60 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Daily Inflow</div>
              <div className="font-mono-num text-sm font-semibold text-emerald-400 mt-0.5">
                +{formatINR(summary.totalDailyInflow, true)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/60 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Daily Outflow</div>
              <div className="font-mono-num text-sm font-semibold text-rose-400 mt-0.5">
                -{formatINR(summary.totalDailyOutflow, true)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/60 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Empire Prestige</div>
              <div className="font-mono-num text-sm font-semibold text-amber-300 mt-0.5">
                {state.prestige} / 1000
              </div>
            </div>
          </div>
        </div>

        {/* Right: Priority Missions */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Founder Missions</h2>
              <p className="text-xs text-slate-400">Complete objectives to earn capital boosts</p>
            </div>
            {claimableMissions.length > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-200 text-xs font-semibold animate-pulse">
                {claimableMissions.length} Ready
              </span>
            )}
          </div>

          <div className="space-y-3">
            {activeMissions.map((m) => {
              const current = getMissionProgress(state, m.id);
              const pct = Math.min(100, Math.round((current / m.targetValue) * 100));
              const done = current >= m.targetValue;
              return (
                <div
                  key={m.id}
                  className={`rounded-xl p-3.5 border space-y-2 transition-all ${
                    done
                      ? 'bg-amber-950/30 border-amber-400/50'
                      : 'bg-slate-900/70 border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-white">{m.title}</div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{m.description}</p>
                    </div>
                    <span className="text-xs font-mono-num font-bold text-amber-300 shrink-0">
                      +{formatINR(m.rewardCash, true)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-cyan-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {done ? (
                      <button
                        onClick={() => onClaimMission(m.id)}
                        className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-bold flex items-center gap-1 cursor-pointer hover:brightness-110"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Claim
                      </button>
                    ) : (
                      <span className="text-[11px] font-mono-num text-slate-400">{pct}%</span>
                    )}
                  </div>
                </div>
              );
            })}
            {activeMissions.length === 0 && (
              <div className="text-center py-6 text-sm text-amber-300 font-semibold">
                All founder missions completed! You rule SHAMEERVERSE.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
