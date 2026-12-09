export interface PropWellSceneProps {
  /** Titik tengah X sumur (default 210) */
  cx?: number
  /** Koordinat Y bibir atas sumur / permukaan tanah */
  rimY?: number
  /** Koordinat Y dasar sumur (termasuk air) */
  bottomY?: number
  /** Lebar lubang lorong dalam sumur */
  shaftWidth?: number
  /** Koordinat Y permukaan air di dalam sumur */
  waterY: number
  /** Progres animasi riak air saat kerikil menyentuh permukaan (0 = tidak ada, 0..1 = mengembang) */
  rippleProgress?: number
  /** Warna aksen permukaan air (hijau saat tepat, biru normal) */
  waterAccent?: string
  /** Lebar total kanvas */
  canvasWidth?: number
}

/**
 * Prop penampang vertikal sumur batu bata gelap tajam (0 filter kapur) dari mulut sumur
 * berbingkai kayu/batu, dinding batu bata turun ke bawah, hingga permukaan air beriak.
 */
export function PropWellScene({
  cx = 210,
  rimY = 64,
  bottomY = 304,
  shaftWidth = 86,
  waterY,
  rippleProgress = 0,
  waterAccent = '#38bdf8',
  canvasWidth = 460,
}: PropWellSceneProps) {
  const leftInner = cx - shaftWidth / 2
  const rightInner = cx + shaftWidth / 2
  const wallThick = 24
  const shaftHeight = bottomY - rimY
  const waterHeight = Math.max(12, bottomY - waterY)
  const brickRows = Math.floor(shaftHeight / 14)

  return (
    <g>
      {/* Potongan tanah gelap di kiri dan kanan sumur */}
      <rect x="8" y={rimY} width={leftInner - wallThick - 8} height={shaftHeight} fill="#141316" stroke="#26242b" strokeWidth="1" />
      <rect x={rightInner + wallThick} y={rimY} width={canvasWidth - 8 - (rightInner + wallThick)} height={shaftHeight} fill="#141316" stroke="#26242b" strokeWidth="1" />
      {/* Garis rumput permukaan tanah */}
      <line x1="8" y1={rimY} x2={leftInner - wallThick} y2={rimY} stroke="#365347" strokeWidth="3" />
      <line x1={rightInner + wallThick} y1={rimY} x2={canvasWidth - 8} y2={rimY} stroke="#365347" strokeWidth="3" />

      {/* Rongga gelap lorong sumur */}
      <rect x={leftInner} y={rimY} width={shaftWidth} height={shaftHeight} fill="#090b10" />

      {/* Dinding batu bata kiri & kanan */}
      <rect x={leftInner - wallThick} y={rimY - 12} width={wallThick} height={shaftHeight + 12} fill="#1e222d" stroke="#475569" strokeWidth="1.2" />
      <rect x={rightInner} y={rimY - 12} width={wallThick} height={shaftHeight + 12} fill="#1e222d" stroke="#475569" strokeWidth="1.2" />

      {/* Pola nat batu bata rapi */}
      <g stroke="#334155" strokeWidth="0.9">
        {Array.from({ length: brickRows }).map((_, r) => {
          const by = rimY + r * 14
          const offset = r % 2 === 0 ? 10 : 15
          return (
            <g key={`br-${r}`}>
              <line x1={leftInner - wallThick} y1={by} x2={leftInner} y2={by} />
              <line x1={leftInner - offset} y1={by} x2={leftInner - offset} y2={by + 14} />
              <line x1={rightInner} y1={by} x2={rightInner + wallThick} y2={by} />
              <line x1={rightInner + offset} y1={by} x2={rightInner + offset} y2={by + 14} />
            </g>
          )
        })}
      </g>

      {/* Bingkai atas mulut sumur + tiang kayu atap kerek */}
      <rect x={leftInner - wallThick - 4} y={rimY - 16} width={wallThick + 6} height="6" rx="1.5" fill="#2d3445" stroke="#64748b" strokeWidth="1" />
      <rect x={rightInner - 2} y={rimY - 16} width={wallThick + 6} height="6" rx="1.5" fill="#2d3445" stroke="#64748b" strokeWidth="1" />
      {/* Tiang kayu penyangga kerek */}
      <line x1={leftInner - 12} y1={rimY - 16} x2={leftInner - 12} y2={rimY - 46} stroke="#785a3d" strokeWidth="3.2" strokeLinecap="round" />
      <line x1={rightInner + 12} y1={rimY - 16} x2={rightInner + 12} y2={rimY - 46} stroke="#785a3d" strokeWidth="3.2" strokeLinecap="round" />
      {/* Balok melintang atas */}
      <line x1={leftInner - 18} y1={rimY - 46} x2={rightInner + 18} y2={rimY - 46} stroke="#9a724d" strokeWidth="3.5" strokeLinecap="round" />

      {/* Permukaan & badan air biru gelap di dasar sumur */}
      <rect
        x={leftInner + 1}
        y={waterY}
        width={shaftWidth - 2}
        height={waterHeight}
        fill="#0d223a"
      />
      <line
        x1={leftInner + 1}
        y1={waterY}
        x2={rightInner - 1}
        y2={waterY}
        stroke={waterAccent}
        strokeWidth="2"
      />
      {/* Garis pantulan air halus */}
      <line x1={leftInner + 14} y1={waterY + 7} x2={rightInner - 18} y2={waterY + 7} stroke={waterAccent} strokeOpacity="0.35" strokeWidth="1.1" strokeLinecap="round" />

      {/* Animasi riak cincin mengembang saat kerikil menyentuh air */}
      {rippleProgress > 0.01 ? (
        <g>
          <ellipse
            cx={cx}
            cy={waterY + 1}
            rx={6 + rippleProgress * 30}
            ry={1.5 + rippleProgress * 4.5}
            fill="none"
            stroke={waterAccent}
            strokeWidth="1.6"
            opacity={Math.max(0, 1 - rippleProgress)}
          />
          {rippleProgress > 0.25 ? (
            <ellipse
              cx={cx}
              cy={waterY + 1}
              rx={4 + (rippleProgress - 0.25) * 24}
              ry={1 + (rippleProgress - 0.25) * 3.5}
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="1.2"
              opacity={Math.max(0, 0.9 - rippleProgress)}
            />
          ) : null}
        </g>
      ) : null}
    </g>
  )
}
