import { useId } from 'react'

export interface PropVacuumChamberProps {
  /** Posisi X tengah tabung */
  cx?: number
  /** Posisi Y puncak bingkai atas tabung */
  topY?: number
  /** Tinggi total area kaca dalam tabung */
  chamberHeight?: number
  /** Lebar area kaca dalam tabung */
  chamberWidth?: number
  /** Tekanan terukur dalam atm (1 = udara biasa, 0 = ruang hampa vakum) */
  pressureAtm: number
  /** Status klep pelepas atas */
  isReleased: boolean
  /** Posisi jatuh relatif bola besi 0 (atas) .. 1 (dasar) */
  ballFallFraction: number
  /** Posisi jatuh relatif bulu ayam 0 (atas) .. 1 (dasar) */
  featherFallFraction: number
}

/**
 * Prop tabung kaca vakum vertikal realistis (0 filter kapur) dengan klep pelepas,
 * pengukur tekanan (1 atm -> 0 atm), bola besi metalik berkilau, dan bulu ayam detail.
 */
export function PropVacuumChamber({
  cx = 230,
  topY = 38,
  chamberHeight = 216,
  chamberWidth = 148,
  pressureAtm,
  isReleased,
  ballFallFraction,
  featherFallFraction,
}: PropVacuumChamberProps) {
  const uid = useId().replace(/:/g, '')
  const glassGradId = `vc-glass-${uid}`
  const ironGradId = `vc-iron-${uid}`

  const leftX = cx - chamberWidth / 2
  const rightX = cx + chamberWidth / 2
  const bottomY = topY + chamberHeight

  const startObjY = topY + 26
  const endObjY = bottomY - 12
  const travelSpan = endObjY - startObjY

  const ballX = cx - 32
  const ballY = startObjY + Math.max(0, Math.min(1, ballFallFraction)) * travelSpan

  const featherX = cx + 32
  const featherY = startObjY + Math.max(0, Math.min(1, featherFallFraction)) * travelSpan

  const isVacuum = pressureAtm <= 0.05
  // Jarum gauge: 1 atm = kanan (+55 deg), 0 atm = kiri (-55 deg)
  const gaugeAngleDeg = -55 + Math.max(0, Math.min(1, pressureAtm)) * 110
  const gaugeCx = rightX + 46
  const gaugeCy = topY + 72

  return (
    <g>
      <defs>
        <linearGradient id={glassGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.16" />
          <stop offset="18%" stopColor="#93c5fd" stopOpacity="0.06" />
          <stop offset="50%" stopColor="#0f172a" stopOpacity="0.22" />
          <stop offset="86%" stopColor="#93c5fd" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id={ironGradId} cx="35%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="45%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#1e293b" />
        </radialGradient>
      </defs>

      {/* Pipa penghubung ke pengukur tekanan vakum di kanan */}
      <path
        d={`M ${rightX + 4} ${gaugeCy} L ${gaugeCx - 22} ${gaugeCy}`}
        stroke="#475569"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d={`M ${rightX + 4} ${gaugeCy} L ${gaugeCx - 22} ${gaugeCy}`}
        stroke="#94a3b8"
        strokeWidth="1.2"
      />

      {/* Pengukur tekanan vakum (1 atm -> 0 atm) */}
      <g transform={`translate(${gaugeCx}, ${gaugeCy})`}>
        <circle cx="0" cy="0" r="24" fill="#131722" stroke={isVacuum ? '#4ade80' : '#64748b'} strokeWidth="1.6" />
        <circle cx="0" cy="0" r="19" fill="#0c0f17" stroke="#283042" strokeWidth="1" />
        {/* Busur skala */}
        <path d="M -14 -4 A 15 15 0 0 1 14 -4" fill="none" stroke="#475569" strokeWidth="1.4" />
        {/* Jarum gauge */}
        <g transform={`rotate(${gaugeAngleDeg.toFixed(1)} 0 0)`}>
          <line x1="0" y1="3" x2="0" y2="-14" stroke={isVacuum ? '#4ade80' : '#facc15'} strokeWidth="1.8" strokeLinecap="round" />
        </g>
        <circle cx="0" cy="0" r="2.4" fill="#cbd5e1" />
        <text x="0" y="13" textAnchor="middle" fill={isVacuum ? '#86efac' : '#fde047'} fontSize="7.4" fontWeight="700">
          {pressureAtm.toFixed(1)} atm
        </text>
        <text x="0" y="36" textAnchor="middle" fill={isVacuum ? '#4ade80' : '#9ea2b0'} fontSize="8.2" fontWeight="700">
          {isVacuum ? 'Ruang Hampa' : 'Menyedot Udara...'}
        </text>
      </g>

      {/* Badan Kaca Tabung Vakum */}
      <rect
        x={leftX}
        y={topY}
        width={chamberWidth}
        height={chamberHeight}
        rx="4"
        fill={`url(#${glassGradId})`}
        stroke="#60a5fa"
        strokeOpacity="0.52"
        strokeWidth="1.5"
      />
      {/* Garis kilau kaca vertikal tipis */}
      <line x1={leftX + 10} y1={topY + 12} x2={leftX + 10} y2={bottomY - 12} stroke="#e0f2fe" strokeOpacity="0.22" strokeWidth="2.2" strokeLinecap="round" />
      <line x1={rightX - 8} y1={topY + 16} x2={rightX - 8} y2={bottomY - 16} stroke="#e0f2fe" strokeOpacity="0.14" strokeWidth="1.4" strokeLinecap="round" />

      {/* Tutup Logam Atas & Dasar Logam Bawah */}
      <rect x={leftX - 8} y={topY - 10} width={chamberWidth + 16} height="12" rx="3" fill="#1f2533" stroke="#64748b" strokeWidth="1.4" />
      <rect x={leftX - 10} y={bottomY} width={chamberWidth + 20} height="14" rx="3" fill="#1f2533" stroke="#64748b" strokeWidth="1.4" />
      {/* Bantalan pendaratan di dasar tabung */}
      <rect x={leftX + 6} y={bottomY - 3} width={chamberWidth - 12} height="3" rx="1" fill="#334155" />

      {/* Klep Pelepas Elektromagnetik di Puncak */}
      <g>
        {/* Tiang penggantung */}
        <line x1={ballX} y1={topY + 2} x2={ballX} y2={topY + 14} stroke="#94a3b8" strokeWidth="1.8" />
        <line x1={featherX} y1={topY + 2} x2={featherX} y2={topY + 14} stroke="#94a3b8" strokeWidth="1.8" />
        {/* Penjepit kiri (bola) */}
        <path
          d={isReleased ? `M ${ballX - 9} ${topY + 14} L ${ballX - 14} ${topY + 21}` : `M ${ballX - 9} ${topY + 14} L ${ballX - 6} ${topY + 21}`}
          stroke="#cbd5e1"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d={isReleased ? `M ${ballX + 9} ${topY + 14} L ${ballX + 14} ${topY + 21}` : `M ${ballX + 9} ${topY + 14} L ${ballX + 6} ${topY + 21}`}
          stroke="#cbd5e1"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Penjepit kanan (bulu) */}
        <path
          d={isReleased ? `M ${featherX - 9} ${topY + 14} L ${featherX - 14} ${topY + 21}` : `M ${featherX - 9} ${topY + 14} L ${featherX - 6} ${topY + 21}`}
          stroke="#cbd5e1"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d={isReleased ? `M ${featherX + 9} ${topY + 14} L ${featherX + 14} ${topY + 21}` : `M ${featherX + 9} ${topY + 14} L ${featherX + 6} ${topY + 21}`}
          stroke="#cbd5e1"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      {/* Bola Besi 5 kg Metalik Berkilau */}
      <g transform={`translate(${ballX}, ${ballY})`}>
        <circle cx="0" cy="0" r="10.5" fill={`url(#${ironGradId})`} stroke="#cbd5e1" strokeWidth="1.1" />
        <ellipse cx="-3.5" cy="-3.5" rx="3" ry="1.8" transform="rotate(-35 -3.5 -3.5)" fill="#ffffff" opacity="0.5" />
        <text x="0" y="21" textAnchor="middle" fill="#cbd5e1" fontSize="8.2" fontWeight="700">
          Besi 5 kg
        </text>
      </g>

      {/* Bulu Ayam Realistis dengan Helai Halus */}
      <g transform={`translate(${featherX}, ${featherY})`}>
        {/* Tulang bulu utama (rachis) */}
        <path d="M -13 4 Q 0 -3 14 -2" fill="none" stroke="#fef3c7" strokeWidth="1.5" strokeLinecap="round" />
        {/* Badan helai bulu lembut */}
        <path
          d="M -8 2 C -4 -7, 8 -8, 15 -2 C 9 4, -2 6, -8 2 Z"
          fill="#fde68a"
          fillOpacity="0.34"
          stroke="#fde68a"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        {/* Garis serabut helai halus */}
        <path
          d="M -3 1 L -1 -4 M 2 0 L 4 -5 M 7 -1 L 9 -5 M -1 1 L 2 4 M 5 0 L 8 3"
          stroke="#fef3c7"
          strokeOpacity="0.7"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
        <text x="0" y="21" textAnchor="middle" fill="#fde68a" fontSize="8.2" fontWeight="700">
          Bulu Ayam
        </text>
      </g>
    </g>
  )
}
