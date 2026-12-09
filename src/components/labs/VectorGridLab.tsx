import { ArrowLeft, ArrowRight, Layers, RotateCcw } from 'lucide-react'
import { useId, useState } from 'react'
import { ChalkSvgFilterDefs, ChalkboardSurface } from '../ui/ChalkboardSurface'

export interface VectorGridLabProps {
  isDark: boolean
}

type LadderLevel = 'poly-basic' | 'poly-minus' | 'compare' | 'angled'

const CELL = 28

interface ChalkArrowProps {
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
  strokeWidth?: number
  dashed?: boolean
  showOriginDot?: boolean
  label?: string
  labelDx?: number
  labelDy?: number
  filterUrl?: string
  delayMs?: number
  durationMs?: number
}

function ChalkVectorArrow({
  x1,
  y1,
  x2,
  y2,
  color,
  strokeWidth = 3.2,
  dashed = false,
  showOriginDot = false,
  label,
  labelDx = 0,
  labelDy = -12,
  filterUrl,
  delayMs,
  durationMs,
}: ChalkArrowProps) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const headSize = 10
  const spread = Math.PI / 6.5
  const lx = x2 - headSize * Math.cos(angle - spread)
  const ly = y2 - headSize * Math.sin(angle - spread)
  const rx = x2 - headSize * Math.cos(angle + spread)
  const ry = y2 - headSize * Math.sin(angle + spread)
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2
  const isAnimated = !dashed && typeof durationMs === 'number' && durationMs > 0
  const startDelay = delayMs ?? 0
  const strokeDur = durationMs ?? 0

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? '7 6' : undefined}
        strokeLinecap="round"
        filter={filterUrl}
        data-chalk-draw={isAnimated ? 'true' : undefined}
        data-chalk-delay={isAnimated ? startDelay : undefined}
        data-chalk-dur={isAnimated ? strokeDur : undefined}
        data-chalk-color={isAnimated ? color : undefined}
        style={dashed ? { opacity: 0.9 } : undefined}
      />
      {!dashed ? (
        <path
          d={`M ${lx.toFixed(1)} ${ly.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${rx.toFixed(1)} ${ry.toFixed(1)}`}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={filterUrl}
          data-chalk-draw={isAnimated ? 'true' : undefined}
          data-chalk-tip={isAnimated ? 'false' : undefined}
          data-chalk-delay={isAnimated ? startDelay + Math.max(0, strokeDur - 60) : undefined}
          data-chalk-dur={isAnimated ? 160 : undefined}
        />
      ) : null}
      {showOriginDot ? <circle cx={x1} cy={y1} r={3.8} fill={color} /> : null}
      {label ? (
        <text
          x={midX + labelDx}
          y={midY + labelDy}
          textAnchor="middle"
          fontSize={13.5}
          fontWeight="700"
          fill={color}
          style={{ fontFamily: 'Georgia, serif' }}
        >
          {label}
        </text>
      ) : null}
    </g>
  )
}

const LEVELS: Array<{
  id: LadderLevel
  pillLabel: string
  maxSteps: number
}> = [
  { id: 'poly-basic', pillLabel: '1. Poligon a+b', maxSteps: 3 },
  { id: 'poly-minus', pillLabel: '2. Minus a−b+a', maxSteps: 4 },
  { id: 'compare', pillLabel: '3. Poligon vs Jajar Genjang', maxSteps: 3 },
  { id: 'angled', pillLabel: '4. Miring Sudut α', maxSteps: 3 },
]

