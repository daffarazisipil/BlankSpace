import { CHALK_PALETTE } from '../../../lib/chalkboard'

export interface UnifiedMicrometerSvgProps {
  /** Bukaan poros dalam mm (0 .. 5.5) */
  openMm: number
  /** Filter kapur SVG dari ChalkboardEngine */
  filterUrl: string
  /** Jenis benda ukur di celah antara Poros Tetap (Anvil) dan Poros Geser (Spindle) */
  specimen: 'wire' | 'ring'
  /** Status jepit benda ukur */
  specimenState: 'normal' | 'dented' | 'safe' | 'clamped'
  /** Tampilkan 6 label bagian dengan garis penunjuk rapi (khusus Fase A) */
  showPartLabels?: boolean
  /** Sorot garis bawah 0,5 mm secara dinamis saat dilewati (khusus Fase B / 7A) */
  highlightHalfTick?: boolean
  /** Tampilkan garis sorot penghubung menuju Lensa Pembesar 3x di bawah */
  zoomTargetY?: number
  /** Offset Y dasar sumbu silinder (default 96) */
  axisY?: number
}

/**
 * Ilustrasi SVG proporsional Mikrometer Sekrup utuh bergaya kapur matte blankspace:
 * - Rangka Huruf U (C-Frame) berdinding ganda kokoh (kapur putih) + Poros Tetap (Anvil)
 * - Poros Geser (Spindle, kapur biru) keluar dari dudukan kanan U menjepit benda ke Anvil
 * - Cincin Pengunci tipis + tuas kecil (Lock Ring/Lever) di kanan dudukan U
 * - Selubung Skala Utama (Sleeve) lengkap garis atas 0..5 mm & bawah 0,5 mm
 * - Selubung Putar (Thimble, kapur biru) berdiameter lebih besar dgn tepi kiri meruncing miring (beveled taper) berskala 0-50
 * - Ratchet Knob ramping bertingkat di ujung kanan Thimble
 */
