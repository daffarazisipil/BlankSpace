import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface FreeKickWallDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type ChoiceId = 'clear' | 'six' | 'eight'

const OPTIONS: Array<{ id: ChoiceId; label: string }> = [
  { id: 'clear', label: 'Berhasil lewat, 2 m di atas tembok' },
  { id: 'six', label: 'Menabrak tembok di ketinggian 6 m' },
  { id: 'eight', label: 'Pas menyentuh ujung atas tembok (8 m)' },
]

const MAX_T = 3
const DURATION_MS = 2400

export function FreeKickWallDisguise({ step, callbacks, isSolved }: FreeKickWallDisguiseProps) {
  const [picked, setPicked] = useState<ChoiceId | null>(isSolved ? 'clear' : null)
  const [simT, setSimT] = useState<number>(isSolved ? MAX_T : 0)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)

  const rafRef = useRef<number | null>(null)
  const passedWallRef = useRef<boolean>(false)

  const showProof = isSolved || picked === 'clear'

  const stopAnim = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setIsPlaying(false)
  }

  const startAnim = () => {
    stopAnim()
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    passedWallRef.current = false
    setSimT(0)
    setIsPlaying(true)

    let t0: number | null = null
    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const p = Math.min(1, (now - t0) / DURATION_MS)
      const curT = p * MAX_T
      setSimT(curT)

      if (curT >= 1 && !passedWallRef.current) {
        passedWallRef.current = true
        chalkSfx.tick()
      }

      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        setSimT(MAX_T)
        setIsPlaying(false)
        chalkSfx.snap()
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handlePick = (id: ChoiceId) => {
    chalkSfx.unlockAudio()
    setPicked(id)
    if (id === 'clear') {
      startAnim()
      window.setTimeout(() => chalkSfx.correct(), 220)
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

  // Skala penuh tendangan bebas: x 0..60 m -> 32..306, y 0..14 m -> 198..44
  const gx = (xm: number) => 32 + (xm / 60) * 274
  const gy = (ym: number) => 198 - (ym / 14) * 154

  const curX = 20 * simT
  const curY = Math.max(0, 15 * simT - 5 * simT * simT)
  const passedWall = simT >= 1

  const guidePath = Array.from({ length: 33 })
    .map((_, i) => {
      const t = (i / 32) * MAX_T
      return `${gx(20 * t).toFixed(1)},${gy(Math.max(0, 15 * t - 5 * t * t)).toFixed(1)}`
    })
    .join(' ')

  const activePath = Array.from({ length: 33 })
    .map((_, i) => {
      const t = (i / 32) * simT
      return `${gx(20 * t).toFixed(1)},${gy(Math.max(0, 15 * t - 5 * t * t)).toFixed(1)}`
    })
    .join(' ')

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 6B · UJI PENYAMARAN — TENDANGAN BEBAS MELEWATI TEMBOK
        </p>
      }
      insight={
        showProof
          ? 'Bola sampai di x = 20 m pada t = 1 s dengan tinggi 10 m — berhasil melambung 2 m di atas tembok 8 m lalu mendarat di 60 m!'
          : 'Pecah v₀ = 25 m/s (37°), cari waktu bola sampai posisi tembok (x = 20 m), lalu cek ketinggiannya!'
      }
      bottomSlot={
        <div className="space-y-2.5">
          <div className="space-y-2">
            {OPTIONS.map((opt) => {
              const isSelected = picked === opt.id
              const isRight = opt.id === 'clear' && showProof
              const isWrong = isSelected && opt.id !== 'clear'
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

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-hud text-[11px] text-[#9ea2b0] tabular-nums">
              t = {simT.toFixed(2)} s · x = {curX.toFixed(0)} m · y = {curY.toFixed(1)} m
            </span>
            <button
              type="button"
              onClick={startAnim}
              className="rounded-lg border border-[#f6d878]/60 bg-[#f6d878]/12 px-3.5 py-1.5 text-xs font-bold text-[#f6d878] transition-colors hover:bg-[#f6d878]/20"
            >
              {isPlaying || simT > 0 ? '↺ Ulang Simulasi' : '▶ Putar Simulasi'}
            </button>
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Simulasi Real-Time Tendangan Bebas + Tembok 8 m di x = 20 m */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 334 226"
              className="h-auto w-full"
              role="img"
              aria-label="Animasi real-time tendangan bebas 25 meter per detik sudut 37 derajat melewati atas tembok 8 meter pada ketinggian 10 meter lalu mendarat di 60 meter"
            >
              {/* Sorotan celah aman 8 m..10 m menyala tepat saat bola melintas t >= 1 s */}
              {passedWall ? (
                <rect
                  x={gx(20) - 9}
                  y={gy(10)}
                  width="18"
                  height={gy(8) - gy(10)}
                  fill="rgba(127, 209, 168, 0.3)"
                />
              ) : null}

              <g filter={filterUrl}>
                {/* Rumput */}
                <line x1="16" y1="198" x2="318" y2="198" stroke={CHALK_PALETTE.white} strokeWidth="2.2" />

                {/* Tembok 8 m di x = 20 m */}
                <rect
                  x={gx(20) - 5.5}
                  y={gy(8)}
                  width="11"
                  height={gy(0) - gy(8)}
                  rx="2"
                  fill="rgba(242, 114, 111, 0.22)"
                  stroke={CHALK_PALETTE.coral}
                  strokeWidth="2.2"
                />

                {/* Garis panduan samar */}
                <polyline
                  points={guidePath}
                  fill="none"
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                  opacity="0.35"
                />

                {/* Jejak parabola aktif real-time */}
                {simT > 0.02 ? (
                  <polyline
                    points={activePath}
                    fill="none"
                    stroke={CHALK_PALETTE.green}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                ) : null}

                {/* Checkpoint cincin hijau tepat di atas tembok (20, 10) saat t >= 1 s */}
                {passedWall ? (
                  <circle
                    cx={gx(20)}
                    cy={gy(10)}
                    r="4.5"
                    fill="rgba(127, 209, 168, 0.25)"
                    stroke={CHALK_PALETTE.green}
                    strokeWidth="1.8"
                  />
                ) : null}

                {/* Bola aktif meluncur real-time */}
                <circle
                  cx={gx(curX)}
                  cy={gy(curY)}
                  r="6"
                  fill={passedWall ? CHALK_PALETTE.green : CHALK_PALETTE.blue}
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="1.5"
                />
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x={gx(0)} y="214" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="9.2" fontWeight="700">
                  0 m
                </text>
                <text x={gx(20)} y="214" textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="9.2" fontWeight="700">
                  Tembok (20 m)
                </text>
                <text x={gx(60)} y="214" textAnchor="middle" fill={simT >= 2.95 ? CHALK_PALETTE.green : CHALK_PALETTE.muted} fontSize="9.2" fontWeight="700">
                  60 m
                </text>
                <text x={gx(20) + 10} y={(gy(0) + gy(8)) / 2 + 4} textAnchor="start" fill={CHALK_PALETTE.coral} fontSize="9.5" fontWeight="700">
                  8 m
                </text>

                {passedWall ? (
                  <>
                    <text x={gx(20)} y="30" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="9.8" fontWeight="700">
                      t = 1 s · y = 10 m
                    </text>
                    <text x={gx(20) + 12} y={(gy(8) + gy(10)) / 2 + 3} textAnchor="start" fill={CHALK_PALETTE.green} fontSize="9.5" fontWeight="700">
                      +2 m di atas tembok ✓
                    </text>
                  </>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Panel Analisis Lengkap KaTeX Vertikal */}
          <div className="space-y-2 md:col-span-6">
            {showProof ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-[#f6d878]/40 bg-[#f6d878]/[0.05] p-2.5">
                    <p className="font-hud text-[10px] font-bold tracking-wide text-[#f6d878] uppercase">
                      1. Pecah Sumbu X
                    </p>
                    <div className="mt-0.5 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                      <MathFormula
                        latex={`\\begin{aligned} v_x &= 25 \\times 0{,}8 \\\\ &= 20\\text{ m/s} \\end{aligned}`}
                        displayMode
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#f2726f]/40 bg-[#f2726f]/[0.05] p-2.5">
                    <p className="font-hud text-[10px] font-bold tracking-wide text-[#f2726f] uppercase">
                      2. Pecah Sumbu Y
                    </p>
                    <div className="mt-0.5 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                      <MathFormula
                        latex={`\\begin{aligned} v_{0y} &= 25 \\times 0{,}6 \\\\ &= 15\\text{ m/s} \\end{aligned}`}
                        displayMode
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#6ca6ff]/45 bg-[#6ca6ff]/[0.06] p-2.5">
                  <p className="font-hud text-[10px] font-bold tracking-wide text-[#6ca6ff] uppercase">
                    3. Waktu Mencapai Tembok (<MathFormula latex="x = 20\text{ m}" />)
                  </p>
                  <div className="mt-0.5 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} t &= \\frac{x}{v_x} \\\\[3pt] &= \\frac{20}{20} \\\\ &= 1\\text{ s} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-2.5">
                  <p className="font-hud text-[10px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                    4. Ketinggian Bola &amp; Celah Aman di <MathFormula latex="t = 1\text{ s}" />
                  </p>
                  <div className="mt-0.5 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} \\Delta y &= v_{0y} t - \\frac{1}{2} g t^2 \\\\[3pt] &= 15(1) - \\frac{1}{2}(10)(1^2) \\\\ &= 15 - 5 \\\\ &= 10\\text{ m} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                  <div className="mt-1.5 border-t border-[#7fd1a8]/25 pt-1.5 overflow-x-auto overflow-y-hidden text-xs text-[#7fd1a8]">
                    <MathFormula
                      latex={`\\begin{aligned} \\Delta h_{\\text{celah}} &= 10 - 8 \\\\ &= 2\\text{ m (Lolos!)} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Data Tendangan Bebas
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v_0 &= 25\\text{ m/s} \\\\ \\theta &= 37^\\circ \\\\ x_{\\text{tembok}} &= 20\\text{ m} \\\\ h_{\\text{tembok}} &= 8\\text{ m} \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs text-[#9ea2b0]">
                  Pecah dulu <MathFormula latex="v_x" /> dan <MathFormula latex="v_{0y}" />, cari{' '}
                  <MathFormula latex="t" /> saat sampai tembok, lalu cek tingginya!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
