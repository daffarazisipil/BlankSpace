export interface PropXIntersectionSceneProps {
  /** Koordinat pusat persimpangan X (default x=355, y=170 pada kanvas 640x340) */
  centerX?: number
  centerY?: number
  /** Sudut miring lengan jalan dalam derajat (default 20°, Jalan A = -20°, Jalan B = +20°) */
  roadAngleDeg?: number
  /** Lebar badan aspal jalan (default 44 px) */
  roadWidth?: number
  /** Skala pixel per meter (default 1.95 px/m) */
  pxPerMeter?: number
  /** Tampilkan garis start & label jarak 60 m dan 90 m */
  showDistanceMarkers?: boolean
  /** Status sorotan pusat persimpangan X */
  intersectionState?: 'idle' | 'meeting' | 'nudge'
}

/**
 * Peta jalan raya dua jalur menyilang membentuk huruf X lebar dan tajam (0 filter kapur).
 * Jalan A: kiri-bawah menuju kanan-atas (-roadAngleDeg).
 * Jalan B: kiri-atas menuju kanan-bawah (+roadAngleDeg).
 */
export function PropXIntersectionScene({
  centerX = 355,
  centerY = 170,
  roadAngleDeg = 20,
  roadWidth = 44,
  pxPerMeter = 1.95,
  showDistanceMarkers = true,
  intersectionState = 'idle',
}: PropXIntersectionSceneProps) {
  const halfW = roadWidth / 2
  const shoulderW = roadWidth + 10
  const armLen = 460

  const radA = (-roadAngleDeg * Math.PI) / 180
  const radB = (roadAngleDeg * Math.PI) / 180
  const uAx = Math.cos(radA)
  const uAy = Math.sin(radA)
  const uBx = Math.cos(radB)
  const uBy = Math.sin(radB)

  // Koordinat garis start Mobil A (60 m) & Mobil B (90 m) sebelum pusat X
  const dA = 60 * pxPerMeter
  const dB = 90 * pxPerMeter
  const startAx = centerX - dA * uAx
  const startAy = centerY - dA * uAy
  const startBx = centerX - dB * uBx
  const startBy = centerY - dB * uBy

  // Titik tengah lengan untuk menempatkan label dimensi "60 m" dan "90 m"
  const midAx = (startAx + centerX) / 2
  const midAy = (startAy + centerY) / 2
  const midBx = (startBx + centerX) / 2
  const midBy = (startBy + centerY) / 2

  // Vektor normal tegak lurus jalan untuk menggeser garis ukur ke sisi luar jalan
  const normAx = -uAy
  const normAy = uAx // mengarah ke bawah-kanan Jalan A
  const normBx = uBy
  const normBy = -uBx // mengarah ke atas-kanan Jalan B

  const dimOffset = halfW + 18

  return (
    <g>
      {/* Latar lingkungan peta papan tulis gelap dengan petak blok halus */}
      <rect x="0" y="0" width="640" height="340" fill="#101218" />
      <g stroke="#191e2b" strokeWidth="1" opacity="0.75">
        {[80, 160, 240, 320, 400, 480, 560].map((gx) => (
          <line key={`gx-${gx}`} x1={gx} y1="0" x2={gx} y2="340" />
        ))}
        {[68, 136, 204, 272].map((gy) => (
          <line key={`gy-${gy}`} x1="0" y1={gy} x2="640" y2={gy} />
        ))}
      </g>

      {/* LAYER 1: Bahu jalan luar kedua lengan X */}
      <g transform={`translate(${centerX}, ${centerY}) rotate(${-roadAngleDeg})`}>
        <rect x={-armLen} y={-shoulderW / 2} width={armLen * 2} height={shoulderW} fill="#141923" stroke="#263042" strokeWidth="1.2" />
      </g>
      <g transform={`translate(${centerX}, ${centerY}) rotate(${roadAngleDeg})`}>
        <rect x={-armLen} y={-shoulderW / 2} width={armLen * 2} height={shoulderW} fill="#141923" stroke="#263042" strokeWidth="1.2" />
      </g>

      {/* LAYER 2: Badan aspal gelap kedua jalan */}
      <g transform={`translate(${centerX}, ${centerY}) rotate(${-roadAngleDeg})`}>
        <rect x={-armLen} y={-halfW} width={armLen * 2} height={roadWidth} fill="#181c26" />
        {/* Garis tepi putih halus */}
        <line x1={-armLen} y1={-halfW + 3} x2={armLen} y2={-halfW + 3} stroke="#2f3a4f" strokeWidth="1.1" />
        <line x1={-armLen} y1={halfW - 3} x2={armLen} y2={halfW - 3} stroke="#2f3a4f" strokeWidth="1.1" />
      </g>
      <g transform={`translate(${centerX}, ${centerY}) rotate(${roadAngleDeg})`}>
        <rect x={-armLen} y={-halfW} width={armLen * 2} height={roadWidth} fill="#181c26" />
        <line x1={-armLen} y1={-halfW + 3} x2={armLen} y2={-halfW + 3} stroke="#2f3a4f" strokeWidth="1.1" />
        <line x1={-armLen} y1={halfW - 3} x2={armLen} y2={halfW - 3} stroke="#2f3a4f" strokeWidth="1.1" />
      </g>

      {/* Bersihkan zona tengah persimpangan agar garis tepi tidak memotong aspal tengah */}
      <polygon
        points={`${centerX},${centerY - 46} ${centerX + 86},${centerY} ${centerX},${centerY + 46} ${centerX - 86},${centerY}`}
        fill="#1a1f2b"
      />

      {/* LAYER 3: Marka garis putus-putus & zebra cross batas persimpangan Jalan A */}
      <g transform={`translate(${centerX}, ${centerY}) rotate(${-roadAngleDeg})`}>
        {/* Marka putus-putus lengan kiri & kanan */}
        <line x1={-armLen} y1="0" x2={-66} y2="0" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="11 9" />
        <line x1={66} y1="0" x2={armLen} y2="0" stroke="#38bdf8" strokeOpacity="0.3" strokeWidth="1.4" strokeDasharray="11 9" />
        {/* Garis zebra batas persimpangan (sebelum & sesudah pusat X) */}
        {[-62, 62].map((zx) => (
          <g key={`za-${zx}`}>
            {[-14, -7, 0, 7, 14].map((zy) => (
              <rect
                key={`zas-${zy}`}
                x={zx - 4}
                y={zy - 1.7}
                width="8"
                height="3.4"
                rx="0.8"
                fill="#cbd5e1"
                fillOpacity="0.34"
              />
            ))}
          </g>
        ))}
        {/* Garis Start Mobil A di -60 m */}
        <line x1={-dA} y1={-halfW + 3} x2={-dA} y2={halfW - 3} stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="4 3" opacity="0.85" />
        {/* Panah kecil penunjuk arah laju Jalan A */}
        <polygon points={`${-dA + 44},0 ${-dA + 34},-4 ${-dA + 34},4`} fill="#38bdf8" fillOpacity="0.55" />
      </g>

      {/* LAYER 4: Marka garis putus-putus & zebra cross batas persimpangan Jalan B */}
      <g transform={`translate(${centerX}, ${centerY}) rotate(${roadAngleDeg})`}>
        <line x1={-armLen} y1="0" x2={-66} y2="0" stroke="#fb7185" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="11 9" />
        <line x1={66} y1="0" x2={armLen} y2="0" stroke="#fb7185" strokeOpacity="0.3" strokeWidth="1.4" strokeDasharray="11 9" />
        {[-62, 62].map((zx) => (
          <g key={`zb-${zx}`}>
            {[-14, -7, 0, 7, 14].map((zy) => (
              <rect
                key={`zbs-${zy}`}
                x={zx - 4}
                y={zy - 1.7}
                width="8"
                height="3.4"
                rx="0.8"
                fill="#cbd5e1"
                fillOpacity="0.34"
              />
            ))}
          </g>
        ))}
        {/* Garis Start Mobil B di -90 m */}
        <line x1={-dB} y1={-halfW + 3} x2={-dB} y2={halfW - 3} stroke="#fb7185" strokeWidth="1.8" strokeDasharray="4 3" opacity="0.85" />
        {/* Panah kecil penunjuk arah laju Jalan B */}
        <polygon points={`${-dB + 48},0 ${-dB + 38},-4 ${-dB + 38},4`} fill="#fb7185" fillOpacity="0.55" />
      </g>

      {/* LAYER 5: Lingkaran Target Pusat Persimpangan X */}
      <g>
        <circle
          cx={centerX}
          cy={centerY}
          r={intersectionState === 'meeting' ? 22 : 16}
          fill={intersectionState === 'meeting' ? '#4ade80' : '#facc15'}
          fillOpacity={intersectionState === 'meeting' ? '0.2' : '0.07'}
          stroke={intersectionState === 'meeting' ? '#4ade80' : intersectionState === 'nudge' ? '#facc15' : '#94a3b8'}
          strokeWidth={intersectionState === 'meeting' ? '2.4' : '1.4'}
          strokeDasharray={intersectionState === 'meeting' ? undefined : '4 3'}
        />
        <circle
          cx={centerX}
          cy={centerY}
          r="3.2"
          fill={intersectionState === 'meeting' ? '#4ade80' : '#facc15'}
        />
        <text
          x={centerX}
          y={centerY - 26}
          textAnchor="middle"
          fill={intersectionState === 'meeting' ? '#4ade80' : '#e2e8f0'}
          fontSize="9.4"
          fontWeight="700"
        >
          Pusat X
        </text>
      </g>

      {/* LAYER 6: Penanda Jarak 60 m (Jalan A) & 90 m (Jalan B) */}
      {showDistanceMarkers ? (
        <g>
          {/* Dimensi Jalan A: 60 m */}
          <line
            x1={startAx + normAx * dimOffset}
            y1={startAy + normAy * dimOffset}
            x2={centerX + normAx * dimOffset}
            y2={centerY + normAy * dimOffset}
            stroke="#38bdf8"
            strokeWidth="1.3"
            strokeDasharray="4 3"
            opacity="0.8"
          />
          <circle cx={startAx + normAx * dimOffset} cy={startAy + normAy * dimOffset} r="2.5" fill="#38bdf8" />
          <circle cx={centerX + normAx * dimOffset} cy={centerY + normAy * dimOffset} r="2.5" fill="#38bdf8" />
          <g transform={`translate(${midAx + normAx * (dimOffset + 15)}, ${midAy + normAy * (dimOffset + 15)})`}>
            <rect x="-34" y="-10" width="68" height="18" rx="4" fill="#0d1522" stroke="#38bdf8" strokeOpacity="0.65" strokeWidth="1" />
            <text x="0" y="2.5" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="700">
              sA = 60 m
            </text>
          </g>

          {/* Dimensi Jalan B: 90 m */}
          <line
            x1={startBx + normBx * dimOffset}
            y1={startBy + normBy * dimOffset}
            x2={centerX + normBx * dimOffset}
            y2={centerY + normBy * dimOffset}
            stroke="#fb7185"
            strokeWidth="1.3"
            strokeDasharray="4 3"
            opacity="0.8"
          />
          <circle cx={startBx + normBx * dimOffset} cy={startBy + normBy * dimOffset} r="2.5" fill="#fb7185" />
          <circle cx={centerX + normBx * dimOffset} cy={centerY + normBy * dimOffset} r="2.5" fill="#fb7185" />
          <g transform={`translate(${midBx + normBx * (dimOffset + 15)}, ${midBy + normBy * (dimOffset + 15)})`}>
            <rect x="-34" y="-10" width="68" height="18" rx="4" fill="#211017" stroke="#fb7185" strokeOpacity="0.65" strokeWidth="1" />
            <text x="0" y="2.5" textAnchor="middle" fill="#fda4af" fontSize="9.8" fontWeight="700">
              sB = 90 m
            </text>
          </g>

          {/* Label penanda lengan jalan di ujung kanan */}
          <text x="590" y="72" textAnchor="middle" fill="#38bdf8" fontSize="9.6" fontWeight="700" opacity="0.85">
            Jalan A →
          </text>
          <text x="590" y="274" textAnchor="middle" fill="#fb7185" fontSize="9.6" fontWeight="700" opacity="0.85">
            Jalan B →
          </text>
        </g>
      ) : null}
    </g>
  )
}
