import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { useId, useState } from 'react'
import { ChalkSvgFilterDefs, ChalkboardSurface } from '../ui/ChalkboardSurface'
import { MathFormula } from '../ui/MathFormula'

export interface VectorResultantLabProps {
  isDark: boolean
}

type ResultantMode = 'derive' | 'special' | 'sandbox'

const DERIVATION_STEPS: Array<{
  step: number
  title: string
  latex: string
  note: string
}> = [
  {
    step: 1,
    title: 'Pythagoras di segitiga siku-siku besar △OCB',
    latex: 'OB^2 = OC^2 + BC^2',
    note: 'Sisi miring OB = R, alas panjang = OC, dan tinggi = BC.',
  },
  {
    step: 2,
    title: 'Pecah alas OC menjadi OA + AC',
    latex: 'OB^2 = (OA + AC)^2 + BC^2',
    note: 'Dari titik O ke C melewati A, sehingga OC = OA + AC.',
  },
  {
    step: 3,
    title: 'Masukkan modal AC = AB cos θ dan BC = AB sin θ',
    latex: 'OB^2 = (OA + AB\\cos\\theta)^2 + (AB\\sin\\theta)^2',
    note: 'Dua modal trigonometri siku-siku dari segitiga kecil △ACB.',
  },
  {
    step: 4,
    title: 'Uraikan kuadrat (x + y)² = x² + 2xy + y²',
    latex: 'OB^2 = OA^2 + 2\\,OA\\,AB\\cos\\theta + AB^2\\cos^2\\theta + AB^2\\sin^2\\theta',
    note: 'Jangan lupa suku tengah 2·OA·AB·cos θ!',
  },
  {
    step: 5,
    title: 'Faktorkan AB² → identitas cos²θ + sin²θ = 1',
    latex: 'OB^2 = OA^2 + AB^2(\\cos^2\\theta + \\sin^2\\theta) + 2\\,OA\\,AB\\cos\\theta',
    note: 'Momen Aha! Karena cos²θ + sin²θ = 1, suku rumitnya langsung hilang.',
  },
  {
    step: 6,
    title: 'Ganti OB = R, OA = a, AB = b lalu akarkan',
    latex: 'R = \\sqrt{a^2 + b^2 + 2ab\\cos\\theta}',
    note: 'Rumus resultan jajar genjang ternyata adalah Pythagoras yang diperluas!',
  },
]

const SPECIAL_ANGLES: Array<{
  deg: number
  cosLabel: string
  latex: string
  note: string
}> = [
  {
    deg: 0,
    cosLabel: 'cos 0° = +1',
    latex: 'R = \\sqrt{a^2 + b^2 + 2ab} = a + b',
    note: 'Searah: resultan paling besar (maksimum).',
  },
  {
    deg: 60,
    cosLabel: 'cos 60° = +\\tfrac{1}{2}',
    latex: 'R = \\sqrt{a^2 + b^2 + ab}',
    note: 'Sudut lancip favorit soal ujian.',
  },
  {
    deg: 90,
    cosLabel: 'cos 90° = 0',
    latex: 'R = \\sqrt{a^2 + b^2 + 0} = \\sqrt{a^2 + b^2}',
    note: 'Tegak lurus: suku 2ab cos θ lenyap kembali menjadi Pythagoras biasa.',
  },
  {
    deg: 120,
    cosLabel: 'cos 120° = -\\tfrac{1}{2}',
    latex: 'R = \\sqrt{a^2 + b^2 - ab}',
    note: 'Sudut tumpul: jika a = b, hasilnya tepat R = a.',
  },
  {
    deg: 180,
    cosLabel: 'cos 180° = -1',
    latex: 'R = \\sqrt{a^2 + b^2 - 2ab} = |a - b|',
    note: 'Berlawanan arah: resultan paling kecil (minimum).',
  },
]

