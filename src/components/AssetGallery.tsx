import { Sparkles } from 'lucide-react';
import { SHAMEER_PROFILE } from '../data/shameerEpisode';

const WORLD_PLATES = [
  {
    title: 'ZCloud Digitech Global Lobby',
    subtitle: '500+ Team Atrium · Gold & Cyan Branding',
    src: '/assets/zcloud_hq_lobby.jpg',
  },
  {
    title: 'ZCloud Private Jet Cabin',
    subtitle: '40,000 ft Global Expansion Flight',
    src: '/assets/zcloud_private_jet.jpg',
  },
  {
    title: 'Virex Bay Penthouse HQ',
    subtitle: '88th Floor Founder Command Suite',
    src: '/assets/founder_hq_hero.jpg',
  },
  {
    title: 'Virex Bay Capital Skyline',
    subtitle: 'Sovereign Republic of Aureon · Aerial Establishing Shot',
    src: '/assets/virex_bay_hero.jpg',
  },
];

export function AssetGallery() {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.25em] text-purple-300 font-semibold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Verified Photorealistic 3D Asset Vault
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
          {SHAMEER_PROFILE.name} × {SHAMEER_PROFILE.company} — Visual Bible
        </h1>
      </div>

      {/* Master Lifestyle Contact Sheet */}
      <div className="glass-panel rounded-2xl p-4 space-y-2.5 border border-amber-400/30">
        <h2 className="font-display text-base font-bold text-amber-200">
          SHAMEERVERSE — 8-Panel Billionaire Lifestyle Master Sheet (AI HQ, Club, Pool, Beach, Jet, Flag &amp; ◈)
        </h2>
        <img
          src="/assets/shameer_world_lifestyle_sheet.jpg"
          alt="Shameerverse Master Lifestyle Contact Sheet"
          className="w-full rounded-xl border border-amber-400/20"
        />
      </div>

      {/* Contact Sheets */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-4 space-y-2.5">
          <h2 className="font-display text-base font-bold text-white">
            Shameer — 8-Panel 3D Turnaround &amp; Expressions
          </h2>
          <img
            src="/assets/shameer_3d_contact_sheet.jpg"
            alt="Shameer 3D Contact Sheet"
            className="w-full rounded-xl border border-white/10"
          />
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-2.5">
          <h2 className="font-display text-base font-bold text-white">
            Shameer — 4 Luxury Founder Outfit Tiers
          </h2>
          <img
            src="/assets/shameer_tiers_contact_sheet.jpg"
            alt="Shameer Founder Tiers"
            className="w-full rounded-xl border border-white/10"
          />
        </div>
      </div>

      {/* NPC Cast */}
      <div className="glass-panel rounded-2xl p-4 space-y-2.5">
        <h2 className="font-display text-base font-bold text-white">
          Tanglish Episode Cast (Mentor, Investor, Client, Rival)
        </h2>
        <img
          src="/assets/npc_cast_contact_sheet.jpg"
          alt="NPC Cast Contact Sheet"
          className="w-full rounded-xl border border-white/10"
        />
      </div>

      {/* ZCloud Digitech World Plates */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-white">
          ZCloud Digitech &amp; Virex Bay — Photorealistic Scene Plates
        </h2>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {WORLD_PLATES.map((plate) => (
            <div key={plate.src} className="glass-panel rounded-2xl overflow-hidden group">
              <div className="aspect-[16/9] overflow-hidden bg-slate-900">
                <img
                  src={plate.src}
                  alt={plate.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-3.5">
                <div className="font-display text-sm font-bold text-white">{plate.title}</div>
                <div className="text-[11px] text-slate-400">{plate.subtitle}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
