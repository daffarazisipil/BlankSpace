import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface ThrowUpSymmetrySandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

const PATH_POINTS = [
  { t: 0, y: 0, v: 20, cx: 92, label: 'Start (+20 m/s)' },
  { t: 1, y: 15, v: 10, cx: 112, label: 'Naik (+10 m/s)' },
  { t: 2, y: 20, v: 0, cx: 158, label: 'PUNCAK (v = 0)' },
  { t: 3, y: 15, v: -10, cx: 204, label: 'Turun (−10 m/s)' },
  { t: 4, y: 0, v: -20, cx: 224, label: 'Tanah (−20 m/s)' },
] as const

export function ThrowUpSymmetrySandbox({
  step,
  callbacks,
  isSolved,
}: ThrowUpSymmetrySandboxProps) {
  const [timeSec, setTimeSec] = useState<number>(isSolved ? 4 : 0)

  const handleSetTime = (nextT: number) => {
    chalkSfx.unlockAudio()
    setTimeSec(nextT)
    if (nextT === 2) {
      chalkSfx.snap()
    } else if (nextT === 4) {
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

  // Ketinggian 0..20 m -> y: 196..52
  const py = (m: number) => 196 - (m / 20) * 144
  const pt = PATH_POINTS[timeSec]
  const isPeak = timeSec === 2

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 4 · LEMPAR KE ATAS — SIMETRI & RAHASIA PUNCAK
        </p>
      }
      insight={
        isPeak
          ? 'Di Titik Puncak (t = 2 s): panah biru v menyusut jadi 0, TAPI panah merah g = −10 m/s² tetap menyala ke bawah!'
          : timeSec === 4
            ? 'Simetris sempurna! Waktu naik (2 s) = waktu turun (2 s), dan pada ketinggian sama besar lajunya persis sama!'
            : 'Geser waktu dari 0 ke 4 detik — perhatikan panah biru (v) dan panah merah (g) tepat di titik puncak t = 2 s!'
      }
      bottomSlot={
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-hud font-bold text-[#9ea2b0] uppercase">Waktu Melayang (t)</span>
            <span className="font-hud font-bold text-[#f6d878]">
              t = {timeSec} s · y = {pt.y} m · v = {pt.v > 0 ? `+${pt.v}` : pt.v === 0 ? '0' : `−${Math.abs(pt.v)}`} m/s
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={4}
            step={1}
            value={timeSec}
            onChange={(e) => handleSetTime(Number(e.target.value))}
            aria-label="Geser waktu bola dilempar ke atas dari 0 sampai 4 detik"
            className="w-full accent-[#f6d878]"
          />
          <div className="grid grid-cols-5 gap-1.5">
            {PATH_POINTS.map((p) => (
              <button
                key={p.t}
                type="button"
                onClick={() => handleSetTime(p.t)}
                className={`rounded-lg border py-1.5 text-xs font-bold transition-colors ${
                  timeSec === p.t
                    ? p.t === 2
                      ? 'border-[#f2726f] bg-[#f2726f]/15 text-[#f2726f]'
                      : p.t === 4
                        ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                        : 'border-[#6ca6ff] bg-[#6ca6ff]/15 text-[#6ca6ff]'
                    : 'border-[#2c3140] bg-[#151822] text-[#9ea2b0] hover:text-white'
                }`}
              >
                {p.t} s{p.t === 2 ? ' ▲' : p.t === 4 ? ' ★' : ''}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Lintasan Simetri Naik (kiri) & Turun (kanan) */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 326 232"
              className="h-auto w-full"
              role="img"
              aria-label="Bola dilempar ke atas 20 meter per detik mencapai puncak 20 meter pada t sama dengan 2 detik dengan v nol dan g tetap minus 10 ke bawah lalu simetris kembali ke tanah di t sama dengan 4 detik"
            >
              <g filter={filterUrl}>
                {/* Tanah */}
                <line x1="56" y1={py(0)} x2="294" y2={py(0)} stroke={CHALK_PALETTE.white} strokeWidth="2.2" />

                {/* Garis simetri horizontal putus-putus di 15 m dan 20 m */}
                <line x1="56" y1={py(15)} x2="270" y2={py(15)} stroke={CHALK_PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 4" />
                <line x1="56" y1={py(20)} x2="270" y2={py(20)} stroke={CHALK_PALETTE.amber} strokeWidth="1.2" strokeDasharray="4 4" opacity="0.65" />

                {/* Kurva lintasan naik-turun dipisah kiri-kanan halus */}
                <path
                  d={`M ${PATH_POINTS[0].cx} ${py(0)} Q ${PATH_POINTS[1].cx} ${py(17.5)} ${PATH_POINTS[2].cx} ${py(20)} Q ${PATH_POINTS[3].cx} ${py(17.5)} ${PATH_POINTS[4].cx} ${py(0)}`}
                  fill="none"
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                />

                {/* Titik-titik simetri */}
                {PATH_POINTS.map((p) => (
                  <circle
                    key={`sp-${p.t}`}
                    cx={p.cx}
                    cy={py(p.y)}
                    r={p.t === timeSec ? 7.5 : 3.8}
                    fill={
                      p.t === timeSec
                        ? p.t === 2
                          ? CHALK_PALETTE.amber
                          : CHALK_PALETTE.blue
                        : '#252a38'
                    }
                    stroke={p.t === timeSec ? CHALK_PALETTE.white : CHALK_PALETTE.muted}
                    strokeWidth={p.t === timeSec ? '2' : '1.2'}
                  />
                ))}
              </g>

              {/* Panah kecepatan v (biru, hilang di puncak t=2) */}
              {pt.v > 0 ? (
                <ChalkArrow
                  x1={pt.cx - 16}
                  y1={py(pt.y)}
                  x2={pt.cx - 16}
                  y2={py(pt.y) - pt.v * 1.9}
                  color={CHALK_PALETTE.blue}
                  strokeWidth={2.8}
                  filterUrl={filterUrl}
                />
              ) : null}
              {pt.v < 0 ? (
                <ChalkArrow
                  x1={pt.cx + 16}
                  y1={py(pt.y)}
                  x2={pt.cx + 16}
                  y2={Math.min(216, py(pt.y) + Math.abs(pt.v) * 1.9)}
                  color={CHALK_PALETTE.blue}
                  strokeWidth={2.8}
                  filterUrl={filterUrl}
                />
              ) : null}

              {/* Panah gravitasi g (MERAH/CORAL — SELALU MENYALA KE BAWAH, termasuk di puncak!) */}
              <ChalkArrow
                x1={pt.cx}
                y1={py(pt.y) + 10}
                x2={pt.cx}
                y2={Math.min(214, py(pt.y) + 42)}
                color={CHALK_PALETTE.coral}
                strokeWidth={isPeak ? 3.4 : 2.5}
                filterUrl={filterUrl}
              />

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="48" y={py(20) + 4} textAnchor="end" fill={CHALK_PALETTE.amber} fontSize="9.5" fontWeight="700">
                  20 m
                </text>
                <text x="48" y={py(15) + 4} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  15 m
                </text>
                <text x="48" y={py(0) + 4} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  0 m
                </text>

                {/* Label puncak saat t = 2 */}
                <text
                  x="158"
                  y="24"
                  textAnchor="middle"
                  fill={isPeak ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                  fontSize="10"
                  fontWeight="700"
                >
                  {isPeak ? 'PUNCAK: v = 0, tapi g TETAP −10 m/s² ↓' : 'Puncak (t = 2 s, y = 20 m)'}
                </text>

                {/* Label simetri 1 s vs 3 s */}
                <text x="100" y={py(15) - 6} textAnchor="end" fill={timeSec === 1 ? CHALK_PALETTE.blue : CHALK_PALETTE.muted} fontSize="8.8" fontWeight="700">
                  1 s (+10)
                </text>
                <text x="218" y={py(15) - 6} textAnchor="start" fill={timeSec === 3 ? CHALK_PALETTE.blue : CHALK_PALETTE.muted} fontSize="8.8" fontWeight="700">
                  3 s (−10)
                </text>

                {/* Label 0 s & 4 s di bawah tanah */}
                <text x="92" y="219" textAnchor="middle" fill={timeSec === 0 ? CHALK_PALETTE.blue : CHALK_PALETTE.muted} fontSize="9" fontWeight="700">
                  0 s (+20 m/s)
                </text>
                <text x="224" y="219" textAnchor="middle" fill={timeSec === 4 ? CHALK_PALETTE.green : CHALK_PALETTE.muted} fontSize="9" fontWeight="700">
                  4 s (−20 m/s)
                </text>
              </g>
            </svg>
          </div>

          {/* KANAN: Penurunan KaTeX Waktu Puncak & Tinggi Maksimum */}
          <div className="space-y-2.5 md:col-span-6">
            <div className="rounded-xl border border-[#f6d878]/45 bg-[#f6d878]/[0.06] p-3">
              <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#f6d878] uppercase">
                1. Waktu Mencapai Puncak (Saat <MathFormula latex="v_t = 0" />)
              </p>
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                <MathFormula
                  latex={`\\begin{aligned} v_t &= v_0 - g t \\\\ 0 &= 20 - 10t \\\\ 10t &= 20 \\\\[3pt] t &= \\frac{20}{10} \\\\ t &= 2\\text{ s} \\end{aligned}`}
                  displayMode
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#7fd1a8]/45 bg-[#7fd1a8]/[0.06] p-3">
              <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                2. Tinggi Maksimum (Masukkan <MathFormula latex="t = 2\text{ s}" />)
              </p>
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                <MathFormula
                  latex={`\\begin{aligned} \\Delta y &= v_0 t - \\frac{1}{2} g t^2 \\\\[3pt] &= 20(2) - \\frac{1}{2}(10)(2^2) \\\\ &= 40 - 20 \\\\ &= 20\\text{ m} \\end{aligned}`}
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
