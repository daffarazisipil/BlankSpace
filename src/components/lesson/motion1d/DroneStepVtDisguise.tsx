import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface DroneStepVtDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type DroneVtChoice = '12_28' | '28_28' | '12_12'

export function DroneStepVtDisguise({ step, callbacks, isSolved }: DroneStepVtDisguiseProps) {
  const [picked, setPicked] = useState<DroneVtChoice | null>(isSolved ? '12_28' : null)

  const handlePick = (choice: DroneVtChoice) => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === '12_28') {
      chalkSfx.chalkStroke({ fromGesture: true })
      window.setTimeout(() => chalkSfx.correct(), 220)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const key = choice === '28_28' ? 'both28' : 'both12'
    const wrongFb = step.feedback?.incorrect[key]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const showProof = picked === '12_28'
  // Grafik v-t: t 0..6 -> x 46..286 (40 px/s), v = 0 di y = 128 (skala 16 px per m/s)
  const gx = (t: number) => 46 + t * 40
  const zeroY = 128
  const gy = (v: number) => zeroY - v * 16

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`m1d-dronevt-${picked ?? 'idle'}`}
      insight={
        showProof
          ? 'Luas di atas sumbu waktu bernilai positif (+20 m maju), sedangkan luas di bawah sumbu waktu bernilai negatif (−8 m mundur).'
          : 'Hitung luas blok di atas sumbu (0–4 s) dan blok di bawah sumbu (4–6 s), lalu bedakan Perpindahan vs Jarak!'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              { id: '12_28', label: 'Perpindahan +12 m, Jarak 28 m' },
              { id: '28_28', label: 'Perpindahan +28 m, Jarak 28 m' },
              { id: '12_12', label: 'Perpindahan +12 m, Jarak 12 m' },
            ] as const
          ).map((opt) => {
            const isSelected = picked === opt.id
            const isRight = opt.id === '12_28'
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
          {/* KIRI: Grafik v-t Bertangga (+5 m/s & -4 m/s) */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 320 222"
              className="h-auto w-full"
              role="img"
              aria-label="Grafik kecepatan terhadap waktu bertangga: +5 m/s dari 0 sampai 4 detik lalu -4 m/s dari 4 sampai 6 detik"
            >
              {/* Blok luas 1 (+20 m, atas sumbu) */}
              <rect
                x={gx(0)}
                y={gy(5)}
                width={gx(4) - gx(0)}
                height={zeroY - gy(5)}
                fill="rgba(127, 209, 168, 0.16)"
                stroke={CHALK_PALETTE.green}
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              {/* Blok luas 2 (-8 m, bawah sumbu) */}
              <rect
                x={gx(4)}
                y={zeroY}
                width={gx(6) - gx(4)}
                height={gy(-4) - zeroY}
                fill="rgba(242, 114, 111, 0.16)"
                stroke={CHALK_PALETTE.coral}
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />

              <g filter={filterUrl}>
                <line x1="46" y1={zeroY} x2="298" y2={zeroY} stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                <line x1="46" y1="204" x2="46" y2="30" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />

                {/* Garis grafik bertangga */}
                <line x1={gx(0)} y1={gy(5)} x2={gx(4)} y2={gy(5)} stroke={CHALK_PALETTE.green} strokeWidth="3.2" strokeLinecap="round" />
                <line x1={gx(4)} y1={gy(5)} x2={gx(4)} y2={gy(-4)} stroke={CHALK_PALETTE.muted} strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1={gx(4)} y1={gy(-4)} x2={gx(6)} y2={gy(-4)} stroke={CHALK_PALETTE.coral} strokeWidth="3.2" strokeLinecap="round" />
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="46" y="22" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="11" fontWeight="700">
                  v (m/s)
                </text>
                <text x="304" y={zeroY + 4} fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  t (s)
                </text>
                <text x="38" y={gy(5) + 4} textAnchor="end" fill={CHALK_PALETTE.green} fontSize="11" fontWeight="700">
                  +5
                </text>
                <text x="38" y={zeroY + 4} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10">
                  0
                </text>
                <text x="38" y={gy(-4) + 4} textAnchor="end" fill={CHALK_PALETTE.coral} fontSize="11" fontWeight="700">
                  −4
                </text>
                <text x={gx(4)} y={zeroY + 15} textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  4
                </text>
                <text x={gx(6)} y={zeroY - 7} textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  6
                </text>

                <text x={(gx(0) + gx(4)) / 2} y={(gy(5) + zeroY) / 2 + 4} textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="12" fontWeight="700">
                  {showProof ? 'Blok 1: +20 m' : 'Blok 1 (0–4 s)'}
                </text>
                <text x={(gx(4) + gx(6)) / 2} y={(zeroY + gy(-4)) / 2 + 4} textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="11" fontWeight="700">
                  {showProof ? '−8 m' : 'Blok 2'}
                </text>
              </g>
            </svg>
          </div>

          {/* KANAN: Analisis KaTeX ('=' Sejajar Vertikal) */}
          <div className="space-y-2.5 md:col-span-6">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              {showProof ? 'Analisis Luas Positif & Negatif' : 'Data Grafik Drone Survei'}
            </p>

            {showProof ? (
              <>
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3">
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#7fd1a8]">
                    <p className="mb-1 text-[11px] font-bold">Blok 1 (0–4 s):</p>
                    <MathFormula
                      latex={`\\begin{aligned} \\Delta x_1 &= (+5) \\times 4 \\\\ &= +20\\text{ m} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f2726f]">
                    <p className="mb-1 text-[11px] font-bold">Blok 2 (4–6 s):</p>
                    <MathFormula
                      latex={`\\begin{aligned} \\Delta x_2 &= (-4) \\times 2 \\\\ &= -8\\text{ m} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3">
                    <p className="mb-1 text-[11px] font-bold text-[#7fd1a8]">Perpindahan:</p>
                    <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                      <MathFormula
                        latex={`\\begin{aligned} \\Delta x_{\\text{total}} &= +20 + (-8) \\\\ &= +12\\text{ m} \\end{aligned}`}
                        displayMode
                      />
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#f6d878]/55 bg-[#f6d878]/[0.07] p-3">
                    <p className="mb-1 text-[11px] font-bold text-[#f6d878]">Jarak Tempuh:</p>
                    <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                      <MathFormula
                        latex={`\\begin{aligned} s_{\\text{total}} &= 20 + 8 \\\\ &= 28\\text{ m} \\end{aligned}`}
                        displayMode
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-2 rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-4 text-sm text-[#d8dae2]">
                <p>
                  Detik 0–4 s: melaju <strong className="text-[#7fd1a8]">+5 m/s</strong> (maju)
                </p>
                <p>
                  Detik 4–6 s: melaju <strong className="text-[#f2726f]">−4 m/s</strong> (balik arah)
                </p>
                <p className="pt-1 text-xs text-[#9ea2b0]">
                  Tentukan perpindahan total (pakai tanda) dan jarak tempuh total (tanpa tanda)!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
