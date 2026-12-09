import { useId } from 'react'

export interface PropTrafficLightProps {
  /** Posisi X tiang lampu */
  x: number
  /** Posisi Y dasar tiang menyentuh tanah/trotoar */
  y: number
  activeLight: 'red' | 'yellow' | 'green'
  scale?: number
  /** Opsional: pembacaan spidometer digital rapi di sebelah/atas tiang */
  speedBadge?: string
}

/**
 * Prop tiang lampu lalu lintas realistis tajam (0 filter kapur) dengan radial glow
 * pada lensa aktif serta badge spidometer digital opsional.
 */
export function PropTrafficLight({
  x,
  y,
  activeLight,
  scale = 1,
  speedBadge,
}: PropTrafficLightProps) {
  const uid = useId().replace(/:/g, '')
  const redGlowId = `tl-red-${uid}`
  const yellowGlowId = `tl-yel-${uid}`
  const greenGlowId = `tl-grn-${uid}`

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={redGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff4d4d" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ff4d4d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={yellowGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#facc15" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={greenGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4ade80" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Dudukan dasar tiang */}
      <rect x="-5.5" y="-3" width="11" height="3" rx="1" fill="#334155" />
      {/* Tiang besi vertikal */}
      <rect x="-1.8" y="-44" width="3.6" height="41" fill="#475569" />

      {/* Rumah lampu lalu lintas */}
      <rect
        x="-7.5"
        y="-56"
        width="15"
        height="34"
        rx="3.5"
        fill="#141821"
        stroke="#475569"
        strokeWidth="1.2"
      />
      {/* Topi pelindung tipis di atas tiap lensa */}
      <line x1="-6" y1="-52.5" x2="6" y2="-52.5" stroke="#334155" strokeWidth="1" />
      <line x1="-6" y1="-42.5" x2="6" y2="-42.5" stroke="#334155" strokeWidth="1" />
      <line x1="-6" y1="-32.5" x2="6" y2="-32.5" stroke="#334155" strokeWidth="1" />

      {/* Lensa Merah */}
      {activeLight === 'red' ? <circle cx="0" cy="-48" r="10.5" fill={`url(#${redGlowId})`} /> : null}
      <circle
        cx="0"
        cy="-48"
        r="3.6"
        fill={activeLight === 'red' ? '#ff4d4d' : '#3a1a1c'}
        stroke={activeLight === 'red' ? '#fecaca' : '#522226'}
        strokeWidth="0.7"
      />

      {/* Lensa Kuning */}
      {activeLight === 'yellow' ? (
        <circle cx="0" cy="-38" r="10.5" fill={`url(#${yellowGlowId})`} />
      ) : null}
      <circle
        cx="0"
        cy="-38"
        r="3.6"
        fill={activeLight === 'yellow' ? '#facc15' : '#383016'}
        stroke={activeLight === 'yellow' ? '#fef08a' : '#52451c'}
        strokeWidth="0.7"
      />

      {/* Lensa Hijau */}
      {activeLight === 'green' ? (
        <circle cx="0" cy="-28" r="11" fill={`url(#${greenGlowId})`} />
      ) : null}
      <circle
        cx="0"
        cy="-28"
        r="3.6"
        fill={activeLight === 'green' ? '#4ade80' : '#163322'}
        stroke={activeLight === 'green' ? '#bbf7d0' : '#204a32'}
        strokeWidth="0.7"
      />

      {/* Badge spidometer digital opsional di atas lampu */}
      {speedBadge ? (
        <g transform="translate(0, -68)">
          <rect
            x="-26"
            y="-9"
            width="52"
            height="16"
            rx="4"
            fill="#0d1118"
            stroke={activeLight === 'green' ? '#4ade80' : '#64748b'}
            strokeWidth="1"
          />
          <text
            x="0"
            y="2.2"
            textAnchor="middle"
            fill={activeLight === 'green' ? '#86efac' : '#cbd5e1'}
            fontSize="8.6"
            fontWeight="700"
          >
            {speedBadge}
          </text>
        </g>
      ) : null}
    </g>
  )
}
