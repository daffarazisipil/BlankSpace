export interface PropRoadSceneProps {
  /** Lebar total SVG (default 420) */
  width?: number
  /** Koordinat Y bagian atas aspal jalan (default 58) */
  roadY?: number
  /** Tinggi jalan aspal (default 36, gunakan ~54 untuk 2 lajur) */
  roadHeight?: number
  /** Jumlah lajur (1 atau 2) */
  lanes?: 1 | 2
  /** Daftar patok meteran { x: koordinat pixel, label: teks } */
  ticks?: Array<{ x: number; label: string; highlight?: boolean }>
  /** Posisi X bendera target opsional */
  flagX?: number
  flagLabel?: string
  flagColor?: string
  /** Tampilkan pagar komplek tipis di atas trotoar */
  showFence?: boolean
}

export function PropRoadScene({
  width = 420,
  roadY = 58,
  roadHeight = 36,
  lanes = 1,
  ticks = [],
  flagX,
  flagLabel,
  flagColor = '#4ade80',
  showFence = false,
}: PropRoadSceneProps) {
  const roadBottom = roadY + roadHeight
  const midY = roadY + roadHeight / 2

  return (
    <g>
      {/* Tepi rumput / trotoar atas tipis */}
      <rect x="8" y={roadY - 7} width={width - 16} height="7" rx="2" fill="#151c22" stroke="#283542" strokeWidth="1" />

      {/* Pagar komplek tipis opsional */}
      {showFence ? (
        <g stroke="#334155" strokeWidth="1.1" opacity="0.75">
          <line x1="16" y1={roadY - 14} x2={width - 16} y2={roadY - 14} />
          <line x1="16" y1={roadY - 10} x2={width - 16} y2={roadY - 10} />
          {Array.from({ length: Math.floor((width - 32) / 22) + 1 }).map((_, idx) => (
            <line
              key={`fp-${idx}`}
              x1={16 + idx * 22}
              y1={roadY - 17}
              x2={16 + idx * 22}
              y2={roadY - 7}
            />
          ))}
        </g>
      ) : null}

      {/* Badan aspal jalan berlapis */}
      <rect
        x="8"
        y={roadY}
        width={width - 16}
        height={roadHeight}
        rx="4"
        fill="#181c26"
        stroke="#2c3446"
        strokeWidth="1.3"
      />
      {/* Lapisan bahu tipis atas & bawah */}
      <line x1="14" y1={roadY + 3.5} x2={width - 14} y2={roadY + 3.5} stroke="#2a3244" strokeWidth="1" />
      <line x1="14" y1={roadBottom - 3.5} x2={width - 14} y2={roadBottom - 3.5} stroke="#2a3244" strokeWidth="1" />

      {/* Marka jalan putus-putus */}
      <line
        x1="18"
        y1={midY}
        x2={width - 18}
        y2={midY}
        stroke={lanes === 2 ? '#facc15' : '#64748b'}
        strokeOpacity={lanes === 2 ? 0.5 : 0.45}
        strokeWidth={lanes === 2 ? 1.5 : 1.2}
        strokeDasharray="10 8"
      />

      {/* Patok meteran rapi di tepi bawah jalan */}
      {ticks.map((tk, idx) => (
        <g key={`rtk-${idx}`}>
          <line
            x1={tk.x}
            y1={roadBottom}
            x2={tk.x}
            y2={roadBottom + 6}
            stroke={tk.highlight ? '#4ade80' : '#64748b'}
            strokeWidth={tk.highlight ? '1.6' : '1.2'}
          />
          <text
            x={tk.x}
            y={roadBottom + 17}
            textAnchor="middle"
            fill={tk.highlight ? '#4ade80' : '#9ea2b0'}
            fontSize="9.2"
            fontWeight={tk.highlight ? '700' : '500'}
          >
            {tk.label}
          </text>
        </g>
      ))}

      {/* Bendera & garis finish target opsional */}
      {typeof flagX === 'number' ? (
        <g>
          <line
            x1={flagX}
            y1={roadY}
            x2={flagX}
            y2={roadBottom}
            stroke={flagColor}
            strokeWidth="1.5"
            strokeDasharray="3 2"
            opacity="0.7"
          />
          <line
            x1={flagX}
            y1={roadY - 26}
            x2={flagX}
            y2={roadY}
            stroke={flagColor}
            strokeWidth="1.6"
          />
          <polygon
            points={`${flagX},${roadY - 26} ${flagX + 16},${roadY - 21} ${flagX},${roadY - 15}`}
            fill={flagColor}
            fillOpacity="0.85"
          />
          {flagLabel ? (
            <text
              x={flagX}
              y={roadY - 30}
              textAnchor="middle"
              fill={flagColor}
              fontSize="9.2"
              fontWeight="700"
            >
              {flagLabel}
            </text>
          ) : null}
        </g>
      ) : null}
    </g>
  )
}
