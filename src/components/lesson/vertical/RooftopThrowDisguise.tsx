import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface RooftopThrowDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type ChoiceId = 'five' | 'four' | 'three'

const OPTIONS: Array<{ id: ChoiceId; label: string }> = [
  { id: 'five', label: '5 detik' },
  { id: 'four', label: '4 detik' },
  { id: 'three', label: '3 detik' },
]

export function RooftopThrowDisguise({
  step,
  callbacks,
  isSolved,
}: RooftopThrowDisguiseProps) {
  const [picked, setPicked] = useState<ChoiceId | null>(isSolved ? 'five' : null)
  const showProof = isSolved || picked === 'five'

  const handlePick = (id: ChoiceId) => {
    chalkSfx.unlockAudio()
    setPicked(id)
    if (id === 'five') {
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

  // Skala ketinggian 0..45 m -> y: 204..34
  const py = (m: number) => 204 - (m / 45) * 170

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 6B · UJI PENYAMARAN — LEMPAR BOLA DARI ATAP GEDUNG 25 m
        </p>
      }
      insight={
        showProof
          ? 'Satu persamaan tanda vektor (Δy = −25 m) langsung membereskan perjalanan naik sekaligus turun dalam sekali jalan: t = 5 s!'
          : 'Bola dilempar ke atas (+20 m/s) dari atap 25 m lalu jatuh ke tanah (0 m). Berapa total waktu melayangnya?'
      }
      bottomSlot={
        <div className="grid grid-cols-3 gap-2.5">
          {OPTIONS.map((opt) => {
            const isSelected = picked === opt.id
            const isRight = opt.id === 'five' && showProof
            const isWrong = isSelected && opt.id !== 'five'
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt.id)}
                className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition-colors sm:text-sm ${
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
          {/* KIRI: Gedung 25 m + Lintasan Naik ke Puncak 45 m lalu Jatuh ke 0 m */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 326 232"
              className="h-auto w-full"
              role="img"
              aria-label="Bola dilempar ke atas 20 meter per detik dari atap gedung 25 meter, naik ke puncak 45 meter lalu jatuh ke tanah 0 meter dengan perpindahan bersih minus 25 meter"
            >
              <g filter={filterUrl}>
                {/* Gedung setinggi 25 m */}
                <rect
                  x="24"
                  y={py(25)}
                  width="74"
                  height={py(0) - py(25)}
                  fill="#151822"
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="2.2"
                />
                {/* Tanah */}
                <line x1="16" y1={py(0)} x2="306" y2={py(0)} stroke={CHALK_PALETTE.white} strokeWidth="2.2" />

                {/* Garis acuan ketinggian atap 25 m */}
                <line
                  x1="98"
                  y1={py(25)}
                  x2="250"
                  y2={py(25)}
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />

                {/* Lintasan naik (kiri) dari 25 -> 45 lalu turun (kanan) ke 0 */}
                <path
                  d={`M 104 ${py(25)} Q 128 ${py(45)} 164 ${py(45)} Q 196 ${py(45)} 210 ${py(0)}`}
                  fill="none"
                  stroke={showProof ? CHALK_PALETTE.amber : CHALK_PALETTE.blue}
                  strokeWidth="2.6"
                  strokeDasharray={showProof ? undefined : '5 4'}
                  strokeLinecap="round"
                />

                {/* Titik awal (atap), puncak, dan titik akhir (tanah) */}
                <circle cx="104" cy={py(25)} r="5" fill={CHALK_PALETTE.blue} />
                <circle cx="164" cy={py(45)} r="4.5" fill={CHALK_PALETTE.amber} />
                <circle
                  cx="210"
                  cy={py(0)}
                  r={showProof ? 6.5 : 4.5}
                  fill={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
                />
              </g>

              {/* Panah perpindahan bersih Δy = -25 m di kanan */}
              <ChalkArrow
                x1={236}
                y1={py(25)}
                x2={236}
                y2={py(0) - 4}
                color={CHALK_PALETTE.coral}
                strokeWidth={2.8}
                filterUrl={filterUrl}
              />

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="61" y={py(13)} textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="10" fontWeight="700">
                  Gedung
                </text>
                <text x="61" y={py(8)} textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  25 m
                </text>
                <text x="164" y="22" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="9.8" fontWeight="700">
                  Puncak (45 m)
                </text>
                <text x="104" y={py(25) - 10} textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="9.5" fontWeight="700">
                  v₀ = +20
                </text>
                <text x="246" y={py(13)} textAnchor="start" fill={CHALK_PALETTE.coral} fontSize="10" fontWeight="700">
                  Δy = −25 m
                </text>
                <text x="246" y={py(8)} textAnchor="start" fill={CHALK_PALETTE.muted} fontSize="8.8">
                  (bersih)
                </text>
                <text x="210" y="221" textAnchor="middle" fill={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.muted} fontSize="9.8" fontWeight="700">
                  {showProof ? 'Tanah (t = 5 s)' : 'Tanah (y = 0)'}
                </text>
              </g>
            </svg>
          </div>

          {/* KANAN: 1 Persamaan Kuadrat KaTeX Vertikal + Catatan Mentor */}
          <div className="space-y-2.5 md:col-span-6">
            {showProof ? (
              <>
                <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3">
                  <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                    Satu Persamaan Tanda Vektor (<MathFormula latex="\Delta y = -25\text{ m}" />)
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} \\Delta y &= v_0 t - \\frac{1}{2} g t^2 \\\\[3pt] -25 &= 20t - \\frac{1}{2}(10)t^2 \\\\ -25 &= 20t - 5t^2 \\\\ 5t^2 - 20t - 25 &= 0 \\\\ t^2 - 4t - 5 &= 0 \\\\ (t - 5)(t + 1) &= 0 \\\\ t &= 5\\text{ s} \\quad (t > 0) \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#f6d878]/45 bg-[#f6d878]/[0.06] p-3">
                  <p className="font-hud text-[10.5px] font-bold tracking-wide text-[#f6d878] uppercase">
                    Catatan Mentor
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#d8dae2]">
                    Inilah kenapa konvensi tanda vektor itu jenius: cukup masukkan posisi akhir terhadap titik
                    lempar (<MathFormula latex="\Delta y = -25\text{ m}" />), <strong>satu rumus GLBB</strong>{' '}
                    langsung membereskan perjalanan naik sekaligus turun dalam sekali jalan!
                  </p>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Kunci Perpindahan Bersih
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v_0 &= +20\\text{ m/s} \\\\ g &= 10\\text{ m/s}^2 \\\\ \\Delta y &= 0 - 25 \\\\ &= -25\\text{ m} \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs text-[#9ea2b0]">
                  Tidak perlu memecah soal jadi 2 tahap — cukup substitusi langsung ke{' '}
                  <MathFormula latex="\Delta y = v_0 t - \frac{1}{2}gt^2" />!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
