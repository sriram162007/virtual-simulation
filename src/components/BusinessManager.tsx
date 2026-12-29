import { useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  Handshake,
  Plus,
  RefreshCw,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import type { BusinessId, ClientOpportunity, GameState } from '../types/game';
import { BUSINESS_CATALOG } from '../data/world';
import { formatINR } from '../engine/format';
import { DealNegotiationModal } from './DealNegotiationModal';

interface BusinessManagerProps {
  state: GameState;
  onLaunchBusiness: (id: BusinessId) => void;
  onHireStaff: (id: BusinessId) => void;
  onUpgradeBusiness: (id: BusinessId) => void;
  onRefreshLead: () => void;
  onCommitDeal: (params: {
    opportunity: ClientOpportunity;
    serviceName: string;
    quotedPrice: number;
    deliveryCost: number;
    effortDays: number;
    successProbability: number;
  }) => void;
}

export function BusinessManager({
  state,
  onLaunchBusiness,
  onHireStaff,
  onUpgradeBusiness,
  onRefreshLead,
  onCommitDeal,
}: BusinessManagerProps) {
  const [activeDeal, setActiveDeal] = useState<ClientOpportunity | null>(null);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-cyan-300 font-semibold">
            Empire Operations · 7 Sectors
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
            Ventures &amp; Client Deal Desk
          </h1>
        </div>
        <button
          onClick={onRefreshLead}
          disabled={state.energy < 15}
          className="px-4 py-2 rounded-xl glass-gold text-xs font-semibold text-amber-200 flex items-center gap-2 hover:brightness-110 disabled:opacity-40 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Prospect New Lead (-15 Energy)
        </button>
      </div>

      {/* Live Client Pipeline (Opportunities) */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Handshake className="w-5 h-5 text-cyan-400" />
              Live Client Pipeline
            </h2>
            <p className="text-xs text-slate-400">
              Select a lead to diagnose their problem, set pricing, invest capital, and execute.
            </p>
          </div>
          <span className="text-xs font-mono-num text-cyan-300">
            Energy: {Math.round(state.energy)}/100
          </span>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {state.opportunities.map((opp) => {
            const def = BUSINESS_CATALOG.find((b) => b.id === opp.businessId)!;
            const owned = Boolean(state.businesses[opp.businessId]);
            return (
              <div
                key={opp.id}
                className="rounded-xl bg-slate-900/75 border border-white/10 hover:border-cyan-400/40 p-4 flex flex-col justify-between gap-3 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      {def.name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        opp.urgency === 'Enterprise'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                          : opp.urgency === 'Urgent'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                          : 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/25'
                      }`}
                    >
                      {opp.urgency}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{opp.clientCompany}</h3>
                    <p className="text-[11px] text-slate-400">{opp.clientName} · Expires in {opp.expiresInDays}d</p>
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    &ldquo;{opp.problemSummary}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <div>
                    <div className="text-[10px] text-slate-400">Est. Deal Size</div>
                    <div className="font-mono-num text-sm font-bold text-amber-300">
                      {formatINR(opp.budgetHint, true)}
                    </div>
                  </div>
                  {owned ? (
                    <button
                      onClick={() => setActiveDeal(opp)}
                      className="px-3.5 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      Negotiate
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-[10px] text-amber-300/90 font-medium">
                      Launch venture first
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {state.opportunities.length === 0 && (
            <div className="col-span-full text-center py-6 text-sm text-slate-400">
              Pipeline clear. Prospect a new lead or advance time to receive incoming briefs.
            </div>
          )}
        </div>
      </section>

      {/* All 7 Business Sectors */}
      <section className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {BUSINESS_CATALOG.map((def) => {
          const owned = state.businesses[def.id];
          const canAffordLaunch = state.cashBalance >= def.initialInvestment;
          const upgradeCost = owned ? Math.round(def.initialInvestment * (1.2 + owned.level * 0.85)) : 0;

          return (
            <div
              key={def.id}
              className={`rounded-2xl p-5 flex flex-col justify-between gap-4 border transition-all ${
                owned
                  ? 'glass-gold'
                  : 'glass-panel hover:border-white/25'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
                      {def.category} · Risk: {def.riskLevel}
                    </div>
                    <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                      {def.name}
                    </h3>
                  </div>
                  {owned ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">
                      LVL {owned.level}
                    </span>
                  ) : (
                    <Briefcase className="w-4 h-4 text-slate-500" />
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{def.tagline}</p>

                {owned ? (
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div className="rounded-lg bg-slate-900/70 p-2">
                      <div className="text-slate-400">Net Profit</div>
                      <div className={`font-mono-num font-bold ${owned.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {formatINR(owned.totalProfit, true)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900/70 p-2">
                      <div className="text-slate-400">Recurring/day</div>
                      <div className="font-mono-num font-bold text-cyan-300">
                        +{formatINR(owned.recurringDailyRevenue, true)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900/70 p-2">
                      <div className="text-slate-400">Team Size</div>
                      <div className="font-mono-num font-semibold text-white">
                        {owned.staff} / {def.maxStaff}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900/70 p-2">
                      <div className="text-slate-400">Deals Won</div>
                      <div className="font-mono-num font-semibold text-amber-300">
                        {owned.dealsCompleted} · Rep {owned.reputation}%
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div className="rounded-lg bg-slate-900/60 p-2">
                      <div className="text-slate-400">Startup Cost</div>
                      <div className="font-mono-num font-bold text-amber-300">
                        {formatINR(def.initialInvestment)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900/60 p-2">
                      <div className="text-slate-400">Base Overhead</div>
                      <div className="font-mono-num font-semibold text-slate-200">
                        {formatINR(def.dailyOverhead)}/day
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900/60 p-2">
                      <div className="text-slate-400">Avg Deal</div>
                      <div className="font-mono-num font-semibold text-cyan-300">
                        {formatINR(def.avgDealValue, true)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900/60 p-2">
                      <div className="text-slate-400">Base Margin</div>
                      <div className="font-mono-num font-semibold text-emerald-400">
                        {Math.round(def.baseMargin * 100)}%
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {owned ? (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => onHireStaff(def.id)}
                    disabled={owned.staff >= def.maxStaff || state.cashBalance < def.hireCost}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Hire ({formatINR(def.hireCost, true)})
                  </button>
                  <button
                    onClick={() => onUpgradeBusiness(def.id)}
                    disabled={state.cashBalance < upgradeCost}
                    className="px-3 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-xs font-semibold text-amber-200 flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    Scale ({formatINR(upgradeCost, true)})
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onLaunchBusiness(def.id)}
                  disabled={!canAffordLaunch}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Launch Venture · {formatINR(def.initialInvestment)}
                </button>
              )}
            </div>
          );
        })}
      </section>

      {activeDeal && (
        <DealNegotiationModal
          opportunity={activeDeal}
          state={state}
          onClose={() => setActiveDeal(null)}
          onCommitDeal={(params) => {
            onCommitDeal(params);
            setActiveDeal(null);
          }}
        />
      )}
    </div>
  );
}