export function VectorGridLab({ isDark }: VectorGridLabProps) {
  const filterId = useId().replace(/:/g, '')
  const [level, setLevel] = useState<LadderLevel>('compare')
  const [drawStep, setDrawStep] = useState<number>(3)
  const [replayCount, setReplayCount] = useState<number>(1)
  const [showOverlayProof, setShowOverlayProof] = useState<boolean>(false)

  const [alphaDeg, setAlphaDeg] = useState<number>(52)
  const [lenA, setLenA] = useState<number>(3)
  const [lenB, setLenB] = useState<number>(4)

  const currentLevel = LEVELS.find((l) => l.id === level) ?? LEVELS[0]

  const switchLevel = (next: LadderLevel) => {
    setLevel(next)
    const spec = LEVELS.find((l) => l.id === next)
    setDrawStep(spec ? spec.maxSteps : 3)
    setShowOverlayProof(false)
    setReplayCount((c) => c + 1)
  }

  const inkColor = isDark ? '#f4f3ef' : '#101115'
  const guideInk = isDark ? '#6f7485' : '#94a3b8'
  const redInk = isDark ? '#f2726f' : '#b91c1c'
  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const dividerStroke = isDark ? '#242731' : '#e6e4dd'
  const chalkFilterUrl = isDark ? `url(#vec-${filterId})` : undefined
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115]'

  // Level 4 geometry
  const rad = (alphaDeg * Math.PI) / 180
  const angOriginX = 3.5 * CELL
  const angOriginY = 7 * CELL
  const ax = angOriginX + lenA * CELL * Math.cos(rad)
  const ay = angOriginY - lenA * CELL * Math.sin(rad)
  const bx = angOriginX + lenB * CELL
  const by = angOriginY
  const rx = bx + lenA * CELL * Math.cos(rad)
  const ry = ay
  const resultantAngle = Math.atan2(angOriginY - ry, rx - angOriginX)
  const arcR = 30
  const arcEndX = angOriginX + arcR * Math.cos(rad)
  const arcEndY = angOriginY - arcR * Math.sin(rad)
  const alphaLabelAngle = (rad + resultantAngle) / 2
  const alphaLabelX = angOriginX + (arcR + 13) * Math.cos(alphaLabelAngle)
  const alphaLabelY = angOriginY - (arcR + 13) * Math.sin(alphaLabelAngle)

  const mentorSentence = (() => {
    if (level === 'poly-basic') {
      if (drawStep === 1) return 'Langkah 1: gambar vektor a sejauh 3 kotak ke kanan dari titik pangkal.'
      if (drawStep === 2) return 'Langkah 2: sambung pangkal b di ujung panah a (ujung ketemu pangkal).'
      return 'Langkah 3: tarik panah kapur merah a + b dari titik awal ke ujung akhir.'
    }
    if (level === 'poly-minus') {
      if (drawStep === 1) return 'Langkah 1: mulai dari vektor a sejauh 3 kotak ke kanan.'
      if (drawStep === 2) return 'Langkah 2: tanda minus (−b) membalik arah b 180° menjadi ke bawah.'
      if (drawStep === 3) return 'Langkah 3: sambung lagi vektor a ke kanan dari ujung −b.'
      return 'Langkah 4: tarik panah kapur merah dari pangkal paling awal ke ujung paling akhir.'
    }
    if (level === 'compare') {
      if (drawStep === 1) return 'Poligon menyambung ujung–pangkal; Jajar Genjang menempelkan pangkal–pangkal.'
      if (drawStep === 2) return 'Di Jajar Genjang, tarik garis putus-putus sejajar a dan b hingga berpotongan.'
      return 'Lihat kanan dan kiri: panjang dan arah panah merah a + b persis sama meski metodenya berbeda.'
    }
    return `Vektor a miring membentuk sudut α = ${alphaDeg}°. Geser slider di bawah untuk melihat garis bantu sejajar dan panah merah a + b beradaptasi langsung.`
  })()

  const animKey = `${level}-${drawStep}-${replayCount}`

  return (
    <div className="min-w-0 space-y-5">
      {/* Single Clean 4-Tab Switcher (Opsi 2 Crisp Tabs) */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Pilih contoh vektor">
        {LEVELS.map((item) => {
          const active = level === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-vector-level={item.id}
              onClick={() => switchLevel(item.id)}
              className={`min-h-10 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer sm:text-[13px] ${focusRing} ${
                active
                  ? isDark
                    ? 'border-[#f4f3ef] bg-[#f4f3ef] font-bold text-[#101115]'
                    : 'border-[#101115] bg-[#101115] font-bold text-white'
                  : isDark
                    ? 'border-[#262933] bg-transparent text-[#a8acb9] hover:border-[#3c4150] hover:text-[#f4f3ef]'
                    : 'border-[#e6e4dd] bg-transparent text-[#52555f] hover:border-slate-400 hover:text-[#101115]'
              }`}
            >
              {item.pillLabel}
            </button>
          )
        })}
      </div>

      {/* OPSI 2 CRISP BOARD WITH PIXEL-LOCKED CHALK STROKES */}
      <ChalkboardSurface
        isDark={isDark}
        triggerKey={animKey}
        className="p-5 sm:p-7"
      >
        <div key={animKey}>
          {level === 'poly-basic' ? (
            <svg
              viewBox="0 0 448 224"
              className="h-auto w-full"
              role="img"
              aria-label="Papan tulis kapur Metode Poligon a tambah b"
            >
              <ChalkSvgFilterDefs id={`vec-${filterId}`} />

              <text x={24} y={24} fontSize={11} fontWeight="600" fill={guideInk}>
                Diketahui (3 satuan):
              </text>
              <ChalkVectorArrow
                x1={1 * CELL}
                y1={2 * CELL}
                x2={4 * CELL}
                y2={2 * CELL}
                color={inkColor}
                showOriginDot
                label="a"
                labelDy={-10}
                filterUrl={chalkFilterUrl}
              />
              <ChalkVectorArrow
                x1={2 * CELL}
                y1={7 * CELL}
                x2={2 * CELL}
                y2={4 * CELL}
                color={inkColor}
                showOriginDot
                label="b"
                labelDx={16}
                labelDy={4}
                filterUrl={chalkFilterUrl}
              />

              <line
                x1={5 * CELL}
                y1={16}
                x2={5 * CELL}
                y2={208}
                stroke={dividerStroke}
                strokeWidth={1}
              />

              <text x={293} y={28} textAnchor="middle" fontSize={13} fontWeight="700" fill={inkColor}>
                1. Metode Poligon
              </text>
              <text x={293} y={46} textAnchor="middle" fontSize={11.5} fontWeight="500" fill={guideInk}>
                Ujung bertemu pangkal (a + b)
              </text>

              {drawStep >= 1 ? (
                <ChalkVectorArrow
                  x1={8 * CELL}
                  y1={6 * CELL}
                  x2={11 * CELL}
                  y2={6 * CELL}
                  color={inkColor}
                  showOriginDot
                  label="a"
                  labelDy={20}
                  filterUrl={chalkFilterUrl}
                  delayMs={140}
                  durationMs={900}
                />
              ) : null}
              {drawStep >= 2 ? (
                <ChalkVectorArrow
                  x1={11 * CELL}
                  y1={6 * CELL}
                  x2={11 * CELL}
                  y2={3 * CELL}
                  color={inkColor}
                  label="b"
                  labelDx={16}
                  labelDy={5}
                  filterUrl={chalkFilterUrl}
                  delayMs={1120}
                  durationMs={900}
                />
              ) : null}
              {drawStep >= 3 ? (
                <ChalkVectorArrow
                  x1={8 * CELL}
                  y1={6 * CELL}
                  x2={11 * CELL}
                  y2={3 * CELL}
                  color={redInk}
                  strokeWidth={3.6}
                  label="a + b"
                  labelDx={-26}
                  labelDy={-10}
                  filterUrl={chalkFilterUrl}
                  delayMs={2120}
                  durationMs={1150}
                />
              ) : null}
            </svg>
          ) : null}

          {level === 'poly-minus' ? (
            <svg
              viewBox="0 0 448 224"
              className="h-auto w-full"
              role="img"
              aria-label="Papan tulis kapur Metode Poligon a kurang b tambah a"
            >
              <ChalkSvgFilterDefs id={`vec-${filterId}`} />

              <text x={224} y={28} textAnchor="middle" fontSize={13.5} fontWeight="700" fill={inkColor}>
                a − b + a
              </text>

              {drawStep >= 1 ? (
                <ChalkVectorArrow
                  x1={4 * CELL}
                  y1={3 * CELL}
                  x2={7 * CELL}
                  y2={3 * CELL}
                  color={inkColor}
                  showOriginDot
                  label="a"
                  labelDy={-10}
                  filterUrl={chalkFilterUrl}
                  delayMs={140}
                  durationMs={850}
                />
              ) : null}
              {drawStep >= 2 ? (
                <g>
                  <ChalkVectorArrow
                    x1={7 * CELL}
                    y1={3 * CELL}
                    x2={7 * CELL}
                    y2={6 * CELL}
                    color={inkColor}
                    label="−b"
                    labelDx={18}
                    labelDy={2}
                    filterUrl={chalkFilterUrl}
                    delayMs={1050}
                    durationMs={850}
                  />
                  <text
                    x={7 * CELL + 34}
                    y={4.5 * CELL + 3}
                    fontSize={10.5}
                    fontWeight="700"
                    fill={redInk}
                  >
                    ← minus = balik ke bawah
                  </text>
                </g>
              ) : null}
              {drawStep >= 3 ? (
                <ChalkVectorArrow
                  x1={7 * CELL}
                  y1={6 * CELL}
                  x2={10 * CELL}
                  y2={6 * CELL}
                  color={inkColor}
                  label="a"
                  labelDy={20}
                  filterUrl={chalkFilterUrl}
                  delayMs={1960}
                  durationMs={850}
                />
              ) : null}
              {drawStep >= 4 ? (
                <ChalkVectorArrow
                  x1={4 * CELL}
                  y1={3 * CELL}
                  x2={10 * CELL}
                  y2={6 * CELL}
                  color={redInk}
                  strokeWidth={3.6}
                  label="a − b + a"
                  labelDx={-46}
                  labelDy={28}
                  filterUrl={chalkFilterUrl}
                  delayMs={2900}
                  durationMs={1150}
                />
              ) : null}
            </svg>
          ) : null}

          {level === 'compare' ? (
            <svg
              viewBox="0 0 448 224"
              className="h-auto w-full"
              role="img"
              aria-label="Perbandingan kapur Metode Poligon dan Metode Jajar Genjang"
            >
              <ChalkSvgFilterDefs id={`vec-${filterId}`} />

              <line
                x1={8 * CELL}
                y1={18}
                x2={8 * CELL}
                y2={206}
                stroke={dividerStroke}
                strokeWidth={1}
              />

              {/* LEFT: Poligon */}
              <text x={4 * CELL} y={26} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={inkColor}>
                1. Metode Poligon
              </text>
              <text x={4 * CELL} y={44} textAnchor="middle" fontSize={11} fontWeight="500" fill={guideInk}>
                Ujung bertemu pangkal
              </text>

              {drawStep >= 1 ? (
                <>
                  <ChalkVectorArrow
                    x1={2 * CELL}
                    y1={6 * CELL}
                    x2={5 * CELL}
                    y2={6 * CELL}
                    color={inkColor}
                    showOriginDot
                    label="a"
                    labelDy={20}
                    filterUrl={chalkFilterUrl}
                    delayMs={120}
                    durationMs={820}
                  />
                  <ChalkVectorArrow
                    x1={5 * CELL}
                    y1={6 * CELL}
                    x2={5 * CELL}
                    y2={3 * CELL}
                    color={inkColor}
                    label="b"
                    labelDx={16}
                    labelDy={5}
                    filterUrl={chalkFilterUrl}
                    delayMs={1000}
                    durationMs={820}
                  />
                </>
              ) : null}
              {drawStep >= 3 ? (
                <ChalkVectorArrow
                  x1={2 * CELL}
                  y1={6 * CELL}
                  x2={5 * CELL}
                  y2={3 * CELL}
                  color={redInk}
                  strokeWidth={3.6}
                  label="a + b"
                  labelDx={-24}
                  labelDy={-10}
                  filterUrl={chalkFilterUrl}
                  delayMs={1920}
                  durationMs={1100}
                />
              ) : null}

              {/* RIGHT: Jajar Genjang */}
              <text x={12 * CELL} y={26} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={inkColor}>
                2. Metode Jajar Genjang
              </text>
              <text x={12 * CELL} y={44} textAnchor="middle" fontSize={11} fontWeight="500" fill={guideInk}>
                Pangkal bertemu pangkal
              </text>

              {drawStep >= 1 ? (
                <>
                  <ChalkVectorArrow
                    x1={10 * CELL}
                    y1={6 * CELL}
                    x2={13 * CELL}
                    y2={6 * CELL}
                    color={inkColor}
                    showOriginDot
                    label="a"
                    labelDy={20}
                    filterUrl={chalkFilterUrl}
                    delayMs={120}
                    durationMs={820}
                  />
                  <ChalkVectorArrow
                    x1={10 * CELL}
                    y1={6 * CELL}
                    x2={10 * CELL}
                    y2={3 * CELL}
                    color={inkColor}
                    label="b"
                    labelDx={-16}
                    labelDy={5}
                    filterUrl={chalkFilterUrl}
                    delayMs={1000}
                    durationMs={820}
                  />
                </>
              ) : null}

              {drawStep >= 2 ? (
                <>
                  <ChalkVectorArrow
                    x1={13 * CELL}
                    y1={6 * CELL}
                    x2={13 * CELL}
                    y2={3 * CELL}
                    color={guideInk}
                    strokeWidth={1.6}
                    dashed
                  />
                  <ChalkVectorArrow
                    x1={10 * CELL}
                    y1={3 * CELL}
                    x2={13 * CELL}
                    y2={3 * CELL}
                    color={guideInk}
                    strokeWidth={1.6}
                    dashed
                  />
                </>
              ) : null}

              {drawStep >= 3 ? (
                <ChalkVectorArrow
                  x1={10 * CELL}
                  y1={6 * CELL}
                  x2={13 * CELL}
                  y2={3 * CELL}
                  color={redInk}
                  strokeWidth={3.6}
                  label="a + b"
                  labelDx={22}
                  labelDy={16}
                  filterUrl={chalkFilterUrl}
                  delayMs={1920}
                  durationMs={1100}
                />
              ) : null}

              {showOverlayProof && drawStep >= 3 ? (
                <g>
                  <line
                    x1={10 * CELL}
                    y1={6 * CELL}
                    x2={13 * CELL}
                    y2={3 * CELL}
                    stroke={redInk}
                    strokeWidth={8}
                    opacity={0.22}
                    strokeLinecap="round"
                  />
                  <line
                    x1={2 * CELL}
                    y1={6 * CELL}
                    x2={5 * CELL}
                    y2={3 * CELL}
                    stroke={redInk}
                    strokeWidth={8}
                    opacity={0.22}
                    strokeLinecap="round"
                  />
                  <text x={224} y={210} textAnchor="middle" fontSize={11} fontWeight="700" fill={inkColor}>
                    Identik: 3 kanan, 3 atas
                  </text>
                </g>
              ) : null}
            </svg>
          ) : null}

          {level === 'angled' ? (
            <svg
              viewBox="0 0 448 252"
              className="h-auto w-full"
              role="img"
              aria-label="Papan tulis kapur vektor miring bersudut alfa"
            >
              <ChalkSvgFilterDefs id={`vec-${filterId}`} />

              <text x={28} y={32} fontSize={13.5} fontWeight="700" fill={inkColor}>
                a + b (kemiringan α = {alphaDeg}°)
              </text>

              <ChalkVectorArrow
                x1={angOriginX}
                y1={angOriginY}
                x2={bx}
                y2={by}
                color={inkColor}
                showOriginDot
                label={`b (${lenB})`}
                labelDy={20}
                filterUrl={chalkFilterUrl}
                delayMs={120}
                durationMs={780}
              />
              <ChalkVectorArrow
                x1={angOriginX}
                y1={angOriginY}
                x2={ax}
                y2={ay}
                color={inkColor}
                label={`a (${lenA})`}
                labelDx={-36}
                labelDy={-4}
                filterUrl={chalkFilterUrl}
                delayMs={960}
                durationMs={780}
              />

              <path
                d={`M ${(angOriginX + arcR).toFixed(1)} ${angOriginY.toFixed(1)} A ${arcR} ${arcR} 0 0 0 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
                fill="none"
                stroke={inkColor}
                strokeWidth={1.6}
              />
              <text
                x={alphaLabelX.toFixed(1)}
                y={(alphaLabelY + 4).toFixed(1)}
                textAnchor="middle"
                fontSize={12}
                fontWeight="700"
                fill={inkColor}
              >
                α
              </text>

              <ChalkVectorArrow
                x1={ax}
                y1={ay}
                x2={rx}
                y2={ry}
                color={guideInk}
                strokeWidth={1.6}
                dashed
              />
              <ChalkVectorArrow
                x1={bx}
                y1={by}
                x2={rx}
                y2={ry}
                color={guideInk}
                strokeWidth={1.6}
                dashed
              />
              <ChalkVectorArrow
                x1={angOriginX}
                y1={angOriginY}
                x2={rx}
                y2={ry}
                color={redInk}
                strokeWidth={3.6}
                label="a + b"
                labelDx={-8}
                labelDy={-14}
                filterUrl={chalkFilterUrl}
                delayMs={1840}
                durationMs={1050}
              />
            </svg>
          ) : null}
        </div>

        {/* Quiet Bottom Controls Bar inside Crisp Board */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 ${
            isDark ? 'border-[#242731]' : 'border-[#e6e4dd]'
          }`}
        >
          {level !== 'angled' ? (
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setDrawStep((s) => Math.max(1, s - 1))}
                disabled={drawStep <= 1}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors disabled:opacity-30 cursor-pointer ${focusRing} ${mutedCls} hover:text-current`}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mundur</span>
              </button>
              <span className={`px-2 text-xs font-medium ${mutedCls}`}>
                Langkah {drawStep}/{currentLevel.maxSteps}
              </span>
              <button
                type="button"
                onClick={() => setDrawStep((s) => Math.min(currentLevel.maxSteps, s + 1))}
                disabled={drawStep >= currentLevel.maxSteps}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors disabled:opacity-30 cursor-pointer ${focusRing} ${mutedCls} hover:text-current`}
              >
                <span>Lanjut</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-5 text-xs">
              <label className="flex items-center gap-2">
                <span className={mutedCls}>Sudut α: {alphaDeg}°</span>
                <input
                  type="range"
                  min={20}
                  max={75}
                  value={alphaDeg}
                  onChange={(e) => setAlphaDeg(Number(e.target.value))}
                  className="w-28 accent-[#f2726f] cursor-pointer"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className={mutedCls}>a: {lenA}</span>
                <input
                  type="range"
                  min={2}
                  max={4}
                  value={lenA}
                  onChange={(e) => setLenA(Number(e.target.value))}
                  className="w-16 accent-[#f4f3ef] cursor-pointer"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className={mutedCls}>b: {lenB}</span>
                <input
                  type="range"
                  min={2}
                  max={5}
                  value={lenB}
                  onChange={(e) => setLenB(Number(e.target.value))}
                  className="w-16 accent-[#f4f3ef] cursor-pointer"
                />
              </label>
            </div>
          )}

          <div className="flex items-center gap-2">
            {level === 'compare' && drawStep >= 3 ? (
              <button
                type="button"
                onClick={() => setShowOverlayProof((v) => !v)}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${focusRing} ${mutedCls} hover:text-current`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showOverlayProof ? 'Sembunyikan bukti' : 'Buktikan identik'}</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setReplayCount((c) => c + 1)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${focusRing} hover:opacity-80`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tulis ulang</span>
            </button>
          </div>
        </div>
      </ChalkboardSurface>

      {/* 1 Quiet Plain-Text Mentor Line */}
      <p className={`text-sm leading-relaxed ${mutedCls}`}>{mentorSentence}</p>
    </div>
  )
}
