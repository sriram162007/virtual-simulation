export type GameView =
  | 'world'
  | 'hq'
  | 'businesses'
  | 'properties'
  | 'npcs'
  | 'character'
  | 'ledger';

export type SimSpeed = 0 | 1 | 2 | 5;

export type DistrictId =
  | 'virex-bay'
  | 'nova-kora'
  | 'solace-marina'
  | 'helios-exchange'
  | 'obsidian-spire';

export type BusinessId =
  | 'ai-automation'
  | 'saas-startup'
  | 'digital-marketing'
  | 'ecommerce'
  | 'software-products'
  | 'real-estate-firm'
  | 'tech-consultancy';

export type NpcId = 'vikram' | 'elena' | 'aarav' | 'rohan';

export type ShameerExpression = 'neutral' | 'smile' | 'focused' | 'speaking';

export interface District {
  id: DistrictId;
  name: string;
  subtitle: string;
  description: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
  accentColor: string;
  population: string;
  specialty: string;
  relatedBusinesses: BusinessId[];
}

export interface BusinessDefinition {
  id: BusinessId;
  name: string;
  category: string;
  districtId: DistrictId;
  tagline: string;
  initialInvestment: number;
  dailyOverhead: number; // Base daily fixed expenses
  baseMargin: number; // e.g. 0.45 = 45%
  avgDealValue: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  hireCost: number;
  hireDailySalary: number;
  maxStaff: number;
  services: {
    id: string;
    name: string;
    deliveryCost: number;
    effortDays: number;
    basePrice: number;
    marginBoost: number;
  }[];
}

export interface OwnedBusiness {
  id: BusinessId;
  level: number;
  staff: number;
  customers: number;
  reputation: number; // 0-100
  recurringDailyRevenue: number;
  totalRevenue: number;
  totalExpenses: number;
  totalProfit: number;
  dealsCompleted: number;
  dealsFailed: number;
  lastEvent?: string;
}

export interface ActiveProject {
  id: string;
  businessId: BusinessId;
  clientName: string;
  clientCompany: string;
  clientProblem: string;
  npcId?: NpcId;
  serviceName: string;
  quotedPrice: number;
  deliveryCost: number;
  daysRemaining: number;
  totalDays: number;
  successProbability: number; // 0.1 to 0.98
}

export interface ClientOpportunity {
  id: string;
  businessId: BusinessId;
  clientName: string;
  clientCompany: string;
  industry: string;
  problemSummary: string;
  budgetHint: number;
  urgency: 'Standard' | 'Urgent' | 'Enterprise';
  trustLevel: number; // 0-100
  npcId?: NpcId;
  expiresInDays: number;
}

export interface PropertyDefinition {
  id: string;
  name: string;
  districtId: DistrictId;
  type: 'Workspace' | 'Penthouse' | 'Commercial Tower' | 'Villa' | 'Landmark';
  price: number;
  dailyRentIncome: number;
  dailyMaintenance: number;
  prestigeBonus: number;
  description: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  targetType:
    | 'earnings'
    | 'business_count'
    | 'deals'
    | 'property_count'
    | 'staff'
    | 'cash';
  targetValue: number;
  rewardCash: number;
  claimed: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAtDay?: number;
}

export interface LedgerEntry {
  id: string;
  day: number;
  category: 'revenue' | 'expense' | 'investment' | 'rent' | 'reward' | 'funding' | 'event';
  amount: number; // positive = inflow, negative = outflow
  description: string;
  businessId?: BusinessId;
}

export interface WorldEvent {
  id: string;
  day: number;
  title: string;
  description: string;
  tone: 'positive' | 'negative' | 'neutral' | 'opportunity';
  cashDelta?: number;
}

export interface NpcProfile {
  id: NpcId;
  name: string;
  role: string;
  title: string;
  portrait: string;
  personality: string;
  bio: string;
  accentColor: string;
  greeting: string;
}

export interface GameState {
  version: number;
  started: boolean;
  day: number;
  dayProgress: number; // 0..1 within the current simulated day
  speed: SimSpeed;
  cashBalance: number;
  cumulativeEarnings: number; // Core ₹1,00,00,000 challenge target (gross profit + business inflows earned)
  totalRevenue: number;
  totalExpenses: number;
  totalNetProfit: number;
  energy: number; // 0..100 founder focus
  prestige: number; // 0..1000 empire reputation
  streakDays: number;
  activeDistrict: DistrictId;
  businesses: Partial<Record<BusinessId, OwnedBusiness>>;
  activeProjects: ActiveProject[];
  opportunities: ClientOpportunity[];
  ownedProperties: string[];
  missions: Mission[];
  unlockedAchievements: Record<string, number>; // id -> day unlocked
  ledger: LedgerEntry[];
  events: WorldEvent[];
  npcTrust: Record<NpcId, number>;
  victoryReached: boolean;
  totalSavedTicks: number;
  equitySoldPct: number;
}

export const ONE_CRORE = 10_000_000; // ₹1,00,00,000
export const STARTING_CAPITAL = 10_000; // ₹10,000
