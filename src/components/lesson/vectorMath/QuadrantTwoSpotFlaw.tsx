import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface QuadrantTwoSpotFlawProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type CardPick = 'honest' | 'flawed'

export function QuadrantTwoSpotFlaw({ step, callbacks, isSolved }: QuadrantTwoSpotFlawProps) {
  const [picked, setPicked] = useState<CardPick | null>(isSolved ? 'flawed' : null)

  const handlePick = (choice: CardPick) => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === 'flawed') {
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const wrongFb = step.feedback?.incorrect.honest
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`vmath-spot-${picked ?? 'idle'}`}
      insight={
        picked === 'flawed'
          ? 'Dua jebakan terbongkar: (1) sudut 37° nempel di Y jadi Fy yang pakai cos, (2) panah condong ke kiri jadi Fx wajib minus (-12 N)!'
          : 'Lihat ke sumbu mana sudut 37° menempel, lalu perhatikan panahnya condong ke kiri (-X) dan atas (+Y).'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handlePick('honest')}
            className={`min-h-12 rounded-xl border px-4 py-2.5 text-sm font-bold transition-transform active:scale-[0.98] cursor-pointer ${
              picked === 'honest'
                ? 'border-[#f6e27f] bg-[#221f13] text-[#f6e27f]'
                : 'border-[#2a2e3a] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
            }`}
          >
            Kartu Kiri Janggal
          </button>
          <button
            type="button"
            onClick={() => handlePick('flawed')}
            className={`min-h-12 rounded-xl border px-4 py-2.5 text-sm font-bold transition-transform active:scale-[0.98] cursor-pointer ${
              picked === 'flawed'
                ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                : 'border-[#2a2e3a] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
            }`}
          >
            Kartu Kanan Janggal
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* KARTU KIRI (JUJUR) */}
          <div
            className={`rounded-xl border p-3.5 transition-colors ${
              picked === 'flawed'
                ? 'border-[#7fd1a8]/70 bg-[#12141a]'
                : 'border-[#2c3140] bg-[#12141a]'
            }`}
          >
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#f4f3ef] uppercase">
              Kartu Kiri
            </p>

            <svg
              viewBox="0 0 260 124"
              className="mt-1 h-auto w-full"
              role="img"
              aria-label="Diagram Kuadran II gaya 20 N dengan sudut 37 derajat menempel pada sumbu Y"
            >
              <g filter={filterUrl}>
                <line x1="56" y1="108" x2="196" y2="108" stroke={CHALK_PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 4" />
                <line x1="158" y1="18" x2="158" y2="118" stroke={CHALK_PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 4" />
                <line x1="158" y1="108" x2="158" y2="34" stroke={CHALK_PALETTE.amber} strokeWidth="2.8" strokeLinecap="round" />
                <line x1="158" y1="34" x2="102" y2="34" stroke={CHALK_PALETTE.coral} strokeWidth="2.8" strokeLinecap="round" />
                <path d="M 158 76 A 32 32 0 0 0 138 82" fill="none" stroke={CHALK_PALETTE.green} strokeWidth="2" />
              </g>
              <ChalkArrow x1={158} y1={108} x2={102} y2={34} color={CHALK_PALETTE.blue} strokeWidth={3.2} showOriginDot filterUrl={filterUrl} />
              <g>
                <text x="96" y="76" textAnchor="end" fill={CHALK_PALETTE.blue} fontSize="11.5" fontWeight="700">
                  20 N
                </text>
                <text x="148" y="64" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="10.5" fontWeight="700">
                  37°
                </text>
                <text x="166" y="72" fill={CHALK_PALETTE.amber} fontSize="10.5" fontWeight="700">
                  Samping (+Y)
                </text>
                <text x="130" y="26" textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="10.5" fontWeight="700">
                  Depan (−X)
                </text>
                <text x="64" y="120" fill={CHALK_PALETTE.muted} fontSize="10">
                  −X
                </text>
              </g>
            </svg>

            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#242731] pt-2.5 text-xs">
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-[#f6d878]">
                <MathFormula
                  latex={`\\begin{aligned} F_y &= +20\\cos 37^\\circ \\\\ &= +16\\text{ N} \\end{aligned}`}
                />
              </div>
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-[#f2726f]">
                <MathFormula
                  latex={`\\begin{aligned} F_x &= -20\\sin 37^\\circ \\\\ &= -12\\text{ N} \\end{aligned}`}
                />
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#9ea2b0]">
              Sudut nempel Y → <MathFormula latex="F_y" /> pakai cos, arah kiri minus.
            </p>
          </div>

          {/* KARTU KANAN (JANGGAL) */}
          <div
            className={`rounded-xl border p-3.5 transition-colors ${
              picked === 'flawed'
                ? 'border-[#f2726f] bg-[#f2726f]/[0.07]'
                : 'border-[#2c3140] bg-[#12141a]'
            }`}
          >
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#f4f3ef] uppercase">
              Kartu Kanan {picked === 'flawed' ? '· Janggal ✗' : ''}
            </p>

            <svg
              viewBox="0 0 260 124"
              className="mt-1 h-auto w-full"
              role="img"
              aria-label="Diagram Kuadran II kartu kanan dengan sudut 37 derajat menempel pada sumbu Y"
            >
              <g filter={filterUrl}>
                <line x1="56" y1="108" x2="196" y2="108" stroke={CHALK_PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 4" />
                <line x1="158" y1="18" x2="158" y2="118" stroke={CHALK_PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 4" />
                <line x1="158" y1="108" x2="158" y2="34" stroke={CHALK_PALETTE.muted} strokeWidth="2" strokeDasharray="4 4" />
                <line x1="158" y1="34" x2="102" y2="34" stroke={CHALK_PALETTE.muted} strokeWidth="2" strokeDasharray="4 4" />
                <path d="M 158 76 A 32 32 0 0 0 138 82" fill="none" stroke={CHALK_PALETTE.green} strokeWidth="2" />
              </g>
              <ChalkArrow x1={158} y1={108} x2={102} y2={34} color={CHALK_PALETTE.blue} strokeWidth={3.2} showOriginDot filterUrl={filterUrl} />
              <g>
                <text x="96" y="76" textAnchor="end" fill={CHALK_PALETTE.blue} fontSize="11.5" fontWeight="700">
                  20 N
                </text>
                <text x="148" y="64" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="10.5" fontWeight="700">
                  37°
                </text>
                <text x="166" y="72" fill={CHALK_PALETTE.muted} fontSize="10.5">
                  +Y
                </text>
                <text x="64" y="120" fill={CHALK_PALETTE.muted} fontSize="10">
                  −X
                </text>
              </g>
            </svg>

            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#242731] pt-2.5 text-xs">
              <div
                className={`overflow-x-auto overflow-y-hidden py-0.5 ${
                  picked === 'flawed' ? 'text-[#f2726f]' : 'text-[#f4f3ef]'
                }`}
              >
                <MathFormula
                  latex={`\\begin{aligned} F_x &= +20\\cos 37^\\circ \\\\ &= +16\\text{ N} \\end{aligned}`}
                />
              </div>
              <div
                className={`overflow-x-auto overflow-y-hidden py-0.5 ${
                  picked === 'flawed' ? 'text-[#f2726f]' : 'text-[#f4f3ef]'
                }`}
              >
                <MathFormula
                  latex={`\\begin{aligned} F_y &= +20\\sin 37^\\circ \\\\ &= +12\\text{ N} \\end{aligned}`}
                />
              </div>
            </div>
            <p className={`mt-2 text-[11px] ${picked === 'flawed' ? 'text-[#f2726f]' : 'text-[#9ea2b0]'}`}>
              {picked === 'flawed'
                ? 'Salah: memaksa x selalu cos & lupa tanda minus ke kiri!'
                : 'Mengira sumbu X selalu pakai cos & bertanda positif.'}
            </p>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
