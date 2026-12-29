import type {
  ActiveProject,
  BusinessId,
  ClientOpportunity,
  GameState,
  LedgerEntry,
  NpcId,
} from '../types/game';
import {
  BUSINESS_CATALOG,
  INITIAL_MISSIONS,
  PROPERTIES_CATALOG,
} from '../data/world';
import { ONE_CRORE, STARTING_CAPITAL } from '../types/game';
import { clamp, uid } from './format';

const SAVE_KEY = 'shameerverse_save_v1';

const FIRST_NAMES = [
  'Kabir', 'Ananya', 'Dev', 'Priya', 'Siddharth', 'Meera', 'Arjun', 'Kavya',
  'Vikash', 'Nandini', 'Tariq', 'Zara', 'Nikhil', 'Sonia', 'Ishaan', 'Diya',
];
const COMPANY_SUFFIXES = [
  'Ventures', 'Systems', 'Logistics', 'Labs', 'Commerce', 'Capital', 'Media',
  'Dynamics', 'Holdings', 'Retail', 'Health', 'Mobility',
];
const COMPANY_PREFIXES = [
  'Aureon', 'Virex', 'Solis', 'Meridian', 'Kora', 'Zenith', 'Obsidian', 'Nova',
  'Apex', 'Pulse', 'Helios', 'Crest', 'Vertex', 'Stratos',
];

const PROBLEM_TEMPLATES: Record<BusinessId, string[]> = {
  'ai-automation': [
    'Losing 40% of inbound leads due to slow manual WhatsApp & email follow-ups.',
    'Support team spending 180 hours/week answering repetitive order-tracking tickets.',
    'Finance ops manually reconciling 900+ vendor invoices every Friday.',
    'Sales reps spending half their day updating CRM notes instead of closing.',
  ],
  'digital-marketing': [
    'CAC spiked 38% after ad fatigue; needs high-converting video & landing funnels.',
    'Launching a flagship product in Virex Bay and needs rapid launch buzz.',
    'Organic reach stalled across social channels despite strong product reviews.',
    'High traffic but checkout conversion sits under 1.2%.',
  ],
  ecommerce: [
    'Needs a limited-edition luxury tech accessory drop with full fulfillment sprint.',
    'Seeking a fast retail distribution batch across 20 Helios Exchange stores.',
    'Inventory turnover slowed — wants a bundled flash-campaign execution.',
    'Expanding D2C line to coastal luxury buyers in Solace Marina.',
  ],
  'saas-startup': [
    'Wants to replace fragmented spreadsheets with a unified analytics subscription.',
    'Multi-branch team needs role-based cloud workspace with real-time reporting.',
    'Looking to migrate 150 enterprise seats onto an AI-assisted platform.',
    'Needs an annual licensing deal with automated onboarding and SLA guarantees.',
  ],
  'software-products': [
    'Engineering team needs a battle-tested SDK kit to shave 6 weeks off launch.',
    'Wants a white-label client portal tailored with sovereign branding.',
    'Evaluating licensing proprietary automation modules for internal deployment.',
    'Needs a fast custom dashboard engine built on clean modular architecture.',
  ],
  'tech-consultancy': [
    'Legacy servers bottlenecking peak traffic — needs an architecture & AI audit.',
    'Board mandated cloud modernization roadmap before Series B expansion.',
    'Experiencing data silos across 4 subsidiaries; needs unified transformation.',
    'Security & compliance review required prior to sovereign contract bidding.',
  ],
  'real-estate-firm': [
    'Executive fund wants prime commercial floor leasing near the Amethyst Spire.',
    'Private buyer seeking discreet waterfront villa brokerage in Solace Marina.',
    'Developer assembling a mixed-use skyline syndicate with anchor tenants.',
    'Tech unicorn relocating HQ and needs 25,000 sq ft within 30 days.',
  ],
};

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getBusinessDef(id: BusinessId) {
  return BUSINESS_CATALOG.find((b) => b.id === id)!;
}

export function getPropertyDef(id: string) {
  return PROPERTIES_CATALOG.find((p) => p.id === id)!;
}

