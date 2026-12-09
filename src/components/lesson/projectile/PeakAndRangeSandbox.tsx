import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface PeakAndRangeSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function PeakAndRangeSandbox({ step, callbacks, isSolved }: PeakAndRangeSandboxProps) {
  const [stage, setStage] = useState<number>(isSolved ? 3 : 0) // 0=awal, 1=t_puncak, 2=h_maks, 3=x_maks
  const [simT, setSimT] = useState<number>(isSolved ? 4 : 0) // 0..4 s
  const [heightProgress, setHeightProgress] = useState<number>(isSolved ? 1 : 0) // 0..1
  const [peakRingShown, setPeakRingShown] = useState<boolean>(isSolved)

  const rafRef = useRef<number | null>(null)
  const solvedRef = useRef<boolean>(isSolved)

  useEffect(() => {
    solvedRef.current = isSolved
  }, [isSolved])

  const stopAnim = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }

  useEffect(() => {
    return () => stopAnim()
  }, [])

  const runStageAnimation = (targetStage: number) => {
    stopAnim()
    chalkSfx.unlockAudio()
    setStage(targetStage)

    if (targetStage === 1) {
      // Bola meluncur naik dari (0,0) ke puncak (30,20) selama ~1300 ms
      chalkSfx.chalkStroke({ fromGesture: true })
      setSimT(0)
      setHeightProgress(0)
      setPeakRingShown(false)
      const t0 = performance.now()
      const dur = 1300
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / dur)
        setSimT(p * 2)
        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          rafRef.current = null
          setSimT(2)
          setPeakRingShown(true)
          chalkSfx.snap()
        }
      }
      rafRef.current = requestAnimationFrame(tick)
      return
    }

    if (targetStage === 2) {
      // Garis ukur vertikal 20 m tergambar mulus naik dari lantai ke titik puncak
      chalkSfx.tick()
      setSimT(2)
      setPeakRingShown(true)
      setHeightProgress(0)
      const t0 = performance.now()
      const dur = 750
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / dur)
        setHeightProgress(p)
        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          rafRef.current = null
          setHeightProgress(1)
          chalkSfx.snap()
        }
      }
      rafRef.current = requestAnimationFrame(tick)
      return
    }

    if (targetStage === 3) {
      // Bola melanjutkan meluncur turun dari puncak (t=2) sampai mendarat (t=4, x=60)
      chalkSfx.chalkStroke({ fromGesture: true })
      setPeakRingShown(true)
      setHeightProgress(1)
      setSimT(2)
      const t0 = performance.now()
      const dur = 1350
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / dur)
        setSimT(2 + p * 2)
        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          rafRef.current = null
          setSimT(4)
          chalkSfx.snap()
          if (!solvedRef.current) {
            solvedRef.current = true
            window.setTimeout(() => chalkSfx.correct(), 180)
            const fb = step.feedback?.correct
            callbacks.onSolved(
              fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
            )
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick)
    }
  }

  const gx = (xm: number) => 44 + (xm / 60) * 234
  const gy = (ym: number) => 192 - (ym / 20) * 124

  const fullGuidePath = Array.from({ length: 33 })
    .map((_, idx) => {
      const t = (idx / 32) * 4
      return `${gx(15 * t).toFixed(1)},${gy(Math.max(0, 20 * t - 5 * t * t)).toFixed(1)}`
    })
    .join(' ')

  const activePath = Array.from({ length: 33 })
    .map((_, idx) => {
      const t = (idx / 32) * simT
      return `${gx(15 * t).toFixed(1)},${gy(Math.max(0, 20 * t - 5 * t * t)).toFixed(1)}`
    })
    .join(' ')

  const curX = 15 * simT
  const curY = Math.max(0, 20 * simT - 5 * simT * simT)
  const heightTopY = 192 - heightProgress * (192 - gy(20))

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 3 · PUNCAK &amp; JARAK TERJAUH — NOL RUMUS HAFALAN
        </p>
      }
      insight={
        stage === 0
          ? 'Klik 3 langkah berurutan untuk melihat animasi puncak, tinggi maksimum, dan jarak terjauh langsung dari GLB + Gerak Vertikal!'
          : stage === 1
            ? 'Dari syarat puncak vᵧ = 0 pada Sumbu Y, langsung ketemu t puncak = 2 s!'
            : stage === 2
              ? 'Masukkan t = 2 s ke rumus Δy → tinggi maksimum tepat 20 m!'
              : 'Karena simetris, t udara 4 s sehingga jarak mendatar mencapai 60 m. Nol rumus hafalan!'
      }
      bottomSlot={
        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => runStageAnimation(1)}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                stage >= 1
                  ? 'border-[#f6d878]/70 bg-[#f6d878]/15 text-[#f6d878]'
                  : 'border-[#6ca6ff] bg-[#6ca6ff]/15 text-[#6ca6ff] hover:bg-[#6ca6ff]/25'
              }`}
            >
              1. Cari Waktu ke Puncak (vᵧ = 0) {stage >= 1 ? '✓' : ''}
            </button>

            <button
              type="button"
              disabled={stage < 1}
              onClick={() => runStageAnimation(2)}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                stage >= 2
                  ? 'border-[#f2726f]/70 bg-[#f2726f]/15 text-[#f2726f]'
                  : stage < 1
                    ? 'cursor-not-allowed border-[#232734] bg-[#12141b] text-[#5c6273]'
                    : 'border-[#f6d878]/70 bg-[#f6d878]/15 text-[#f6d878] hover:bg-[#f6d878]/25'
              }`}
            >
              2. Cari Tinggi Maksimum (Δy) {stage >= 2 ? '✓' : ''}
            </button>

            <button
              type="button"
              disabled={stage < 2}
              onClick={() => runStageAnimation(3)}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                stage >= 3
                  ? 'border-[#7fd1a8] bg-[#7fd1a8]/18 text-[#7fd1a8]'
                  : stage < 2
                    ? 'cursor-not-allowed border-[#232734] bg-[#12141b] text-[#5c6273]'
                    : 'border-[#7fd1a8]/70 bg-[#7fd1a8]/15 text-[#7fd1a8] hover:bg-[#7fd1a8]/25'
              }`}
            >
              3. Cari Jarak Terjauh (x) {stage >= 3 ? '✓' : ''}
            </button>
          </div>

          {stage >= 1 ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => runStageAnimation(stage)}
                className="rounded-lg border border-[#2c3140] bg-[#151822] px-3 py-1 text-xs font-bold text-[#d8dae2] transition-colors hover:border-[#f6d878]/60 hover:text-[#f6d878]"
              >
                ↺ Ulang Animasi Langkah {stage}
              </button>
            </div>
          ) : null}
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Kurva Parabola dengan Animasi 3 Tahap */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 326 226"
              className="h-auto w-full"
              role="img"
              aria-label="Animasi tiga langkah kurva parabola mencari waktu puncak 2 detik, tinggi maksimum 20 meter, dan jarak terjauh 60 meter"
            >
              <g filter={filterUrl}>
                {/* Sumbu */}
                <line x1="44" y1="192" x2="294" y2="192" stroke={CHALK_PALETTE.white} strokeWidth="2" />
                <line x1="44" y1="192" x2="44" y2="42" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />

                {/* Kurva panduan samar */}
                <polyline
                  points={fullGuidePath}
                  fill="none"
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                  opacity="0.35"
                />

                {/* Kurva aktif yang tergambar mulus di belakang bola */}
                {simT > 0.02 ? (
                  <polyline
                    points={activePath}
                    fill="none"
                    stroke={stage === 3 ? CHALK_PALETTE.green : CHALK_PALETTE.blue}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                ) : null}

                {/* Cincin sorotan di puncak */}
                {peakRingShown ? (
                  <circle
                    cx={gx(30)}
                    cy={gy(20)}
                    r="8"
                    fill="rgba(246, 216, 120, 0.22)"
                    stroke={CHALK_PALETTE.amber}
                    strokeWidth="2.2"
                  />
                ) : null}

                {/* Garis ukur vertikal 20 m tergambar naik dari lantai ke puncak */}
                {heightProgress > 0.01 ? (
                  <line
                    x1={gx(30)}
                    y1="192"
                    x2={gx(30)}
                    y2={heightTopY}
                    stroke={CHALK_PALETTE.coral}
                    strokeWidth="2.2"
                    strokeDasharray="5 4"
                  />
                ) : null}

                {/* Garis jarak mendatar terbentang penuh mengikuti bola saat Langkah 3 */}
                {stage >= 3 ? (
                  <line
                    x1={gx(0)}
                    y1="192"
                    x2={gx(curX)}
                    y2="192"
                    stroke={CHALK_PALETTE.green}
                    strokeWidth="3.6"
                    strokeLinecap="round"
                  />
                ) : null}

                {/* Bola bergerak mulus */}
                <circle
                  cx={gx(curX)}
                  cy={gy(curY)}
                  r="6"
                  fill={stage === 3 && simT >= 3.98 ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="1.4"
                />
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="44" y="33" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10" fontWeight="700">
                  y (m)
                </text>
                <text x="299" y="195" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="10" fontWeight="700">
                  x (m)
                </text>
                <text x="38" y="196" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.2">
                  0
                </text>

                {peakRingShown ? (
                  <text x={gx(30)} y="54" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="10" fontWeight="700">
                    Puncak (vᵧ = 0 · t = 2 s)
                  </text>
                ) : null}

                {heightProgress >= 0.95 ? (
                  <text x={gx(30) + 8} y="132" textAnchor="start" fill={CHALK_PALETTE.coral} fontSize="10.2" fontWeight="700">
                    h = 20 m
                  </text>
                ) : null}

                {stage >= 3 && simT >= 3.95 ? (
                  <>
                    <text x={gx(30)} y="210" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="10" fontWeight="700">
                      t udara = 4 s · Jarak x = 60 m
                    </text>
                    <text x={gx(60)} y="180" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="9.8" fontWeight="700">
                      60 m
                    </text>
                  </>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Panel Penurunan KaTeX Vertikal Sesuai Tahap */}
          <div className="space-y-2.5 md:col-span-6">
            {stage === 0 ? (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Modal dari Layar 2
                </p>
                <div className="mt-1.5 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                  <MathFormula
                    latex={`\\begin{aligned} v_x &= 15\\text{ m/s (GLB)} \\\\ v_{0y} &= 20\\text{ m/s (Vertikal)} \\\\ g &= 10\\text{ m/s}^2 \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs text-[#9ea2b0]">
                  Mulai dari langkah 1 untuk mencari waktu ke puncak!
                </p>
              </div>
            ) : null}

            {stage === 1 ? (
              <div className="rounded-xl border border-[#f6d878]/50 bg-[#f6d878]/[0.06] p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#f6d878] uppercase">
                  1. Waktu Mencapai Puncak (<MathFormula latex="v_y = 0" />)
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v_y &= v_{0y} - g t \\\\ 0 &= 20 - 10 t_{\\text{puncak}} \\\\ 10 t_{\\text{puncak}} &= 20 \\\\[3pt] t_{\\text{puncak}} &= \\frac{20}{10} \\\\ t_{\\text{puncak}} &= 2\\text{ s} \\end{aligned}`}
                    displayMode
                  />
                </div>
              </div>
            ) : null}

            {stage === 2 ? (
              <div className="rounded-xl border border-[#f2726f]/50 bg-[#f2726f]/[0.06] p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#f2726f] uppercase">
                  2. Tinggi Maksimum (Masukkan <MathFormula latex="t = 2\text{ s}" />)
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} \\Delta y &= v_{0y} t - \\frac{1}{2} g t^2 \\\\[3pt] &= 20(2) - \\frac{1}{2}(10)(2^2) \\\\ &= 40 - 20 \\\\ &= 20\\text{ m} \\end{aligned}`}
                    displayMode
                  />
                </div>
              </div>
            ) : null}

            {stage === 3 ? (
              <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                  3. Jarak Terjauh (Simetri Waktu)
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} t_{\\text{udara}} &= 2 \\times t_{\\text{puncak}} \\\\ &= 2 \\times 2 \\\\ &= 4\\text{ s} \\end{aligned}`}
                    displayMode
                  />
                </div>
                <div className="mt-2 border-t border-[#7fd1a8]/25 pt-2 overflow-x-auto overflow-y-hidden text-xs text-[#7fd1a8] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} x &= v_x \\times t_{\\text{udara}} \\\\ &= 15 \\times 4 \\\\ &= 60\\text{ m} \\end{aligned}`}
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
