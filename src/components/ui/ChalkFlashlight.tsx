import { useId } from 'react'

export interface ChalkFlashlightProps {
  x: number
  y: number
  direction: 'down' | 'left' | 'right' | 'up'
  beamLength: number
  beamSpread?: number
  color: string
  coreColor?: string
  isOn?: boolean
  scale?: number
  onClick?: () => void
  ariaLabel?: string
}

const DIRECTION_ANGLE: Record<ChalkFlashlightProps['direction'], number> = {
  right: 0,
  down: 90,
  left: 180,
  up: -90,
}

export function ChalkFlashlight({
  x,
  y,
  direction,
  beamLength,
  beamSpread = 26,
  color,
  coreColor = '#fef9c3',
  isOn = true,
  scale = 0.95,
  onClick,
  ariaLabel,
}: ChalkFlashlightProps) {
  const uid = useId().replace(/:/g, '')
  const beamId = `chalk-fl-beam-${uid}`
  const glowId = `chalk-fl-glow-${uid}`
  const angle = DIRECTION_ANGLE[direction]

  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle})`}>
      <defs>
        <linearGradient
          id={beamId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2={beamLength}
          y2="0"
        >
          <stop offset="0%" stopColor={color} stopOpacity="0.34" />
          <stop offset="50%" stopColor={color} stopOpacity="0.13" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>

        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={coreColor} stopOpacity="0.9" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Kerucut Cahaya (di belakang badan senter, 0 filter kapur) */}
      {isOn ? (
        <g aria-hidden="true" className="pointer-events-none">
          <polygon
            points={`0,-9 ${beamLength},${-beamSpread} ${beamLength},${beamSpread} 0,9`}
            fill={`url(#${beamId})`}
          />
          {/* 2 Garis Tepi Cahaya Halus */}
          <line
            x1="0"
            y1="-9"
            x2={beamLength}
            y2={-beamSpread}
            stroke={color}
            strokeWidth="0.8"
            strokeOpacity="0.22"
          />
          <line
            x1="0"
            y1="9"
            x2={beamLength}
            y2={beamSpread}
            stroke={color}
            strokeWidth="0.8"
            strokeOpacity="0.22"
          />
          {/* Garis Bantu Proyeksi Putus-Putus di Tengah */}
          <line
            x1="2"
            y1="0"
            x2={beamLength}
            y2="0"
            stroke={color}
            strokeWidth="1.2"
            strokeDasharray="4 4"
            strokeOpacity="0.65"
          />
        </g>
      ) : null}

      {/* Glow Lensa + Badan Senter Solid (tajam, simetris, 0 filter kapur) */}
      <g
        transform={`scale(${scale})`}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        aria-label={onClick ? ariaLabel : undefined}
        aria-pressed={onClick ? isOn : undefined}
        onClick={onClick}
        onKeyDown={
          onClick
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onClick()
                }
              }
            : undefined
        }
        className={onClick ? 'cursor-pointer focus:outline-none' : undefined}
      >
        {onClick ? <rect x="-42" y="-16" width="48" height="32" fill="transparent" /> : null}

        {isOn ? <ellipse cx="1" cy="0" rx="7" ry="13" fill={`url(#${glowId})`} /> : null}

        {/* Tutup Belakang */}
        <rect
          x="-36"
          y="-6.5"
          width="5"
          height="13"
          rx="2"
          fill="#181c26"
          stroke={color}
          strokeWidth="1.3"
        />
        {/* Gagang Silinder */}
        <rect
          x="-32"
          y="-6"
          width="20"
          height="12"
          rx="2"
          fill="#1f2533"
          stroke={color}
          strokeWidth="1.4"
        />
        {/* 3 Garis Grip Tipis di Gagang */}
        <line x1="-27" y1="-3.5" x2="-27" y2="3.5" stroke={color} strokeOpacity="0.35" strokeWidth="1" />
        <line x1="-24" y1="-3.5" x2="-24" y2="3.5" stroke={color} strokeOpacity="0.35" strokeWidth="1" />
        <line x1="-21" y1="-3.5" x2="-21" y2="3.5" stroke={color} strokeOpacity="0.35" strokeWidth="1" />
        {/* Tombol Saklar Kecil di Samping Gagang */}
        <rect x="-19" y="-8.2" width="5.5" height="2.4" rx="1" fill={isOn ? color : '#64748b'} />
        {/* Kepala Corong (Bezel) */}
        <path
          d="M -12 -6 L -3 -10.5 L 0 -10.5 L 0 10.5 L -3 10.5 L -12 6 Z"
          fill="#283042"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Kaca Lensa Depan */}
        <rect
          x="-2"
          y="-8.8"
          width="3.2"
          height="17.6"
          rx="1.6"
          fill={isOn ? coreColor : '#334155'}
        />
      </g>
    </g>
  )
}
