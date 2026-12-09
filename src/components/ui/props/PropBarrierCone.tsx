export interface PropBarrierConeProps {
  /** Titik tengah X penghalang jalan */
  x: number
  /** Garis kontak aspal Y */
  y: number
  /** Jika true, kerucut terpental miring dengan efek benturan saat tertabrak */
  isHit?: boolean
  scale?: number
  label?: string
}

/**
 * Prop kerucut lalu lintas oranye-putih reflektif + palang penghalang jalan tajam (0 filter kapur).
 * Mendukung animasi state tertabrak (isHit) untuk simulasi pengereman gagal.
 */
export function PropBarrierCone({
  x,
  y,
  isHit = false,
  scale = 1,
  label,
}: PropBarrierConeProps) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Bayangan dasar */}
      <ellipse cx="0" cy="1" rx="18" ry="2.6" fill="#050608" opacity="0.6" />

      {/* Palang penghalang bergaris peringatan */}
      <g transform={isHit ? 'translate(10, -4) rotate(26)' : undefined}>
        <line x1="-11" y1="-15" x2="-11" y2="0" stroke="#64748b" strokeWidth="1.8" />
        <line x1="11" y1="-15" x2="11" y2="0" stroke="#64748b" strokeWidth="1.8" />
        <rect
          x="-15"
          y="-20"
          width="30"
          height="6.5"
          rx="1.5"
          fill="#f97316"
          stroke="#fed7aa"
          strokeWidth="0.9"
        />
        {/* Strip reflektif putih miring pada palang */}
        <path
          d="M -10 -20 L -6 -13.5 M -1 -20 L 3 -13.5 M 8 -20 L 12 -13.5"
          stroke="#f8fafc"
          strokeWidth="2.4"
        />
      </g>

      {/* Kerucut 1 (kiri depan) */}
      <g transform={isHit ? 'translate(8, -2) rotate(58)' : 'translate(-12, 2)'}>
        <rect x="-5.5" y="-2" width="11" height="2.4" rx="1" fill="#c2410c" />
        <polygon points="-4,-2 4,-2 1.2,-14 -1.2,-14" fill="#f97316" stroke="#fdba74" strokeWidth="0.7" />
        <polygon points="-2.8,-6.5 2.8,-6.5 2.1,-9.5 -2.1,-9.5" fill="#f8fafc" />
      </g>

      {/* Kerucut 2 (kanan depan) */}
      <g transform={isHit ? 'translate(22, -6) rotate(78)' : 'translate(12, 2)'}>
        <rect x="-5.5" y="-2" width="11" height="2.4" rx="1" fill="#c2410c" />
        <polygon points="-4,-2 4,-2 1.2,-14 -1.2,-14" fill="#f97316" stroke="#fdba74" strokeWidth="0.7" />
        <polygon points="-2.8,-6.5 2.8,-6.5 2.1,-9.5 -2.1,-9.5" fill="#f8fafc" />
      </g>

      {/* Efek garis benturan tajam bila tertabrak */}
      {isHit ? (
        <g stroke="#fde047" strokeWidth="1.6" strokeLinecap="round">
          <line x1="-6" y1="-22" x2="-12" y2="-28" />
          <line x1="2" y1="-25" x2="3" y2="-33" />
          <line x1="11" y1="-22" x2="17" y2="-28" />
        </g>
      ) : null}

      {label ? (
        <text
          x="0"
          y={isHit ? '-36' : '-26'}
          textAnchor="middle"
          fill={isHit ? '#fca5a5' : '#fdba74'}
          fontSize="9"
          fontWeight="700"
        >
          {label}
        </text>
      ) : null}
    </g>
  )
}