export function generateOpportunity(
  businessId: BusinessId,
  _day: number,
  prestige = 50,
  forceNpc?: NpcId
): ClientOpportunity {
  const def = getBusinessDef(businessId);
  const urgencies: ClientOpportunity['urgency'][] = ['Standard', 'Urgent', 'Enterprise'];
  const urgencyWeight = Math.random();
  const urgency =
    forceNpc === 'aarav'
      ? 'Enterprise'
      : urgencyWeight > 0.78
      ? urgencies[2]
      : urgencyWeight > 0.42
      ? urgencies[1]
      : urgencies[0];

  const urgencyMult = urgency === 'Enterprise' ? 1.45 : urgency === 'Urgent' ? 1.2 : 1.0;
  const prestigeMult = 1 + clamp(prestige / 1500, 0, 0.75);
  const jitter = 0.85 + Math.random() * 0.35;

  const clientName =
    forceNpc === 'aarav'
      ? 'Aarav Mehta'
      : `${randomFrom(FIRST_NAMES)} ${randomFrom(['Rao', 'Kapoor', 'Nair', 'Menon', 'Verma', 'Shah', 'Iyer', 'Bhat'])}`;

  const clientCompany =
    forceNpc === 'aarav'
      ? 'Mehta Global Logistics'
      : `${randomFrom(COMPANY_PREFIXES)} ${randomFrom(COMPANY_SUFFIXES)}`;

  return {
    id: uid('opp'),
    businessId,
    clientName,
    clientCompany,
    industry: def.category,
    problemSummary: randomFrom(PROBLEM_TEMPLATES[businessId]),
    budgetHint: Math.round((def.avgDealValue * urgencyMult * prestigeMult * jitter) / 500) * 500,
    urgency,
    trustLevel: Math.round(clamp(52 + Math.random() * 28 + prestige * 0.05, 45, 95)),
    npcId: forceNpc,
    expiresInDays: 4 + Math.floor(Math.random() * 5),
  };
}

export function createInitialState(): GameState {
  return {
    version: 1,
    started: false,
    day: 1,
    dayProgress: 0,
    speed: 1,
    cashBalance: STARTING_CAPITAL,
    cumulativeEarnings: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    totalNetProfit: 0,
    energy: 100,
    prestige: 20,
    streakDays: 1,
    activeDistrict: 'virex-bay',
    businesses: {},
    activeProjects: [],
    opportunities: [
      generateOpportunity('ai-automation', 1, 20, 'aarav'),
      generateOpportunity('ai-automation', 1, 20),
      generateOpportunity('digital-marketing', 1, 20),
    ],
    ownedProperties: [],
    missions: INITIAL_MISSIONS.map((m) => ({ ...m })),
    unlockedAchievements: {},
    ledger: [
      {
        id: uid('ldg'),
        day: 1,
        category: 'funding',
        amount: STARTING_CAPITAL,
        description: 'Sovereign Starter Grant — Republic of Aureon',
      },
    ],
    events: [
      {
        id: uid('evt'),
        day: 1,
        title: 'Welcome to Virex Bay',
        description:
          'You have ₹10,000 in starting capital. Launch your first venture and close your first client deal.',
        tone: 'neutral',
      },
    ],
    npcTrust: {
      vikram: 62,
      elena: 45,
      aarav: 54,
      rohan: 35,
    },
    victoryReached: false,
    totalSavedTicks: 0,
    equitySoldPct: 0,
  };
}

export function addLedger(
  state: GameState,
  entry: Omit<LedgerEntry, 'id' | 'day'>
): LedgerEntry[] {
  const full: LedgerEntry = {
    id: uid('ldg'),
    day: state.day,
    ...entry,
  };
  return [full, ...state.ledger].slice(0, 120);
}

