export interface ChalkCargoPlaneProps {
  x: number
  y: number
  color: string
  scale?: number
  opacity?: number
  dashed?: boolean
}

export function ChalkCargoPlane({
  x,
  y,
  color,
  scale = 1,
  opacity = 1,
  dashed = false,
}: ChalkCargoPlaneProps) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
      {/* Badan pesawat + sirip ekor tinggi + ramp kargo belakang */}
      <path
        d="M -15 -6 L 15 -6 C 23 -6, 28 -2, 28 1 C 28 4, 23 5, 16 5 L -10 5 L -24 0 L -28 -14 L -22 -14 L -15 -6 Z"
        fill="#1f2533"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeDasharray={dashed ? '3 2' : undefined}
      />
      {/* Kaca kokpit depan */}
      <path d="M 15 -4.2 L 20.5 -4.2 L 23.5 -1.2 L 15 -1.2 Z" fill={color} fillOpacity="0.45" />
      {/* Garis badan & 3 jendela kecil */}
      <line x1="-13" y1="0.8" x2="14" y2="0.8" stroke={color} strokeOpacity="0.3" strokeWidth="1" />
      <circle cx="-7" cy="-3.2" r="1" fill={color} fillOpacity="0.6" />
      <circle cx="-2" cy="-3.2" r="1" fill={color} fillOpacity="0.6" />
      <circle cx="3" cy="-3.2" r="1" fill={color} fillOpacity="0.6" />
      {/* Sayap utama miring (3D) */}
      <path
        d="M -4 -0.5 L 9 -0.5 L 3 3.8 L -9 3.8 Z"
        fill="#2b3447"
        stroke={color}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Mesin kecil di bawah sayap */}
      <rect
        x="1"
        y="3.2"
        width="6.5"
        height="2.6"
        rx="1.2"
        fill="#181c26"
        stroke={color}
        strokeWidth="1"
      />
    </g>
  )
}
