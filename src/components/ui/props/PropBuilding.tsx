export interface PropBuildingProps {
  /** Sisi kiri gedung X */
  x?: number
  /** Lebar badan gedung */
  width?: number
  /** Koordinat Y atap / balkon */
  roofY: number
  /** Koordinat Y permukaan tanah aspal */
  groundY: number
  /** Jumlah lantai jendela visual */
  floors?: number
  /** Opsional: tampilkan balkon menonjol di tepi kanan atap */
  showBalcony?: boolean
  /** Opsional: tampilkan garis ukur ketinggian vertikal di sisi kiri gedung */
  rulerLabel?: string
  /** Warna aksen garis ukur */
  rulerColor?: string
  /** Lebar total tanah aspal (default 460) */
  canvasWidth?: number
}

/**
 * Prop penampang gedung bertingkat modern tajam (0 filter kapur) lengkap dengan
 * jendela bercahaya redup, pagar atap/balkon, tanah aspal, dan garis ukur tinggi rapi.
 */
export function PropBuilding({
  x = 92,
  width = 112,
  roofY,
  groundY,
  floors = 5,
  showBalcony = false,
  rulerLabel,
  rulerColor = '#60a5fa',
  canvasWidth = 460,
}: PropBuildingProps) {
  const height = Math.max(40, groundY - roofY)
  const rightX = x + width
  const floorH = height / floors
  const cols = 3
  const padX = 14
  const winW = (width - padX * 2 - (cols - 1) * 10) / cols
  const winH = Math.min(18, Math.max(8, floorH * 0.48))

  return (
    <g>
      {/* Permukaan tanah aspal & rumput gelap di bawah */}
      <rect x="8" y={groundY} width={canvasWidth - 16} height="22" rx="3" fill="#151922" stroke="#2c3446" strokeWidth="1.2" />
      <line x1="16" y1={groundY + 7} x2={canvasWidth - 16} y2={groundY + 7} stroke="#475569" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="10 8" />

      {/* Badan utama gedung bertingkat */}
      <rect
        x={x}
        y={roofY}
        width={width}
        height={height}
        fill="#181c26"
        stroke="#334155"
        strokeWidth="1.4"
      />
      {/* Pelapis fasad vertikal tipis */}
      <rect x={x + 4} y={roofY + 4} width={width - 8} height={height - 4} fill="#1f2533" opacity="0.55" />

      {/* Lantai & deretan jendela bercahaya redup */}
      {Array.from({ length: floors }).map((_, row) => {
        const fy = roofY + 8 + row * floorH
        return (
          <g key={`fl-${row}`}>
            {/* Garis tipis pemisah antar lantai */}
            {row > 0 ? (
              <line x1={x + 3} y1={roofY + row * floorH} x2={rightX - 3} y2={roofY + row * floorH} stroke="#283042" strokeWidth="1" />
            ) : null}
            {Array.from({ length: cols }).map((__, col) => {
              const wx = x + padX + col * (winW + 10)
              const isLit = (row + col) % 2 === 0
              return (
                <rect
                  key={`wn-${row}-${col}`}
                  x={wx}
                  y={fy}
                  width={winW}
                  height={winH}
                  rx="1.5"
                  fill={isLit ? '#fef08a' : '#111622'}
                  fillOpacity={isLit ? 0.16 : 0.9}
                  stroke={isLit ? '#fde047' : '#2e374a'}
                  strokeOpacity={isLit ? 0.4 : 0.75}
                  strokeWidth="0.9"
                />
              )
            })}
          </g>
        )
      })}

      {/* Ledge & pagar pengaman atap */}
      <rect x={x - 3} y={roofY - 3} width={width + 6} height="5" rx="1.5" fill="#283042" stroke="#64748b" strokeWidth="1.1" />
      <g stroke="#64748b" strokeWidth="1.1" opacity="0.85">
        <line x1={x + 2} y1={roofY - 12} x2={rightX - 2} y2={roofY - 12} />
        {Array.from({ length: 7 }).map((_, i) => {
          const rx = x + 4 + (i * (width - 8)) / 6
          return <line key={`rl-${i}`} x1={rx} y1={roofY - 12} x2={rx} y2={roofY - 3} />
        })}
      </g>

      {/* Balkon menonjol di tepi kanan jika diaktifkan */}
      {showBalcony ? (
        <g>
          <rect x={rightX} y={roofY - 2} width="26" height="5" rx="1.5" fill="#283042" stroke="#94a3b8" strokeWidth="1.1" />
          <line x1={rightX} y1={roofY - 12} x2={rightX + 24} y2={roofY - 12} stroke="#94a3b8" strokeWidth="1.2" />
          <line x1={rightX + 8} y1={roofY - 12} x2={rightX + 8} y2={roofY - 2} stroke="#64748b" strokeWidth="1" />
          <line x1={rightX + 16} y1={roofY - 12} x2={rightX + 16} y2={roofY - 2} stroke="#64748b" strokeWidth="1" />
          <line x1={rightX + 24} y1={roofY - 12} x2={rightX + 24} y2={roofY - 2} stroke="#94a3b8" strokeWidth="1.2" />
        </g>
      ) : null}

      {/* Garis ukur ketinggian vertikal rapi di sisi kiri gedung */}
      {rulerLabel ? (
        <g>
          <line x1={x - 24} y1={roofY} x2={x - 24} y2={groundY} stroke={rulerColor} strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1={x - 30} y1={roofY} x2={x - 18} y2={roofY} stroke={rulerColor} strokeWidth="1.5" />
          <line x1={x - 30} y1={groundY} x2={x - 18} y2={groundY} stroke={rulerColor} strokeWidth="1.5" />
          <rect
            x={x - 56}
            y={(roofY + groundY) / 2 - 10}
            width="42"
            height="18"
            rx="4"
            fill="#0d1118"
            stroke={rulerColor}
            strokeOpacity="0.7"
            strokeWidth="1"
          />
          <text
            x={x - 35}
            y={(roofY + groundY) / 2 + 2.5}
            textAnchor="middle"
            fill={rulerColor}
            fontSize="9.4"
            fontWeight="700"
          >
            {rulerLabel}
          </text>
        </g>
      ) : null}
    </g>
  )
}
