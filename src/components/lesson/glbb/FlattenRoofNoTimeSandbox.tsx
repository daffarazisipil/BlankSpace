import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface FlattenRoofNoTimeSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function FlattenRoofNoTimeSandbox({
  step,
  callbacks,
  isSolved,
}: FlattenRoofNoTimeSandboxProps) {
  const [stage, setStage] = useState<number>(isSolved ? 3 : 0) // 0=masalah, 1=ratakan, 2=usir t, 3=substitusi
  const [showAlgebraDetail, setShowAlgebraDetail] = useState(false)
  const [brakeTested, setBrakeTested] = useState(false)

  const handleStage = (nextStage: number) => {
    chalkSfx.unlockAudio()
    if (nextStage === 1) {
      chalkSfx.chalkStroke({ fromGesture: true })
    } else if (nextStage === 2) {
      chalkSfx.tick()
    } else if (nextStage === 3) {
      chalkSfx.snap()
      if (!isSolved) {
        window.setTimeout(() => chalkSfx.correct(), 180)
        const fb = step.feedback?.correct
        callbacks.onSolved(
          fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
        )
      }
    }
    setStage(nextStage)
  }

  const handleToggleAlgebra = () => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(!showAlgebraDetail)
    setShowAlgebraDetail((v) => !v)
  }

  const handleMiniBrakeTest = () => {
    chalkSfx.unlockAudio()
    chalkSfx.snap()
    setBrakeTested(true)
  }

  // Koordinat trapesium v-t: t 0..4 -> x 48..252, v 0..12 -> y 192..48
  const gx = (t: number) => 48 + (t / 4) * 204
  const gy = (v: number) => 192 - (v / 12) * 144

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 4 · RATAKAN ATAP → USIR t → RUMUS 3
        </p>
      }
      insight={
        stage === 0
          ? 'Stopwatch rusak — waktu t tidak diketahui! Mulai dengan meratakan atap trapesium menjadi persegi panjang rata.'
          : stage === 1
            ? 'Potongan kanan atas berputar mengisi celah kiri atas → jadi persegi panjang setinggi kecepatan rata-rata (8 m/s)!'
            : stage === 2
              ? 'Kita sudah punya kunci pengganti t dari Rumus 1. Klik langkah 3 untuk mensubstitusinya!'
              : 'Lahir Rumus 3 (tanpa waktu t): vₜ² = v₀² + 2aΔx! Coba uji cepat pada kasus pengereman.'
      }
      bottomSlot={
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => handleStage(1)}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                stage >= 1
                  ? 'border-[#6ca6ff]/70 bg-[#6ca6ff]/15 text-[#6ca6ff]'
                  : 'border-[#f6d878]/60 bg-[#f6d878]/15 text-[#f6d878] hover:bg-[#f6d878]/25'
              }`}
            >
              1. Ratakan Atap Trapesium {stage >= 1 ? '✓' : ''}
            </button>

            <button
              type="button"
              disabled={stage < 1}
              onClick={() => handleStage(2)}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                stage >= 2
                  ? 'border-[#f6d878]/70 bg-[#f6d878]/15 text-[#f6d878]'
                  : stage < 1
                    ? 'cursor-not-allowed border-[#232734] bg-[#12141b] text-[#5c6273]'
                    : 'border-[#f6d878]/60 bg-[#f6d878]/15 text-[#f6d878] hover:bg-[#f6d878]/25'
              }`}
            >
              2. Usir t Pakai Rumus 1 {stage >= 2 ? '✓' : ''}
            </button>

            <button
              type="button"
              disabled={stage < 2}
              onClick={() => handleStage(3)}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                stage >= 3
                  ? 'border-[#7fd1a8] bg-[#7fd1a8]/18 text-[#7fd1a8]'
                  : stage < 2
                    ? 'cursor-not-allowed border-[#232734] bg-[#12141b] text-[#5c6273]'
                    : 'border-[#7fd1a8]/70 bg-[#7fd1a8]/15 text-[#7fd1a8] hover:bg-[#7fd1a8]/25'
              }`}
            >
              3. Substitusi → Lahir Rumus 3 {stage >= 3 ? '✓' : ''}
            </button>
          </div>

          {stage >= 3 ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleMiniBrakeTest}
                className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                  brakeTested
                    ? 'border-[#7fd1a8]/70 bg-[#7fd1a8]/12 text-[#7fd1a8]'
                    : 'border-[#f6d878]/60 bg-[#f6d878]/12 text-[#f6d878] hover:bg-[#f6d878]/20'
                }`}
              >
                {brakeTested
                  ? 'Tes Pengereman: Berhenti di 50 m ✓'
                  : 'Tes Pengereman (v₀ = 20 m/s, a = −4 m/s², berhenti)'}
              </button>

              <button
                type="button"
                onClick={handleToggleAlgebra}
                className="rounded-xl border border-[#2c3140] bg-[#151822] px-3 py-2 text-xs font-semibold text-[#9ea2b0] transition-colors hover:border-[#6ca6ff]/50 hover:text-[#f4f3ef]"
              >
                {showAlgebraDetail
                  ? 'Sembunyikan jabaran (vₜ+v₀)(vₜ−v₀)'
                  : 'Kok (vₜ+v₀)(vₜ−v₀) jadi vₜ² − v₀²?'}
              </button>
            </div>
          ) : null}
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Visual Ratakan Atap Trapesium */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 326 226"
              className="h-auto w-full"
              role="img"
              aria-label="Trapesium v terhadap t diratakan atapnya menjadi persegi panjang setinggi kecepatan rata-rata 8 meter per detik"
            >
              {/* Arsiran bangun */}
              <g>
                {stage === 0 ? (
                  <polygon
                    points={`${gx(0)},${gy(0)} ${gx(4)},${gy(0)} ${gx(4)},${gy(12)} ${gx(0)},${gy(4)}`}
                    fill="rgba(108, 166, 255, 0.14)"
                  />
                ) : (
                  <>
                    {/* Persegi panjang rata setinggi v_avg = 8 */}
                    <rect
                      x={gx(0)}
                      y={gy(8)}
                      width={gx(4) - gx(0)}
                      height={gy(0) - gy(8)}
                      fill="rgba(127, 209, 168, 0.17)"
                    />
                    {/* Segitiga kiri atas (ruang yang terisi potongan berputar) */}
                    <polygon
                      points={`${gx(0)},${gy(4)} ${gx(2)},${gy(8)} ${gx(0)},${gy(8)}`}
                      fill="rgba(246, 216, 120, 0.25)"
                    />
                    {/* Jejak potongan kanan atas yang dipindahkan */}
                    <polygon
                      points={`${gx(2)},${gy(8)} ${gx(4)},${gy(8)} ${gx(4)},${gy(12)}`}
                      fill="rgba(242, 114, 111, 0.1)"
                      stroke={CHALK_PALETTE.coral}
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                  </>
                )}
              </g>

              {/* LAYER BENTUK KAPUR */}
              <g filter={filterUrl}>
                <line x1="48" y1="192" x2="274" y2="192" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                <line x1="48" y1="192" x2="48" y2="30" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                <line
                  x1={gx(0)}
                  y1={gy(4)}
                  x2={gx(4)}
                  y2={gy(12)}
                  stroke={stage === 0 ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                  strokeWidth={stage === 0 ? '2.8' : '1.6'}
                  strokeDasharray={stage === 0 ? undefined : '4 3'}
                />
                <line
                  x1={gx(4)}
                  y1={gy(0)}
                  x2={gx(4)}
                  y2={stage === 0 ? gy(12) : gy(8)}
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />

                {stage >= 1 ? (
                  <>
                    {/* Atap datar baru di v_rata = 8 */}
                    <line
                      x1={gx(0)}
                      y1={gy(8)}
                      x2={gx(4)}
                      y2={gy(8)}
                      stroke={CHALK_PALETTE.green}
                      strokeWidth="3"
                      strokeLinecap="round"
                      data-chalk-draw="true"
                      data-chalk-dur="320"
                    />
                    {/* Titik poros tengah & panah lengkung pemindahan potongan */}
                    <circle cx={gx(2)} cy={gy(8)} r="4" fill={CHALK_PALETTE.amber} />
                    <path
                      d={`M ${gx(3.4)} ${gy(10.6)} Q ${gx(2)} ${gy(13)} ${gx(0.8)} ${gy(7.6)}`}
                      fill="none"
                      stroke={CHALK_PALETTE.amber}
                      strokeWidth="1.8"
                      strokeDasharray="3 2"
                    />
                  </>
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
                <text x="40" y={gy(12) + 4} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10">
                  12
                </text>
                <text
                  x="40"
                  y={gy(8) + 4}
                  textAnchor="end"
                  fill={stage >= 1 ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
                  fontSize="10.5"
                  fontWeight="700"
                >
                  8
                </text>
                <text x="40" y={gy(4) + 4} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10">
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
                    <text x={gx(2)} y={gy(4) + 6} textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="11" fontWeight="700">
                      Luas Rata = 32 m
                    </text>
                    <text x={gx(2)} y={gy(11.6)} textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="9.2" fontWeight="700">
                      putar ke kiri
                    </text>
                  </>
                ) : (
                  <text x={gx(2)} y={gy(4) + 6} textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="10.5" fontWeight="700">
                    Stopwatch rusak (t = ?)
                  </text>
                )}
              </g>
            </svg>
          </div>

          {/* KANAN: Penurunan KaTeX Vertikal */}
          <div className="space-y-2.5 md:col-span-6">
            {stage === 0 ? (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Tantangan Tanpa Stopwatch
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                  Rumus 1 (<MathFormula latex="v_t = v_0 + at" />) dan Rumus 2 (
                  <MathFormula latex="\Delta x = v_0 t + \frac{1}{2}at^2" />) sama-sama butuh waktu{' '}
                  <MathFormula latex="t" />. Klik <strong>&ldquo;1. Ratakan Atap Trapesium&rdquo;</strong>{' '}
                  untuk meramu rumus baru yang bebas <MathFormula latex="t" />!
                </p>
              </div>
            ) : null}

            {stage === 1 ? (
              <div className="rounded-xl border border-[#6ca6ff]/45 bg-[#6ca6ff]/[0.06] p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#6ca6ff] uppercase">
                  Langkah 1 · Luas Persegi Panjang Rata
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} \\Delta x &= \\left(\\frac{v_0 + v_t}{2}\\right) \\cdot t \\\\[3pt] &= \\left(\\frac{4 + 12}{2}\\right) \\times 4 \\\\ &= 8 \\times 4 \\\\ &= 32\\text{ m (cocok persis!)} \\end{aligned}`}
                    displayMode
                  />
                </div>
              </div>
            ) : null}

            {stage === 2 ? (
              <div className="rounded-xl border border-[#f6d878]/45 bg-[#f6d878]/[0.06] p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#f6d878] uppercase">
                  Langkah 2 · Usir t dari Rumus 1
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v_t &= v_0 + a t \\\\ v_t - v_0 &= a t \\\\[3pt] t &= \\frac{v_t - v_0}{a} \\end{aligned}`}
                    displayMode
                  />
                </div>
              </div>
            ) : null}

            {stage >= 3 ? (
              <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.08] p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                  Langkah 3 · Lahirnya Rumus 3 GLBB
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} \\Delta x &= \\left(\\frac{v_t + v_0}{2}\\right)\\left(\\frac{v_t - v_0}{a}\\right) \\\\[4pt] \\Delta x &= \\frac{v_t^2 - v_0^2}{2a} \\\\[3pt] 2a\\Delta x &= v_t^2 - v_0^2 \\\\ v_t^2 &= v_0^2 + 2a\\Delta x \\end{aligned}`}
                    displayMode
                  />
                </div>
              </div>
            ) : null}

            {showAlgebraDetail && stage >= 3 ? (
              <div className="rounded-xl border border-[#6ca6ff]/40 bg-[#13151b]/95 p-3">
                <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#6ca6ff] uppercase">
                  Jabaran Aljabar Selisih Kuadrat
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                  <MathFormula
                    latex={`\\begin{aligned} (v_t + v_0)(v_t - v_0) &= v_t^2 - v_t v_0 + v_0 v_t - v_0^2 \\\\ &= v_t^2 - v_0^2 \\end{aligned}`}
                    displayMode
                  />
                </div>
              </div>
            ) : null}

            {brakeTested && stage >= 3 ? (
              <div className="rounded-xl border border-[#f6d878]/50 bg-[#f6d878]/[0.06] p-3">
                <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#f6d878] uppercase">
                  Mini Uji Coba · Jarak Henti Tanpa Waktu t
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                  <MathFormula
                    latex={`\\begin{aligned} v_t^2 &= v_0^2 + 2a\\Delta x \\\\ 0^2 &= 20^2 + 2(-4)\\Delta x \\\\ 8\\Delta x &= 400 \\\\[3pt] \\Delta x &= \\frac{400}{8} \\\\ &= 50\\text{ m} \\end{aligned}`}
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
