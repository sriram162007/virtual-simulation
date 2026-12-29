import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Shield, Sparkles, X } from 'lucide-react';
import type { ClientOpportunity, GameState, ShameerExpression } from '../types/game';
import { getBusinessDef } from '../engine/simulation';
import { clamp, formatINR } from '../engine/format';
import { NPCS } from '../data/npcs';

interface DealNegotiationModalProps {
  opportunity: ClientOpportunity;
  state: GameState;
  onClose: () => void;
  onCommitDeal: (params: {
    opportunity: ClientOpportunity;
    serviceName: string;
    quotedPrice: number;
    deliveryCost: number;
    effortDays: number;
    successProbability: number;
  }) => void;
}

const EXPR_MAP: Record<ShameerExpression, string> = {
  neutral: '/assets/portraits/shameer_neutral.jpg',
  smile: '/assets/portraits/shameer_smile.jpg',
  focused: '/assets/portraits/shameer_focused.jpg',
  speaking: '/assets/portraits/shameer_speaking.jpg',
};

export function DealNegotiationModal({
  opportunity,
  state,
  onClose,
  onCommitDeal,
}: DealNegotiationModalProps) {
  const def = getBusinessDef(opportunity.businessId);
  const owned = state.businesses[opportunity.businessId];
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);
  const service = def.services[selectedServiceIdx];

  // Pricing multiplier slider (0.7x = aggressive discount, 1.0x = fair, 1.45x = premium)
  const [priceRatio, setPriceRatio] = useState(1.0);
  const quotedPrice = Math.round((service.basePrice * priceRatio) / 500) * 500;
  const deliveryCost = service.deliveryCost;
  const expectedProfit = quotedPrice - deliveryCost;
  const canAfford = state.cashBalance >= deliveryCost;

  // Dynamic realistic success calculation based on business level, staff, reputation, and pricing fairness
  const successProbability = useMemo(() => {
    const base = 0.68;
    const staffBonus = (owned?.staff ?? 0) * 0.04;
    const levelBonus = ((owned?.level ?? 1) - 1) * 0.05;
    const repBonus = ((owned?.reputation ?? 60) - 50) * 0.003;
    const pricePenalty = priceRatio > 1.05 ? (priceRatio - 1.05) * 0.48 : (1.0 - priceRatio) * 0.25;
    const urgencyPenalty = opportunity.urgency === 'Urgent' ? 0.06 : 0;
    return clamp(base + staffBonus + levelBonus + repBonus - pricePenalty - urgencyPenalty, 0.28, 0.96);
  }, [owned, priceRatio, opportunity.urgency]);

  // Switch Shameer's real 3D portrait expression dynamically as he negotiates!
  const expression: ShameerExpression =
    !canAfford || successProbability < 0.55
      ? 'focused'
      : priceRatio >= 1.15
      ? 'speaking'
      : expectedProfit >= deliveryCost * 2
      ? 'smile'
      : 'neutral';

  const npc = opportunity.npcId ? NPCS[opportunity.npcId] : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="glass-gold rounded-3xl w-full max-w-3xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-cyan-300 font-semibold">
              <Sparkles className="w-3 h-3" />
              Negotiation Room · {def.name}
            </div>
            <h2 className="font-display text-xl font-bold text-white mt-0.5">
              {opportunity.clientCompany}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Face-to-Face 3D Character Encounter */}
          <div className="grid sm:grid-cols-2 gap-4 items-center">
            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-900/80 border border-purple-400/25">
              <img
                src={EXPR_MAP[expression]}
                alt="Shameer"
                className="w-16 h-16 rounded-xl object-cover object-top border border-purple-400/40 shrink-0"
              />
              <div>
                <div className="text-[10px] uppercase tracking-widest text-purple-300 font-semibold">
                  Founder · {expression.toUpperCase()}
                </div>
                <div className="text-sm font-bold text-white">Shameer</div>
                <div className="text-[11px] text-slate-400">
                  Cash available: <span className="font-mono-num text-white">{formatINR(state.cashBalance)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-900/80 border border-amber-400/25">
              {npc ? (
                <img
                  src={npc.portrait}
                  alt={npc.name}
                  className="w-16 h-16 rounded-xl object-cover object-top border border-amber-400/40 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 border border-white/15 flex items-center justify-center font-display text-xl font-bold text-amber-300 shrink-0">
                  {opportunity.clientName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
              )}
              <div>
                <div className="text-[10px] uppercase tracking-widest text-amber-300 font-semibold">
                  {opportunity.urgency} Lead · Trust {opportunity.trustLevel}%
                </div>
                <div className="text-sm font-bold text-white">{opportunity.clientName}</div>
                <div className="text-[11px] text-slate-400">
                  Est. Budget: <span className="font-mono-num text-amber-200">{formatINR(opportunity.budgetHint)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Client Problem Statement */}
          <div className="rounded-xl bg-slate-950/70 border border-white/10 p-4">
            <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-1">
              Step 1 · Client Problem Diagnosis
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              &ldquo;{opportunity.problemSummary}&rdquo;
            </p>
          </div>

          {/* Step 2: Service Scope Selector */}
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-widest text-slate-400">
              Step 2 · Choose Solution Scope &amp; Investment
            </div>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {def.services.map((srv, idx) => {
                const active = idx === selectedServiceIdx;
                const affordable = state.cashBalance >= srv.deliveryCost;
                return (
                  <button
                    key={srv.id}
                    onClick={() => setSelectedServiceIdx(idx)}
                    className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-500/15 border-cyan-400/60 shadow-[0_0_20px_rgba(34,211,238,0.18)]'
                        : 'bg-slate-900/70 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="text-xs font-bold text-white leading-snug">{srv.name}</div>
                    <div className="mt-2 space-y-0.5 text-[11px] font-mono-num">
                      <div className={affordable ? 'text-amber-300' : 'text-rose-400'}>
                        Invest: {formatINR(srv.deliveryCost, true)}
                      </div>
                      <div className="text-slate-400">Timeline: {srv.effortDays} days</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Pricing Strategy Slider */}
          <div className="rounded-xl bg-slate-900/75 border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest text-slate-400">
                Step 3 · Set Your Quote &amp; Pricing Strategy
              </span>
              <span className="font-mono-num text-sm font-bold text-amber-300">
                {Math.round(priceRatio * 100)}% of market rate
              </span>
            </div>
            <input
              type="range"
              min={0.75}
              max={1.45}
              step={0.05}
              value={priceRatio}
              onChange={(e) => setPriceRatio(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 uppercase tracking-wider">
              <span>Safe Discount (0.75x)</span>
              <span>Market Fair (1.0x)</span>
              <span>Aggressive Premium (1.45x)</span>
            </div>
          </div>

          {/* Step 4: Unit Economics Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-900/80 border border-white/10 p-3">
              <div className="text-[10px] text-slate-400 uppercase">Quoted Fee</div>
              <div className="font-mono-num text-base font-bold text-white mt-0.5">
                {formatINR(quotedPrice)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-white/10 p-3">
              <div className="text-[10px] text-slate-400 uppercase">Upfront Cost</div>
              <div className="font-mono-num text-base font-bold text-rose-300 mt-0.5">
                -{formatINR(deliveryCost)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-white/10 p-3">
              <div className="text-[10px] text-slate-400 uppercase">Est. Profit</div>
              <div className="font-mono-num text-base font-bold text-emerald-400 mt-0.5">
                +{formatINR(expectedProfit)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-white/10 p-3">
              <div className="text-[10px] text-slate-400 uppercase flex items-center gap-1">
                <Shield className="w-3 h-3 text-cyan-400" /> Delivery Odds
              </div>
              <div
                className={`font-mono-num text-base font-bold mt-0.5 ${
                  successProbability >= 0.72
                    ? 'text-cyan-300'
                    : successProbability >= 0.55
                    ? 'text-amber-300'
                    : 'text-rose-400'
                }`}
              >
                {Math.round(successProbability * 100)}%
              </div>
            </div>
          </div>

          {!canAfford && (
            <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Insufficient cash balance to fund this delivery scope ({formatINR(deliveryCost)} required).
              Pick a smaller scope or collect revenue from active ventures first.
            </div>
          )}

          {/* Action Footer */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium cursor-pointer"
            >
              Walk Away
            </button>
            <button
              disabled={!canAfford || !owned}
              onClick={() =>
                onCommitDeal({
                  opportunity,
                  serviceName: service.name,
                  quotedPrice,
                  deliveryCost,
                  effortDays: service.effortDays,
                  successProbability,
                })
              }
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 text-slate-950 font-display font-bold text-sm flex items-center gap-2 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              Invest {formatINR(deliveryCost)} &amp; Sign Contract
            </button>
          </div>
          {!owned && (
            <p className="text-[11px] text-amber-300 text-right">
              Launch {def.name} first before signing this contract.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