export function UnifiedMicrometerSvg({
  openMm,
  filterUrl,
  specimen,
  specimenState,
  showPartLabels = false,
  highlightHalfTick = false,
  zoomTargetY,
  axisY = 96,
}: UnifiedMicrometerSvgProps) {
  const dy = axisY - 96

  // Koordinat mekanik sumbu utama (proporsional alat asli)
  const anvilLeftX = 104
  const anvilRightX = 122
  const hubLeftX = 222
  const hubRightX = 254

  const specimenWidth =
    specimen === 'ring' ? 24 : specimenState === 'dented' ? 16 : 24
  const extraGap =
    specimenState === 'dented' || specimenState === 'safe' || specimenState === 'clamped'
      ? 0
      : showPartLabels
        ? 14
        : Math.max(0, (openMm - 4.78) * 16)
  const spindleLeftX = anvilRightX + specimenWidth + extraGap

  // Pengunci (cincin tipis 11 px + tuas kecil), lalu Sleeve, Thimble, Ratchet Knob tersambung rapat
  const lockLeftX = hubRightX
  const lockRightX = lockLeftX + 11 // 265
  const sleeveStartX = lockRightX // 265
  const sleeveZeroX = sleeveStartX + 18 // 283
  const pxPerMm = 18
  const clampedMm = Math.min(5.55, Math.max(0.4, openMm))
  const thimbleEdgeX = sleeveZeroX + clampedMm * pxPerMm
  const sleeveEndX = Math.max(412, thimbleEdgeX + 26)
  const thimbleBevelEndX = thimbleEdgeX + 22
  const thimbleEndX = thimbleEdgeX + 116
  const ratchetCollarEndX = thimbleEndX + 10
  const ratchetEndX = thimbleEndX + 52

  const halfSteps = Math.floor(Math.round(openMm * 100) / 50)
  const activeHalfMm = halfSteps % 2 === 1 ? halfSteps * 0.5 : -1

  const ratchetStroke =
    specimenState === 'safe'
      ? CHALK_PALETTE.green
      : specimenState === 'dented'
        ? CHALK_PALETTE.amber
        : CHALK_PALETTE.blue

  const ratchetFill =
    specimenState === 'safe'
      ? '#12241c'
      : specimenState === 'dented'
        ? '#262012'
        : '#182132'

  return (
    <g transform={dy !== 0 ? `translate(0, ${dy})` : undefined}>
      {/* 1. RANGKA HURUF U (C-FRAME) BERDINDING GANDA TEBAL & KOKOH (Kapur Putih) */}
      <path
        d={[
          'M 82 74', // pojok kiri atas dudukan Anvil
          'L 104 74', // ujung atas dudukan Anvil
          'L 104 116', // pangkal dalam kiri
          'C 96 130, 102 162, 162 162', // lengkung dalam kiri -> dasar dalam U
          'C 208 162, 220 136, 222 116', // lengkung dalam kanan -> pangkal hub kanan
          'L 222 74', // sisi dalam dudukan kanan (hub)
          'L 254 74', // ujung atas dudukan kanan (hub)
          'L 254 118', // sisi luar kanan dudukan (tempat pengunci menempel)
          'C 246 164, 212 194, 160 194', // lengkung luar kanan -> perut bawah tebal U
          'C 88 194, 58 160, 62 108', // lengkung luar kiri bawah -> punggung kiri
          'C 64 88, 70 74, 82 74',
          'Z',
        ].join(' ')}
        fill="#141720"
        stroke={CHALK_PALETTE.white}
        strokeWidth="2.2"
        strokeLinejoin="round"
        filter={filterUrl}
      />

      {/* Garis kontur emboss tipis di tengah perut rangka U agar kesan baja tempa tebal makin nyata */}
      <path
        d="M 80 116 C 78 154, 104 179, 160 179 C 206 179, 232 156, 238 118"
        fill="none"
        stroke={CHALK_PALETTE.guide}
        strokeWidth="1.2"
        strokeDasharray="6 4"
        opacity="0.55"
      />

      {/* 2. POROS TETAP (ANVIL) — silinder pendek kecil menyambung langsung dari ujung kiri atas U */}
      <rect
        x={anvilLeftX}
        y="87"
        width={anvilRightX - anvilLeftX}
        height="18"
        rx="1.5"
        fill="#1e222e"
        stroke={CHALK_PALETTE.white}
        strokeWidth="2"
        filter={filterUrl}
      />

      {/* Benda Ukur di celah antara Anvil (x=122) dan Spindle */}
      {specimen === 'ring' ? (
        <g>
          <g filter={filterUrl}>
            <rect
              x={anvilRightX}
              y="68"
              width={specimenWidth}
              height="56"
              rx="4"
              fill="#182233"
              stroke={CHALK_PALETTE.green}
              strokeWidth="2.3"
            />
          </g>
          <text
            x={anvilRightX + specimenWidth / 2}
            y="58"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={CHALK_PALETTE.green}
            className="font-hud"
          >
            Ring Baja
          </text>
        </g>
      ) : specimenState === 'dented' ? (
        <g>
          <g filter={filterUrl}>
            <ellipse
              cx={anvilRightX + specimenWidth / 2}
              cy="96"
              rx="8"
              ry="20"
              fill="#36181c"
              stroke={CHALK_PALETTE.coral}
              strokeWidth="2.4"
            />
          </g>
          <text
            x="160"
            y="142"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={CHALK_PALETTE.coral}
            className="font-hud"
          >
            PENYOK!
          </text>
        </g>
      ) : (
        <g filter={filterUrl}>
          <circle
            cx={anvilRightX + specimenWidth / 2}
            cy="96"
            r="12"
            fill="#192130"
            stroke={
              specimenState === 'safe' || specimenState === 'clamped'
                ? CHALK_PALETTE.green
                : CHALK_PALETTE.amber
            }
            strokeWidth="2.3"
          />
        </g>
      )}

      {/* 3. POROS GESER (SPINDLE, Kapur Biru Muda) keluar ke kiri dari dudukan kanan U */}
      <rect
        x={spindleLeftX}
        y="87"
        width={Math.max(24, hubLeftX - spindleLeftX + 2)}
        height="18"
        rx="1.5"
        fill="#172233"
        stroke={CHALK_PALETTE.blue}
        strokeWidth="2"
        filter={filterUrl}
      />

      {/* 4. PENGUNCI (LOCK RING + TUAS KECIL) — cincin tipis di sisi kanan dudukan U */}
      <g filter={filterUrl}>
        <rect
          x={lockLeftX}
          y="76"
          width={lockRightX - lockLeftX}
          height="40"
          rx="2.5"
          fill={specimenState === 'safe' ? '#12241c' : '#1b202e'}
          stroke={specimenState === 'safe' ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
          strokeWidth="1.9"
        />
        {/* Tuas kunci kecil menonjol di bawah cincin pengunci */}
        <path
          d={`M ${lockLeftX + 3} 116 L ${lockLeftX + 3} 127 Q ${lockLeftX + 5.5} 131 ${lockRightX - 2} 127 L ${lockRightX - 2} 116 Z`}
          fill={specimenState === 'safe' ? '#12241c' : '#1b202e'}
          stroke={specimenState === 'safe' ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </g>

      {/* 5. SELUBUNG SKALA UTAMA (SLEEVE, Kapur Putih) menempel rapat kanan Pengunci */}
      <rect
        x={sleeveStartX}
        y="78"
        width={sleeveEndX - sleeveStartX}
        height="36"
        rx="2"
        fill="#141720"
        stroke={CHALK_PALETTE.white}
        strokeWidth="2"
        filter={filterUrl}
      />
      {/* Garis acuan horizontal tengah Sleeve */}
      <line
        x1={sleeveStartX + 6}
        y1="96"
        x2={thimbleEdgeX}
        y2="96"
        stroke={CHALK_PALETTE.white}
        strokeWidth="1.5"
      />
      {/* Garis skala atas 0, 1, 2, 3, 4, 5 mm + angka mini */}
      {[0, 1, 2, 3, 4, 5].map((n) => {
        const x = sleeveZeroX + n * pxPerMm
        if (x > thimbleEdgeX + 0.5) return null
        return (
          <g key={`ums-top-${n}`}>
            <line
              x1={x}
              y1="96"
              x2={x}
              y2="87"
              stroke={CHALK_PALETTE.white}
              strokeWidth="1.4"
            />
            <text
              x={x}
              y="84.5"
              textAnchor="middle"
              fontSize="7.2"
              fontWeight="700"
              fill={CHALK_PALETTE.muted}
              className="font-hud tabular-nums"
            >
              {n}
            </text>
          </g>
        )
      })}
      {/* Garis skala bawah 0,5 mm (muncul sejak Fase A, menyala dinamis saat dilewati di Fase B) */}
      {[0.5, 1.5, 2.5, 3.5, 4.5].map((h) => {
        const x = sleeveZeroX + h * pxPerMm
        if (x > thimbleEdgeX - 1) return null
        const isHot = highlightHalfTick && Math.abs(h - activeHalfMm) < 0.01
        return (
          <line
            key={`ums-bot-${h}`}
            x1={x}
            y1="96"
            x2={x}
            y2="105"
            stroke={isHot ? CHALK_PALETTE.coral : CHALK_PALETTE.amber}
            strokeWidth={isHot ? '2.2' : '1.4'}
            strokeLinecap="round"
          />
        )
      })}

      {/* 6. SELUBUNG PUTAR (THIMBLE, Kapur Biru Muda) — diameter lebih besar + ujung kiri meruncing miring (beveled taper) */}
      <path
        d={[
          `M ${thimbleEdgeX} 78`, // ujung kiri atas menumpang tepat di atas Sleeve
          `L ${thimbleBevelEndX} 69`, // tepi meruncing miring naik ke diameter lebih besar
          `L ${thimbleEndX} 69`, // badan silinder Thimble atas
          `L ${thimbleEndX} 123`, // tepi kanan Thimble
          `L ${thimbleBevelEndX} 123`, // badan silinder Thimble bawah
          `L ${thimbleEdgeX} 114`, // tepi meruncing miring bawah kembali rapat ke Sleeve
          'Z',
        ].join(' ')}
        fill={specimenState === 'dented' ? '#26161a' : '#161f30'}
        stroke={specimenState === 'dented' ? CHALK_PALETTE.coral : CHALK_PALETTE.blue}
        strokeWidth="2.1"
        strokeLinejoin="round"
        filter={filterUrl}
      />
      {/* Garis batas bahu bevel */}
      <line
        x1={thimbleBevelEndX}
        y1="69"
        x2={thimbleBevelEndX}
        y2="123"
        stroke={CHALK_PALETTE.blue}
        strokeWidth="1.1"
        opacity="0.55"
      />
      {/* Garis-garis skala putar 0-50 pada tepi miring bevel sejajar garis acuan */}
      {[-12, -8, -4, 0, 4, 8, 12].map((offsetY) => (
        <line
          key={`umt-tk-${offsetY}`}
          x1={thimbleEdgeX + 2}
          y1={96 + offsetY}
          x2={thimbleEdgeX + (offsetY === 0 ? 18 : Math.abs(offsetY) === 8 ? 14 : 10)}
          y2={96 + offsetY}
          stroke={offsetY === 0 ? CHALK_PALETTE.amber : CHALK_PALETTE.white}
          strokeWidth={offsetY === 0 ? '1.9' : '1'}
          strokeLinecap="round"
        />
      ))}
      {/* Tekstur grip knurling di bagian belakang badan Thimble */}
      {[44, 54, 64, 74, 84, 94, 104].map((dx) => (
        <line
          key={`umt-gr-${dx}`}
          x1={thimbleEdgeX + dx}
          y1="74"
          x2={thimbleEdgeX + dx}
          y2="118"
          stroke={CHALK_PALETTE.blue}
          strokeWidth="0.9"
          opacity="0.32"
        />
      ))}

      {/* 7. RATCHET KNOB (PEMUTAR HALUS) — silinder kecil bertingkat yang jauh lebih ramping di ujung kanan */}
      <g filter={filterUrl}>
        {/* Leher bertingkat penghubung Thimble -> Ratchet */}
        <rect
          x={thimbleEndX}
          y="82"
          width={ratchetCollarEndX - thimbleEndX}
          height="28"
          rx="1.5"
          fill="#182132"
          stroke={ratchetStroke}
          strokeWidth="1.8"
        />
        {/* Kepala Ratchet Knob yang ramping */}
        <rect
          x={ratchetCollarEndX}
          y="85"
          width={ratchetEndX - ratchetCollarEndX}
          height="22"
          rx="4"
          fill={ratchetFill}
          stroke={ratchetStroke}
          strokeWidth={specimenState === 'dented' || specimenState === 'safe' ? '2.4' : '1.9'}
        />
        {[8, 16, 24, 32].map((dx) => (
          <line
            key={`umr-gr-${dx}`}
            x1={ratchetCollarEndX + dx}
            y1="88"
            x2={ratchetCollarEndX + dx}
            y2="104"
            stroke={ratchetStroke}
            strokeWidth="1"
            opacity="0.45"
          />
        ))}
      </g>

      {/* 8. 6 LABEL BAGIAN + GARIS PENUNJUK RAPI (Fase A, 0 Tumpang Tindih!) */}
      {showPartLabels ? (
        <g>
          {/* Atas 1: Poros Tetap */}
          <line x1="92" y1="42" x2="112" y2="85" stroke={CHALK_PALETTE.guide} strokeWidth="1.2" />
          <circle cx="112" cy="85" r="2.2" fill={CHALK_PALETTE.white} />
          <text x="92" y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={CHALK_PALETTE.white} className="font-hud">
            Poros Tetap
          </text>

          {/* Atas 2: Poros Geser */}
          <line x1="194" y1="42" x2="188" y2="85" stroke={CHALK_PALETTE.guide} strokeWidth="1.2" />
          <circle cx="188" cy="85" r="2.2" fill={CHALK_PALETTE.blue} />
          <text x="194" y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={CHALK_PALETTE.blue} className="font-hud">
            Poros Geser
          </text>

          {/* Atas 3: Skala Utama */}
          <line x1="302" y1="42" x2="302" y2="76" stroke={CHALK_PALETTE.guide} strokeWidth="1.2" />
          <circle cx="302" cy="76" r="2.2" fill={CHALK_PALETTE.white} />
          <text x="302" y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={CHALK_PALETTE.white} className="font-hud">
            Skala Utama
          </text>

          {/* Atas 4: Selubung Putar */}
          <line x1="416" y1="42" x2={thimbleEdgeX + 66} y2="67" stroke={CHALK_PALETTE.guide} strokeWidth="1.2" />
          <circle cx={thimbleEdgeX + 66} cy="67" r="2.2" fill={CHALK_PALETTE.blue} />
          <text x="416" y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={CHALK_PALETTE.blue} className="font-hud">
            Selubung Putar
          </text>

          {/* Atas 5: Ratchet Knob */}
          <line x1="556" y1="42" x2={ratchetCollarEndX + 20} y2="83" stroke={ratchetStroke} strokeWidth="1.3" />
          <circle cx={ratchetCollarEndX + 20} cy="83" r="2.4" fill={ratchetStroke} />
          <text x="556" y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={ratchetStroke} className="font-hud">
            Ratchet Knob
          </text>

          {/* Bawah: Pengunci (menunjuk langsung ke tuas kecil cincin pengunci) */}
          <line x1="262" y1="129" x2="294" y2="152" stroke={CHALK_PALETTE.amber} strokeWidth="1.2" />
          <circle cx="262" cy="129" r="2.2" fill={CHALK_PALETTE.amber} />
          <text x="300" y="156" textAnchor="start" fontSize="10.5" fontWeight="700" fill={CHALK_PALETTE.amber} className="font-hud">
            Pengunci
          </text>
        </g>
      ) : null}

      {/* 9. GARIS SOROT ZOOM MENUJU LENSA PEMBESAR 3x (Fase B & 7A) */}
      {typeof zoomTargetY === 'number' ? (
        <g aria-hidden="true">
          <rect
            x={thimbleEdgeX - 28}
            y="68"
            width="54"
            height="56"
            rx="5"
            fill="none"
            stroke={CHALK_PALETTE.amber}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <line
            x1={thimbleEdgeX - 28}
            y1="124"
            x2="44"
            y2={zoomTargetY - dy}
            stroke={CHALK_PALETTE.guide}
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <line
            x1={thimbleEdgeX + 26}
            y1="124"
            x2="636"
            y2={zoomTargetY - dy}
            stroke={CHALK_PALETTE.guide}
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
        </g>
      ) : null}
    </g>
  )
}
