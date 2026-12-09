export interface PropCliffSeaSceneProps {
  /** Lebar total kanvas (default 460) */
  width?: number
  /** Koordinat X tepi kanan tebing (kaki tebing / x = 0 m) */
  cliffEdgeX?: number
  /** Koordinat Y puncak tebing */
  cliffTopY: number
  /** Koordinat Y permukaan laut di kanan bawah */
  seaY: number
  /** Label ketinggian tebing (mis. "60 m") */
  cliffLabel?: string
  /** Fase animasi ombak air laut halus */
  wavePhase?: number
  /** Posisi X pelampung target opsional di permukaan laut */
  buoyX?: number
  buoyLabel?: string
  buoyColor?: string
  /** Posisi X dan progres cipratan air (0..1) saat proyektil menyebur ke laut */
  splashX?: number
  splashProgress?: number
  splashColor?: string
}

/**
 * Prop penampang tebing batu berlapis & permukaan laut berombak halus tajam (0 filter kapur)
 * lengkap dengan garis ukur tebing, pelampung target, dan animasi cipratan air.
 */
export function PropCliffSeaScene({
  width = 460,
  cliffEdgeX = 112,
  cliffTopY,
  seaY,
  cliffLabel = '60 m',
  wavePhase = 0,
  buoyX,
  buoyLabel,
  buoyColor = '#f6d878',
  splashX,
  splashProgress = 0,
  splashColor = '#7fd1a8',
}: PropCliffSeaSceneProps) {
  const waveShift = (wavePhase * 14) % 36

  return (
    <g>
      {/* Badan air laut gelap matte di sisi kanan */}
      <rect x={cliffEdgeX - 8} y={seaY} width={width - cliffEdgeX + 8} height={320 - seaY} fill="#0e1b2a" />
      <line x1={cliffEdgeX - 6} y1={seaY} x2={width} y2={seaY} stroke="#38bdf8" strokeOpacity="0.65" strokeWidth="1.8" />

      {/* Ombak permukaan halus bergerak */}
      <g stroke="#38bdf8" strokeOpacity="0.3" strokeWidth="1.15" fill="none" strokeLinecap="round">
        {[0, 1].map((row) => {
          const wy = seaY + 9 + row * 12
          return Array.from({ length: 10 }).map((_, col) => {
            const wx = cliffEdgeX + col * 38 - waveShift + row * 14
            if (wx < cliffEdgeX - 4 || wx > width - 22) return null
            return (
              <path
                key={`wv-${row}-${col}`}
                d={`M ${wx} ${wy} Q ${wx + 9} ${wy - 2.6} ${wx + 18} ${wy}`}
              />
            )
          })
        })}
      </g>

      {/* Tebing batu berlapis di sisi kiri */}
      <path
        d={`M 0 ${cliffTopY} L ${cliffEdgeX} ${cliffTopY} L ${cliffEdgeX - 4} ${cliffTopY + 34} L ${cliffEdgeX + 3} ${(cliffTopY + seaY) / 2} L ${cliffEdgeX - 2} ${seaY + 24} L 0 ${seaY + 24} Z`}
        fill="#1a1e28"
        stroke="#475569"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Lapisan strata batu horizontal tipis */}
      <g stroke="#2a3142" strokeWidth="1.1">
        <line x1="6" y1={cliffTopY + 24} x2={cliffEdgeX - 8} y2={cliffTopY + 27} />
        <line x1="6" y1={cliffTopY + 54} x2={cliffEdgeX - 6} y2={cliffTopY + 51} />
        <line x1="6" y1={cliffTopY + 86} x2={cliffEdgeX - 5} y2={cliffTopY + 89} />
      </g>
      {/* Lapisan permukaan atas tebing */}
      <line x1="0" y1={cliffTopY} x2={cliffEdgeX} y2={cliffTopY} stroke="#475569" strokeWidth="3" />

      {/* Garis ukur ketinggian tebing di sisi kiri dinding */}
      {cliffLabel ? (
        <g>
          <line x1="30" y1={cliffTopY} x2="30" y2={seaY} stroke="#6ca6ff" strokeWidth="1.3" strokeDasharray="4 3" />
          <line x1="24" y1={cliffTopY} x2="36" y2={cliffTopY} stroke="#6ca6ff" strokeWidth="1.4" />
          <line x1="24" y1={seaY} x2="36" y2={seaY} stroke="#6ca6ff" strokeWidth="1.4" />
          <rect x="8" y={(cliffTopY + seaY) / 2 - 10} width="44" height="18" rx="4" fill="#0d1118" stroke="#6ca6ff" strokeOpacity="0.7" strokeWidth="1" />
          <text x="30" y={(cliffTopY + seaY) / 2 + 2.5} textAnchor="middle" fill="#93c5fd" fontSize="9.2" fontWeight="700">
            {cliffLabel}
          </text>
        </g>
      ) : null}

      {/* Pelampung target di permukaan laut */}
      {typeof buoyX === 'number' ? (
        <g transform={`translate(${buoyX}, ${seaY})`}>
          <ellipse cx="0" cy="1" rx="11" ry="2.6" fill="#0b1522" stroke={buoyColor} strokeOpacity="0.7" strokeWidth="1" />
          <path d="M -6 0 L -4 -8 L 4 -8 L 6 0 Z" fill="#1f2533" stroke={buoyColor} strokeWidth="1.3" />
          <line x1="0" y1="-8" x2="0" y2="-18" stroke={buoyColor} strokeWidth="1.3" />
          <circle cx="0" cy="-19" r="2.2" fill={buoyColor} />
          {buoyLabel ? (
            <text x="0" y="16" textAnchor="middle" fill={buoyColor} fontSize="8.8" fontWeight="700">
              {buoyLabel}
            </text>
          ) : null}
        </g>
      ) : null}

      {/* Animasi cipratan air saat peluru menyebur ke permukaan laut */}
      {typeof splashX === 'number' && splashProgress > 0.01 ? (
        <g transform={`translate(${splashX}, ${seaY})`} opacity={Math.max(0, 1 - splashProgress * 0.85)}>
          <ellipse
            cx="0"
            cy="1"
            rx={5 + splashProgress * 22}
            ry={1.5 + splashProgress * 3.8}
            fill="none"
            stroke={splashColor}
            strokeWidth="1.5"
          />
          {[-14, -6, 6, 14].map((dx, i) => {
            const lift = Math.sin(splashProgress * Math.PI) * (i === 1 || i === 2 ? 22 : 14)
            return (
              <circle
                key={`sp-${dx}`}
                cx={dx * splashProgress}
                cy={-lift}
                r="2.1"
                fill={splashColor}
              />
            )
          })}
        </g>
      ) : null}
    </g>
  )
}
