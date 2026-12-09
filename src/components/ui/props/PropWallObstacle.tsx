export interface PropWallObstacleProps {
  /** Titik tengah X dinding */
  x: number
  /** Garis permukaan tanah Y */
  groundY: number
  /** Tinggi dinding dalam pixel SVG */
  heightPx: number
  /** Lebar dinding dalam pixel SVG (default 18) */
  widthPx?: number
  /** Label ketinggian dinding (mis. "8 m") */
  heightLabel?: string
  /** Label celah aman opsional di atas dinding saat bola berhasil lewat */
  clearanceLabel?: string
}

/**
 * Prop dinding penghalang bata gelap berlapis tajam (0 filter kapur) lengkap dengan
 * pola nat bata, garis skala ketinggian rapi, dan penanda aman saat bola melintas di atasnya.
 */
export function PropWallObstacle({
  x,
  groundY,
  heightPx,
  widthPx = 18,
  heightLabel,
  clearanceLabel,
}: PropWallObstacleProps) {
  const topY = groundY - heightPx
  const leftX = x - widthPx / 2
  const rows = Math.max(3, Math.floor(heightPx / 9))
  const rowH = heightPx / rows

  return (
    <g>
      {/* Badan dinding bata gelap matte */}
      <rect
        x={leftX}
        y={topY}
        width={widthPx}
        height={heightPx}
        rx="1.5"
        fill="#232836"
        stroke="#64748b"
        strokeWidth="1.3"
      />
      {/* Topi beton tipis di puncak dinding */}
      <rect
        x={leftX - 2}
        y={topY - 2.5}
        width={widthPx + 4}
        height="4"
        rx="1"
        fill="#334155"
        stroke="#94a3b8"
        strokeWidth="0.9"
      />

      {/* Pola nat batu bata rapi */}
      <g stroke="#3f485e" strokeWidth="0.85">
        {Array.from({ length: rows - 1 }).map((_, idx) => {
          const ly = topY + (idx + 1) * rowH
          const midOffset = idx % 2 === 0 ? widthPx * 0.42 : widthPx * 0.62
          return (
            <g key={`wb-${idx}`}>
              <line x1={leftX + 1} y1={ly} x2={leftX + widthPx - 1} y2={ly} />
              <line x1={leftX + midOffset} y1={ly - rowH} x2={leftX + midOffset} y2={ly} />
            </g>
          )
        })}
      </g>

      {/* Garis ukur ketinggian dinding di sisi kanan */}
      {heightLabel ? (
        <g>
          <line x1={leftX + widthPx + 7} y1={topY} x2={leftX + widthPx + 7} y2={groundY} stroke="#f2726f" strokeWidth="1.2" strokeDasharray="3 2.5" />
          <line x1={leftX + widthPx + 4} y1={topY} x2={leftX + widthPx + 10} y2={topY} stroke="#f2726f" strokeWidth="1.2" />
          <line x1={leftX + widthPx + 4} y1={groundY} x2={leftX + widthPx + 10} y2={groundY} stroke="#f2726f" strokeWidth="1.2" />
          <text
            x={leftX + widthPx + 14}
            y={(topY + groundY) / 2 + 3}
            fill="#fca5a5"
            fontSize="8.8"
            fontWeight="700"
          >
            {heightLabel}
          </text>
        </g>
      ) : null}

      {/* Penanda celah aman hijau di atas dinding bila bola lolos */}
      {clearanceLabel ? (
        <g transform={`translate(${x}, ${topY - 14})`}>
          <rect x="-42" y="-9.5" width="84" height="17" rx="4" fill="#0f2419" stroke="#7fd1a8" strokeWidth="1" />
          <text x="0" y="2.2" textAnchor="middle" fill="#86efac" fontSize="8.2" fontWeight="700">
            {clearanceLabel}
          </text>
        </g>
      ) : null}
    </g>
  )
}
