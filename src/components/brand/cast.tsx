export function Chinedu({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden>
      <circle cx="40" cy="40" r="40" fill="#F6C453" />
      <circle cx="40" cy="34" r="16" fill="#8D5A3C" />
      <path d="M24 28c2-12 30-14 32 0-6-6-26-6-32 0z" fill="#2A2118" />
      <circle cx="34" cy="34" r="1.6" fill="#2A2118" />
      <circle cx="46" cy="34" r="1.6" fill="#2A2118" />
      <path d="M36 40c1.4 2 6.6 2 8 0" fill="none" stroke="#2A2118" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M22 62c4-12 32-12 36 0v18H22z" fill="#6A38E0" />
      <path d="M30 54h20v8H30z" fill="#F6C453" />
    </svg>
  );
}

export function Guardian({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden>
      <circle cx="40" cy="40" r="40" fill="#FFE08A" />
      <circle cx="40" cy="34" r="15" fill="#A56B45" />
      <path d="M22 36c0-16 36-18 36 0-8-8-28-8-36 0z" fill="#3A2418" />
      <circle cx="34" cy="34" r="1.5" fill="#2A2118" />
      <circle cx="46" cy="34" r="1.5" fill="#2A2118" />
      <path d="M35 40c2 2 8 2 10 0" fill="none" stroke="#2A2118" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M20 64c6-14 34-14 40 0v16H20z" fill="#F2B84B" />
    </svg>
  );
}

export function Teacher({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden>
      <circle cx="40" cy="40" r="40" fill="#D7F1FF" />
      <circle cx="40" cy="34" r="15" fill="#8D5A3C" />
      <path d="M24 30c2-10 30-10 32 0v4H24z" fill="#24180F" />
      <rect x="30" y="32" width="20" height="6" rx="3" fill="none" stroke="#2E2458" strokeWidth="1.4" />
      <circle cx="34" cy="35" r="1.4" fill="#2A2118" />
      <circle cx="46" cy="35" r="1.4" fill="#2A2118" />
      <path d="M22 66c5-14 31-14 36 0v14H22z" fill="#3E8BFF" />
      <path d="M38 50h4l-2 10z" fill="#FF6B8A" />
    </svg>
  );
}

export function SplashScene() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B388FF" />
          <stop offset="46%" stopColor="#7A49F0" />
          <stop offset="100%" stopColor="#5B2AD4" />
        </linearGradient>
      </defs>
      <rect width="390" height="844" fill="url(#sky)" />
      <ellipse cx="70" cy="120" rx="54" ry="22" fill="#FFFFFF" opacity="0.28" />
      <ellipse cx="300" cy="160" rx="70" ry="24" fill="#FFFFFF" opacity="0.22" />
      <ellipse cx="40" cy="760" rx="120" ry="70" fill="#7DDE72" />
      <ellipse cx="210" cy="790" rx="180" ry="90" fill="#63C85A" />
      <ellipse cx="340" cy="770" rx="120" ry="70" fill="#8BE57A" />
      <g transform="translate(46 690)">
        <rect x="0" y="18" width="36" height="46" rx="4" fill="#FF7D79" />
        <rect x="40" y="8" width="34" height="56" rx="4" fill="#FFC043" />
        <rect x="78" y="22" width="32" height="42" rx="4" fill="#43BFA3" />
        <text x="12" y="48" fill="#fff" fontSize="16" fontWeight="800">1</text>
        <text x="50" y="44" fill="#fff" fontSize="16" fontWeight="800">2</text>
        <text x="86" y="50" fill="#fff" fontSize="16" fontWeight="800">3</text>
      </g>
    </svg>
  );
}
