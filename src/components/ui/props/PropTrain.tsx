export interface PropTrainProps {
  x: number
  y: number
  color?: string
  direction?: 'right' | 'left'
  scale?: number
  /** Jarak tempuh horizontal dalam pixel SVG (opsional jika digerakkan lewat parent transform) */
  travelPx?: number
  /** Sudut putar roda bogie manual dalam derajat ruang-dunia (default otomatis tanpa selip) */
  wheelAngleDeg?: number
  label?: string
}

const WHEEL_RADIUS = 3.9
const WHEEL_CY = -3.9
const SPOKE_ANGLES = [0, 90, 180, 270]

export function PropTrain({
  x,
  y,
  color = '#60a5fa',
  direction = 'right',
  scale = 1,
  travelPx,
  wheelAngleDeg,
  label,
}: PropTrainProps) {
  const flipX = direction === 'left' ? -1 : 1

  const effectiveTravelPx = travelPx ?? x
  const effectiveR = Math.max(0.5, WHEEL_RADIUS * scale)
  const worldAngleDeg = wheelAngleDeg ?? (effectiveTravelPx / effectiveR) * (180 / Math.PI)
  const localWheelAngleDeg = flipX * worldAngleDeg

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="0.5" rx="32" ry="2.8" fill="#050608" opacity="0.65" />
      <g transform={`scale(${flipX}, 1)`}>
        {/* Badan lokomotif komuter ramping */}
        <path
          d="M -30 -5 L -30 -20 C -30 -22, -28 -23, -25 -23 L 18 -23 C 24 -23, 29 -17, 30 -10 L 30 -5 Z"
          fill="#1f2533"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Strip aksen bodi */}
        <line x1="-29" y1="-9.5" x2="29" y2="-9.5" stroke={color} strokeWidth="2" strokeOpacity="0.6" />
        {/* Kaca masinis depan */}
        <path d="M 16 -20.5 L 23.5 -20.5 L 27 -13 L 16 -13 Z" fill={color} fillOpacity="0.45" />
        {/* 3 Jendela penumpang */}
        {[-23, -11, 1].map((jx) => (
          <rect
            key={`tw-${jx}`}
            x={jx}
            y="-19.5"
            width="8.5"
            height="6"
            rx="1.2"
            fill="#283042"
            stroke={color}
            strokeOpacity="0.55"
            strokeWidth="0.9"
          />
        ))}
        {/* Lampu depan */}
        <circle cx="28" cy="-7.5" r="1.7" fill="#fef08a" />

        {/* 4 Roda bogie berputar fisis tanpa selip + jari-jari terang + tapak + titik pentil */}
        {[-21, -11, 11, 21].map((wx) => (
          <g key={`twh-${wx}`} transform={`translate(${wx}, ${WHEEL_CY})`}>
            <circle cx="0" cy="0" r={WHEEL_RADIUS} fill="#0e1118" stroke="#94a3b8" strokeWidth="1.15" />
            <g transform={`rotate(${localWheelAngleDeg.toFixed(2)} 0 0)`}>
              <circle
                cx="0"
                cy="0"
                r={WHEEL_RADIUS - 0.65}
                fill="none"
                stroke="#e2e8f0"
                strokeOpacity="0.55"
                strokeWidth="0.9"
                strokeDasharray="3 2.5"
              />
              <circle cx="0" cy="0" r="2.2" fill="#1f2737" stroke={color} strokeWidth="0.8" />
              {SPOKE_ANGLES.map((deg) => {
                const rad = (deg * Math.PI) / 180
                const sx = Math.sin(rad) * 2.15
                const sy = -Math.cos(rad) * 2.15
                return (
                  <line
                    key={`tsp-${deg}`}
                    x1="0"
                    y1="0"
                    x2={sx.toFixed(2)}
                    y2={sy.toFixed(2)}
                    stroke="#f1f5f9"
                    strokeOpacity="0.88"
                    strokeWidth="0.85"
                    strokeLinecap="round"
                  />
                )
              })}
              <circle cx="0" cy="-1.75" r="0.85" fill="#fde047" />
              <circle cx="0" cy="0" r="0.8" fill={color} />
            </g>
          </g>
        ))}
      </g>

      {label ? (
        <text x="0" y="-28" textAnchor="middle" fill={color} fontSize="9.2" fontWeight="700">
          {label}
        </text>
      ) : null}
    </g>
  )
}

export interface PropStationProps {
  x: number
  y: number
  label: string
  color?: string
}

export function PropStation({ x, y, label, color = '#94a3b8' }: PropStationProps) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Atap kanopi peron */}
      <path d="M -24 -26 L 24 -26 L 20 -21 L -20 -21 Z" fill="#283042" stroke={color} strokeWidth="1.2" />
      {/* 2 Tiang penyangga */}
      <line x1="-14" y1="-21" x2="-14" y2="-4" stroke={color} strokeWidth="1.6" />
      <line x1="14" y1="-21" x2="14" y2="-4" stroke={color} strokeWidth="1.6" />
      {/* Lantai peron */}
      <rect x="-26" y="-4" width="52" height="4.5" rx="1.2" fill="#181c26" stroke={color} strokeWidth="1.1" />
      {/* Papan nama stasiun */}
      <text x="0" y="-30" textAnchor="middle" fill={color} fontSize="8.8" fontWeight="700">
        {label}
      </text>
    </g>
  )
}
