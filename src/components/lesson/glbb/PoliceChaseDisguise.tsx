import { useEffect, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { PropCar, PropPoliceMoto } from '../../ui/props'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface PoliceChaseDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type ChoiceId = 'five' | 'twoPointFive' | 'ten'

const OPTIONS: Array<{ id: ChoiceId; label: string }> = [
  { id: 'five', label: 't = 5 s, pada jarak 50 m' },
  { id: 'twoPointFive', label: 't = 2,5 s, pada jarak 25 m' },
  { id: 'ten', label: 't = 10 s, pada jarak 100 m' },
]

export function PoliceChaseDisguise({ step, callbacks, isSolved }: PoliceChaseDisguiseProps) {
  const [picked, setPicked] = useState<ChoiceId | null>(isSolved ? 'five' : null)
  const [chaseTimeSec, setChaseTimeSec] = useState<number>(isSolved ? 5 : 0)
  const showProof = isSolved || picked === 'five'

  // Animasi 60fps kejar-kejaran Pelanggar (10 m/s) & Motor Polisi (a = 4 m/s²) hingga bertemu di (5 s, 50 m)
  useEffect(() => {
    if (!showProof) return undefined
    let rafId = 0
    let t0: number | null = null
    const durationMs = 2100

    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const f = Math.min(1, (now - t0) / durationMs)
      setChaseTimeSec(f * 5)
      if (f < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [showProof])

  // Track atas: 0..60 m -> x 46..278
  const trackX = (m: number) => 46 + (m / 60) * 232
  const offenderPosM = showProof ? 10 * chaseTimeSec : 0
  const policePosM = showProof ? 2 * chaseTimeSec * chaseTimeSec : 0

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

  // Grafik x-t: t 0..6 s -> x 46..268, x_pos 0..72 m -> y 208..96
  const gx = (t: number) => 46 + (t / 6) * 222
  const gy = (pos: number) => 208 - (pos / 72) * 112

  // Kurva parabola polisi x = 2t^2 (sampled smooth polyline t=0..6)
  const parabolaPoints = Array.from({ length: 25 })
    .map((_, idx) => {
      const t = (idx / 24) * 6
      return `${gx(t).toFixed(1)},${gy(2 * t * t).toFixed(1)}`
    })
    .join(' ')

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 6B · UJI PENYAMARAN — MOTOR POLISI MENGEJAR PELANGGAR
        </p>
      }
      insight={
        showProof
          ? 'Garis lurus pelanggar (GLB) dan parabola polisi (GLBB) berpotongan tepat di (5 s, 50 m)!'
          : 'Samakan posisi x polisi (GLBB) dengan x pelanggar (GLB) untuk menemukan waktu & jarak susul.'
      }
      bottomSlot={
        <div className="space-y-2">
          {OPTIONS.map((opt) => {
            const isSelected = picked === opt.id
            const isRight = opt.id === 'five' && showProof
            const isWrong = isSelected && opt.id !== 'five'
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
          {/* KIRI: Lintasan Atas + Grafik x-t Parabola vs Garis Lurus */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 326 238"
              className="h-auto w-full"
              role="img"
              aria-label="Grafik x terhadap t menampilkan garis lurus pelanggar 10 meter per detik berpotongan dengan kurva parabola motor polisi percepatan 4 meter per detik kuadrat di t sama dengan 5 detik dan posisi 50 meter"
            >
              {/* Lintasan jalan 2 lajur atas */}
              <g filter={filterUrl}>
                <line x1="34" y1="36" x2="294" y2="36" stroke={CHALK_PALETTE.muted} strokeWidth="1.4" strokeDasharray="5 5" opacity="0.5" />
                <line x1="34" y1="58" x2="294" y2="58" stroke={CHALK_PALETTE.muted} strokeWidth="2" />
                {showProof ? (
                  <line
                    x1={trackX(50)}
                    y1="16"
                    x2={trackX(50)}
                    y2="60"
                    stroke={CHALK_PALETTE.green}
                    strokeWidth="1.6"
                    strokeDasharray="3 3"
                  />
                ) : null}
              </g>

              {/* Pelanggar (PropCar) & Motor Polisi (PropPoliceMoto) beroda bergulir fisis (0 filter kapur) */}
              <PropCar
                x={trackX(offenderPosM)}
                y={35}
                color={CHALK_PALETTE.amber}
                scale={0.56}
                headlightsOn={false}
              />
              <PropPoliceMoto
                x={trackX(policePosM)}
                y={58}
                scale={0.62}
                strobePhase={chaseTimeSec * 14}
                strobeOn
              />

              {/* Grafik x-t di bawah */}
              <g filter={filterUrl}>
                <line x1="46" y1="208" x2="278" y2="208" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                <line x1="46" y1="208" x2="46" y2="90" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />

                {/* Garis lurus pelanggar: x = 10t (0..6 -> 0..60) */}
                <line
                  x1={gx(0)}
                  y1={gy(0)}
                  x2={gx(6)}
                  y2={gy(60)}
                  stroke={CHALK_PALETTE.amber}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* Kurva parabola polisi: x = 2t^2 */}
                <polyline
                  points={parabolaPoints}
                  fill="none"
                  stroke={CHALK_PALETTE.blue}
                  strokeWidth="2.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {showProof ? (
                  <>
                    <circle
                      cx={gx(5)}
                      cy={gy(50)}
                      r="7"
                      fill="rgba(127, 209, 168, 0.22)"
                      stroke={CHALK_PALETTE.green}
                      strokeWidth="2.2"
                    />
                    <line
                      x1={gx(5)}
                      y1={gy(50)}
                      x2={gx(5)}
                      y2="208"
                      stroke={CHALK_PALETTE.green}
                      strokeWidth="1.3"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1="46"
                      y1={gy(50)}
                      x2={gx(5)}
                      y2={gy(50)}
                      stroke={CHALK_PALETTE.green}
                      strokeWidth="1.3"
                      strokeDasharray="4 4"
                    />
                  </>
                ) : null}
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="150" y="14" textAnchor="start" fill={CHALK_PALETTE.amber} fontSize="9.2" fontWeight="700">
                  Pelanggar (GLB 10 m/s)
                </text>
                <text x="150" y="72" textAnchor="start" fill={CHALK_PALETTE.blue} fontSize="9.2" fontWeight="700">
                  Polisi (v₀ = 0, a = 4 m/s²)
                </text>

                <text x="46" y="82" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.2" fontWeight="700">
                  x (m)
                </text>
                <text x="283" y="211" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="10.2" fontWeight="700">
                  t (s)
                </text>
                <text x="38" y={gy(50) + 4} textAnchor="end" fill={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.muted} fontSize="9.8" fontWeight="700">
                  50
                </text>
                <text x="38" y="211" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  0
                </text>
                {[0, 2.5, 5].map((t) => (
                  <text
                    key={`pt-${t}`}
                    x={gx(t)}
                    y="224"
                    textAnchor="middle"
                    fill={t === 5 && showProof ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
                    fontSize="9.5"
                    fontWeight={t === 5 && showProof ? '700' : '500'}
                  >
                    {t === 2.5 ? '2,5' : t}
                  </text>
                ))}

                {showProof ? (
                  <text
                    x={gx(5) - 10}
                    y={gy(50) - 11}
                    textAnchor="end"
                    fill={CHALK_PALETTE.green}
                    fontSize="10"
                    fontWeight="700"
                  >
                    Tersusul (5 s, 50 m)!
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Panel Penurunan KaTeX Vertikal & Catatan Mentor */}
          <div className="space-y-2.5 md:col-span-6">
            {showProof ? (
              <>
                <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3.5">
                  <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                    Syarat Menyusul: Posisi Sama
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                    <MathFormula
                      latex={`\\begin{aligned} x_{\\text{polisi}} &= x_{\\text{pelanggar}} \\\\[3pt] v_0 t + \\frac{1}{2} a t^2 &= v t \\\\[3pt] 0 + \\frac{1}{2}(4)t^2 &= 10t \\\\ 2t^2 - 10t &= 0 \\\\ 2t(t - 5) &= 0 \\\\ t &= 5\\text{ s} \\quad (t > 0) \\end{aligned}`}
                      displayMode
                    />
                  </div>
                  <div className="mt-2 border-t border-[#7fd1a8]/25 pt-2 overflow-x-auto overflow-y-hidden text-xs text-[#7fd1a8] sm:text-sm">
                    <MathFormula
                      latex={`\\begin{aligned} x &= 10 \\times 5 \\\\ &= 50\\text{ m} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#f6d878]/45 bg-[#f6d878]/[0.06] p-3">
                  <p className="font-hud text-[10.5px] font-bold tracking-wide text-[#f6d878] uppercase">
                    Catatan Mentor
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#d8dae2]">
                    Fakta menarik: saat menyusul di <MathFormula latex="t = 5\text{ s}" />, kecepatan motor
                    polisi sudah <MathFormula latex="v_t = 20\text{ m/s}" /> (dari{' '}
                    <MathFormula latex="4 \times 5" />) — tepat <strong>dua kali</strong> kecepatan pelanggar —
                    karena harus menebus ketertinggalan jarak di detik-detik awal!
                  </p>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Posisi Masing-Masing Kendaraan
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} x_{\\text{pelanggar}} &= 10 t \\\\[3pt] x_{\\text{polisi}} &= 0 + \\frac{1}{2}(4)t^2 \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs text-[#9ea2b0]">
                  Samakan <MathFormula latex="x_{\text{polisi}} = x_{\text{pelanggar}}" /> untuk menemukan kapan
                  dan di jarak berapa keduanya sejajar!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
