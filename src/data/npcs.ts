import type { NpcId, NpcProfile } from '../types/game';

export const NPCS: Record<NpcId, NpcProfile> = {
  vikram: {
    id: 'vikram',
    name: 'Vikramaditya Rao',
    role: 'MENTOR',
    title: 'Former CTO & Strategic Advisor',
    portrait: '/assets/portraits/npc_vikram.jpg',
    personality: 'Calm, sharp, unit-economics obsessed, deeply loyal to young founders.',
    bio: 'Built two enterprise software exits before retiring to Virex Bay. Advises Shameer on pricing discipline, cashflow runway, and avoiding vanity growth.',
    accentColor: '#22d3ee',
    greeting:
      'Shameer, revenue is vanity until cash lands in the bank. Let’s look at your margins and pick the smartest move today.',
  },
  elena: {
    id: 'elena',
    name: 'Elena Vance',
    role: 'INVESTOR',
    title: 'Managing Partner, Meridian Capital',
    portrait: '/assets/portraits/npc_elena.jpg',
    personality: 'Analytical, direct, respects proof of execution over hype.',
    bio: 'Leads sovereign seed and growth investments from Obsidian Spire. Can inject growth capital when Shameer proves consistent revenue and traction.',
    accentColor: '#d4af37',
    greeting:
      'I watch every founder in Aureon. Show me disciplined unit economics and real earnings momentum, and Meridian will back your expansion.',
  },
  aarav: {
    id: 'aarav',
    name: 'Aarav Mehta',
    role: 'CLIENT',
    title: 'COO, Mehta Global Logistics',
    portrait: '/assets/portraits/npc_aarav.jpg',
    personality: 'Pragmatic, time-sensitive, willing to pay premium fees for guaranteed speed.',
    bio: 'Oversees port automation, retail supply chains, and customer operations across 14 cities. A reliable source of high-ticket contracts.',
    accentColor: '#a855f7',
    greeting:
      'Our operations team is drowning in manual workflows. If your agency can automate it cleanly, I have real budget ready this quarter.',
  },
  rohan: {
    id: 'rohan',
    name: 'Rohan Malhotra',
    role: 'RIVAL',
    title: 'CEO, Helix Dynamics',
    portrait: '/assets/portraits/npc_rohan.jpg',
    personality: 'Competitive, flashy, loves aggressive undercutting and bold bets.',
    bio: 'Your sharpest rival in Aureon’s tech corridor. Occasionally forces price wars, yet also presents daring joint-venture wagers.',
    accentColor: '#f43f5e',
    greeting:
      'Heard you started with ₹10,000, Shameer. Cute. Let’s see how long you last when real enterprise buyers start asking for scale.',
  },
};

export const NPC_LIST: NpcProfile[] = [
  NPCS.vikram,
  NPCS.elena,
  NPCS.aarav,
  NPCS.rohan,
];
