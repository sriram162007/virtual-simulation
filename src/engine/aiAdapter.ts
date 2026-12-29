import type { GameState, NpcId } from '../types/game';
import { computeDailySummary } from './simulation';
import { formatINR } from './format';

/**
 * Clean plug-in AI adapter for SHAMEERVERSE.
 * When a backend proxy URL (VITE_AI_ENDPOINT) is configured, it sends the
 * structured game state to your secure server endpoint (never exposing keys in frontend).
 * Otherwise it runs a rich, state-aware deterministic strategy advisor engine offline.
 */
export async function askNpcWithContext(
  npcId: NpcId,
  userPrompt: string,
  state: GameState
): Promise<{ reply: string; source: 'live-ai' | 'local-engine'; bonusHint?: string }> {
  const endpoint = import.meta.env.VITE_AI_ENDPOINT as string | undefined;

  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npcId,
          userPrompt,
          snapshot: {
            day: state.day,
            cashBalance: state.cashBalance,
            cumulativeEarnings: state.cumulativeEarnings,
            businesses: Object.keys(state.businesses),
            properties: state.ownedProperties.length,
            prestige: state.prestige,
          },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { reply?: string };
        if (data.reply) {
          return { reply: data.reply, source: 'live-ai' };
        }
      }
    } catch {
      // Gracefully fall back to the state-aware local engine
    }
  }

  // Deterministic state-aware intelligence engine
  const summary = computeDailySummary(state);
  const bizCount = Object.keys(state.businesses).length;
  const pct = ((state.cumulativeEarnings / 10_000_000) * 100).toFixed(2);
  const q = userPrompt.toLowerCase();

  if (npcId === 'vikram') {
    if (bizCount === 0) {
      return {
        source: 'local-engine',
        reply: `Right now you have ${formatINR(state.cashBalance)} and zero operating ventures. Start with the AI Automation Agency (₹4,500) — it has a 62% base margin and low overhead so your first client closes quickly.`,
      };
    }
    if (summary.netDaily < 0 && state.cashBalance < 25000) {
      return {
        source: 'local-engine',
        reply: `Watch your burn rate, Shameer. Daily overhead is ${formatINR(summary.totalDailyOutflow)} while recurring inflow is ${formatINR(summary.totalDailyInflow)}. Close an active opportunity with realistic pricing before hiring more staff.`,
      };
    }
    if (q.includes('property') || q.includes('real estate')) {
      return {
        source: 'local-engine',
        reply: `Properties lock in compounding passive rent and raise your prestige, which boosts future client budgets. Once cash passes ₹1.2L comfortably, grab Virex Founder Pod 402 for steady daily yield.`,
      };
    }
    return {
      source: 'local-engine',
      reply: `Day ${state.day} check-in: you're at ${formatINR(state.cumulativeEarnings, true)} (${pct}% of ₹1 Cr) with ${formatINR(summary.netDaily)}/day net cashflow. Focus on lifting deal size via Enterprise leads, then reinvest profits into SaaS or Tech Consultancy.`,
    };
  }

  if (npcId === 'elena') {
    if (state.cumulativeEarnings < 50_000) {
      return {
        source: 'local-engine',
        reply: `At ${formatINR(state.cumulativeEarnings)}, you're still pre-traction. Close at least ₹50,000 in simulated earnings and come back — Meridian Capital backs execution, not slide decks.`,
      };
    }
    return {
      source: 'local-engine',
      reply: `Impressive velocity — ${formatINR(state.cumulativeEarnings, true)} earned across ${bizCount} venture(s). If you want accelerated capital, use the Seed Term Sheet button to raise growth cash against a small slice of equity.`,
    };
  }

  if (npcId === 'aarav') {
    if (bizCount === 0) {
      return {
        source: 'local-engine',
        reply: `Mehta Global Logistics needs an operational partner, Shameer. Launch an agency first so my procurement team can send an official brief to your Deal Desk.`,
      };
    }
    return {
      source: 'local-engine',
      reply: `We're expanding shipments through Virex Bay port this week. Give me realistic timelines, don't under-deliver, and I'll keep routing high-urgency contracts directly to your pipeline.`,
    };
  }

  // Rohan (Rival)
  if (state.cumulativeEarnings > 1_000_000) {
    return {
      source: 'local-engine',
      reply: `Okay, credit where it's due — ${formatINR(state.cumulativeEarnings, true)} isn't beginner luck anymore. Still, Helix Dynamics owns the top floor of Obsidian Spire. Let's see if you actually reach ₹1 Cr.`,
    };
  }
  return {
    source: 'local-engine',
    reply: `Still climbing from ₹10K? While you're polishing decks, I'm pitching half the CFOs in Nova Kora. Speed beats perfection, Shameer — keep up.`,
  };
}
