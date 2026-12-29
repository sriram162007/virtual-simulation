interface AureonFlagProps {
  className?: string;
}

export function AureonFlag({ className = 'w-10 h-6' }: AureonFlagProps) {
  return (
    <svg
      viewBox="0 0 120 72"
      className={`${className} rounded-sm shadow-md border border-amber-400/30`}
      aria-label="Flag of The Sovereign Republic of Aureon"
    >
      <defs>
        <linearGradient id="aureonBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#090d16" />
          <stop offset="100%" stopColor="#141b2e" />
        </linearGradient>
        <linearGradient id="aureonGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f5de93" />
          <stop offset="100%" stopColor="#b88d24" />
        </linearGradient>
        <linearGradient id="aureonCrystal" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#e9d5ff" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#581c87" />
        </linearGradient>
      </defs>
      <rect width="120" height="72" fill="url(#aureonBg)" />
      <path d="M0 54 L60 28 L120 54 L120 60 L60 34 L0 60 Z" fill="url(#aureonGold)" opacity="0.9" />
      <path d="M0 64 L120 64" stroke="#22d3ee" strokeWidth="2.5" opacity="0.85" />
      <circle cx="60" cy="30" r="14" fill="none" stroke="url(#aureonGold)" strokeWidth="1.5" opacity="0.8" />
      {/* Amethyst sovereign crystal emblem */}
      <polygon points="60,15 69,30 60,45 51,30" fill="url(#aureonCrystal)" />
      <polygon points="60,15 69,30 60,30" fill="#f3e8ff" opacity="0.4" />
    </svg>
  );
}
