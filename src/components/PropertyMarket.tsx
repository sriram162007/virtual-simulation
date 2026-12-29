import { Building2, CheckCircle2, Crown, MapPin, TrendingUp } from 'lucide-react';
import { DISTRICTS, PROPERTIES_CATALOG } from '../data/world';
import type { GameState } from '../types/game';
import { formatINR } from '../engine/format';

interface PropertyMarketProps {
  state: GameState;
  onBuyProperty: (propertyId: string) => void;
}

export function PropertyMarket({ state, onBuyProperty }: PropertyMarketProps) {
  const totalNetRent = state.ownedProperties.reduce((sum, id) => {
    const p = PROPERTIES_CATALOG.find((x) => x.id === id);
    return sum + (p ? p.dailyRentIncome - p.dailyMaintenance : 0);
  }, 0);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-amber-300 font-semibold">
            Sovereign Real Estate Registry
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
            Aureon Skyline Properties
          </h1>
        </div>
        <div className="glass-gold rounded-2xl px-4 py-2.5 flex items-center gap-5">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Owned</div>
            <div className="font-mono-num text-sm font-bold text-white">
              {state.ownedProperties.length} / {PROPERTIES_CATALOG.length}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Net Rent / Day</div>
            <div className="font-mono-num text-sm font-bold text-emerald-400">
              +{formatINR(totalNetRent, true)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {PROPERTIES_CATALOG.map((prop) => {
          const owned = state.ownedProperties.includes(prop.id);
          const district = DISTRICTS.find((d) => d.id === prop.districtId)!;
          const netYield = prop.dailyRentIncome - prop.dailyMaintenance;
          const canAfford = state.cashBalance >= prop.price;

          return (
            <div
              key={prop.id}
              className={`rounded-2xl p-5 flex flex-col justify-between gap-4 border transition-all ${
                owned ? 'glass-gold' : 'glass-panel hover:border-amber-400/35'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-semibold"
                    style={{ color: district.accentColor }}
                  >
                    <MapPin className="w-3 h-3" />
                    {district.name} · {prop.type}
                  </span>
                  {owned && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-bold">
                      <CheckCircle2 className="w-3 h-3" /> OWNED
                    </span>
                  )}
                </div>

                <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-amber-300 shrink-0" />
                  {prop.name}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">{prop.description}</p>

                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className="rounded-lg bg-slate-900/70 p-2">
                    <div className="text-slate-400">Net/Day</div>
                    <div className="font-mono-num font-bold text-emerald-400">
                      +{formatINR(netYield, true)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-900/70 p-2">
                    <div className="text-slate-400">Maint.</div>
                    <div className="font-mono-num font-semibold text-rose-300">
                      -{formatINR(prop.dailyMaintenance, true)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-900/70 p-2">
                    <div className="text-slate-400 flex items-center gap-0.5">
                      <Crown className="w-2.5 h-2.5 text-amber-300" /> Prestige
                    </div>
                    <div className="font-mono-num font-bold text-amber-300">
                      +{prop.prestigeBonus}
                    </div>
                  </div>
                </div>
              </div>

              {owned ? (
                <div className="w-full py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-semibold flex items-center justify-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Generating +{formatINR(netYield)}/day passive yield
                </div>
              ) : (
                <button
                  onClick={() => onBuyProperty(prop.id)}
                  disabled={!canAfford}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 text-slate-950 font-display font-bold text-xs hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
                >
                  Acquire Asset · {formatINR(prop.price, true)}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
