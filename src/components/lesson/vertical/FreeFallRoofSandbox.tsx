import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface FreeFallRoofSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

const STROBE_POINTS = [
  { t: 0, y: 45, v: 0, dropSegment: 0 },
  { t: 1, y: 40, v: -10, dropSegment: 5 },
  { t: 2, y: 25, v: -20, dropSegment: 15 },
  { t: 3, y: 0, v: -30, dropSegment: 25 },
] as const

export function FreeFallRoofSandbox({ step, callbacks, isSolved }: FreeFallRoofSandboxProps) {
  const [timeSec, setTimeSec] = useState<number>(isSolved ? 3 : 0)

  const handleSetTime = (nextT: number) => {
    chalkSfx.unlockAudio()
    setTimeSec(nextT)
    if (nextT === 3) {
      chalkSfx.snap()
      if (!isSolved) {
        window.setTimeout(() => chalkSfx.correct(), 180)
        const fb = step.feedback?.correct
        callbacks.onSolved(
          fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
        )
      }
    } else {
      chalkSfx.tick()
    }
  }

  // Skala ketinggian 45 m -> y=34, 0 m -> y=202
  const py = (m: number) => 202 - (m / 45) * 168
  const current = STROBE_POINTS[timeSec]
  const arrowLen = Math.abs(current.v) * 1.15

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 3 · JATUH BEBAS DARI ATAP 45 m
        </p>
      }
      insight={
        timeSec === 3
          ? 'Tanpa hafalan rumus pintas: Δy = −45 m langsung menghasilkan t = 3 s dan vₜ = −30 m/s!'
          : 'Geser waktu sampai t = 3 s untuk melihat jejak jatuh makin melebar (5 m → 15 m → 25 m)!'
      }
      bottomSlot={
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-hud font-bold text-[#9ea2b0] uppercase">Waktu Jatuh (t)</span>
            <span className="font-hud font-bold text-[#f6d878]">
              t = {timeSec} s · y = {current.y} m · v = {current.v === 0 ? '0' : `−${Math.abs(current.v)}`} m/s
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={timeSec}
            onChange={(e) => handleSetTime(Number(e.target.value))}
            aria-label="Geser waktu jatuh batu dari 0 sampai 3 detik"
            className="w-full accent-[#f6d878]"
          />
          <div className="grid grid-cols-4 gap-2">
            {STROBE_POINTS.map((pt) => (
              <button
                key={pt.t}
                type="button"
                onClick={() => handleSetTime(pt.t)}
                className={`rounded-lg border py-1.5 text-xs font-bold transition-colors ${
                  timeSec === pt.t
                    ? pt.t === 3
                      ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                      : 'border-[#f6d878] bg-[#f6d878]/15 text-[#f6d878]'
                    : 'border-[#2c3140] bg-[#151822] text-[#9ea2b0] hover:text-white'
                }`}
              >
                {pt.t} s {pt.t === 3 ? '★' : ''}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Gedung 45 m + Strobe Dots Jatuh Bebas */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 320 226"
              className="h-auto w-full"
              role="img"
              aria-label="Batu jatuh bebas dari atap 45 meter dengan jejak posisi tiap detik pada 45, 40, 25, dan 0 meter"
            >
              <g filter={filterUrl}>
                {/* Gedung di sebelah kiri */}
                <rect
                  x="26"
                  y={py(45)}
                  width="68"
                  height={py(0) - py(45)}
                  fill="#151822"
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="2"
                />
                {/* Tanah */}
                <line x1="18" y1={py(0)} x2="300" y2={py(0)} stroke={CHALK_PALETTE.white} strokeWidth="2.2" />

                {/* Garis jatuh vertikal */}
                <line
                  x1="142"
                  y1={py(45)}
                  x2="142"
                  y2={py(0)}
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                />

                {/* Strobe dots sampai timeSec */}
                {STROBE_POINTS.slice(0, timeSec + 1).map((pt) => (
                  <circle
                    key={`st-${pt.t}`}
                    cx="142"
                    cy={py(pt.y)}
                    r={pt.t === timeSec ? 6.5 : 4.2}
                    fill={
                      pt.t === 3
                        ? CHALK_PALETTE.green
                        : pt.t === timeSec
                          ? CHALK_PALETTE.amber
                          : CHALK_PALETTE.blue
                    }
                  />
                ))}
              </g>

              {/* Panah kecepatan di titik aktif (saat t > 0) */}
              {timeSec > 0 ? (
                <ChalkArrow
                  x1={164}
                  y1={py(current.y) - 10}
                  x2={164}
                  y2={Math.min(212, py(current.y) - 10 + arrowLen)}
                  color={CHALK_PALETTE.coral}
                  strokeWidth={2.8}
                  filterUrl={filterUrl}
                />
              ) : null}

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="60" y="122" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="10" fontWeight="700">
                  Gedung
                </text>
                <text x="60" y="136" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="10.5" fontWeight="700">
                  45 m
                </text>

                {/* Label strobe positions di kanan */}
                {STROBE_POINTS.slice(0, timeSec + 1).map((pt) => (
                  <text
                    key={`lbl-${pt.t}`}
                    x="184"
                    y={py(pt.y) + 3}
                    textAnchor="start"
                    fill={pt.t === timeSec ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                    fontSize="9.3"
                    fontWeight="700"
                  >
                    t={pt.t}s · y={pt.y}m ({pt.v === 0 ? '0' : `−${Math.abs(pt.v)}`} m/s)
                  </text>
                ))}

                {/* Label jarak melebar antar detik di kiri garis jatuh */}
                {timeSec >= 1 ? (
                  <text x="130" y={(py(45) + py(40)) / 2 + 3} textAnchor="end" fill={CHALK_PALETTE.blue} fontSize="8.8" fontWeight="700">
                    5 m
                  </text>
                ) : null}
                {timeSec >= 2 ? (
                  <text x="130" y={(py(40) + py(25)) / 2 + 3} textAnchor="end" fill={CHALK_PALETTE.blue} fontSize="8.8" fontWeight="700">
                    15 m
                  </text>
                ) : null}
                {timeSec >= 3 ? (
                  <text x="130" y={(py(25) + py(0)) / 2 + 3} textAnchor="end" fill={CHALK_PALETTE.green} fontSize="9.2" fontWeight="700">
                    25 m
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Panel Hitungan KaTeX Vertikal */}
          <div className="space-y-2.5 md:col-span-6">
            <div className="rounded-xl border border-[#6ca6ff]/45 bg-[#6ca6ff]/[0.06] p-3">
              <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#6ca6ff] uppercase">
                1. Cari Waktu Sampai Tanah (<MathFormula latex="\Delta y = -45\text{ m}" />)
              </p>
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                <MathFormula
                  latex={`\\begin{aligned} \\Delta y &= v_0 t - \\frac{1}{2} g t^2 \\\\[3pt] -45 &= 0 - \\frac{1}{2}(10)t^2 \\\\ -45 &= -5t^2 \\\\[3pt] t^2 &= \\frac{-45}{-5} \\\\ t^2 &= 9 \\\\ t &= \\sqrt{9} \\\\ t &= 3\\text{ s} \\end{aligned}`}
                  displayMode
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#7fd1a8]/45 bg-[#7fd1a8]/[0.06] p-3">
              <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                2. Kecepatan Tepat Sebelum Menyentuh Tanah
              </p>
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                <MathFormula
                  latex={`\\begin{aligned} v_t &= v_0 - g t \\\\ &= 0 - 10(3) \\\\ &= -30\\text{ m/s (ke bawah)} \\end{aligned}`}
                  displayMode
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