function drawChalkArrow(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  strokeWidth = 3,
  filterUrl?: string
) {
  if (Math.hypot(x2 - x1, y2 - y1) < 4) return null
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const size = 9
  const spread = Math.PI / 6.5
  const lx = x2 - size * Math.cos(angle - spread)
  const ly = y2 - size * Math.sin(angle - spread)
  const rx = x2 - size * Math.cos(angle + spread)
  const ry = y2 - size * Math.sin(angle + spread)
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        filter={filterUrl}
      />
      <path
        d={`M ${lx.toFixed(1)} ${ly.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${rx.toFixed(1)} ${ry.toFixed(1)}`}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={filterUrl}
      />
    </g>
  )
}

export function VectorResultantLab({ isDark }: VectorResultantLabProps) {
  const filterId = useId().replace(/:/g, '')
  const [mode, setMode] = useState<ResultantMode>('derive')
  const [step, setStep] = useState<number>(6)
  const [replayCount, setReplayCount] = useState<number>(1)

  const [valA, setValA] = useState<number>(6)
  const [valB, setValB] = useState<number>(6)
  const [thetaDeg, setThetaDeg] = useState<number>(90)

  const inkColor = isDark ? '#f4f3ef' : '#101115'
  const guideInk = isDark ? '#6f7485' : '#94a3b8'
  const redInk = isDark ? '#f2726f' : '#b91c1c'
  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const chalkFilterUrl = isDark ? `url(#res-${filterId})` : undefined

  const activeTheta = mode === 'derive' ? 56 : thetaDeg
  const rad = (activeTheta * Math.PI) / 180
  const cosTheta = Math.abs(Math.cos(rad)) < 1e-10 ? 0 : Math.cos(rad)
  const rSquared = Math.max(0, valA * valA + valB * valB + 2 * valA * valB * cosTheta)
  const rValue = Math.sqrt(rSquared)

  const scalePx = mode === 'derive' ? 26 : 18
  const drawLenA = mode === 'derive' ? 4.5 * scalePx : valA * scalePx
  const drawLenB = mode === 'derive' ? 3.5 * scalePx : valB * scalePx
  const Ox = mode === 'derive' ? 56 : activeTheta > 95 ? 196 : 112
  const Oy = 186
  const Ax = Ox + drawLenA
  const Ay = Oy
  const bTopX = Ox + drawLenB * Math.cos(rad)
  const bTopY = Oy - drawLenB * Math.sin(rad)
  const Bx = Ax + drawLenB * Math.cos(rad)
  const By = Ay - drawLenB * Math.sin(rad)
  const Cx = Bx
  const Cy = Ay

  const activeStep = DERIVATION_STEPS[step - 1] ?? DERIVATION_STEPS[5]
  const activeSpecial = SPECIAL_ANGLES.find((s) => s.deg === thetaDeg) ?? SPECIAL_ANGLES[2]

  const animKey = `${mode}-${step}-${thetaDeg}-${replayCount}`

  return (
    <div className="min-w-0 space-y-5">
      {/* Clean 3-Pill Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Mode resultan vektor">
        {(
          [
            { id: 'derive', label: '1. Penurunan Rumus (6 Langkah)' },
            { id: 'special', label: '2. Uji Sudut 0°–180°' },
            { id: 'sandbox', label: '3. Eksperimen Bebas' },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-resultant-level={tab.id}
              onClick={() => {
                setMode(tab.id)
                setReplayCount((c) => c + 1)
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-[13px] ${
                active
                  ? isDark
                    ? 'border-[#f4f3ef] bg-[#f4f3ef] font-bold text-[#121316]'
                    : 'border-[#141518] bg-[#141518] font-bold text-white'
                  : isDark
                    ? 'border-[#303440] bg-[#1a1c22] text-[#c7cad4] hover:border-white/30 hover:text-white'
                    : 'border-[#e5e2da] bg-[#f4f3ef] text-[#52555f] hover:text-[#141518]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* OPSI 2 CRISP BOARD WITH PIXEL-LOCKED CHALK SYNC */}
      <ChalkboardSurface
        isDark={isDark}
        triggerKey={animKey}
        className="p-5 sm:p-7"
      >
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          {/* Diagram Side */}
          <div className="md:col-span-7">
            <svg
              viewBox="0 0 420 220"
              className="h-auto w-full"
              role="img"
              aria-label="Diagram papan tulis kapur resultan vektor jajar genjang"
            >
              <ChalkSvgFilterDefs id={`res-${filterId}`} />

              {/* Parallel guides */}
              {activeTheta > 0 && activeTheta < 180 ? (
                <>
                  <line
                    x1={bTopX}
                    y1={bTopY}
                    x2={Bx}
                    y2={By}
                    stroke={guideInk}
                    strokeWidth={1.6}
                    strokeDasharray="6 5"
                  />
                  <line
                    x1={Ax}
                    y1={Ay}
                    x2={Bx}
                    y2={By}
                    stroke={guideInk}
                    strokeWidth={1.6}
                    strokeDasharray="6 5"
                  />
                </>
              ) : null}

              {/* Right-triangle helper extension for derive mode */}
              {mode === 'derive' ? (
                <>
                  <line
                    x1={Ax}
                    y1={Ay}
                    x2={Cx}
                    y2={Cy}
                    stroke={inkColor}
                    strokeWidth={1.6}
                    strokeDasharray="5 4"
                    opacity={0.7}
                  />
                  <line
                    x1={Cx}
                    y1={Cy}
                    x2={Bx}
                    y2={By}
                    stroke={inkColor}
                    strokeWidth={1.6}
                    strokeDasharray="5 4"
                    opacity={0.7}
                  />
                  <path
                    d={`M ${(Cx - 10).toFixed(1)} ${Cy} L ${(Cx - 10).toFixed(1)} ${(Cy - 10).toFixed(1)} L ${Cx.toFixed(1)} ${(Cy - 10).toFixed(1)}`}
                    fill="none"
                    stroke={inkColor}
                    strokeWidth={1.4}
                    opacity={0.7}
                  />
                </>
              ) : null}

              {/* Input vectors & Resultant */}
              {drawChalkArrow(Ox, Oy, Ax, Ay, inkColor, 3, chalkFilterUrl)}
              {drawChalkArrow(Ox, Oy, bTopX, bTopY, inkColor, 3, chalkFilterUrl)}
              {drawChalkArrow(Ox, Oy, Bx, By, redInk, 3.6, chalkFilterUrl)}
              <circle cx={Ox} cy={Oy} r={3.8} fill={inkColor} />

              {/* Labels */}
              <text x={(Ox + Ax) / 2} y={Oy + 18} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={inkColor}>
                {mode === 'derive' ? 'a (OA)' : `a = ${valA}`}
              </text>
              <text
                x={(Ox + bTopX) / 2 - 14}
                y={(Oy + bTopY) / 2 - 4}
                textAnchor="end"
                fontSize={12.5}
                fontWeight="700"
                fill={inkColor}
              >
                {mode === 'derive' ? 'b' : `b = ${valB}`}
              </text>
              <text
                x={(Ox + Bx) / 2 - 6}
                y={(Oy + By) / 2 - 12}
                textAnchor="middle"
                fontSize={13}
                fontWeight="700"
                fill={redInk}
              >
                {mode === 'derive' ? 'R (OB)' : `R = ${rValue.toFixed(1)}`}
              </text>
              {mode === 'derive' ? (
                <>
                  <text x={(Ax + Cx) / 2} y={Cy + 18} textAnchor="middle" fontSize={10.5} fontWeight="600" fill={guideInk}>
                    b cos θ
                  </text>
                  <text x={Cx + 8} y={(Cy + By) / 2 + 4} textAnchor="start" fontSize={10.5} fontWeight="600" fill={guideInk}>
                    b sin θ
                  </text>
                </>
              ) : null}
            </svg>
          </div>

          {/* Chalk Equation Side */}
          <div className="space-y-4 md:col-span-5">
            {mode === 'derive' ? (
              <div key={animKey} className="space-y-3">
                <p className={`text-xs font-semibold ${mutedCls}`}>
                  Langkah {step} dari 6 · {activeStep.title}
                </p>
                <div
                  className={`overflow-x-auto rounded-xl border px-4 py-3 text-base font-bold ${
                    isDark ? 'border-[#262a34]' : 'border-[#e6e4dd]'
                  }`}
                  style={{ color: inkColor }}
                >
                  <div
                    data-chalk-reveal="true"
                    data-chalk-tip="true"
                    data-chalk-delay="180"
                    data-chalk-dur="1200"
                    data-chalk-color={inkColor}
                    className="inline-block"
                  >
                    <MathFormula latex={activeStep.latex} />
                  </div>
                </div>
                <p className={`text-xs leading-relaxed ${mutedCls}`}>{activeStep.note}</p>
              </div>
            ) : null}

            {mode === 'special' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {SPECIAL_ANGLES.map((ang) => (
                    <button
                      key={ang.deg}
                      type="button"
                      data-special-angle={ang.deg}
                      onClick={() => setThetaDeg(ang.deg)}
                      className={`min-h-10 rounded-lg border px-3 text-xs font-bold cursor-pointer ${
                        thetaDeg === ang.deg
                          ? isDark
                            ? 'border-[#f4f3ef] bg-[#f4f3ef] text-[#101115]'
                            : 'border-[#101115] bg-[#101115] text-white'
                          : isDark
                            ? 'border-[#262933] text-[#c7cad4] hover:border-[#3c4150]'
                            : 'border-[#e6e4dd] text-[#52555f]'
                      }`}
                    >
                      {ang.deg}°
                    </button>
                  ))}
                </div>
                <div
                  className={`overflow-x-auto rounded-xl border px-4 py-3 text-sm font-bold ${
                    isDark ? 'border-[#262a34]' : 'border-[#e6e4dd]'
                  }`}
                  style={{ color: inkColor }}
                >
                  <MathFormula latex={activeSpecial.latex} />
                </div>
                <p className="text-sm font-bold" style={{ color: redInk }}>
                  Untuk a = {valA}, b = {valB} ⇒ R = {rValue.toFixed(2)} satuan
                </p>
                <p className={`text-xs leading-relaxed ${mutedCls}`}>{activeSpecial.note}</p>
              </div>
            ) : null}

            {mode === 'sandbox' ? (
              <div className="space-y-3 text-xs">
                <label className="block">
                  <span className="flex justify-between font-semibold">
                    <span>Vektor a</span>
                    <span>{valA}</span>
                  </span>
                  <input
                    type="range"
                    min={2}
                    max={8}
                    value={valA}
                    onChange={(e) => setValA(Number(e.target.value))}
                    className="mt-1 w-full accent-[#f4f3ef] cursor-pointer"
                  />
                </label>
                <label className="block">
                  <span className="flex justify-between font-semibold">
                    <span>Vektor b</span>
                    <span>{valB}</span>
                  </span>
                  <input
                    type="range"
                    min={2}
                    max={8}
                    value={valB}
                    onChange={(e) => setValB(Number(e.target.value))}
                    className="mt-1 w-full accent-[#f4f3ef] cursor-pointer"
                  />
                </label>
                <label className="block">
                  <span className="flex justify-between font-semibold">
                    <span>Sudut θ</span>
                    <span>{thetaDeg}°</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={180}
                    step={5}
                    value={thetaDeg}
                    onChange={(e) => setThetaDeg(Number(e.target.value))}
                    className="mt-1 w-full accent-[#f87171] cursor-pointer"
                  />
                </label>
                <p className="pt-1 text-base font-bold text-[#f87171]">
                  R = {rValue.toFixed(2)} satuan
                </p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Bottom Step Controls for Derive Mode */}
        {mode === 'derive' ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                disabled={step <= 1}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold opacity-80 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mundur</span>
              </button>
              <span className={`px-1.5 text-xs font-semibold ${mutedCls}`}>
                Langkah {step}/6
              </span>
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(6, s + 1))}
                disabled={step >= 6}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold opacity-80 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
              >
                <span>Lanjut</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReplayCount((c) => c + 1)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${mutedCls} hover:bg-white/10 hover:text-current`}
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Tulis ulang</span>
            </button>
          </div>
        ) : null}
      </ChalkboardSurface>

      <p className={`text-sm leading-relaxed ${mutedCls}`}>
        {mode === 'derive'
          ? 'Rumus resultan jajar genjang lahir langsung dari Pythagoras △OCB ditambah identitas sakti cos²θ + sin²θ = 1.'
          : 'Saat θ = 90°, cos 90° = 0 membuat suku +2ab cos θ hilang sehingga kembali ke Pythagoras biasa.'}
      </p>
    </div>
  )
}
