import { useId } from 'react'

export interface PropPoliceMotoProps {
  /** Titik tengah X motor */
  x: number
  /** Garis kontak roda dengan aspal Y */
  y: number
  direction?: 'right' | 'left'
  scale?: number
  /** Jarak tempuh horizontal dalam pixel SVG (opsional jika x digerakkan lewat parent transform) */
  travelPx?: number
  /** Sudut putar roda manual dalam derajat ruang-dunia (opsional; default otomatis tanpa selip) */
  wheelAngleDeg?: number
  /** Fase strobo (angka bertambah kontinu untuk kedip merah-biru) */
  strobePhase?: number
  strobeOn?: boolean
  label?: string
}

const WHEEL_RADIUS = 5.6
const WHEEL_CY = -5.6
const SPOKE_ANGLES = [0, 72, 144, 216, 288]

/**
 * Prop motor patroli polisi ramping (0 filter kapur) lengkap dengan pengendara berhelm,
 * 2 roda bervelg 5 jari-jari bergulir fisis tanpa selip, lampu depan, dan strobo merah-biru.
 */
export function PropPoliceMoto({
  x,
  y,
  direction = 'right',
  scale = 1,
  travelPx,
  wheelAngleDeg,
  strobePhase = 0,
  strobeOn = true,
  label,
}: PropPoliceMotoProps) {
  const uid = useId().replace(/:/g, '')
  const hlId = `pm-hl-${uid}`
  const strobeId = `pm-st-${uid}`
  const flipX = direction === 'left' ? -1 : 1

  const effectiveTravelPx = travelPx ?? x
  const effectiveR = Math.max(0.5, WHEEL_RADIUS * scale)
  const worldAngleDeg = wheelAngleDeg ?? (effectiveTravelPx / effectiveR) * (180 / Math.PI)
  const localWheelAngleDeg = flipX * worldAngleDeg

  const isRedFlash = Math.sin(strobePhase) >= 0
  const strobeColor = isRedFlash ? '#ff3b3b' : '#38bdf8'

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Bayangan kontak tanah */}
      <ellipse cx="0" cy="0.5" rx="20" ry="2.6" fill="#050608" opacity="0.65" />

      <g transform={`scale(${flipX}, 1)`}>
        <defs>
          <linearGradient id={hlId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={strobeId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={strobeColor} stopOpacity="0.88" />
            <stop offset="100%" stopColor={strobeColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sorot lampu depan */}
        <polygon points="18,-13 44,-18 44,-6 18,-10" fill={`url(#${hlId})`} />

        {/* Dua roda bervelg 5 jari-jari + tapak putus-putus + titik pentil */}
        {[-12.5, 13.5].map((wx) => (
          <g key={`pmw-${wx}`} transform={`translate(${wx}, ${WHEEL_CY})`}>
            <circle cx="0" cy="0" r={WHEEL_RADIUS} fill="#0e1118" stroke="#94a3b8" strokeWidth="1.3" />
            <g transform={`rotate(${localWheelAngleDeg.toFixed(2)} 0 0)`}>
              <circle
                cx="0"
                cy="0"
                r={WHEEL_RADIUS - 0.75}
                fill="none"
                stroke="#e2e8f0"
                strokeOpacity="0.6"
                strokeWidth="1.1"
                strokeDasharray="3 2.5"
              />
              <circle cx="0" cy="0" r="3.1" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.95" />
              {SPOKE_ANGLES.map((deg) => {
                const rad = (deg * Math.PI) / 180
                const sx = Math.sin(rad) * 3.0
                const sy = -Math.cos(rad) * 3.0
                return (
                  <line
                    key={`pmsp-${deg}`}
                    x1="0"
                    y1="0"
                    x2={sx.toFixed(2)}
                    y2={sy.toFixed(2)}
                    stroke="#f1f5f9"
                    strokeOpacity="0.88"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                  />
                )
              })}
              <circle cx="0" cy="-2.45" r="1.05" fill="#fde047" />
              <circle cx="0" cy="0" r="1.05" fill="#38bdf8" />
            </g>
          </g>
        ))}

        {/* Rangka & bodi fairing motor patroli */}
        <path
          d="M -13 -6 L -6 -13 L 7 -13 L 15 -17 L 19 -11 L 12 -6 Z"
          fill="#1e293b"
          stroke="#e2e8f0"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Strip aksen biru polisi */}
        <line x1="-5" y1="-10.5" x2="14" y2="-10.5" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" />

        {/* Windshield depan */}
        <path d="M 11 -15 L 15.5 -20 L 17 -15 Z" fill="#38bdf8" fillOpacity="0.4" stroke="#7dd3fc" strokeWidth="0.9" />
        {/* Lampu depan */}
        <circle cx="18.2" cy="-12" r="1.8" fill="#fef08a" />

        {/* Tiang & lampu strobo belakang */}
        <line x1="-15" y1="-11" x2="-17" y2="-21" stroke="#94a3b8" strokeWidth="1.3" />
        {strobeOn ? <circle cx="-17" cy="-22" r="9.5" fill={`url(#${strobeId})`} /> : null}
        <circle
          cx="-17"
          cy="-22"
          r="2.4"
          fill={strobeOn ? strobeColor : '#475569'}
          stroke="#f8fafc"
          strokeWidth="0.6"
        />

        {/* Pengendara polisi berhelm */}
        <path
          d="M -2 -12 L 2 -7 L -1 -5"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M -5 -13 L 0 -22 L 6 -21 L 2 -12 Z"
          fill="#1e3a5f"
          stroke="#60a5fa"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <line x1="3" y1="-20" x2="11" y2="-16" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
        <circle cx="4.5" cy="-25.5" r="4" fill="#f8fafc" stroke="#38bdf8" strokeWidth="1.1" />
        <path d="M 6 -26.5 L 8.6 -26 L 8.2 -24 L 5.8 -24.5 Z" fill="#0f172a" />
      </g>

      {label ? (
        <text x="0" y="-33" textAnchor="middle" fill="#60a5fa" fontSize="9.2" fontWeight="700">
          {label}
        </text>
      ) : null}
    </g>
  )
}
