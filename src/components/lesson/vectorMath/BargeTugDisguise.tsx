import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { MathRoot } from '../../ui/MathRoot'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface BargeTugDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type BargeChoice = '800' | '700' | '583'

export function BargeTugDisguise({ step, callbacks, isSolved }: BargeTugDisguiseProps) {
  const [picked, setPicked] = useState<BargeChoice | null>(isSolved ? '700' : null)

  const handlePick = (choice: BargeChoice) => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === '700') {
      chalkSfx.chalkStroke({ fromGesture: true })
      window.setTimeout(() => chalkSfx.correct(), 220)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const key = choice === '800' ? 'sum800' : 'pyth583'
    const wrongFb = step.feedback?.incorrect[key]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const showProof = picked === '700'

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`vmath-barge-${picked ?? 'idle'}`}
      insight={
        showProof ? (
          <>
            Dengan sudut 60° (cos 60° = 0,5), tarikan gabungannya{' '}
            <MathRoot>300² + 500² + 2·300·500·0,5</MathRoot> = <MathRoot>490.000</MathRoot> = 700 N!
          </>
        ) : (
          'Dua tali membentuk sudut 60° (bukan 0° dan bukan 90°). Ingat rumus yang kita turunkan di Layar 3!'
        )
      }
      bottomSlot={
        <div className="grid grid-cols-3 gap-2.5">
          {(
            [
              { id: '800', label: '800 N' },
              { id: '700', label: '700 N' },
              { id: '583', label: '583 N' },
            ] as const
          ).map((opt) => {
            const isSelected = picked === opt.id
            const isRight = opt.id === '700'
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt.id)}
                className={`min-h-12 rounded-xl border px-3 py-2.5 text-center font-hud text-sm font-bold tabular-nums transition-transform active:scale-[0.98] cursor-pointer sm:text-base ${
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
          {/* KIRI: Ilustrasi SVG Tongkang & 2 Tali Tarik */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 318 220"
              className="h-auto w-full"
              role="img"
              aria-label="Dua kapal tunda menarik tongkang dengan gaya 300 N dan 500 N membentuk sudut 60 derajat menghasilkan resultan 700 N"
            >
              <g filter={filterUrl}>
                <path
                  d="M 28 112 L 86 112 L 104 134 L 86 156 L 28 156 Z"
                  fill="#191d26"
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M 140 134 A 36 36 0 0 0 122 103"
                  fill="none"
                  stroke={CHALK_PALETTE.amber}
                  strokeWidth="2"
                />
                {showProof ? (
                  <>
                    <line x1="154" y1="56" x2="284" y2="56" stroke={CHALK_PALETTE.muted} strokeWidth="1.4" strokeDasharray="5 4" />
                    <line x1="234" y1="134" x2="284" y2="56" stroke={CHALK_PALETTE.muted} strokeWidth="1.4" strokeDasharray="5 4" />
                  </>
                ) : null}
              </g>

              <ChalkArrow
                x1={104}
                y1={134}
                x2={234}
                y2={134}
                color={CHALK_PALETTE.white}
                strokeWidth={3.2}
                showOriginDot
                filterUrl={filterUrl}
              />
              <ChalkArrow
                x1={104}
                y1={134}
                x2={154}
                y2={56}
                color={CHALK_PALETTE.blue}
                strokeWidth={3.2}
                filterUrl={filterUrl}
              />
              {showProof ? (
                <ChalkArrow
                  x1={104}
                  y1={134}
                  x2={284}
                  y2={56}
                  color={CHALK_PALETTE.green}
                  strokeWidth={3.8}
                  filterUrl={filterUrl}
                  animateDraw
                  durationMs={400}
                />
              ) : null}

              <g>
                <text x="62" y="138" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10" fontWeight="700">
                  TONGKANG
                </text>
                <text x="174" y="154" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="11.5" fontWeight="700">
                  F1 = 500 N
                </text>
                <text x="124" y="82" textAnchor="end" fill={CHALK_PALETTE.blue} fontSize="11.5" fontWeight="700">
                  F2 = 300 N
                </text>
                <text x="140" y="118" fill={CHALK_PALETTE.amber} fontSize="11.5" fontWeight="700">
                  60°
                </text>
                {showProof ? (
                  <text x="224" y="108" fill={CHALK_PALETTE.green} fontSize="12" fontWeight="700">
                    R = 700 N
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Bukti Hitungan KaTeX ('=' Sejajar Vertikal) */}
          <div className="space-y-3 md:col-span-6">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              {showProof ? 'Bukti Hitungan Derek Tongkang' : 'Data Tarikan Pelabuhan'}
            </p>

            {showProof ? (
              <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3.5">
                <div className="overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} R &= \\sqrt{300^2 + 500^2 + 2(300)(500)(0{,}5)} \\\\[3pt] &= \\sqrt{90.000 + 250.000 + 150.000} \\\\[3pt] &= \\sqrt{490.000} \\\\ &= 700\\text{ N} \\end{aligned}`}
                    displayMode
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2 rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-4 text-sm text-[#d8dae2]">
                <p>
                  Kapal 1 menarik: <strong className="text-[#f4f3ef]">500 N</strong>
                </p>
                <p>
                  Kapal 2 menarik: <strong className="text-[#6ca6ff]">300 N</strong>
                </p>
                <p>
                  Sudut antar tali: <strong className="text-[#f6d878]">60°</strong> (
                  <MathFormula latex="\cos 60^\circ = 0{,}5" />)
                </p>
                <p className="pt-1 text-xs text-[#9ea2b0]">
                  Pilih besar gaya total yang dirasakan tongkang!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
