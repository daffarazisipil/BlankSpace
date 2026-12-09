import type { ScienceTileIconKind, ScienceTileItem } from '../../data/orbitTiles'

export function TileSvgIcon({
  kind,
  className = 'h-8 w-8 sm:h-9 sm:w-9',
}: {
  kind: ScienceTileIconKind
  className?: string
}) {
  switch (kind) {
    case 'atom':
      return (
        <svg viewBox="0 0 40 40" className={`${className} text-[#0b1310]`} fill="none" aria-hidden="true">
          <ellipse cx="20" cy="20" rx="15" ry="6" stroke="currentColor" strokeWidth="2.2" />
          <ellipse
            cx="20"
            cy="20"
            rx="15"
            ry="6"
            transform="rotate(60 20 20)"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <ellipse
            cx="20"
            cy="20"
            rx="15"
            ry="6"
            transform="rotate(120 20 20)"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle cx="20" cy="20" r="3.4" fill="currentColor" />
        </svg>
      )
    case 'prism':
      return (
        <svg viewBox="0 0 40 40" className={`${className} text-[#1c0c04]`} fill="none" aria-hidden="true">
          <polygon
            points="20,7 33,31 7,31"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
            fill="rgba(255,255,255,0.28)"
          />
          <line x1="4" y1="22" x2="14" y2="19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="25" y1="18" x2="36" y2="14" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <line x1="26" y1="21" x2="36" y2="21" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <line x1="27" y1="24" x2="36" y2="28" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      )
    case 'magnet':
      return (
        <svg viewBox="0 0 40 40" className={`${className} text-[#1f0707]`} fill="none" aria-hidden="true">
          <path
            d="M11 10V21C11 26 15 30 20 30C25 30 29 26 29 21V10"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <line x1="9" y1="13" x2="13" y2="13" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="27" y1="13" x2="31" y2="13" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 6L20 11L24 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'flask':
      return (
        <svg viewBox="0 0 40 40" className={`${className} text-[#04221e]`} fill="none" aria-hidden="true">
          <path
            d="M16 8H24M17.5 8V15.5L10.5 29C9.8 30.4 10.8 32 12.4 32H27.6C29.2 32 30.2 30.4 29.5 29L22.5 15.5V8"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M13.5 24.5H26.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="28" r="1.5" fill="currentColor" />
          <circle cx="22.5" cy="27.2" r="1.2" fill="currentColor" />
        </svg>
      )
    case 'dna':
      return (
        <svg viewBox="0 0 40 40" className={`${className} text-[#260617]`} fill="none" aria-hidden="true">
          <path
            d="M12 7C12 14 28 14 28 20C28 26 12 26 12 33"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M28 7C28 14 12 14 12 20C12 26 28 26 28 33"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line x1="15" y1="11" x2="25" y2="11" stroke="currentColor" strokeWidth="1.9" />
          <line x1="15" y1="29" x2="25" y2="29" stroke="currentColor" strokeWidth="1.9" />
          <line x1="16.5" y1="20" x2="23.5" y2="20" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      )
    case 'planet':
      return (
        <svg viewBox="0 0 40 40" className={`${className} text-[#081633]`} fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="9" stroke="currentColor" strokeWidth="2.4" fill="rgba(255,255,255,0.22)" />
          <ellipse
            cx="20"
            cy="20"
            rx="16"
            ry="5.2"
            transform="rotate(-24 20 20)"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle cx="31" cy="12" r="1.8" fill="currentColor" />
        </svg>
      )
    case 'graph':
      return (
        <svg viewBox="0 0 40 40" className={`${className} text-[#211502]`} fill="none" aria-hidden="true">
          <path d="M9 31V9M9 31H32" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M12 27C15 26 17 16 21 16C25 16 26 23 31 11"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="21" cy="16" r="2.2" fill="currentColor" />
          <circle cx="31" cy="11" r="2.2" fill="currentColor" />
        </svg>
      )
    case 'wave':
      return (
        <svg viewBox="0 0 40 40" className={`${className} text-[#1c072e]`} fill="none" aria-hidden="true">
          <path
            d="M6 20C9 10 13 10 16 20C19 30 23 30 26 20C29 10 32 10 34 20"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <line x1="6" y1="20" x2="34" y2="20" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 3" />
        </svg>
      )
  }
}

export function ScienceTileBox({
  tile,
  isHighlighted = false,
  isDimmed = false,
  sizeClass = 'h-14 w-14 sm:h-16 sm:w-16',
}: {
  tile: ScienceTileItem
  isHighlighted?: boolean
  isDimmed?: boolean
  sizeClass?: string
}) {
  return (
    <span
      className={`flex items-center justify-center rounded-2xl border transition-all duration-200 ${sizeClass} ${
        isHighlighted
          ? 'scale-108 border-white/95'
          : isDimmed
            ? 'scale-95 border-white/15 opacity-55'
            : 'border-white/25 opacity-95'
      }`}
      style={{
        background: tile.surfaceBg,
        boxShadow: isHighlighted
          ? `0 0 32px 4px ${tile.accentHex}88, 0 0 12px 1px ${tile.accentHex}`
          : `0 0 22px 0px ${tile.accentHex}50`,
      }}
    >
      <TileSvgIcon kind={tile.iconKind} />
    </span>
  )
}
