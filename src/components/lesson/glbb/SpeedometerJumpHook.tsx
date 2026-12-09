import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface SpeedometerJumpHookProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type ChoiceId = '12' | '14' | '16'

const DATA_ROWS = [
  { t: 0, v: 2 },
  { t: 1, v: 4 },
  { t: 2, v: 6 },
  { t: 3, v: 8 },
  { t: 4, v: 10 },
] as const

const CHOICES: Array<{ id: ChoiceId; label: string }> = [
  { id: '12', label: '12 m/s' },
  { id: '14', label: '14 m/s' },
  { id: '16', label: '16 m/s' },
]

export function SpeedometerJumpHook({ step, callbacks, isSolved }: SpeedometerJumpHookProps) {
  const [picked, setPicked] = useState<ChoiceId | null>(isSolved ? '14' : null)
  const [previewStep, setPreviewStep] = useState<number>(isSolved ? 6 : 4) // 0..6

  const showSolved = isSolved || picked === '14'
  const activeSpeed = previewStep <= 4 ? 2 + previewStep * 2 : showSolved ? 14 : 10

  // Jarum spidometer kapur: rentang 0..16 m/s -> sudut 180 deg (kiri) ke 0 deg (kanan)
  const dialCx = 184
  const dialCy = 92
  const dialR = 50
  const needleAngleRad = Math.PI * (1 - activeSpeed / 16)
  const needleX = dialCx + Math.cos(needleAngleRad) * (dialR - 11)
  const needleY = dialCy - Math.sin(needleAngleRad) * (dialR - 11)

  const handlePlayJump = () => {
    chalkSfx.unlockAudio()
    chalkSfx.tick()
    setPreviewStep((prev) => {
      const maxStep = showSolved ? 6 : 4
      return prev >= maxStep ? 0 : prev + 1
    })
  }

  const handlePick = (id: ChoiceId) => {
    chalkSfx.unlockAudio()
    setPicked(id)
    if (id === '14') {
      setPreviewStep(6)
      chalkSfx.chalkStroke({ fromGesture: true })
      window.setTimeout(() => chalkSfx.correct(), 180)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }
    chalkSfx.nudge()
    const key = id === '12' ? 'twelve' : 'sixteen'
    const fb = step.feedback?.incorrect[key]
    if (fb) {
      callbacks.onFeedback({ tone: 'hint', text: fb.text, audioUrl: fb.audioUrl })
    }
  }

  const timelineX = (t: number) => 36 + t * 44

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 1 · PANTIKAN POLA
        </p>
      }
      insight={
        showSolved
          ? 'Tiap 1 detik spidometer meloncat +2 m/s (percepatan a = +2 m/s²). Dari pola inilah Rumus 1 GLBB lahir!'
          : 'Lampu sudah hijau dan pedal gas mulai ditarik. Amati loncatan spidometer tiap detik, lalu tebak di detik ke-6!'
      }
      bottomSlot={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-hud text-xs font-bold tracking-wide text-[#9ea2b0] uppercase">
              Berapa kecepatan mobil pada detik ke-6?
            </p>
            <button
              type="button"
              onClick={handlePlayJump}
              className="rounded-lg border border-[#343a4c] bg-[#161923] px-3 py-1.5 text-xs font-semibold text-[#f6d878] transition-colors hover:border-[#f6d878]/60 hover:bg-[#1d2130]"
            >
              Putar Jarum (+1 Detik · t = {previewStep} s)
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {CHOICES.map((c) => {
              const isSelected = picked === c.id
              const isRight = c.id === '14' && showSolved
              const isWrong = isSelected && c.id !== '14'
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handlePick(c.id)}
                  className={`rounded-xl border px-3 py-3 text-center text-sm font-bold transition-colors ${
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
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Lampu Hijau + Spidometer Kapur + Loncatan +2 m/s */}
          <div className="md:col-span-7">
            <svg
              viewBox="0 0 332 224"
              className="h-auto w-full"
              role="img"
              aria-label="Lampu lalu lintas hijau, spidometer kapur bergerak dari 2 hingga 14 meter per detik, dan garis loncatan kecepatan plus 2 tiap detik"
            >
              {/* LAYER BENTUK KAPUR (DENGAN FILTER) */}
              <g filter={filterUrl}>
                {/* Lampu Lalu Lintas Hijau kecil di kiri atas */}
                <rect
                  x="26"
                  y="18"
                  width="34"
                  height="74"
                  rx="8"
                  fill="#151822"
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="2"
                />
                <circle cx="43" cy="34" r="6.5" fill="rgba(242,114,111,0.18)" stroke={CHALK_PALETTE.muted} strokeWidth="1.2" />
                <circle cx="43" cy="54" r="6.5" fill="rgba(246,216,120,0.18)" stroke={CHALK_PALETTE.muted} strokeWidth="1.2" />
                <circle
                  cx="43"
                  cy="74"
                  r="7.5"
                  fill="rgba(127,209,168,0.45)"
                  stroke={CHALK_PALETTE.green}
                  strokeWidth="2.4"
                />
                {/* Sinar hijau lembut di sekitar lampu bawah */}
                <line x1="65" y1="74" x2="73" y2="74" stroke={CHALK_PALETTE.green} strokeWidth="1.8" strokeLinecap="round" />
                <line x1="63" y1="65" x2="70" y2="61" stroke={CHALK_PALETTE.green} strokeWidth="1.5" strokeLinecap="round" />
                <line x1="63" y1="83" x2="70" y2="87" stroke={CHALK_PALETTE.green} strokeWidth="1.5" strokeLinecap="round" />

                {/* Spidometer Kapur (busur setengah lingkaran) */}
                <path
                  d={`M ${dialCx - dialR} ${dialCy} A ${dialR} ${dialR} 0 0 1 ${dialCx + dialR} ${dialCy}`}
                  fill="rgba(255,255,255,0.02)"
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <line
                  x1={dialCx - dialR - 4}
                  y1={dialCy}
                  x2={dialCx + dialR + 4}
                  y2={dialCy}
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.4"
                />
                {/* Tanda skala spidometer tiap 2 m/s */}
                {[0, 4, 8, 12, 16].map((spd) => {
                  const ang = Math.PI * (1 - spd / 16)
                  const x1 = dialCx + Math.cos(ang) * (dialR - 6)
                  const y1 = dialCy - Math.sin(ang) * (dialR - 6)
                  const x2 = dialCx + Math.cos(ang) * dialR
                  const y2 = dialCy - Math.sin(ang) * dialR
                  return (
                    <line
                      key={`tick-${spd}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={CHALK_PALETTE.muted}
                      strokeWidth="1.6"
                    />
                  )
                })}
                {/* Jarum spidometer aktif */}
                <line
                  x1={dialCx}
                  y1={dialCy}
                  x2={needleX}
                  y2={needleY}
                  stroke={showSolved ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx={dialCx} cy={dialCy} r="4.5" fill={CHALK_PALETTE.white} />

                {/* Garis Timeline Loncatan Kecepatan 0 s..6 s */}
                <line x1="32" y1="176" x2="306" y2="176" stroke={CHALK_PALETTE.muted} strokeWidth="1.8" />
                {[0, 1, 2, 3, 4, 5, 6].map((t) => {
                  const isKnown = t <= 4
                  const isActive = t === previewStep
                  const isSolvedTarget = t === 6 && showSolved
                  return (
                    <circle
                      key={`node-${t}`}
                      cx={timelineX(t)}
                      cy="176"
                      r={isActive || isSolvedTarget ? 6 : 4.2}
                      fill={
                        isSolvedTarget
                          ? CHALK_PALETTE.green
                          : isActive
                            ? CHALK_PALETTE.amber
                            : isKnown
                              ? CHALK_PALETTE.blue
                              : '#151822'
                      }
                      stroke={
                        isSolvedTarget
                          ? CHALK_PALETTE.green
                          : isKnown
                            ? CHALK_PALETTE.blue
                            : CHALK_PALETTE.amber
                      }
                      strokeWidth="1.8"
                    />
                  )
                })}

                {/* Busur loncatan +2 m/s antar detik */}
                {[0, 1, 2, 3].map((t) => (
                  <path
                    key={`arc-${t}`}
                    d={`M ${timelineX(t) + 4} 166 Q ${(timelineX(t) + timelineX(t + 1)) / 2} 144 ${timelineX(t + 1) - 4} 166`}
                    fill="none"
                    stroke={CHALK_PALETTE.amber}
                    strokeWidth="1.7"
                    strokeDasharray="3 2"
                  />
                ))}
                {showSolved ? (
                  [4, 5].map((t) => (
                    <path
                      key={`arc-solved-${t}`}
                      d={`M ${timelineX(t) + 4} 166 Q ${(timelineX(t) + timelineX(t + 1)) / 2} 144 ${timelineX(t + 1) - 4} 166`}
                      fill="none"
                      stroke={CHALK_PALETTE.green}
                      strokeWidth="2"
                      data-chalk-draw="true"
                      data-chalk-dur="320"
                    />
                  ))
                ) : null}
              </g>

              {/* LAYER TEKS TAJAM (ZERO FILTER) */}
              <g>
                <text x="43" y="108" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="9.5" fontWeight="700">
                  GAS!
                </text>

                {/* Label angka skala spidometer */}
                <text x={dialCx - dialR - 6} y={dialCy + 3} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9">
                  0
                </text>
                <text x={dialCx} y={dialCy - dialR - 7} textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="9">
                  8
                </text>
                <text x={dialCx + dialR + 6} y={dialCy + 3} textAnchor="start" fill={CHALK_PALETTE.muted} fontSize="9">
                  16
                </text>
                <text
                  x={dialCx}
                  y={dialCy + 19}
                  textAnchor="middle"
                  fill={showSolved ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                  fontSize="12"
                  fontWeight="700"
                >
                  {activeSpeed} m/s
                </text>
                <text x={dialCx} y={dialCy + 32} textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="9">
                  Spidometer (t = {previewStep} s)
                </text>

                {/* Label loncatan +2 */}
                {[0, 1, 2, 3].map((t) => (
                  <text
                    key={`albl-${t}`}
                    x={(timelineX(t) + timelineX(t + 1)) / 2}
                    y="151"
                    textAnchor="middle"
                    fill={CHALK_PALETTE.amber}
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    +2
                  </text>
                ))}
                {showSolved
                  ? [4, 5].map((t) => (
                      <text
                        key={`albl-s-${t}`}
                        x={(timelineX(t) + timelineX(t + 1)) / 2}
                        y="151"
                        textAnchor="middle"
                        fill={CHALK_PALETTE.green}
                        fontSize="9.5"
                        fontWeight="700"
                      >
                        +2
                      </text>
                    ))
                  : null}

                {/* Nilai kecepatan di bawah tiap titik & waktu */}
                {[0, 1, 2, 3, 4, 5, 6].map((t) => {
                  const valLabel =
                    t <= 4 ? `${2 + t * 2}` : showSolved ? `${2 + t * 2}` : t === 6 ? '?' : '…'
                  return (
                    <g key={`tlbl-${t}`}>
                      <text
                        x={timelineX(t)}
                        y="196"
                        textAnchor="middle"
                        fill={
                          t === 6
                            ? showSolved
                              ? CHALK_PALETTE.green
                              : CHALK_PALETTE.amber
                            : CHALK_PALETTE.white
                        }
                        fontSize="10.5"
                        fontWeight="700"
                      >
                        {valLabel}
                      </text>
                      <text
                        x={timelineX(t)}
                        y="211"
                        textAnchor="middle"
                        fill={CHALK_PALETTE.muted}
                        fontSize="9"
                      >
                        {t} s
                      </text>
                    </g>
                  )
                })}
                <text x="314" y="196" textAnchor="start" fill={CHALK_PALETTE.muted} fontSize="8.5">
                  m/s
                </text>
              </g>
            </svg>
          </div>

          {/* KANAN: Tabel Data Spidometer + Lahirnya Rumus 1 KaTeX */}
          <div className="space-y-2.5 md:col-span-5">
            <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3">
              <p className="mb-2 font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                Catatan Spidometer Tiap Detik
              </p>
              <div className="grid grid-cols-2 gap-1.5 border-b border-[#242731] pb-1.5 text-xs font-bold text-[#9ea2b0]">
                <span>Waktu (<MathFormula latex="t" />)</span>
                <span>Kecepatan (<MathFormula latex="v" />)</span>
              </div>
              <div className="mt-1.5 space-y-1 font-hud text-xs tabular-nums">
                {DATA_ROWS.map((row) => (
                  <div
                    key={row.t}
                    className={`grid grid-cols-2 rounded-md px-2 py-1 ${
                      previewStep === row.t
                        ? 'bg-[#f6d878]/12 text-[#f6d878]'
                        : 'bg-white/[0.03] text-[#f4f3ef]'
                    }`}
                  >
                    <span>{row.t} s</span>
                    <span>{row.v} m/s</span>
                  </div>
                ))}
                <div
                  className={`grid grid-cols-2 rounded-md border px-2 py-1 font-bold ${
                    showSolved
                      ? 'border-[#7fd1a8]/50 bg-[#7fd1a8]/10 text-[#7fd1a8]'
                      : 'border-[#f6d878]/40 bg-[#f6d878]/[0.06] text-[#f6d878]'
                  }`}
                >
                  <span>6 s</span>
                  <span>{showSolved ? '14 m/s' : '? m/s'}</span>
                </div>
              </div>
            </div>

            {showSolved ? (
              <div className="rounded-xl border border-[#7fd1a8]/50 bg-[#7fd1a8]/[0.07] p-3">
                <p className="mb-1 font-hud text-[11px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                  Lahirnya Rumus 1 GLBB
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v_t &= v_0 + a \\cdot t \\\\ &= 2 + 2 \\times 6 \\\\ &= 2 + 12 \\\\ &= 14\\text{ m/s} \\end{aligned}`}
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
