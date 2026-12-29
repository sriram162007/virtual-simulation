import { motion } from 'framer-motion';
import { ArrowRight, Play, RotateCcw, Sparkles } from 'lucide-react';
import { AureonFlag } from './AureonFlag';
import { WORLD_LORE } from '../data/world';

interface SplashScreenProps {
  hasSavedGame: boolean;
  savedDay?: number;
  savedEarnings?: string;
  onStartNew: () => void;
  onContinue: () => void;
}

export function SplashScreen({
  hasSavedGame,
  savedDay,
  savedEarnings,
  onStartNew,
  onContinue,
}: SplashScreenProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#07090f] flex items-center justify-center">
      {/* Photorealistic 3D City Background */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105 transition-transform duration-[12s]"
        style={{ backgroundImage: `url('/assets/virex_bay_hero.jpg')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#07090f] via-[#07090f]/75 to-[#07090f]/55" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_35%,rgba(168,85,247,0.16),transparent_45%),radial-gradient(circle_at_25%_70%,rgba(34,211,238,0.12),transparent_45%)]" />

      <div className="relative z-10 max-w-6xl w-full mx-auto px-6 py-12 grid lg:grid-cols-12 gap-10 items-center">
        {/* Left: Narrative & CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="lg:col-span-7 space-y-6"
        >
          <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full glass-panel border-amber-400/30">
            <AureonFlag className="w-7 h-4" />
            <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-amber-200">
              {WORLD_LORE.countryName}
            </span>
          </div>

          <div>
            <p className="text-xs sm:text-sm tracking-[0.35em] uppercase text-cyan-300/90 font-medium mb-2">
              {WORLD_LORE.motto}
            </p>
            <h1 className="font-luxury text-5xl sm:text-6xl lg:text-7xl font-bold tracking-wider text-gold-gradient leading-[1.04]">
              SHAMEERVERSE
            </h1>
          </div>

          <div className="glass-gold rounded-2xl p-6 max-w-xl space-y-3">
            <p className="text-lg sm:text-xl text-white font-display font-medium leading-snug">
              &ldquo;Welcome, Shameer. This world belongs to you.&rdquo;
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
              <span>
                Starting Capital:{' '}
                <strong className="text-amber-300 font-mono-num">₹10,000</strong>
              </span>
              <span className="text-slate-600">•</span>
              <span>
                One Mission:{' '}
                <strong className="text-cyan-300 font-mono-num">Earn ₹1 CRORE</strong>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed pt-1">
              Explore a living 3D sovereign nation of five districts. Launch AI agencies,
              SaaS platforms, and real estate syndicates. Negotiate realistic contracts,
              hire your team, buy skyline properties, and evolve from Startup Founder to
              Sovereign Mogul.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {hasSavedGame ? (
              <>
                <button
                  onClick={onContinue}
                  className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 text-slate-950 font-display font-bold text-sm tracking-wide shadow-[0_0_32px_rgba(212,175,55,0.4)] hover:brightness-110 transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Continue Empire (Day {savedDay} · {savedEarnings})
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={onStartNew}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl glass-panel text-slate-200 hover:text-white hover:border-slate-500 text-sm font-medium transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Start Fresh
                </button>
              </>
            ) : (
              <button
                onClick={onStartNew}
                className="group inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 text-slate-950 font-display font-bold text-sm sm:text-base tracking-wide shadow-[0_0_36px_rgba(212,175,55,0.45)] hover:brightness-110 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Enter SHAMEERVERSE
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            )}
          </div>

          <p className="text-[11px] text-slate-500 max-w-lg">
            Disclaimer: SHAMEERVERSE is an interactive fictional business simulation. The
            ₹1 Crore target represents simulated game earnings, not a promise of real-world income.
          </p>
        </motion.div>

        {/* Right: Photorealistic 3D Shameer Identity Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: 'easeOut' }}
          className="lg:col-span-5 flex justify-center"
        >
          <div className="relative w-full max-w-sm rounded-3xl overflow-hidden glass-gold p-2 animate-float-slow">
            <div className="relative rounded-2xl overflow-hidden aspect-[4/5] bg-[#0e1118]">
              <img
                src="/assets/portraits/shameer_tier1_founder.jpg"
                alt="Shameer — Founder of Aureon"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07090f] via-transparent to-transparent" />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 backdrop-blur-md text-[10px] font-semibold tracking-widest uppercase text-purple-200">
                Founder Avatar · Verified 3D
              </div>
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-[10px] uppercase tracking-[0.25em] text-amber-300/90 font-semibold">
                  Tier 1 · Day One Identity
                </p>
                <h2 className="font-display text-2xl font-bold text-white">Shameer</h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Supreme Founder · Capital: {WORLD_LORE.capital}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
