import { useEffect, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { PropCar } from '../../ui/props'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface EmergencyBrakeDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type ChoiceId = 'safe' | 'fifty' | 'fortyFive'

const OPTIONS: Array<{ id: ChoiceId; label: string }> = [
  { id: 'safe', label: 'Aman, berhenti 5 m sebelum penghalang' },
  { id: 'fifty', label: 'Menabrak, butuh 50 m untuk berhenti' },
  { id: 'fortyFive', label: 'Pas berhenti tepat menyentuh penghalang di 45 m' },
]

export function EmergencyBrakeDisguise({
  step,
  callbacks,
  isSolved,
}: EmergencyBrakeDisguiseProps) {
  const [picked, setPicked] = useState<ChoiceId | null>(isSolved ? 'safe' : null)
  const [brakeProgress, setBrakeProgress] = useState<number>(isSolved ? 1 : 0)
  const showProof = isSolved || picked === 'safe'

  // Animasi pengereman konstan 60fps (2p - p²) dari 0 m hingga berhenti mulus di 40 m
  useEffect(() => {
    if (!showProof) return undefined
    let rafId = 0
    let t0: number | null = null
    const durationMs = 1900

    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const f = Math.min(1, (now - t0) / durationMs)
      setBrakeProgress(f)
      if (f < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [showProof])

  const decelPosM = showProof ? 40 * (2 * brakeProgress - brakeProgress * brakeProgress) : 0

  const handlePick = (id: ChoiceId) => {
    chalkSfx.unlockAudio()
    setPicked(id)
    if (id === 'safe') {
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

  // Skala lintasan jalan tol: 0..50 m -> x 30..290
  const rx = (m: number) => 30 + (m / 50) * 260

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 6A · UJI PENYAMARAN — PENGEREMAN DARURAT
        </p>
      }
      insight={
        showProof
          ? 'Tanpa tahu waktu pengereman, Rumus 3 langsung membuktikan jarak henti 40 m — masih aman tersisa 5 m!'
          : 'Waktu pengereman tidak diketahui! Pilih senjata GLBB yang tepat untuk mengecek apakah mobil sempat berhenti.'
      }
      bottomSlot={
        <div className="space-y-2">
          {OPTIONS.map((opt) => {
            const isSelected = picked === opt.id
            const isRight = opt.id === 'safe' && showProof
            const isWrong = isSelected && opt.id !== 'safe'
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
          {/* KIRI: Lintasan Jalan Tol & Penghalang 45 m */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 320 184"
              className="h-auto w-full"
              role="img"
              aria-label="Mobil melaju 20 meter per detik mengerem dengan perlambatan minus 5 meter per detik kuadrat dan berhenti pada jarak 40 meter, tersisa 5 meter sebelum penghalang di 45 meter"
            >
              {/* Sorotan celah aman 40..45 m */}
              {showProof ? (
                <rect
                  x={rx(40)}
                  y="76"
                  width={rx(45) - rx(40)}
                  height="38"
                  fill="rgba(127, 209, 168, 0.22)"
                />
              ) : null}

              <g filter={filterUrl}>
                {/* Jalan raya */}
                <line x1="22" y1="114" x2="298" y2="114" stroke={CHALK_PALETTE.muted} strokeWidth="2.4" />
                {[0, 10, 20, 30, 40, 45].map((m) => (
                  <line
                    key={`tk-${m}`}
                    x1={rx(m)}
                    y1="110"
                    x2={rx(m)}
                    y2="118"
                    stroke={m === 45 ? CHALK_PALETTE.coral : CHALK_PALETTE.muted}
                    strokeWidth="1.5"
                  />
                ))}

                {/* Jejak pengereman hingga posisi mobil */}
                {showProof ? (
                  <line
                    x1={rx(0)}
                    y1="111"
                    x2={Math.max(rx(0), rx(decelPosM) - 18)}
                    y2="111"
                    stroke={CHALK_PALETTE.amber}
                    strokeWidth="2.2"
                    strokeDasharray="5 4"
                  />
                ) : null}

                {/* Penghalang jalan di 45 m */}
                <rect
                  x={rx(45)}
                  y="78"
                  width="12"
                  height="36"
                  rx="2"
                  fill="rgba(242, 114, 111, 0.25)"
                  stroke={CHALK_PALETTE.coral}
                  strokeWidth="2.2"
                />
                <line x1={rx(45)} y1="86" x2={rx(45) + 12} y2="94" stroke={CHALK_PALETTE.coral} strokeWidth="1.6" />
                <line x1={rx(45)} y1="98" x2={rx(45) + 12} y2="106" stroke={CHALK_PALETTE.coral} strokeWidth="1.6" />
              </g>

              {/* Mobil tajam mengerem dengan roda melambat lalu berhenti mulus tanpa selip (0 filter kapur) */}
              <PropCar
                x={rx(decelPosM) - 12}
                y={114}
                color={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.blue}
                scale={0.72}
                isBraking
                headlightsOn
              />

              {/* Panah v0 ke kanan & a pengereman ke kiri */}
              <ChalkArrow
                x1={rx(0) + 12}
                y1={64}
                x2={rx(15)}
                y2={64}
                color={CHALK_PALETTE.blue}
                strokeWidth={2.8}
                filterUrl={filterUrl}
              />
              <ChalkArrow
                x1={rx(16)}
                y1={40}
                x2={rx(5)}
                y2={40}
                color={CHALK_PALETTE.coral}
                strokeWidth={2.6}
                filterUrl={filterUrl}
              />

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x={rx(8)} y="56" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="10" fontWeight="700">
                  v₀ = 20 m/s
                </text>
                <text x={rx(10)} y="31" textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="10" fontWeight="700">
                  a = −5 m/s²
                </text>
                <text x={rx(45) + 6} y="68" textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="9.8" fontWeight="700">
                  Penghalang
                </text>
                <text x={rx(0)} y="132" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  0 m
                </text>
                <text x={rx(20)} y="132" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  20 m
                </text>
                <text
                  x={rx(40)}
                  y="132"
                  textAnchor="middle"
                  fill={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
                  fontSize="9.5"
                  fontWeight={showProof ? '700' : '500'}
                >
                  40 m
                </text>
                <text x={rx(45) + 12} y="148" textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="9.8" fontWeight="700">
                  45 m
                </text>

                {showProof ? (
                  <text x="160" y="170" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="10.8" fontWeight="700">
                    Berhenti di 40 m · Sisa jarak aman = 5 m ✓
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Data / Panel Analisis KaTeX Vertikal */}
          <div className="space-y-2.5 md:col-span-6">
            {showProof ? (
              <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                  Analisis Pengereman (Rumus 3 — Tanpa t)
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v_t^2 &= v_0^2 + 2a\\Delta x \\\\ 0^2 &= 20^2 + 2(-5)\\Delta x \\\\ 0 &= 400 - 10\\Delta x \\\\ 10\\Delta x &= 400 \\\\[3pt] \\Delta x &= \\frac{400}{10} \\\\ \\Delta x &= 40\\text{ m} \\end{aligned}`}
                    displayMode
                  />
                </div>
                <div className="mt-2 border-t border-[#7fd1a8]/25 pt-2 overflow-x-auto overflow-y-hidden text-xs text-[#7fd1a8] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} \\Delta x_{\\text{sisa}} &= 45 - 40 \\\\ &= 5\\text{ m (Aman!)} \\end{aligned}`}
                    displayMode
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Diketahui di Lapangan
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v_0 &= 20\\text{ m/s} \\\\ v_t &= 0\\text{ m/s (berhenti)} \\\\ a &= -5\\text{ m/s}^2 \\\\ d_{\\text{penghalang}} &= 45\\text{ m} \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs text-[#9ea2b0]">
                  Petunjuk: tidak ada data waktu <MathFormula latex="t" /> — gunakan Rumus 3!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
