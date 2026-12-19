/** App mark: a gold eight-point star (a common Nusantara ornament motif) in a ring, on green. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill="#0f3d2e" />
      <circle cx="32" cy="32" r="20" fill="none" stroke="#d4a72c" strokeWidth="2.5" />
      <path d="M32 14 L36 28 L50 32 L36 36 L32 50 L28 36 L14 32 L28 28 Z" fill="#d4a72c" />
      <path d="M32 20 L34.5 29.5 L44 32 L34.5 34.5 L32 44 L29.5 34.5 L20 32 L29.5 29.5 Z" fill="#0f3d2e" transform="rotate(45 32 32)" opacity="0.9" />
      <circle cx="32" cy="32" r="3" fill="#f6ebc8" />
    </svg>
  )
}
