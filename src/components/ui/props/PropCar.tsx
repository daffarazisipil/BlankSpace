import { useId } from 'react'

export interface PropCarProps {
  /** Titik tengah horizontal mobil dalam koordinat SVG */
  x: number
  /** Garis kontak roda dengan aspal jalan */
  y: number
  color?: string
  direction?: 'right' | 'left'
  variant?: 'sedan' | 'pickup'
  scale?: number
  isBraking?: boolean
  headlightsOn?: boolean
  /**
   * Jarak tempuh horizontal dalam pixel SVG (opsional — gunakan jika mobil digerakkan
   * lewat parent `<g transform="translate(posX, posY)">` dengan `x={0}`).
   * Jika tidak diisi, otomatis memakai nilai `x` untuk rotasi ban tanpa selip.
   */
  travelPx?: number
  /**
   * Sudut putar ban manual dalam derajat ruang-dunia (+ = searah jarum jam / maju ke kanan).
   * Jika kosong, dihitung otomatis secara fisis tanpa selip: θ = (travelPx / (R * scale)) * (180 / π).
   */
  wheelAngleDeg?: number
  label?: string
}

const WHEEL_RADIUS = 5.6
const WHEEL_CY = -5.6
const SPOKE_ANGLES = [0, 72, 144, 216, 288]

export function PropCar({
  x,
  y,
  color = '#60a5fa',
  direction = 'right',
  variant = 'sedan',
  scale = 1,
  isBraking = false,
  headlightsOn = true,
  travelPx,
  wheelAngleDeg,
  label,
}: PropCarProps) {
  const uid = useId().replace(/:/g, '')
  const beamId = `prop-car-hl-${uid}`
  const flipX = direction === 'left' ? -1 : 1

  // Fisika rotasi roda tanpa selip: θ = (Δx / R_eff) * (180 / π)
  // Dikalikan flipX agar ketika bodi di-mirror scale(-1, 1), arah putar ruang-dunia tetap 100% benar!
  const effectiveTravelPx = travelPx ?? x
  const effectiveR = Math.max(0.5, WHEEL_RADIUS * scale)
  const worldAngleDeg = wheelAngleDeg ?? (effectiveTravelPx / effectiveR) * (180 / Math.PI)
  const localWheelAngleDeg = flipX * worldAngleDeg

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Bayangan kontak tanah */}
      <ellipse cx="0" cy="0.5" rx="26" ry="3" fill="#050608" opacity="0.65" />

      <g transform={`scale(${flipX}, 1)`}>
        <defs>
          <linearGradient id={beamId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Sorot lampu depan lembut */}
        {headlightsOn ? (
          <polygon points="24,-10 50,-16 50,-3 24,-7" fill={`url(#${beamId})`} />
        ) : null}

        {/* Badan utama mobil */}
        {variant === 'pickup' ? (
          <>
            <path
              d="M -25 -6 L -25 -14 L -6 -14 L -4 -22 L 10 -22 L 16 -14 L 25 -12 L 26 -6 Z"
              fill="#1f2533"
              stroke={color}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Kaca kabin pikap */}
            <path
              d="M -2 -20 L 9 -20 L 13.5 -14 L -2 -14 Z"
              fill={color}
              fillOpacity="0.34"
            />
            {/* Bak belakang pikap */}
            <rect
              x="-23"
              y="-12.5"
              width="15"
              height="4"
              rx="1"
              fill="#181c26"
              stroke={color}
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
          </>
        ) : (
          <>
            <path
              d="M -25 -6 L -24 -13 L -15 -14 L -9 -22 L 8 -22 L 15 -14 L 24 -12 L 26 -6 Z"
              fill="#1f2533"
              stroke={color}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Kaca depan & samping sedan */}
            <path
              d="M -7 -20 L 7 -20 L 12.5 -14 L -12 -14 Z"
              fill={color}
              fillOpacity="0.34"
            />
            <line x1="0" y1="-20" x2="0" y2="-14" stroke="#181c26" strokeWidth="1.2" />
          </>
        )}

        {/* Garis aksen pintu */}
        <line x1="-18" y1="-9.5" x2="18" y2="-9.5" stroke={color} strokeOpacity="0.32" strokeWidth="1" />

        {/* Lampu depan */}
        <rect x="23" y="-11" width="3" height="3.2" rx="1" fill={headlightsOn ? '#fef08a' : '#475569'} />

        {/* Lampu rem belakang (menyala merah terang saat isBraking) */}
        <rect
          x="-26"
          y="-11.5"
          width="3"
          height="4"
          rx="1"
          fill={isBraking ? '#ff3b3b' : '#7f1d1d'}
        />
        {isBraking ? (
          <ellipse cx="-27.5" cy="-9.5" rx="5.5" ry="6" fill="#ff3b3b" opacity="0.32" />
        ) : null}

        {/* Dua Roda Bervelg 5 Jari-Jari + Tapak Putus-Putus + Titik Pentil Terang */}
        {[-15, 15].map((wx) => (
          <g key={`wh-${wx}`} transform={`translate(${wx}, ${WHEEL_CY})`}>
            {/* Ban karet luar */}
            <circle cx="0" cy="0" r={WHEEL_RADIUS} fill="#0e1118" stroke="#94a3b8" strokeWidth="1.25" />

            {/* Grup berputar tepat di pusat roda (0, 0) */}
            <g transform={`rotate(${localWheelAngleDeg.toFixed(2)} 0 0)`}>
              {/* Ring tapak ban putus-putus */}
              <circle
                cx="0"
                cy="0"
                r={WHEEL_RADIUS - 0.75}
                fill="none"
                stroke="#e2e8f0"
                strokeOpacity="0.58"
                strokeWidth="1.1"
                strokeDasharray="3 2.5"
              />
              {/* Lingkar velg dalam */}
              <circle cx="0" cy="0" r="3.1" fill="#1f2737" stroke={color} strokeWidth="0.95" />
              {/* 5 jari-jari velg kontras tinggi */}
              {SPOKE_ANGLES.map((deg) => {
                const rad = (deg * Math.PI) / 180
                const sx = Math.sin(rad) * 3.0
                const sy = -Math.cos(rad) * 3.0
                return (
                  <line
                    key={`sp-${deg}`}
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
              {/* Titik pentil / aksen kuning terang agar arah putar langsung terlihat jelas */}
              <circle cx="0" cy="-2.45" r="1.05" fill="#fde047" />
              {/* Poros tengah velg */}
              <circle cx="0" cy="0" r="1.05" fill={color} />
            </g>
          </g>
        ))}
      </g>

      {/* Label ringkas tajam di atas atap (tidak ikut terbalik jika menghadap kiri) */}
      {label ? (
        <text x="0" y="-26" textAnchor="middle" fill={color} fontSize="9.2" fontWeight="700">
          {label}
        </text>
      ) : null}
    </g>
  )
}
