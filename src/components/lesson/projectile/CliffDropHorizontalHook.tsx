import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface CliffDropHorizontalHookProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type ChoiceId = 'ballA' | 'same' | 'ballB'

const CHOICES: Array<{ id: ChoiceId; label: string }> = [
  { id: 'ballA', label: 'Bola A (jatuh lurus) duluan' },
  { id: 'same', label: 'Menyentuh tanah bersamaan persis' },
  { id: 'ballB', label: 'Bola B (ditembak jauh) belakangan' },
]

const STROBE_MARKS = [
  { t: 1, xB: 20, y: 40 },
  { t: 2, xB: 40, y: 25 },
  { t: 3, xB: 60, y: 0 },
] as const

const DURATION_MS = 2400
const MAX_T = 3

export function CliffDropHorizontalHook({
  step,
  callbacks,
  isSolved,
}: CliffDropHorizontalHookProps) {
  const [picked, setPicked] = useState<ChoiceId | null>(isSolved ? 'same' : null)
  const [simT, setSimT] = useState<number>(isSolved ? MAX_T : 0)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)

  const rafRef = useRef<number | null>(null)
  const lastSecRef = useRef<number>(0)

  const showSolved = isSolved || picked === 'same'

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
    lastSecRef.current = 0
    setSimT(0)
    setIsPlaying(true)

    let t0: number | null = null
    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const progress = Math.min(1, (now - t0) / DURATION_MS)
      const currentT = progress * MAX_T
      setSimT(currentT)

      if (currentT >= 1 && lastSecRef.current < 1) {
        lastSecRef.current = 1
        chalkSfx.tick()
      } else if (currentT >= 2 && lastSecRef.current < 2) {
        lastSecRef.current = 2
        chalkSfx.tick()
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        lastSecRef.current = 3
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
    if (id === 'same') {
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

  // Tebing di kiri x=18..74, tanah y=200, puncak 45 m di y=40
  const px = (xMeters: number) => 86 + (xMeters / 60) * 188
  const py = (yMeters: number) => 200 - (yMeters / 45) * 160

  const currentY = Math.max(0, 45 - 5 * simT * simT)
  const currentXB = 20 * simT

  // Jejak parabola real-time dari t=0 sampai simT
  const trailPoints = Array.from({ length: 25 })
    .map((_, idx) => {
      const t = (idx / 24) * simT
      const xm = 20 * t
      const ym = Math.max(0, 45 - 5 * t * t)
      return `${px(xm).toFixed(1)},${py(ym).toFixed(1)}`
    })
    .join(' ')

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 1 · PANTIKAN INTUISI — JATUH LURUS VS TEMBAK MENDATAR
        </p>
      }
      insight={
        showSolved
          ? 'Garis putus-putus horizontal membuktikan Bola A & Bola B selalu setinggi persis tiap detik — Sumbu X & Y 100% saling bebas!'
          : 'Bola A dilepas jatuh lurus, Bola B ditembak mendatar 20 m/s pada detik yang sama. Mana yang sampai tanah duluan?'
      }
      bottomSlot={
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {CHOICES.map((c) => {
              const isSelected = picked === c.id
              const isRight = c.id === 'same' && showSolved
              const isWrong = isSelected && c.id !== 'same'
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handlePick(c.id)}
                  className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition-colors sm:text-sm ${
                    isRight
                      ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                      : isWrong
                        ? 'border-[#f2726f] bg-[#f2726f]/12 text-[#f2726f]'
                        : 'border-[#2c3140] bg-[#151822] text-[#f4f3ef] hover:border-[#6ca6ff]/60 hover:bg-[#1a1f2d]'
                  }`}
                >
                  {c.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-hud text-[11px] text-[#9ea2b0] tabular-nums">
              Simulasi real-time: t = {simT.toFixed(2)} s · y = {currentY.toFixed(1)} m
            </span>
            <button
              type="button"
              onClick={startAnim}
              className="rounded-lg border border-[#f6d878]/60 bg-[#f6d878]/12 px-3.5 py-1.5 text-xs font-bold text-[#f6d878] transition-colors hover:bg-[#f6d878]/20"
            >
              {isPlaying
                ? '↺ Putar Ulang'
                : simT > 0
                  ? '↺ Putar Ulang'
                  : '▶ Jatuhkan & Tembak'}
            </button>
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Tebing 45 m + Animasi Real-Time Bola A & Bola B */}
          <div className="md:col-span-7">
            <svg
              viewBox="0 0 336 226"
              className="h-auto w-full"
              role="img"
              aria-label="Animasi real-time Bola A jatuh lurus dari tebing 45 meter dan Bola B ditembak mendatar 20 meter per detik menyentuh tanah bersamaan di t sama dengan 3 detik"
            >
              <g filter={filterUrl}>
                {/* Tebing 45 m */}
                <rect
                  x="18"
                  y={py(45)}
                  width="56"
                  height={py(0) - py(45)}
                  fill="#151822"
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="2.2"
                />
                {/* Tanah */}
                <line x1="14" y1={py(0)} x2="320" y2={py(0)} stroke={CHALK_PALETTE.white} strokeWidth="2.2" />

                {/* Jejak lintasan real-time Bola A (vertikal) & Bola B (parabola) */}
                {simT > 0.02 ? (
                  <>
                    <line
                      x1={px(0)}
                      y1={py(45)}
                      x2={px(0)}
                      y2={py(currentY)}
                      stroke={CHALK_PALETTE.blue}
                      strokeWidth="1.6"
                      strokeDasharray="4 4"
                    />
                    <polyline
                      points={trailPoints}
                      fill="none"
                      stroke={CHALK_PALETTE.amber}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </>
                ) : null}

                {/* Garis putus-putus strobe statis di checkpoint 1 s, 2 s, 3 s */}
                {STROBE_MARKS.map((pt) =>
                  simT >= pt.t ? (
                    <g key={`mk-${pt.t}`}>
                      <line
                        x1={px(0)}
                        y1={py(pt.y)}
                        x2={px(pt.xB)}
                        y2={py(pt.y)}
                        stroke={CHALK_PALETTE.green}
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                        opacity="0.55"
                      />
                      <circle cx={px(0)} cy={py(pt.y)} r="3.6" fill={CHALK_PALETTE.blue} opacity="0.7" />
                      <circle cx={px(pt.xB)} cy={py(pt.y)} r="3.6" fill={CHALK_PALETTE.amber} opacity="0.7" />
                    </g>
                  ) : null
                )}

                {/* Garis penghubung horizontal real-time yang turun mulus mengikuti ketinggian kedua bola */}
                {simT > 0.02 ? (
                  <line
                    x1={px(0)}
                    y1={py(currentY)}
                    x2={px(currentXB)}
                    y2={py(currentY)}
                    stroke={CHALK_PALETTE.green}
                    strokeWidth="1.6"
                    strokeDasharray="4 3"
                  />
                ) : null}

                {/* Bola A & Bola B aktif (bergerak mulus 60fps) */}
                <circle
                  cx={px(0)}
                  cy={py(currentY)}
                  r="6"
                  fill={CHALK_PALETTE.blue}
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="1.4"
                />
                <circle
                  cx={px(currentXB)}
                  cy={py(currentY)}
                  r="6"
                  fill={CHALK_PALETTE.amber}
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="1.4"
                />
              </g>

              {/* Panah tembak mendatar Bola B di puncak */}
              <ChalkArrow
                x1={px(0) + 8}
                y1={py(45)}
                x2={px(18)}
                y2={py(45)}
                color={CHALK_PALETTE.amber}
                strokeWidth={2.8}
                filterUrl={filterUrl}
              />

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="46" y="120" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="9.8" fontWeight="700">
                  Tebing
                </text>
                <text x="46" y="134" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  45 m
                </text>
                <text x={px(0)} y="26" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="9.5" fontWeight="700">
                  A (v₀=0)
                </text>
                <text x={px(20)} y="26" textAnchor="start" fill={CHALK_PALETTE.amber} fontSize="9.5" fontWeight="700">
                  B (vₓ = 20 m/s)
                </text>

                {simT >= 1 ? (
                  <text x={px(20) + 10} y={py(40) + 3} textAnchor="start" fill={CHALK_PALETTE.green} fontSize="9" fontWeight="700">
                    1 s · y=40 m
                  </text>
                ) : null}
                {simT >= 2 ? (
                  <text x={px(40) + 10} y={py(25) + 3} textAnchor="start" fill={CHALK_PALETTE.green} fontSize="9" fontWeight="700">
                    2 s · y=25 m
                  </text>
                ) : null}
                {simT >= 3 ? (
                  <>
                    <text x={px(0)} y="216" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="9.5" fontWeight="700">
                      A: t = 3 s
                    </text>
                    <text x={px(60)} y="216" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="9.5" fontWeight="700">
                      B: t = 3 s (x = 60 m)
                    </text>
                  </>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Bukti Independensi Sumbu X & Y */}
          <div className="space-y-2.5 md:col-span-5">
            {showSolved ? (
              <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                  Sumbu Y Keduanya Identik!
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                  <MathFormula
                    latex={`\\begin{aligned} \\Delta y &= 0 - \\frac{1}{2}(10)t^2 \\\\ -45 &= -5t^2 \\\\ t^2 &= 9 \\\\ t &= \\sqrt{9} \\\\ t &= 3\\text{ s} \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                  Sumbu X tidak ikut campur waktu jatuh: Bola B hanya meluncur maju{' '}
                  <MathFormula latex="x = 60\text{ m}" /> (dari <MathFormula latex="20 \times 3" />) sambil jatuh
                  dalam waktu yang sama persis!
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Bandingkan Kondisi Awal
                </p>
                <div className="mt-2 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                  <MathFormula
                    latex={`\\begin{aligned} v_{0y\\text{ (Bola A)}} &= 0\\text{ m/s} \\\\ v_{0y\\text{ (Bola B)}} &= 0\\text{ m/s} \\\\ v_{x\\text{ (Bola B)}} &= 20\\text{ m/s} \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs text-[#9ea2b0]">
                  Apakah dorongan ke samping memengaruhi cepatnya bola jatuh ke bawah?
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
