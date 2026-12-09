import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface CourierDisplacementHookProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
}

type CourierChoice = '70' | '10' | '0'

export function CourierDisplacementHook({ step, callbacks }: CourierDisplacementHookProps) {
  const [picked, setPicked] = useState<CourierChoice | null>(null)

  const handlePick = (choice: CourierChoice) => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === '10') {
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
    const key = choice === '70' ? 'seventy' : 'zero'
    const wrongFb = step.feedback?.incorrect[key]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const showProof = picked === '10'
  // Lintasan 0 m sampai 40 m -> x = 44 sampai 284 (6 px per meter)
  const xOf = (m: number) => 44 + m * 6

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`m1d-courier-${picked ?? 'idle'}`}
      insight={
        showProof
          ? 'Jarak menghitung total tapak kaki (70 m), sedangkan perpindahan cukup menarik panah lurus dari Start (0 m) ke Finish (+10 m).'
          : 'Wilayah 1 (Kinematika): fokus amati gerak bendanya dulu! Maju 40 m ke Timur lalu balik mundur 30 m ke Barat.'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              { id: '70', label: '70 m' },
              { id: '10', label: '+10 m (ke Timur)' },
              { id: '0', label: '0 m' },
            ] as const
          ).map((opt) => {
            const isSelected = picked === opt.id
            const isRight = opt.id === '10'
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt.id)}
                className={`min-h-12 rounded-xl border px-3 py-2.5 text-center font-hud text-sm font-bold tabular-nums transition-transform active:scale-[0.98] cursor-pointer ${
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
          {/* KIRI: Lintasan Berpetak Kurir */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 320 228"
              className="h-auto w-full"
              role="img"
              aria-label="Lintasan lurus kurir maju 40 meter ke Timur lalu mundur 30 meter ke Barat berakhir di posisi +10 meter"
            >
              {/* Grid tipis pengukur tiap 10 m */}
              <g opacity="0.22">
                {[0, 10, 20, 30, 40].map((m) => (
                  <line
                    key={`g-${m}`}
                    x1={xOf(m)}
                    y1={36}
                    x2={xOf(m)}
                    y2={182}
                    stroke={CHALK_PALETTE.muted}
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                ))}
              </g>

              {/* Garis lintasan utama */}
              <g filter={filterUrl}>
                <line
                  x1={26}
                  y1={154}
                  x2={302}
                  y2={154}
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {[0, 10, 20, 30, 40].map((m) => (
                  <line
                    key={`t-${m}`}
                    x1={xOf(m)}
                    y1={148}
                    x2={xOf(m)}
                    y2={160}
                    stroke={CHALK_PALETTE.white}
                    strokeWidth="1.8"
                  />
                ))}
                {/* Titik Start (0 m) */}
                <circle cx={xOf(0)} cy={154} r="4.5" fill={CHALK_PALETTE.blue} />
                {/* Titik Finish (+10 m) saat showProof */}
                {showProof ? (
                  <circle cx={xOf(10)} cy={154} r="5" fill={CHALK_PALETTE.green} />
                ) : null}
              </g>

              {/* Lintasan 1: Maju +40 m ke Timur */}
              <ChalkArrow
                x1={xOf(0)}
                y1={76}
                x2={xOf(40)}
                y2={76}
                color={CHALK_PALETTE.amber}
                strokeWidth={3.2}
                showOriginDot
                filterUrl={filterUrl}
              />

              {/* Lintasan 2: Balik mundur -30 m ke Barat */}
              <ChalkArrow
                x1={xOf(40)}
                y1={108}
                x2={xOf(10)}
                y2={108}
                color={CHALK_PALETTE.coral}
                strokeWidth={3.2}
                filterUrl={filterUrl}
                animateDraw={showProof}
                durationMs={340}
              />

              {/* Vektor Perpindahan Lurus dari Start (0 m) ke Finish (+10 m) */}
              {showProof ? (
                <ChalkArrow
                  x1={xOf(0)}
                  y1={140}
                  x2={xOf(10)}
                  y2={140}
                  color={CHALK_PALETTE.green}
                  strokeWidth={4}
                  filterUrl={filterUrl}
                  animateDraw
                  delayMs={180}
                  durationMs={320}
                />
              ) : null}

              {/* LAYER TEKS TAJAM (ZERO FILTER) */}
              <g>
                <text x="26" y="24" fill={CHALK_PALETTE.muted} fontSize="10.5" fontWeight="700">
                  LINTASAN LURUS (Δt = 10 s)
                </text>
                <text x="302" y="144" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10">
                  TIMUR (+X)
                </text>

                {[0, 10, 20, 30, 40].map((m) => (
                  <text
                    key={`lbl-${m}`}
                    x={xOf(m)}
                    y={176}
                    textAnchor="middle"
                    fill={m === 10 && showProof ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
                    fontSize="11"
                    fontWeight={m === 0 || (m === 10 && showProof) ? '700' : '500'}
                  >
                    {m} m
                  </text>
                ))}

                <text x={xOf(0)} y="194" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="10.5" fontWeight="700">
                  Start
                </text>
                {showProof ? (
                  <text x={xOf(10)} y="194" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="10.5" fontWeight="700">
                    Finish
                  </text>
                ) : null}

                <text x={xOf(20)} y="65" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="11.5" fontWeight="700">
                  1) Maju +40 m (Timur)
                </text>
                <text x={xOf(25)} y="99" textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="11.5" fontWeight="700">
                  2) Balik −30 m (Barat)
                </text>

                {showProof ? (
                  <text x={xOf(10) + 12} y="136" fill={CHALK_PALETTE.green} fontSize="11.5" fontWeight="700">
                    Perpindahan = +10 m
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Panel Hitungan KaTeX ('=' Sejajar Vertikal) */}
          <div className="space-y-2.5 md:col-span-6">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              {showProof ? 'Beda Kelajuan vs Kecepatan' : 'Data Perjalanan Kurir'}
            </p>

            {showProof ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-1">
                <div className="rounded-xl border border-[#f6d878]/50 bg-[#f6d878]/[0.06] p-3">
                  <p className="mb-1 text-xs font-bold text-[#f6d878]">
                    Kelajuan (Skalar · pakai Jarak <MathFormula latex="70\text{ m}" />):
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                    <MathFormula
                      latex={`\\begin{aligned} v_{\\text{laju}} &= \\frac{\\text{Jarak}}{\\Delta t} \\\\[3pt] &= \\frac{70}{10} \\\\ &= 7\\text{ m/s} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3">
                  <p className="mb-1 text-xs font-bold text-[#7fd1a8]">
                    Kecepatan (Vektor · pakai Perpindahan <MathFormula latex="+10\text{ m}" />):
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                    <MathFormula
                      latex={`\\begin{aligned} \\vec{v} &= \\frac{\\Delta x}{\\Delta t} \\\\[3pt] &= \\frac{+40 - 30}{10} \\\\[3pt] &= \\frac{+10}{10} \\\\ &= +1\\text{ m/s (Timur)} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2 rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-4 text-sm text-[#d8dae2]">
                <p>
                  Langkah 1: jalan ke Timur <strong className="text-[#f6d878]">+40 m</strong>
                </p>
                <p>
                  Langkah 2: balik ke Barat <strong className="text-[#f2726f]">−30 m</strong>
                </p>
                <p>
                  Total waktu tempuh: <MathFormula latex="\Delta t = 10\text{ s}" />
                </p>
                <p className="pt-1 text-xs text-[#9ea2b0]">
                  Pilih perpindahan bersih kurir di bawah untuk melihat perbedaan Jarak vs Perpindahan!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
