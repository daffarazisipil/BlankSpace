export interface PropCourierProps {
  /** Titik tengah horizontal kurir */
  x: number
  /** Garis kontak telapak kaki dengan lantai/jalan */
  y: number
  color?: string
  direction?: 'right' | 'left'
  /** Fase ayunan langkah kaki dalam radian (0 = diam) */
  stridePhase?: number
  scale?: number
  label?: string
}

export function PropCourier({
  x,
  y,
  color = '#facc15',
  direction = 'right',
  stridePhase = 0,
  scale = 1,
  label,
}: PropCourierProps) {
  const flipX = direction === 'left' ? -1 : 1
  const legSwing = Math.sin(stridePhase) * 5.5
  const armSwing = Math.cos(stridePhase) * 4

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Bayangan kontak tanah */}
      <ellipse cx="0" cy="0.5" rx="9" ry="2.2" fill="#050608" opacity="0.65" />

      <g transform={`scale(${flipX}, 1)`}>
        {/* Kaki belakang */}
        <line
          x1="-1"
          y1="-11"
          x2={-1 - legSwing}
          y2="-1"
          stroke="#64748b"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Kaki depan */}
        <line
          x1="1"
          y1="-11"
          x2={1 + legSwing}
          y2="-1"
          stroke="#e2e8f0"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Badan / jaket kurir */}
        <rect
          x="-5.5"
          y="-23"
          width="11"
          height="13"
          rx="3"
          fill="#1f2533"
          stroke={color}
          strokeWidth="1.4"
        />

        {/* Tas paket kurir di punggung/samping */}
        <rect
          x="-11"
          y="-21"
          width="6.5"
          height="9"
          rx="1.6"
          fill="#283042"
          stroke="#facc15"
          strokeWidth="1.2"
        />
        {/* Tali selempang */}
        <line x1="-5" y1="-22" x2="4" y2="-13" stroke="#facc15" strokeWidth="1.1" strokeOpacity="0.85" />

        {/* Lengan mengayun */}
        <line
          x1="1"
          y1="-20"
          x2={3 + armSwing}
          y2="-12"
          stroke={color}
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Kepala & topi kurir */}
        <circle cx="0.5" cy="-27.5" r="4.2" fill="#181c26" stroke={color} strokeWidth="1.3" />
        <path d="M -3.5 -29.5 L 5 -29.5 L 7.5 -28 L -3.5 -28 Z" fill={color} />
      </g>

      {label ? (
        <text x="0" y="-36" textAnchor="middle" fill={color} fontSize="9.2" fontWeight="700">
          {label}
        </text>
      ) : null}
    </g>
  )
}
