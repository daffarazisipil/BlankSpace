import { Link } from 'react-router-dom'

export interface BlankspaceMarkProps {
  className?: string
}

/**
 * Monogram geometris "BS" (BYD Open-Stroke Matte Style, ArtCraft Option 04).
 * Menggunakan stroke="currentColor" agar otomatis mengikuti warna tema & state hover.
 */
export function BlankspaceMark({ className = 'h-3.5 w-auto' }: BlankspaceMarkProps) {
  return (
    <svg
      viewBox="0 0 162 72"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* B — Open-left 3-rail BYD loop */}
      <path
        d="M 0 5.75 H 53.5 A 15.125 15.125 0 0 1 53.5 36 H 0 M 0 36 H 56 A 15.125 15.125 0 0 1 56 66.25 H 0"
        stroke="currentColor"
        strokeWidth="11.5"
        strokeLinecap="butt"
        strokeLinejoin="round"
      />
      {/* S — 3-rail BYD serpentine aligned with B */}
      <path
        d="M 161 5.75 H 111.5 A 15.125 15.125 0 0 0 111.5 36 H 140.5 A 15.125 15.125 0 0 1 140.5 66.25 H 91"
        stroke="currentColor"
        strokeWidth="11.5"
        strokeLinecap="butt"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface LogoProps {
  variant?: 'default' | 'inverted'
  to?: string
}

export function Logo({ variant = 'default', to = '/' }: LogoProps) {
  const isInverted = variant === 'inverted'

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
      aria-label="blankspace - Kembali ke Beranda"
    >
      <span
        className={`flex h-9 w-11 items-center justify-center rounded-lg px-1.5 ${
          isInverted
            ? 'border border-[#f2f1ee]/20 bg-[#181a20] text-[#f2f1ee]'
            : 'bg-[#121316] text-[#f2f1ee] shadow-xs'
        }`}
      >
        <BlankspaceMark className="h-3.5 w-auto" />
      </span>
      <span
        className={`ac-brand-text text-[15px] font-extrabold uppercase leading-none tracking-[0.06em] ${
          isInverted ? 'text-white' : 'text-[#121316]'
        }`}
      >
        BLANKSPACE
      </span>
    </Link>
  )
}
