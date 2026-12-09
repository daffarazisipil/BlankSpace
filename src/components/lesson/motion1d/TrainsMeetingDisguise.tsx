import { useEffect, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { PropTrain } from '../../ui/props'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface TrainsMeetingDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type TrainChoice = '10_200' | '15_150' | '10_100'

export function TrainsMeetingDisguise({ step, callbacks, isSolved }: TrainsMeetingDisguiseProps) {
  const [picked, setPicked] = useState<TrainChoice | null>(isSolved ? '10_200' : null)
  const [animTimeSec, setAnimTimeSec] = useState<number>(isSolved ? 10 : 0)

  const showProof = picked === '10_200'

  // Animasikan kedua kereta bergulir mulus 60fps hingga bertemu di 200 m saat jawaban benar
  useEffect(() => {
    if (!showProof) return undefined
    let rafId = 0
    let t0: number | null = null
    const durationMs = 2000

    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const f = Math.min(1, (now - t0) / durationMs)
      setAnimTimeSec(f * 10)
      if (f < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [showProof])

  const handlePick = (choice: TrainChoice) => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === '10_200') {
      chalkSfx.chalkStroke({ fromGesture: true })
      window.setTimeout(() => chalkSfx.snap(), 200)
      window.setTimeout(() => chalkSfx.correct(), 380)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const key = choice === '15_150' ? 't15' : 'x100'
    const wrongFb = step.feedback?.incorrect[key]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const trainAPosM = showProof ? 20 * animTimeSec : 0
  const trainBPosM = showProof ? 300 - 10 * animTimeSec : 300
  // Rel 0..300 m -> x 34..286 (0.84 px per meter)
  const rx = (m: number) => 34 + m * 0.84
  // Mini grafik x-t di bawah rel: t 0..15 -> x 46..271 (15 px/s), x 0..300 -> y 210..108
  const gx = (t: number) => 46 + t * 15
  const gy = (m: number) => 210 - (m / 300) * 102

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`m1d-trains-${picked ?? 'idle'}`}
      insight={
        showProof
          ? 'Tanpa hafalan rumus pintas: cukup samakan posisi xA = xB, langsung ketemu t = 10 s di posisi 200 m dari Stasiun Barat!'
          : 'Kereta A maju dari 0 m (+20 m/s) dan Kereta B mundur dari 300 m (−10 m/s). Keduanya bertemu saat xA = xB!'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              { id: '10_200', label: 't = 10 s, di 200 m dari Stasiun Barat' },
              { id: '15_150', label: 't = 15 s, di 150 m dari Stasiun Barat' },
              { id: '10_100', label: 't = 10 s, di 100 m dari Stasiun Barat' },
            ] as const
          ).map((opt) => {
            const isSelected = picked === opt.id
            const isRight = opt.id === '10_200'
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt.id)}
                className={`min-h-12 rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition-transform active:scale-[0.98] cursor-pointer ${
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
          {/* KIRI: Rel Kereta + Grafik x-t Berpapasan */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 320 236"
              className="h-auto w-full"
              role="img"
              aria-label="Kereta A dari Stasiun Barat 0 meter ke Timur +20 m/s dan Kereta B dari Stasiun Timur 300 meter ke Barat -10 m/s berpapasan di 200 meter pada t sama dengan 10 detik"
            >
              {/* Rel Kereta Atas */}
              <g filter={filterUrl}>
                <line x1={rx(0)} y1="42" x2={rx(300)} y2="42" stroke={CHALK_PALETTE.muted} strokeWidth="2.2" />
                {showProof ? (
                  <circle cx={rx(200)} cy="42" r="6" fill="rgba(127, 209, 168, 0.25)" stroke={CHALK_PALETTE.green} strokeWidth="2" />
                ) : null}
              </g>

              {/* Kereta A (ke kanan) & Kereta B (ke kiri) dengan roda bogie bergulir fisis (0 filter kapur) */}
              <PropTrain
                x={rx(trainAPosM) - 10}
                y={42}
                color={CHALK_PALETTE.blue}
                direction="right"
                scale={0.54}
              />
              <PropTrain
                x={rx(trainBPosM) + 10}
                y={42}
                color={CHALK_PALETTE.coral}
                direction="left"
                scale={0.54}
              />
              <ChalkArrow x1={rx(0)} y1={22} x2={rx(82)} y2={22} color={CHALK_PALETTE.blue} strokeWidth={2.5} filterUrl={filterUrl} />
              <ChalkArrow x1={rx(300)} y1={22} x2={rx(248)} y2={22} color={CHALK_PALETTE.coral} strokeWidth={2.5} filterUrl={filterUrl} />

              {/* Grafik x-t Berpapasan di Bawah */}
              <g filter={filterUrl}>
                <line x1="46" y1="210" x2="284" y2="210" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                <line x1="46" y1="210" x2="46" y2="96" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />

                {/* Garis Kereta A: (0,0) -> (15,300) */}
                <line x1={gx(0)} y1={gy(0)} x2={gx(15)} y2={gy(300)} stroke={CHALK_PALETTE.blue} strokeWidth="2.6" strokeLinecap="round" />
                {/* Garis Kereta B: (0,300) -> (15,150) */}
                <line x1={gx(0)} y1={gy(300)} x2={gx(15)} y2={gy(150)} stroke={CHALK_PALETTE.coral} strokeWidth="2.6" strokeLinecap="round" />

                {showProof ? (
                  <>
                    <circle cx={gx(10)} cy={gy(200)} r="7" fill="rgba(127, 209, 168, 0.2)" stroke={CHALK_PALETTE.green} strokeWidth="2.2" />
                    <line x1={gx(10)} y1={gy(200)} x2={gx(10)} y2="210" stroke={CHALK_PALETTE.green} strokeWidth="1.3" strokeDasharray="4 4" />
                    <line x1="46" y1={gy(200)} x2={gx(10)} y2={gy(200)} stroke={CHALK_PALETTE.green} strokeWidth="1.3" strokeDasharray="4 4" />
                  </>
                ) : null}
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x={rx(48)} y="18" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="10.5" fontWeight="700">
                  A (+20 m/s)
                </text>
                <text x={rx(268)} y="18" textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="10.5" fontWeight="700">
                  B (−10 m/s)
                </text>
                <text x={rx(0)} y="58" textAnchor="start" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  Barat (0 m)
                </text>
                <text x={rx(300)} y="58" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  Timur (300 m)
                </text>
                {showProof ? (
                  <text x={rx(200)} y="58" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="10" fontWeight="700">
                    200 m ★
                  </text>
                ) : null}

                {/* Label sumbu x-t */}
                <text x="46" y="90" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  x (m)
                </text>
                <text x="288" y="214" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  t (s)
                </text>
                <text x="39" y={gy(300) + 3} textAnchor="end" fill={CHALK_PALETTE.coral} fontSize="9.5" fontWeight="700">
                  300
                </text>
                <text x="39" y={gy(200) + 3} textAnchor="end" fill={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.muted} fontSize="9.5" fontWeight="700">
                  200
                </text>
                <text x="39" y="213" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  0
                </text>
                <text x={gx(10)} y="225" textAnchor="middle" fill={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.muted} fontSize="10" fontWeight="700">
                  10
                </text>
                {showProof ? (
                  <text x={gx(10) + 12} y={gy(200) - 8} fill={CHALK_PALETTE.green} fontSize="10.5" fontWeight="700">
                    Bertemu (10 s, 200 m)
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Penurunan KaTeX ('=' Sejajar Vertikal) */}
          <div className="space-y-2.5 md:col-span-6">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              {showProof ? 'Analisis Berpapasan (xA = xB)' : 'Data Perjalanan Dua Kereta'}
            </p>

            {showProof ? (
              <>
                <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3">
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} x_A &= x_B \\\\ 20t &= 300 - 10t \\\\ 20t + 10t &= 300 \\\\ 30t &= 300 \\\\ t &= \\frac{300}{30} \\\\ t &= 10\\text{ s} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#6ca6ff]/50 bg-[#6ca6ff]/[0.07] p-3">
                  <p className="mb-1 text-[11px] font-bold text-[#6ca6ff]">Posisi diukur dari Stasiun Barat:</p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} x_A &= 20 \\times 10 \\\\ &= 200\\text{ m dari Stasiun Barat} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-2 rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-4 text-sm text-[#d8dae2]">
                <p>
                  Kereta A: <MathFormula latex="x_A = 20t" /> (dari 0 m ke Timur)
                </p>
                <p>
                  Kereta B: <MathFormula latex="x_B = 300 - 10t" /> (dari 300 m ke Barat)
                </p>
                <p className="pt-1 text-xs text-[#9ea2b0]">
                  Samakan posisi <MathFormula latex="x_A = x_B" /> untuk menemukan waktu dan titik berpapasan!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
