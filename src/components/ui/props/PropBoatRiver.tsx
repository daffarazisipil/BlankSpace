export interface PropBoatRiverProps {
  width?: number
  riverTopY?: number
  riverBottomY?: number
  /** Posisi X & Y perahu di atas sungai */
  boatX: number
  boatY: number
  /** Arah haluan perahu (0 = kanan, -90 = atas tegak lurus tepi) */
  headingDeg?: number
  /** Fase animasi aliran arus sungai ke kanan (pixel offset 0..40) */
  flowOffset?: number
  /** Posisi X dermaga target di tepi atas */
  dockX?: number
  dockLabel?: string
  boatColor?: string
}

export function PropBoatRiver({
  width = 420,
  riverTopY = 34,
  riverBottomY = 166,
  boatX,
  boatY,
  headingDeg = -90,
  flowOffset = 0,
  dockX,
  dockLabel = 'Dermaga',
  boatColor = '#facc15',
}: PropBoatRiverProps) {
  const riverHeight = riverBottomY - riverTopY
  const shift = flowOffset % 44

  return (
    <g>
      {/* Tepi atas & tepi bawah sungai */}
      <rect x="8" y="8" width={width - 16} height={riverTopY - 8} rx="4" fill="#151d21" stroke="#283b36" strokeWidth="1.2" />
      <rect
        x="8"
        y={riverBottomY}
        width={width - 16}
        height="26"
        rx="4"
        fill="#151d21"
        stroke="#283b36"
        strokeWidth="1.2"
      />

      {/* Badan air sungai */}
      <rect
        x="8"
        y={riverTopY}
        width={width - 16}
        height={riverHeight}
        fill="#0f1b2b"
        stroke="#243b59"
        strokeWidth="1.3"
      />

      {/* Garis arus air bergerak halus ke hilir (kanan) */}
      <g stroke="#38bdf8" strokeOpacity="0.28" strokeWidth="1.2" strokeLinecap="round">
        {[0.22, 0.48, 0.76].map((frac, row) => {
          const cy = riverTopY + riverHeight * frac
          return Array.from({ length: 8 }).map((_, col) => {
            const xStart = 20 + col * 52 + ((shift + row * 15) % 44) - 22
            if (xStart < 14 || xStart > width - 38) return null
            return (
              <path
                key={`fl-${row}-${col}`}
                d={`M ${xStart} ${cy} Q ${xStart + 10} ${cy - 3} ${xStart + 20} ${cy}`}
                fill="none"
              />
            )
          })
        })}
      </g>

      {/* Dermaga target opsional di tepi seberang (atas) */}
      {typeof dockX === 'number' ? (
        <g>
          <rect
            x={dockX - 18}
            y={riverTopY - 6}
            width="36"
            height="10"
            rx="2"
            fill="#1f2c27"
            stroke="#4ade80"
            strokeWidth="1.4"
          />
          <text x={dockX} y={riverTopY - 11} textAnchor="middle" fill="#4ade80" fontSize="9.2" fontWeight="700">
            {dockLabel}
          </text>
        </g>
      ) : null}

      {/* Perahu kurir berhaluan tajam (tampak atas) */}
      <g transform={`translate(${boatX}, ${boatY}) rotate(${headingDeg})`}>
        {/* Riak buritan air */}
        <path d="M -16 -5 L -24 -9 M -16 5 L -24 9" stroke="#38bdf8" strokeOpacity="0.5" strokeWidth="1.1" strokeLinecap="round" />
        {/* Lambung perahu berhaluan tajam */}
        <path
          d="M -15 -7 L 5 -7 C 12 -7, 18 -3, 21 0 C 18 3, 12 7, 5 7 L -15 7 Z"
          fill="#1f2533"
          stroke={boatColor}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Dek kabin & paket di tengah perahu */}
        <rect x="-10" y="-4.5" width="13" height="9" rx="2" fill="#283042" stroke={boatColor} strokeOpacity="0.6" strokeWidth="1" />
        <rect x="-6" y="-2.5" width="5" height="5" rx="0.8" fill="#181c26" stroke="#facc15" strokeWidth="0.9" />
      </g>
    </g>
  )
}
