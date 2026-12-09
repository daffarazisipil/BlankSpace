export interface PropDropZoneProps {
  /** Titik tengah X posko bantuan */
  x: number
  /** Garis permukaan tanah Y */
  y: number
  scale?: number
  /** Fase kibaran bendera (radian kontinu) */
  flagPhase?: number
  /** Sorot hijau ketika paket mendarat tepat di posko */
  isHit?: boolean
  label?: string
}

/**
 * Prop area Posko bantuan matte tajam (0 filter kapur): tenda lapangan,
 * bantalan target palang pendaratan, dan bendera berkibar.
 */
export function PropDropZone({
  x,
  y,
  scale = 1,
  flagPhase = 0,
  isHit = false,
  label = 'Posko Bantuan',
}: PropDropZoneProps) {
  const accent = isHit ? '#7fd1a8' : '#f6d878'
  const wave = Math.sin(flagPhase) * 2.2

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Landasan/bantalan target pendaratan di tanah */}
      <ellipse cx="0" cy="0" rx="28" ry="4.2" fill="#181c26" stroke={accent} strokeWidth="1.3" strokeOpacity="0.85" />
      <ellipse cx="0" cy="0" rx="14" ry="2.2" fill={accent} fillOpacity={isHit ? '0.32' : '0.16'} />

      {/* Tenda lapangan matte di samping kiri landasan */}
      <g transform="translate(-14, 0)">
        <polygon
          points="-14,0 0,-20 14,0"
          fill="#1f2533"
          stroke="#94a3b8"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Pintu tenda gelap */}
        <polygon points="-4.5,0 0,-10 4.5,0" fill="#101218" stroke="#475569" strokeWidth="0.9" />
        {/* Simbol palang bantuan pada dinding tenda */}
        <line x1="5.5" y1="-8.5" x2="5.5" y2="-4.5" stroke="#f2726f" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="3.5" y1="-6.5" x2="7.5" y2="-6.5" stroke="#f2726f" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* Tiang bendera berkibar di samping kanan */}
      <g transform="translate(20, 0)">
        <line x1="0" y1="0" x2="0" y2="-28" stroke="#94a3b8" strokeWidth="1.5" />
        <path
          d={`M 0 -28 Q 7 ${-29 + wave} 14 ${-25 - wave * 0.5} Q 7 ${-21 + wave * 0.5} 0 -20 Z`}
          fill={accent}
          fillOpacity="0.85"
        />
      </g>

      {label ? (
        <text x="0" y="15" textAnchor="middle" fill={accent} fontSize="9.2" fontWeight="700">
          {label}
        </text>
      ) : null}
    </g>
  )
}
