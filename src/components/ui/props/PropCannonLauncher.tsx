import { useId } from 'react'
import { CANNON_BARREL_LENGTH, CANNON_PIVOT_OFFSET_Y } from './cannonGeometry'

export interface PropCannonLauncherProps {
  /** Titik tengah X poros peluncur */
  x: number
  /** Garis kontak roda dengan permukaan Y */
  y: number
  /** Sudut elevasi laras dalam derajat di atas horizontal kanan (0 = datar kanan, 53 = miring ke atas kanan) */
  angleDeg: number
  scale?: number
  /** Intensitas kilatan tembakan lembut 0..1 */
  flashIntensity?: number
  color?: string
}

/**
 * Prop peluncur / meriam uji fisika modern tajam (0 filter kapur) beroda dan laras
 * yang dapat diputar sesuai `angleDeg` plus kilatan lembut tepat di ujung mulut laras.
 */
export function PropCannonLauncher({
  x,
  y,
  angleDeg,
  scale = 1,
  flashIntensity = 0,
  color = '#6ca6ff',
}: PropCannonLauncherProps) {
  const uid = useId().replace(/:/g, '')
  const flashId = `cn-fl-${uid}`

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={flashId} cx="15%" cy="50%" r="85%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#f6d878" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#f6d878" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Bayangan kontak dasar */}
      <ellipse cx="0" cy="0.5" rx="18" ry="2.6" fill="#050608" opacity="0.6" />

      {/* Laras peluncur berputar di poros (0, -10); ujung moncong tepat di (26, 0) */}
      <g transform={`translate(0, ${CANNON_PIVOT_OFFSET_Y}) rotate(${-angleDeg})`}>
        {/* Kilatan tembakan lembut tepat mulai dari mulut laras (26, 0) */}
        {flashIntensity > 0.02 ? (
          <g opacity={flashIntensity}>
            <ellipse
              cx={CANNON_BARREL_LENGTH + 5}
              cy="0"
              rx={13 * flashIntensity + 4}
              ry={7.5 * flashIntensity + 2}
              fill={`url(#${flashId})`}
            />
            <path
              d={`M ${CANNON_BARREL_LENGTH} 0 L ${CANNON_BARREL_LENGTH + 11} -5 M ${CANNON_BARREL_LENGTH} 0 L ${CANNON_BARREL_LENGTH + 15} 0 M ${CANNON_BARREL_LENGTH} 0 L ${CANNON_BARREL_LENGTH + 11} 5`}
              stroke="#fef08a"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {/* Badan laras modern berlapis */}
        <path
          d="M -10 -5.2 L 24 -3.8 L 24 3.8 L -10 5.2 Z"
          fill="#1f2533"
          stroke={color}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Cincin penguat laras & moncong berakhir tepat di x = 26 */}
        <rect
          x="6"
          y="-4.8"
          width="4"
          height="9.6"
          rx="1"
          fill="#2b3447"
          stroke={color}
          strokeOpacity="0.7"
          strokeWidth="0.9"
        />
        <rect
          x="22.5"
          y="-4.6"
          width="3.5"
          height="9.2"
          rx="1"
          fill="#334155"
          stroke="#cbd5e1"
          strokeWidth="1"
        />
        {/* Garis aksen bidik atas laras */}
        <line
          x1="-6"
          y1="-2.2"
          x2="18"
          y2="-1.6"
          stroke={color}
          strokeOpacity="0.4"
          strokeWidth="1"
        />
      </g>

      {/* Penyangga sasis meriam */}
      <path
        d="M -14 -2 L -5 -12 L 5 -12 L 12 -2 Z"
        fill="#181c26"
        stroke="#64748b"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Poros engsel laras */}
      <circle cx="0" cy={CANNON_PIVOT_OFFSET_Y} r="3" fill="#283042" stroke={color} strokeWidth="1.1" />

      {/* Roda dudukan bervelg */}
      <g transform="translate(-8, -4.8)">
        <circle cx="0" cy="0" r="4.8" fill="#0e1118" stroke="#94a3b8" strokeWidth="1.3" />
        <circle cx="0" cy="0" r="2" fill="#1f2737" stroke={color} strokeWidth="0.9" />
      </g>
      <g transform="translate(8, -4.8)">
        <circle cx="0" cy="0" r="4.8" fill="#0e1118" stroke="#94a3b8" strokeWidth="1.3" />
        <circle cx="0" cy="0" r="2" fill="#1f2737" stroke={color} strokeWidth="0.9" />
      </g>
    </g>
  )
}