export function evaluateAchievements(state: GameState): GameState {
  const unlocked = { ...state.unlockedAchievements };
  const bizCount = Object.keys(state.businesses).length;
  const totalDeals = Object.values(state.businesses).reduce(
    (sum, b) => sum + (b?.dealsCompleted ?? 0),
    0
  );

  const check = (id: string, condition: boolean) => {
    if (condition && unlocked[id] === undefined) {
      unlocked[id] = state.day;
    }
  };

  check('ach-launch', bizCount >= 1);
  check('ach-closer', totalDeals >= 1);
  check('ach-5l', state.cumulativeEarnings >= 500_000);
  check('ach-25l', state.cumulativeEarnings >= 2_500_000);
  check('ach-landlord', state.ownedProperties.length >= 1);
  check('ach-conglomerate', bizCount >= 4);
  check('ach-1cr', state.cumulativeEarnings >= ONE_CRORE);

  return {
    ...state,
    unlockedAchievements: unlocked,
    victoryReached: state.victoryReached || state.cumulativeEarnings >= ONE_CRORE,
  };
}

export function getMissionProgress(state: GameState, missionId: string): number {
  const m = state.missions.find((x) => x.id === missionId);
  if (!m) return 0;
  switch (m.targetType) {
    case 'earnings':
      return state.cumulativeEarnings;
    case 'business_count':
      return Object.keys(state.businesses).length;
    case 'deals':
      return Object.values(state.businesses).reduce(
        (s, b) => s + (b?.dealsCompleted ?? 0),
        0
      );
    case 'property_count':
      return state.ownedProperties.length;
    case 'staff':
      return Object.values(state.businesses).reduce((s, b) => s + (b?.staff ?? 0), 0);
    case 'cash':
      return state.cashBalance;
  }
}

export function computeDailySummary(state: GameState) {
  let dailyOverhead = 0;
  let dailyRecurringRevenue = 0;
  let dailyRentIncome = 0;
  let dailyPropertyMaintenance = 0;

  for (const biz of Object.values(state.businesses)) {
    if (!biz) continue;
    const def = getBusinessDef(biz.id);
    dailyOverhead += def.dailyOverhead * (1 + (biz.level - 1) * 0.35);
    dailyOverhead += biz.staff * def.hireDailySalary;
    dailyRecurringRevenue += biz.recurringDailyRevenue;
  }

  for (const propId of state.ownedProperties) {
    const p = getPropertyDef(propId);
    if (!p) continue;
    dailyRentIncome += p.dailyRentIncome;
    dailyPropertyMaintenance += p.dailyMaintenance;
  }

  const totalDailyInflow = Math.round(dailyRecurringRevenue + dailyRentIncome);
  const totalDailyOutflow = Math.round(dailyOverhead + dailyPropertyMaintenance);
  const netDaily = totalDailyInflow - totalDailyOutflow;

  return {
    dailyRecurringRevenue: Math.round(dailyRecurringRevenue),
    dailyRentIncome: Math.round(dailyRentIncome),
    dailyOverhead: Math.round(dailyOverhead),
    dailyPropertyMaintenance: Math.round(dailyPropertyMaintenance),
    totalDailyInflow,
    totalDailyOutflow,
    netDaily,
  };
}

/**
 * Advances the simulation by one full simulated day with realistic P&L accounting,
 * project delivery outcomes, property yields, opportunity refreshes, and dynamic world events.
 */
