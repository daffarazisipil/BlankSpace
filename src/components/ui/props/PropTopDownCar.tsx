import { useId } from 'react'

export interface PropTopDownCarProps {
  /** Titik tengah X mobil pada kanvas SVG */
  x: number
  /** Titik tengah Y mobil pada kanvas SVG */
  y: number
  /** Sudut arah hadap mobil dalam derajat (0 = kanan, -20 = kanan-atas, +20 = kanan-bawah) */
  angle: number
  /** Warna aksen stroke & refleksi kaca (mis. '#38bdf8' untuk Mobil A, '#fb7185' untuk Mobil B) */
  color: string
  scale?: number
  headlightsOn?: boolean
  isBraking?: boolean
  /** Label opsional di atas/bawah mobil (tetap mendatar agar tajam & mudah dibaca) */
  label?: string
  labelOffsetX?: number
  labelOffsetY?: number
}

/**
 * Prop mobil tampak atas (bird's-eye view) super tajam (0 filter kapur).
 * Dirancang tetap jernih saat kamera SVG viewBox melakukan close-up ekstrem.
 */
export function PropTopDownCar({
  x,
  y,
  angle,
  color,
  scale = 1,
  headlightsOn = true,
  isBraking = false,
  label,
  labelOffsetX = 0,
  labelOffsetY = -18,
}: PropTopDownCarProps) {
  const uid = useId().replace(/:/g, '')
  const hlLeftId = `td-hl-l-${uid}`
  const hlRightId = `td-hl-r-${uid}`
  const glassId = `td-glass-${uid}`

  return (
    <g transform={`translate(${x}, ${y})`}>
      <g transform={`rotate(${angle}) scale(${scale})`}>
        <defs>
          <linearGradient id={hlLeftId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.46" />
            <stop offset="55%" stopColor="#fef08a" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={hlRightId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.46" />
            <stop offset="55%" stopColor="#fef08a" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={glassId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.45" />
            <stop offset="50%" stopColor="#0f172a" stopOpacity="0.88" />
            <stop offset="100%" stopColor={color} stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Sorot lampu depan ganda menyinari aspal di depan hidung mobil (+X) */}
        {headlightsOn ? (
          <g>
            <polygon points="18,-7.5 64,-18 64,-2 18,-3.5" fill={`url(#${hlLeftId})`} />
            <polygon points="18,3.5 64,2 64,18 18,7.5" fill={`url(#${hlRightId})`} />
          </g>
        ) : null}

        {/* Bayangan kontak tipis di aspal */}
        <rect x="-21" y="-11.5" width="43" height="23" rx="7" fill="#05070b" opacity="0.58" />

        {/* 4 roda tipis di sisi bodi */}
        <rect x="-15" y="-11.8" width="8.5" height="2.6" rx="1" fill="#0b0e14" stroke="#475569" strokeWidth="0.6" />
        <rect x="7" y="-11.8" width="8.5" height="2.6" rx="1" fill="#0b0e14" stroke="#475569" strokeWidth="0.6" />
        <rect x="-15" y="9.2" width="8.5" height="2.6" rx="1" fill="#0b0e14" stroke="#475569" strokeWidth="0.6" />
        <rect x="7" y="9.2" width="8.5" height="2.6" rx="1" fill="#0b0e14" stroke="#475569" strokeWidth="0.6" />

        {/* Spion samping aerodinamis */}
        <path d="M 5.5 -9.5 L 7.5 -13 L 9.5 -12.4 L 8 -9.5 Z" fill="#1e293b" stroke={color} strokeWidth="0.9" />
        <path d="M 5.5 9.5 L 7.5 13 L 9.5 12.4 L 8 9.5 Z" fill="#1e293b" stroke={color} strokeWidth="0.9" />

        {/* Bodi aerodinamis luar berlapis */}
        <path
          d="M -19 -6.5 C -19 -9.4, -15.5 -10.2, -10 -10.2 L 10 -10 C 15.5 -9.8, 20.5 -7.5, 21.5 -3.5 L 21.5 3.5 C 20.5 7.5, 15.5 9.8, 10 10 L -10 10.2 C -15.5 10.2, -19 9.4, -19 6.5 Z"
          fill="#1e293b"
          stroke={color}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Kontur kap mesin & lekuk bodi */}
        <path
          d="M 10 -7.2 L 17.5 -5.8 M 10 7.2 L 17.5 5.8"
          stroke={color}
          strokeOpacity="0.32"
          strokeWidth="0.9"
          strokeLinecap="round"
        />

        {/* Kaca depan reflektif */}
        <path
          d="M 4 -7.6 L 11.2 -6.2 C 12.2 -3, 12.2 3, 11.2 6.2 L 4 7.6 C 5.2 2.5, 5.2 -2.5, 4 -7.6 Z"
          fill={`url(#${glassId})`}
          stroke={color}
          strokeOpacity="0.5"
          strokeWidth="0.8"
        />
        {/* Kilau refleksi tipis di kaca depan */}
        <line x1="6.8" y1="-5.2" x2="9.4" y2="-2.2" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1" strokeLinecap="round" />

        {/* Atap kabin gelap berlapis */}
        <rect
          x="-8.5"
          y="-6.8"
          width="12.2"
          height="13.6"
          rx="3"
          fill="#283042"
          stroke={color}
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />

        {/* Kaca belakang reflektif */}
        <path
          d="M -15.2 -6.2 L -9.6 -7.2 C -10.4 -2.5, -10.4 2.5, -9.6 7.2 L -15.2 6.2 C -16 2.5, -16 -2.5, -15.2 -6.2 Z"
          fill={`url(#${glassId})`}
          stroke={color}
          strokeOpacity="0.4"
          strokeWidth="0.75"
        />

        {/* Lampu depan tajam */}
        <rect x="19" y="-7.6" width="2.2" height="3.2" rx="0.8" fill={headlightsOn ? '#fef08a' : '#64748b'} />
        <rect x="19" y="4.4" width="2.2" height="3.2" rx="0.8" fill={headlightsOn ? '#fef08a' : '#64748b'} />

        {/* Lampu rem belakang (menyala merah terang + pendar saat isBraking) */}
        <rect x="-19.8" y="-7.8" width="2.2" height="3.8" rx="0.8" fill={isBraking ? '#ff3b3b' : '#7f1d1d'} />
        <rect x="-19.8" y="4" width="2.2" height="3.8" rx="0.8" fill={isBraking ? '#ff3b3b' : '#7f1d1d'} />
        {isBraking ? (
          <g opacity="0.52">
            <ellipse cx="-22" cy="-5.8" rx="6.5" ry="4.5" fill="#ff3b3b" />
            <ellipse cx="-22" cy="5.8" rx="6.5" ry="4.5" fill="#ff3b3b" />
          </g>
        ) : null}
      </g>

      {/* Label datar tajam (tidak ikut berputar miring) */}
      {label ? (
        <g transform={`translate(${labelOffsetX}, ${labelOffsetY})`}>
          <rect
            x="-44"
            y="-9.5"
            width="88"
            height="16"
            rx="4"
            fill="#0d1017"
            fillOpacity="0.9"
            stroke={color}
            strokeOpacity="0.65"
            strokeWidth="0.9"
          />
          <text
            x="0"
            y="1.8"
            textAnchor="middle"
            fill={color}
            fontSize="8.6"
            fontWeight="700"
          >
            {label}
          </text>
        </g>
      ) : null}
    </g>
  )
}
