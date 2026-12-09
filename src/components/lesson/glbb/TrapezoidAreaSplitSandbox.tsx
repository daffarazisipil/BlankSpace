import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface TrapezoidAreaSplitSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function TrapezoidAreaSplitSandbox({
  step,
  callbacks,
  isSolved,
}: TrapezoidAreaSplitSandboxProps) {
  const [stage, setStage] = useState<number>(isSolved ? 3 : 0) // 0=utuh, 1=belah, 2=hitung, 3=gabung

  const handleStep = (nextStage: number) => {
    chalkSfx.unlockAudio()
    if (nextStage === 1) {
      chalkSfx.chalkStroke({ fromGesture: true })
    } else if (nextStage === 2) {
      chalkSfx.tick()
    } else if (nextStage === 3) {
      chalkSfx.snap()
      if (!isSolved) {
        window.setTimeout(() => chalkSfx.correct(), 200)
        const fb = step.feedback?.correct
        callbacks.onSolved(
          fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
        )
      }
    }
    setStage(nextStage)
  }

  // Koordinat grafik v-t: t 0..4 -> x 48..252, v 0..12 -> y 192..42
  const gx = (t: number) => 48 + (t / 4) * 204
  const gy = (v: number) => 192 - (v / 12) * 144

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 3 · BELAH TRAPESIUM → RUMUS 2
        </p>
      }
      insight={
        stage === 0
          ? 'Trapesium ini adalah perpindahan total mobil dari 4 m/s ke 12 m/s dalam 4 detik. Mulai dengan membelahnya!'
          : stage === 1
            ? 'Trapesium terbelah rapi jadi Persegi Panjang Bawah (biru) + Segitiga Atas (kuning).'
            : stage === 2
              ? 'Luas keduanya sama-sama 16 m! Sekarang gabungkan untuk melahirkan Rumus 2 GLBB.'
              : 'Lahir Rumus 2 dari luas trapesium: persegi panjang bawah ditambah segitiga atas menghasilkan 32 m!'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => handleStep(1)}
            className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
              stage >= 1
                ? 'border-[#6ca6ff]/70 bg-[#6ca6ff]/15 text-[#6ca6ff]'
                : 'border-[#f6d878]/60 bg-[#f6d878]/15 text-[#f6d878] hover:bg-[#f6d878]/25'
            }`}
          >
            1. Belah Trapesium {stage >= 1 ? '✓' : ''}
          </button>

          <button
            type="button"
            disabled={stage < 1}
            onClick={() => handleStep(2)}
            className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
              stage >= 2
                ? 'border-[#f6d878]/70 bg-[#f6d878]/15 text-[#f6d878]'
                : stage < 1
                  ? 'cursor-not-allowed border-[#232734] bg-[#12141b] text-[#5c6273]'
                  : 'border-[#f6d878]/60 bg-[#f6d878]/15 text-[#f6d878] hover:bg-[#f6d878]/25'
            }`}
          >
            2. Hitung Masing-Masing Luas {stage >= 2 ? '✓' : ''}
          </button>

          <button
            type="button"
            disabled={stage < 2}
            onClick={() => handleStep(3)}
            className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
              stage >= 3
                ? 'border-[#7fd1a8] bg-[#7fd1a8]/18 text-[#7fd1a8]'
                : stage < 2
                  ? 'cursor-not-allowed border-[#232734] bg-[#12141b] text-[#5c6273]'
                  : 'border-[#7fd1a8]/70 bg-[#7fd1a8]/15 text-[#7fd1a8] hover:bg-[#7fd1a8]/25'
            }`}
          >
            3. Gabungkan → Lahir Rumus 2 {stage >= 3 ? '✓' : ''}
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Grafik Trapesium v-t */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 326 226"
              className="h-auto w-full"
              role="img"
              aria-label="Grafik v terhadap t berbentuk trapesium dari 4 ke 12 meter per detik selama 4 detik dibelah menjadi persegi panjang bawah dan segitiga atas"
            >
              {/* Arsiran bangun (tanpa filter agar bersih) */}
              <g>
                {stage === 0 ? (
                  <polygon
                    points={`${gx(0)},${gy(0)} ${gx(4)},${gy(0)} ${gx(4)},${gy(12)} ${gx(0)},${gy(4)}`}
                    fill="rgba(108, 166, 255, 0.14)"
                  />
                ) : (
                  <>
                    {/* Persegi Panjang Bawah */}
                    <rect
                      x={gx(0)}
                      y={gy(4)}
                      width={gx(4) - gx(0)}
                      height={gy(0) - gy(4)}
                      fill={stage === 3 ? 'rgba(127, 209, 168, 0.18)' : 'rgba(108, 166, 255, 0.18)'}
                    />
                    {/* Segitiga Atas */}
                    <polygon
                      points={`${gx(0)},${gy(4)} ${gx(4)},${gy(4)} ${gx(4)},${gy(12)}`}
                      fill={stage === 3 ? 'rgba(127, 209, 168, 0.24)' : 'rgba(246, 216, 120, 0.18)'}
                    />
                  </>
                )}
              </g>

              {/* LAYER BENTUK KAPUR */}
              <g filter={filterUrl}>
                {/* Sumbu */}
                <line x1="48" y1="192" x2="274" y2="192" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                <line x1="48" y1="192" x2="48" y2="30" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />

                {/* Garis miring v-t */}
                <line
                  x1={gx(0)}
                  y1={gy(4)}
                  x2={gx(4)}
                  y2={gy(12)}
                  stroke={stage === 3 ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* Sisi kanan vertikal t = 4 */}
                <line
                  x1={gx(4)}
                  y1={gy(0)}
                  x2={gx(4)}
                  y2={gy(12)}
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                {/* Garis pembelah horizontal v0 = 4 */}
                {stage >= 1 ? (
                  <line
                    x1={gx(0)}
                    y1={gy(4)}
                    x2={gx(4)}
                    y2={gy(4)}
                    stroke={CHALK_PALETTE.blue}
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                    data-chalk-draw="true"
                    data-chalk-dur="320"
                  />
                ) : null}

                {/* Kurung kanan tinggi segitiga Δv = at */}
                {stage >= 1 ? (
                  <path
                    d={`M ${gx(4) + 6} ${gy(12)} L ${gx(4) + 12} ${gy(12)} L ${gx(4) + 12} ${gy(4)} L ${gx(4) + 6} ${gy(4)}`}
                    fill="none"
                    stroke={CHALK_PALETTE.coral}
                    strokeWidth="1.6"
                  />
                ) : null}
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="48" y="21" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  v (m/s)
                </text>
                <text x="279" y="195" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  t (s)
                </text>
                <text x="40" y={gy(12) + 4} textAnchor="end" fill={CHALK_PALETTE.amber} fontSize="10.5" fontWeight="700">
                  12
                </text>
                <text x="40" y={gy(4) + 4} textAnchor="end" fill={CHALK_PALETTE.blue} fontSize="10.5" fontWeight="700">
                  4
                </text>
                <text x="40" y="196" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10">
                  0
                </text>
                <text x={gx(4)} y="209" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  4
                </text>

                {stage >= 1 ? (
                  <>
                    <text
                      x={gx(2)}
                      y={(gy(0) + gy(4)) / 2 + 4}
                      textAnchor="middle"
                      fill={stage === 3 ? CHALK_PALETTE.green : CHALK_PALETTE.blue}
                      fontSize="10.5"
                      fontWeight="700"
                    >
                      {stage >= 2 ? 'Luas₁ = 16 m' : 'v₀ · t'}
                    </text>
                    <text
                      x={gx(2.7)}
                      y={(gy(4) + gy(10)) / 2 + 5}
                      textAnchor="middle"
                      fill={stage === 3 ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                      fontSize="10.5"
                      fontWeight="700"
                    >
                      {stage >= 2 ? 'Luas₂ = 16 m' : 'Segitiga Atas'}
                    </text>
                    <text
                      x={gx(4) + 16}
                      y={(gy(4) + gy(12)) / 2 + 3}
                      textAnchor="start"
                      fill={CHALK_PALETTE.coral}
                      fontSize="9.8"
                      fontWeight="700"
                    >
                      Δv = at
                    </text>
                  </>
                ) : (
                  <text x={gx(2)} y={gy(4) + 6} textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="11" fontWeight="700">
                    Luas Trapesium = ?
                  </text>
                )}
              </g>
            </svg>
          </div>

          {/* KANAN: Panel Penurunan KaTeX Vertikal */}
          <div className="space-y-2.5 md:col-span-6">
            {stage < 2 ? (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Data Gerak
                </p>
                <div className="mt-1.5 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v_0 &= 4\\text{ m/s} \\\\ a &= 2\\text{ m/s}^2 \\\\ t &= 4\\text{ s} \\\\ v_t &= 12\\text{ m/s} \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs text-[#9ea2b0]">
                  {stage === 0
                    ? 'Klik tombol "1. Belah Trapesium" untuk memecah trapesium menjadi 2 bangun sederhana.'
                    : 'Sekarang klik "2. Hitung Masing-Masing Luas" untuk menghitung persegi panjang dan segitiga atas.'}
                </p>
              </div>
            ) : null}

            {stage === 2 ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-[#6ca6ff]/45 bg-[#6ca6ff]/[0.06] p-3">
                  <p className="font-hud text-[10.5px] font-bold tracking-wide text-[#6ca6ff] uppercase">
                    Persegi Panjang Bawah
                  </p>
                  <div className="mt-1 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} \\text{Luas}_1 &= v_0 \\cdot t \\\\ &= 4 \\times 4 \\\\ &= 16\\text{ m} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#f6d878]/45 bg-[#f6d878]/[0.06] p-3">
                  <p className="font-hud text-[10.5px] font-bold tracking-wide text-[#f6d878] uppercase">
                    Segitiga Atas
                  </p>
                  <div className="mt-1 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} \\text{Luas}_2 &= \\frac{1}{2} \\times t \\times (a t) \\\\[3pt] &= \\frac{1}{2} a t^2 \\\\[3pt] &= \\frac{1}{2} \\times 2 \\times 4^2 \\\\ &= 16\\text{ m} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {stage === 3 ? (
              <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.08] p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                  Lahirnya Rumus 2 GLBB
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} \\Delta x &= \\text{Luas Persegi Panjang} + \\text{Luas Segitiga} \\\\[3pt] &= v_0 t + \\frac{1}{2} a t^2 \\\\ &= 16 + 16 \\\\ &= 32\\text{ m} \\end{aligned}`}
                    displayMode
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
