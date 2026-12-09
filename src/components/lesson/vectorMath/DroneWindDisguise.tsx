import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface DroneWindDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type DroneChoice = 'ne4' | 'north8' | 'nw10'

export function DroneWindDisguise({ step, callbacks, isSolved }: DroneWindDisguiseProps) {
  const [picked, setPicked] = useState<DroneChoice | null>(isSolved ? 'north8' : null)

  const handlePick = (choice: DroneChoice) => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === 'north8') {
      chalkSfx.chalkStroke({ fromGesture: true })
      window.setTimeout(() => chalkSfx.snap(), 220)
      window.setTimeout(() => chalkSfx.correct(), 380)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const key = choice === 'ne4' ? 'ne4' : 'nw10'
    const wrongFb = step.feedback?.incorrect[key]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const showProof = picked === 'north8'
  const cx = 152
  const cy = 178

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`vmath-drone-${picked ?? 'idle'}`}
      insight={
        showProof
          ? 'Plot twist! Komponen Timur (+6 m/s) dan angin Barat (−6 m/s) habis bersih jadi 0, menyisakan gerak lurus ke Utara 8 m/s!'
          : 'Pecah dulu kecepatan miring drone (10 m/s, 53°) ke arah Timur dan Utara sebelum diadu dengan angin!'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              { id: 'ne4', label: 'Miring 4 m/s ke Timur Laut' },
              { id: 'north8', label: 'Lurus ke Utara 8 m/s' },
              { id: 'nw10', label: 'Miring 10 m/s ke Barat Laut' },
            ] as const
          ).map((opt) => {
            const isSelected = picked === opt.id
            const isRight = opt.id === 'north8'
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt.id)}
                className={`min-h-12 rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition-transform active:scale-[0.98] cursor-pointer sm:text-sm ${
                  isSelected
                    ? isRight
                      ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                      : 'border-[#f2726f] bg-[#241416] text-[#f2726f]'
                    : 'border-[#2a2e3a] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Ilustrasi SVG Kompas, Drone, Angin, & Resultan Utara */}
          <div className="md:col-span-5">
            <svg
              viewBox="0 0 296 236"
              className="h-auto w-full"
              role="img"
              aria-label="Drone kurir 10 m/s pada 53 derajat dari Timur diterpa angin 6 m/s ke Barat sehingga melaju lurus ke Utara 8 m/s"
            >
              <g filter={filterUrl}>
                <line x1="28" y1={cy} x2="274" y2={cy} stroke={CHALK_PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 4" />
                <line x1={cx} y1="28" x2={cx} y2="210" stroke={CHALK_PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 4" />
                <path d={`M ${cx + 30} ${cy} A 30 30 0 0 0 ${cx + 18} ${cy - 24}`} fill="none" stroke={CHALK_PALETTE.amber} strokeWidth="1.8" />
              </g>

              <ChalkArrow
                x1={cx}
                y1={cy}
                x2={cx + 78}
                y2={cy - 104}
                color={CHALK_PALETTE.blue}
                strokeWidth={showProof ? 2.2 : 3.4}
                dashed={showProof}
                showOriginDot
                filterUrl={filterUrl}
              />

              <ChalkArrow
                x1={cx}
                y1={cy}
                x2={cx - 78}
                y2={cy}
                color={CHALK_PALETTE.coral}
                strokeWidth={3.2}
                filterUrl={filterUrl}
              />

              {showProof ? (
                <>
                  <ChalkArrow
                    x1={cx}
                    y1={cy}
                    x2={cx + 78}
                    y2={cy}
                    color={CHALK_PALETTE.amber}
                    strokeWidth={2.8}
                    filterUrl={filterUrl}
                  />
                  <g filter={filterUrl}>
                    <line x1={cx - 52} y1={cy - 9} x2={cx - 32} y2={cy + 9} stroke={CHALK_PALETTE.coral} strokeWidth="2.4" />
                    <line x1={cx + 32} y1={cy - 9} x2={cx + 52} y2={cy + 9} stroke={CHALK_PALETTE.coral} strokeWidth="2.4" />
                  </g>
                  <ChalkArrow
                    x1={cx}
                    y1={cy}
                    x2={cx}
                    y2={cy - 104}
                    color={CHALK_PALETTE.green}
                    strokeWidth={4.2}
                    filterUrl={filterUrl}
                    animateDraw
                    durationMs={420}
                  />
                </>
              ) : null}

              <g>
                <text x={cx} y="20" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="10.5" fontWeight="700">
                  UTARA (+Y)
                </text>
                <text x="274" y={cy - 8} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10">
                  TIMUR (+X)
                </text>
                <text x="28" y={cy + 16} fill={CHALK_PALETTE.muted} fontSize="10">
                  BARAT (−X)
                </text>

                <text x={cx + 52} y={cy - 108} fill={CHALK_PALETTE.blue} fontSize="11.5" fontWeight="700">
                  Drone 10 m/s
                </text>
                <text x={cx + 34} y={cy - 12} fill={CHALK_PALETTE.amber} fontSize="11" fontWeight="700">
                  53°
                </text>
                <text x={cx - 42} y={cy - 14} textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="11" fontWeight="700">
                  Angin −6 m/s
                </text>

                {showProof ? (
                  <>
                    <text x={cx + 42} y={cy + 18} textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="10.5" fontWeight="700">
                      +6 m/s (HABIS)
                    </text>
                    <text x={cx - 10} y={cy - 62} textAnchor="end" fill={CHALK_PALETTE.green} fontSize="12" fontWeight="700">
                      HASIL: 8 m/s
                    </text>
                  </>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Panel Analisis Gerak Drone Kurir (KaTeX Turun ke Bawah '=' Sejajar Vertikal) */}
          <div className="space-y-2.5 md:col-span-7">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              {showProof ? 'Analisis Gerak Drone Kurir' : 'Data Radar Drone'}
            </p>

            {showProof ? (
              <>
                <div className="rounded-xl border border-[#6ca6ff]/45 bg-[#6ca6ff]/[0.06] p-3">
                  <p className="mb-1.5 text-xs font-bold text-[#6ca6ff]">
                    1) Pecah laju drone (<MathFormula latex="10\text{ m/s}" /> di <MathFormula latex="53^\circ" />):
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                      <MathFormula
                        latex={`\\begin{aligned} v_x &= v \\cos 53^\\circ \\\\ &= 10 \\times 0{,}6 \\\\ &= +6\\text{ m/s (Timur)} \\end{aligned}`}
                        displayMode
                      />
                    </div>
                    <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                      <MathFormula
                        latex={`\\begin{aligned} v_y &= v \\sin 53^\\circ \\\\ &= 10 \\times 0{,}8 \\\\ &= +8\\text{ m/s (Utara)} \\end{aligned}`}
                        displayMode
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#f2726f]/45 bg-[#f2726f]/[0.06] p-3">
                  <p className="mb-1.5 text-xs font-bold text-[#f2726f]">
                    2) Adu dengan angin Barat (<MathFormula latex="-6\text{ m/s}" />):
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f6d878]">
                      <MathFormula
                        latex={`\\begin{aligned} \\Sigma v_x &= +6 - 6 \\\\ &= 0\\text{ m/s} \\end{aligned}`}
                        displayMode
                      />
                      <p className="mt-1 text-center text-[11px] text-[#d8dae2]">(habis bersih)</p>
                    </div>
                    <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#7fd1a8]">
                      <MathFormula
                        latex={`\\begin{aligned} \\Sigma v_y &= +8\\text{ m/s} \\end{aligned}`}
                        displayMode
                      />
                      <p className="mt-1 text-center text-[11px] text-[#d8dae2]">(tetap utuh ke Utara)</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/10 px-3.5 py-2 text-xs font-bold text-[#7fd1a8]">
                  ✓ Drone melaju lurus sempurna ke Utara 8 m/s!
                </div>
              </>
            ) : (
              <div className="space-y-2 rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-4 text-sm text-[#d8dae2]">
                <p>
                  Drone: <strong className="text-[#6ca6ff]">10 m/s</strong> pada sudut{' '}
                  <strong className="text-[#f6d878]">53°</strong> dari Timur
                </p>
                <p className="text-xs text-[#c7cad4]">
                  Diketahui: <MathFormula latex="\cos 53^\circ = 0{,}6" /> ·{' '}
                  <MathFormula latex="\sin 53^\circ = 0{,}8" />
                </p>
                <p>
                  Angin: <strong className="text-[#f2726f]">6 m/s</strong> dari Timur ke Barat (
                  <MathFormula latex="-X" />)
                </p>
                <p className="pt-1 text-xs text-[#9ea2b0]">
                  Jangan langsung kurangi <MathFormula latex="10 - 6" />! Pecah dulu ke sumbu Timur &amp; Utara lalu cek sisanya.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
