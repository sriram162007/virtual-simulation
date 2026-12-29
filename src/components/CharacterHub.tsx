import { Award, Building2, CheckCircle2, Crown, Globe2, Lock, Rocket, ShieldCheck, Trophy } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/world';
import type { GameState } from '../types/game';
import { formatINR, getFounderTier } from '../engine/format';

interface CharacterHubProps {
  state: GameState;
}

const ICON_MAP: Record<string, typeof Trophy> = {
  Rocket,
  CheckCircle2,
  ShieldCheck,
  Crown,
  Building2,
  Globe2,
  Trophy,
};

const TIER_CARDS = [
  { tier: 1, name: 'FOUNDER', req: 0, img: '/assets/portraits/shameer_tier1_founder.jpg', desc: 'Black tee & amethyst pendant — Day One hustle.' },
  { tier: 2, name: 'BUILDER', req: 500_000, img: '/assets/portraits/shameer_tier2_builder.jpg', desc: 'Matte-black blazer & minimalist watch — ₹5L earned.' },
  { tier: 3, name: 'MOGUL', req: 2_500_000, img: '/assets/portraits/shameer_tier3_mogul.jpg', desc: 'Charcoal Italian suit & gold timepiece — ₹25L earned.' },
  { tier: 4, name: 'SOVEREIGN', req: 10_000_000, img: '/assets/portraits/shameer_tier4_sovereign.jpg', desc: 'Obsidian overcoat — ₹1 Crore Conqueror.' },
];

export function CharacterHub({ state }: CharacterHubProps) {
  const currentTier = getFounderTier(state.cumulativeEarnings);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-purple-300 font-semibold">
          Identity Vault · Verified 3D Character Reference
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
          Shameer — Founder Progression
        </h1>
      </div>

      {/* 4 Luxury Outfit Evolution Tiers */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {TIER_CARDS.map((card) => {
          const unlocked = state.cumulativeEarnings >= card.req;
          const active = currentTier.tier === card.tier;
          return (
            <div
              key={card.tier}
              className={`rounded-2xl overflow-hidden border transition-all ${
                active
                  ? 'glass-gold ring-2 ring-amber-400/50'
                  : unlocked
                  ? 'glass-panel border-purple-400/35'
                  : 'glass-panel opacity-65'
              }`}
            >
              <div className="relative aspect-[3/4] bg-[#0e1118] overflow-hidden">
                <img
                  src={card.img}
                  alt={`Shameer ${card.name}`}
                  className={`w-full h-full object-cover object-top ${
                    unlocked ? '' : 'grayscale brightness-50'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07090f] via-transparent to-transparent" />
                {active && (
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold tracking-wider uppercase">
                    Active Tier
                  </span>
                )}
                {!unlocked && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45">
                    <Lock className="w-7 h-7 text-slate-300 mb-1" />
                    <span className="text-xs font-mono-num text-amber-200 font-semibold">
                      {formatINR(card.req, true)}
                    </span>
                  </div>
                )}
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="text-[10px] uppercase tracking-widest text-amber-300 font-bold">
                    Tier {card.tier} · {card.name}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5">{card.desc}</p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Full 3D Turnaround & Expressions Contact Sheet */}
      <section className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Master 3D Character Contact Sheet
            </h2>
            <p className="text-xs text-slate-400">
              Consistent facial identity, curly hair, double-bridge glasses &amp; amethyst pendant across all angles and expressions.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 text-[10px] font-semibold uppercase tracking-widest">
            UE5 MetaHuman Style
          </span>
        </div>
        <div className="rounded-xl overflow-hidden border border-white/10 bg-[#0e1118]">
          <img
            src="/assets/shameer_3d_contact_sheet.jpg"
            alt="Shameer 3D Character Contact Sheet"
            className="w-full h-auto block"
          />
        </div>
      </section>

      {/* Achievement Badges */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-300" />
            Empire Achievements
          </h2>
          <span className="text-xs font-mono-num text-amber-300">
            {Object.keys(state.unlockedAchievements).length} / {ACHIEVEMENTS.length} Unlocked
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const Icon = ICON_MAP[ach.icon] ?? Trophy;
            const dayUnlocked = state.unlockedAchievements[ach.id];
            const unlocked = dayUnlocked !== undefined;
            return (
              <div
                key={ach.id}
                className={`rounded-xl p-3.5 border flex items-start gap-3 ${
                  unlocked
                    ? 'bg-amber-950/25 border-amber-400/40'
                    : 'bg-slate-900/60 border-white/10 opacity-60'
                }`}
              >
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    unlocked ? 'bg-amber-400/20 text-amber-300' : 'bg-white/5 text-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">{ach.title}</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{ach.description}</p>
                  {unlocked && (
                    <div className="text-[10px] font-mono-num text-amber-300 mt-1">
                      Unlocked Day {dayUnlocked}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