export function advanceOneDay(prev: GameState): GameState {
  let next: GameState = {
    ...prev,
    day: prev.day + 1,
    dayProgress: 0,
    energy: clamp(prev.energy + 22, 0, 100),
    businesses: { ...prev.businesses },
    events: [...prev.events],
    ledger: [...prev.ledger],
    activeProjects: [],
    opportunities: prev.opportunities
      .map((o) => ({ ...o, expiresInDays: o.expiresInDays - 1 }))
      .filter((o) => o.expiresInDays > 0),
    totalSavedTicks: prev.totalSavedTicks + 1,
  };

  let dayRevenue = 0;
  let dayExpenses = 0;
  let dayEarningsGain = 0;

  // 1. Recurring business revenue & operating overhead
  for (const id of Object.keys(next.businesses) as BusinessId[]) {
    const biz = next.businesses[id];
    if (!biz) continue;
    const def = getBusinessDef(id);
    const overhead = Math.round(
      def.dailyOverhead * (1 + (biz.level - 1) * 0.35) + biz.staff * def.hireDailySalary
    );
    const recRev = Math.round(biz.recurringDailyRevenue);

    dayRevenue += recRev;
    dayExpenses += overhead;
    dayEarningsGain += recRev;

    next.businesses[id] = {
      ...biz,
      totalRevenue: biz.totalRevenue + recRev,
      totalExpenses: biz.totalExpenses + overhead,
      totalProfit: biz.totalProfit + (recRev - overhead),
    };
  }

  // 2. Real estate rent yields & maintenance
  let rentNet = 0;
  for (const propId of next.ownedProperties) {
    const prop = getPropertyDef(propId);
    if (!prop) continue;
    dayRevenue += prop.dailyRentIncome;
    dayExpenses += prop.dailyMaintenance;
    dayEarningsGain += prop.dailyRentIncome;
    rentNet += prop.dailyRentIncome - prop.dailyMaintenance;
  }

  if (rentNet !== 0) {
    next.ledger = addLedger(next, {
      category: 'rent',
      amount: rentNet,
      description: `Net Rental Yield (${next.ownedProperties.length} properties)`,
    });
  }

  // 3. Progress active client projects
  const stillRunning: ActiveProject[] = [];
  for (const proj of prev.activeProjects) {
    const updated = { ...proj, daysRemaining: proj.daysRemaining - 1 };
    if (updated.daysRemaining <= 0) {
      const biz = next.businesses[proj.businessId];
      const succeeded = Math.random() <= updated.successProbability;

      if (succeeded) {
        dayRevenue += updated.quotedPrice;
        dayEarningsGain += updated.quotedPrice;
        const recurringBonus = Math.round(updated.quotedPrice * 0.045);

        if (biz) {
          next.businesses[proj.businessId] = {
            ...biz,
            customers: biz.customers + 1,
            reputation: clamp(biz.reputation + 4, 0, 100),
            recurringDailyRevenue: biz.recurringDailyRevenue + recurringBonus,
            totalRevenue: biz.totalRevenue + updated.quotedPrice,
            totalProfit: biz.totalProfit + (updated.quotedPrice - updated.deliveryCost),
            dealsCompleted: biz.dealsCompleted + 1,
            lastEvent: `Delivered ${updated.serviceName} for ${updated.clientCompany}`,
          };
        }

        next.prestige = clamp(next.prestige + 12, 0, 1000);
        if (updated.npcId) {
          next.npcTrust = {
            ...next.npcTrust,
            [updated.npcId]: clamp(next.npcTrust[updated.npcId] + 6, 0, 100),
          };
        }

        next.ledger = addLedger(next, {
          category: 'revenue',
          amount: updated.quotedPrice,
          description: `Paid: ${updated.serviceName} — ${updated.clientCompany}`,
          businessId: updated.businessId,
        });

        next.events = [
          {
            id: uid('evt'),
            day: next.day,
            title: `Deal Delivered: +₹${updated.quotedPrice.toLocaleString('en-IN')}`,
            description: `${updated.clientCompany} loved "${updated.serviceName}". Added +₹${recurringBonus.toLocaleString('en-IN')}/day recurring retainer.`,
            tone: 'positive' as const,
            cashDelta: updated.quotedPrice,
          },
          ...next.events,
        ].slice(0, 40);
      } else {
        // Scope creep / partial delivery penalty (50% refund / salvage)
        const salvage = Math.round(updated.quotedPrice * 0.35);
        dayRevenue += salvage;
        dayEarningsGain += salvage;
        if (biz) {
          next.businesses[proj.businessId] = {
            ...biz,
            reputation: clamp(biz.reputation - 5, 0, 100),
            totalRevenue: biz.totalRevenue + salvage,
            totalProfit: biz.totalProfit + (salvage - updated.deliveryCost),
            dealsFailed: biz.dealsFailed + 1,
            lastEvent: `Scope overrun on ${updated.clientCompany}`,
          };
        }
        next.ledger = addLedger(next, {
          category: 'event',
          amount: salvage,
          description: `Partial salvage (scope delay): ${updated.clientCompany}`,
          businessId: updated.businessId,
        });
        next.events = [
          {
            id: uid('evt'),
            day: next.day,
            title: `Delivery Setback — ${updated.clientCompany}`,
            description: `Aggressive pricing & tight margins strained delivery. Collected partial fee of ₹${salvage.toLocaleString('en-IN')}.`,
            tone: 'negative' as const,
            cashDelta: salvage,
          },
          ...next.events,
        ].slice(0, 40);
      }
    } else {
      stillRunning.push(updated);
    }
  }
  next.activeProjects = stillRunning;

  // 4. Refresh financial totals
  const netDay = dayRevenue - dayExpenses;
  next.cashBalance = Math.round(next.cashBalance + netDay);
  next.totalRevenue = Math.round(next.totalRevenue + dayRevenue);
  next.totalExpenses = Math.round(next.totalExpenses + dayExpenses);
  next.totalNetProfit = next.totalRevenue - next.totalExpenses;
  next.cumulativeEarnings = Math.round(next.cumulativeEarnings + dayEarningsGain);

  if (dayExpenses > 0 && next.day % 2 === 0) {
    next.ledger = addLedger(next, {
      category: 'expense',
      amount: -dayExpenses,
      description: `Operating overhead & payroll (Day ${next.day})`,
    });
  }

  // 5. Generate new incoming opportunities tied to owned businesses (or starter ventures)
  const ownedIds = Object.keys(next.businesses) as BusinessId[];
  const pool: BusinessId[] =
    ownedIds.length > 0 ? ownedIds : ['ai-automation', 'digital-marketing'];
  if (next.opportunities.length < 5) {
    const bizPick = randomFrom(pool);
    const maybeAarav = Math.random() < 0.2 ? 'aarav' : undefined;
    next.opportunities.unshift(
      generateOpportunity(bizPick, next.day, next.prestige, maybeAarav)
    );
  }

  // 6. Occasional dynamic market events (roughly every 4-6 days)
  if (ownedIds.length > 0 && Math.random() < 0.18) {
    const eventRoll = Math.random();
    if (eventRoll < 0.4) {
      const bonus = Math.round(12000 + next.prestige * 180);
      next.cashBalance += bonus;
      next.cumulativeEarnings += bonus;
      next.totalRevenue += bonus;
      next.totalNetProfit = next.totalRevenue - next.totalExpenses;
      next.ledger = addLedger(next, {
        category: 'event',
        amount: bonus,
        description: 'Virex Bay Innovation Grant awarded',
      });
      next.events = [
        {
          id: uid('evt'),
          day: next.day,
          title: `Aureon Innovation Grant`,
          description: `Virex Bay tech council rewarded your growing traction with ₹${bonus.toLocaleString('en-IN')}.`,
          tone: 'positive' as const,
          cashDelta: bonus,
        },
        ...next.events,
      ].slice(0, 40);
    } else if (eventRoll < 0.72) {
      const rivalBiz = randomFrom(ownedIds);
      const cost = Math.round(3500 + next.day * 450);
      next.cashBalance = Math.max(0, next.cashBalance - cost);
      next.totalExpenses += cost;
      next.totalNetProfit = next.totalRevenue - next.totalExpenses;
      next.ledger = addLedger(next, {
        category: 'expense',
        amount: -cost,
        description: `Rohan Malhotra price war defense (${getBusinessDef(rivalBiz).name})`,
        businessId: rivalBiz,
      });
      next.events = [
        {
          id: uid('evt'),
          day: next.day,
          title: 'Rival Price War',
          description: `Helix Dynamics undercut local bids. Defending your ${getBusinessDef(rivalBiz).name} cost ₹${cost.toLocaleString('en-IN')}.`,
          tone: 'negative' as const,
          cashDelta: -cost,
        },
        ...next.events,
      ].slice(0, 40);
    } else {
      next.opportunities.unshift(
        generateOpportunity(randomFrom(ownedIds), next.day, next.prestige + 180, 'aarav')
      );
      next.events = [
        {
          id: uid('evt'),
          day: next.day,
          title: 'Priority Lead from Aarav Mehta',
          description: 'Aarav Mehta just dropped a high-urgency enterprise contract on your deal desk.',
          tone: 'opportunity' as const,
        },
        ...next.events,
      ].slice(0, 40);
    }
  }

  return evaluateAchievements(next);
}

export function saveGameState(state: GameState) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || typeof parsed.cashBalance !== 'number' || typeof parsed.day !== 'number') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearGameState() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
}
