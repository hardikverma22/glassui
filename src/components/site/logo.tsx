/** The Glass UI mark: a glass with liquid whose surface curves at the walls. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={className}>
      <defs>
        <clipPath id="glass-logo-clip"><circle cx="32" cy="32" r="26" /></clipPath>
        <linearGradient id="glass-logo-liquid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4c8bb3" /><stop offset="1" stopColor="#2f6f96" /></linearGradient>
      </defs>
      <circle cx="32" cy="32" r="26" fill="rgb(255 255 255 / 0.55)" />
      <g clipPath="url(#glass-logo-clip)">
        <path d="M4 33 C 14 33 18 38 32 38 C 46 38 50 33 60 33 V64 H4 Z" fill="url(#glass-logo-liquid)" />
        <path d="M8 34 C 16 34.5 20 38.6 32 38.6 C 44 38.6 48 34.5 56 34" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <path d="M17 21 A 18 18 0 0 1 27 13" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeOpacity=".9" />
    </svg>
  )
}
