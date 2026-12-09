export interface PropDroneProps {
  x: number
  y: number
  color?: string
  /** Fase putaran baling-baling (dalam radian) */
  rotorPhase?: number
  /** Kemiringan badan drone saat meluncur (-12..12 derajat) */
  tiltDeg?: number
  scale?: number
  isActive?: boolean
  label?: string
}

export function PropDrone({
  x,
  y,
  color = '#60a5fa',
  rotorPhase = 0,
  tiltDeg = 0,
  scale = 1,
  isActive = true,
  label,
}: PropDroneProps) {
  // Lebar proyeksi baling-baling berputar mulus 3D
  const rotorW = isActive ? 5 + Math.abs(Math.cos(rotorPhase)) * 9 : 11

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g transform={`rotate(${tiltDeg})`}>
        {/* Lengan motor kiri & kanan */}
        <line x1="-18" y1="-2" x2="18" y2="-2" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        {/* Kaki pendaratan tipis */}
        <path d="M -9 3 L -12 10 M 9 3 L 12 10" stroke="#64748b" strokeWidth="1.4" strokeLinecap="round" />

        {/* Badan inti drone */}
        <path
          d="M -10 -4 L 10 -4 L 13 1 L 8 4 L -8 4 L -13 1 Z"
          fill="#1f2533"
          stroke={color}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Kamera gimbal di bawah badan */}
        <rect x="-3.5" y="4" width="7" height="5" rx="1.5" fill="#181c26" stroke="#94a3b8" strokeWidth="1.1" />
        <circle cx="0" cy="6.5" r="1.4" fill={color} />

        {/* Lampu LED indikator status */}
        <circle cx="0" cy="-1.2" r="1.7" fill={isActive ? '#4ade80' : '#f2726f'} />

        {/* Motor & baling-baling kiri/kanan berputar */}
        {[-18, 18].map((mx) => (
          <g key={`rot-${mx}`}>
            <rect x={mx - 2.2} y="-6.5" width="4.4" height="4.5" rx="1" fill="#283042" stroke={color} strokeWidth="1" />
            <line
              x1={mx - rotorW}
              y1="-7.5"
              x2={mx + rotorW}
              y2="-7.5"
              stroke="#e2e8f0"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity={isActive ? 0.85 : 0.55}
            />
            {isActive ? (
              <ellipse cx={mx} cy="-7.5" rx={rotorW + 2} ry="1.6" fill={color} opacity="0.2" />
            ) : null}
          </g>
        ))}
      </g>

      {label ? (
        <text x="0" y="-14" textAnchor="middle" fill={color} fontSize="9.2" fontWeight="700">
          {label}
        </text>
      ) : null}
    </g>
  )
}
