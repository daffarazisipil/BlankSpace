import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface DeepWellDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type ChoiceId = 'eighty' | 'forty' | 'oneSixty'

const OPTIONS: Array<{ id: ChoiceId; label: string }> = [
  { id: 'eighty', label: 'Kedalaman 80 m, laju 40 m/s' },
  { id: 'forty', label: 'Kedalaman 40 m, laju 40 m/s' },
  { id: 'oneSixty', label: 'Kedalaman 160 m, laju 20 m/s' },
]

export function DeepWellDisguise({ step, callbacks, isSolved }: DeepWellDisguiseProps) {
  const [picked, setPicked] = useState<ChoiceId | null>(isSolved ? 'eighty' : null)
  const showProof = isSolved || picked === 'eighty'

  const handlePick = (id: ChoiceId) => {
    chalkSfx.unlockAudio()
    setPicked(id)
    if (id === 'eighty') {
      chalkSfx.chalkStroke({ fromGesture: true })
      window.setTimeout(() => chalkSfx.correct(), 180)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }
    chalkSfx.nudge()
    const fb = step.feedback?.incorrect[id]
    if (fb) {
      callbacks.onFeedback({ tone: 'hint', text: fb.text, audioUrl: fb.audioUrl })
    }
  }

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 6A · UJI PENYAMARAN — MENGUKUR KEDALAMAN SUMUR TUA
        </p>
      }
      insight={
        showProof
          ? 'Tanpa meteran panjang, stopwatch 4 detik + rumus GLBB dasar langsung mengukur sumur sedalam 80 m!'
          : 'Batu dilepas tanpa dorongan (v₀ = 0) dan menyentuh air tepat 4 detik kemudian. Hitung kedalaman & lajunya!'
      }
      bottomSlot={
        <div className="space-y-2">
          {OPTIONS.map((opt) => {
            const isSelected = picked === opt.id
            const isRight = opt.id === 'eighty' && showProof
            const isWrong = isSelected && opt.id !== 'eighty'
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt.id)}
                className={`w-full rounded-xl border px-4 py-2.5 text-left text-xs font-bold transition-colors sm:text-sm ${
                  isRight
                    ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                    : isWrong
                      ? 'border-[#f2726f] bg-[#f2726f]/12 text-[#f2726f]'
                      : 'border-[#2c3140] bg-[#151822] text-[#f4f3ef] hover:border-[#6ca6ff]/60 hover:bg-[#1a1f2d]'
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
          {/* KIRI: Penampang Sumur Kapur */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 320 226"
              className="h-auto w-full"
              role="img"
              aria-label="Penampang sumur tua dengan batu jatuh bebas selama 4 detik menyentuh air pada kedalaman 80 meter"
            >
              {/* Air di dasar sumur */}
              <rect x="104" y="180" width="92" height="28" fill="rgba(108, 166, 255, 0.2)" />

              <g filter={filterUrl}>
                {/* Permukaan tanah kiri-kanan & bibir sumur */}
                <line x1="26" y1="42" x2="104" y2="42" stroke={CHALK_PALETTE.white} strokeWidth="2.4" />
                <line x1="196" y1="42" x2="294" y2="42" stroke={CHALK_PALETTE.white} strokeWidth="2.4" />
                {/* Dinding sumur vertikal */}
                <line x1="104" y1="42" x2="104" y2="208" stroke={CHALK_PALETTE.muted} strokeWidth="2.6" />
                <line x1="196" y1="42" x2="196" y2="208" stroke={CHALK_PALETTE.muted} strokeWidth="2.6" />
                <line x1="104" y1="208" x2="196" y2="208" stroke={CHALK_PALETTE.muted} strokeWidth="2" />
                {/* Riak permukaan air */}
                <path
                  d="M 106 180 Q 128 174 150 180 T 194 180"
                  fill="none"
                  stroke={CHALK_PALETTE.blue}
                  strokeWidth="2.2"
                />

                {/* Batu di atas (t = 0) */}
                <circle cx="150" cy="42" r="5.5" fill={CHALK_PALETTE.amber} />
                {/* Jejak jatuh & percikan saat terjawab */}
                <line
                  x1="150"
                  y1="48"
                  x2="150"
                  y2="174"
                  stroke={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
                  strokeWidth="1.6"
                  strokeDasharray="4 4"
                />
                {showProof ? (
                  <circle cx="150" cy="176" r="6" fill={CHALK_PALETTE.green} />
                ) : null}
              </g>

              {/* Panah kedalaman di sisi kanan dinding sumur */}
              <ChalkArrow
                x1={220}
                y1={46}
                x2={220}
                y2={176}
                color={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.coral}
                strokeWidth={2.6}
                filterUrl={filterUrl}
              />

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="150" y="24" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="10" fontWeight="700">
                  v₀ = 0 (dilepas)
                </text>
                <text x="150" y="198" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="9.8" fontWeight="700">
                  Permukaan Air
                </text>
                <text x="232" y="106" textAnchor="start" fill={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.coral} fontSize="10.2" fontWeight="700">
                  {showProof ? 'Δy = −80 m' : 'Δy = ?'}
                </text>
                <text x="232" y="122" textAnchor="start" fill={CHALK_PALETTE.muted} fontSize="9.5" fontWeight="700">
                  t = 4 s
                </text>
                {showProof ? (
                  <text x="232" y="138" textAnchor="start" fill={CHALK_PALETTE.amber} fontSize="9.5" fontWeight="700">
                    vₜ = −40 m/s
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Data / Panel Analisis KaTeX Vertikal */}
          <div className="space-y-2.5 md:col-span-6">
            {showProof ? (
              <>
                <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3">
                  <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                    1. Kedalaman Sumur
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} \\Delta y &= v_0 t - \\frac{1}{2} g t^2 \\\\[3pt] &= 0 - \\frac{1}{2}(10)(4^2) \\\\ &= -5 \\times 16 \\\\ &= -80\\text{ m (kedalaman } 80\\text{ m)} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#6ca6ff]/45 bg-[#6ca6ff]/[0.06] p-3">
                  <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#6ca6ff] uppercase">
                    2. Kecepatan Menyentuh Air
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} v_t &= v_0 - g t \\\\ &= 0 - 10(4) \\\\ &= -40\\text{ m/s (laju } 40\\text{ m/s ke bawah)} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Diketahui
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v_0 &= 0\\text{ m/s} \\\\ t &= 4\\text{ s} \\\\ g &= 10\\text{ m/s}^2 \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs text-[#9ea2b0]">
                  Gunakan langsung <MathFormula latex="\Delta y = v_0 t - \frac{1}{2}gt^2" /> dan{' '}
                  <MathFormula latex="v_t = v_0 - gt" />!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
