/**
 * Formats numbers in authentic Indian currency notation (₹10,000, ₹2.50 L, ₹1.00 Cr).
 */
export function formatINR(amount: number, compact = false): string {
  const isNeg = amount < 0;
  const abs = Math.abs(Math.round(amount));

  if (compact) {
    if (abs >= 10_000_000) {
      return `${isNeg ? '-' : ''}₹${(abs / 10_000_000).toFixed(2)} Cr`;
    }
    if (abs >= 100_000) {
      return `${isNeg ? '-' : ''}₹${(abs / 100_000).toFixed(2)} L`;
    }
    if (abs >= 1_000) {
      return `${isNeg ? '-' : ''}₹${(abs / 1_000).toFixed(abs >= 10_000 ? 1 : 1)}K`;
    }
  }

  return `${isNeg ? '-' : ''}₹${abs.toLocaleString('en-IN')}`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function getFounderTier(cumulativeEarnings: number): {
  tier: number;
  label: string;
  portrait: string;
  nextThreshold: number | null;
} {
  if (cumulativeEarnings >= 10_000_000) {
    return {
      tier: 4,
      label: 'SOVEREIGN',
      portrait: '/assets/portraits/shameer_tier4_sovereign.jpg',
      nextThreshold: null,
    };
  }
  if (cumulativeEarnings >= 2_500_000) {
    return {
      tier: 3,
      label: 'MOGUL',
      portrait: '/assets/portraits/shameer_tier3_mogul.jpg',
      nextThreshold: 10_000_000,
    };
  }
  if (cumulativeEarnings >= 500_000) {
    return {
      tier: 2,
      label: 'BUILDER',
      portrait: '/assets/portraits/shameer_tier2_builder.jpg',
      nextThreshold: 2_500_000,
    };
  }
  return {
    tier: 1,
    label: 'FOUNDER',
    portrait: '/assets/portraits/shameer_tier1_founder.jpg',
    nextThreshold: 500_000,
  };
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36).slice(-4)}`;
}
