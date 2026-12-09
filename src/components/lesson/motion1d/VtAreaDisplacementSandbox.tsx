import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { PropCar } from '../../ui/props'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface VtAreaDisplacementSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function VtAreaDisplacementSandbox({
  step,
  callbacks,
  isSolved,
}: VtAreaDisplacementSandboxProps) {
  const [timeSec, setTimeSec] = useState<number>(isSolved ? 5 : 1)
  const [animTimeSec, setAnimTimeSec] = useState<number>(isSolved ? 5 : 1)
  const animTimeRef = useRef<number>(isSolved ? 5 : 1)

  useEffect(() => {
    const startVal = animTimeRef.current
    const targetVal = timeSec
    if (Math.abs(targetVal - startVal) < 0.001) return undefined

    let rafId = 0
    let t0: number | null = null
    const durationMs = 360

    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const f = Math.min(1, (now - t0) / durationMs)
      const ease = 1 - Math.pow(1 - f, 3)
      const nextVal = startVal + (targetVal - startVal) * ease
      animTimeRef.current = nextVal
      setAnimTimeSec(nextVal)
      if (f < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [timeSec])

  const handleTimeChange = (nextT: number) => {
    chalkSfx.unlockAudio()
    setTimeSec(nextT)
    if (nextT === 5) {
      chalkSfx.snap()
      if (!isSolved) {
        window.setTimeout(() => chalkSfx.correct(), 220)
        const fb = step.feedback?.correct
        callbacks.onSolved(
          fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
        )
      }
    } else {
      chalkSfx.tick()
    }
  }

  const areaTotal = 4 * timeSec
  // Track 0..20 m -> x 44..284
  const trackX = (m: number) => 44 + (m / 20) * 240
  // Grafik v-t: t 0..5 s -> x 48..278 (46 px per detik), v 0..5 -> y 196..86
  const gx = (t: number) => 48 + t * 46
  const gy = (v: number) => 196 - v * 22

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`m1d-vtarea-${timeSec}`}
      insight={
        timeSec === 5
          ? 'Cocok 100%! Total 5 blok arsiran (luas = 20) sama persis dengan perpindahan mobil 20 m di lintasan.'
          : `Setiap +1 detik menambah 1 blok luas (4 × 1 = 4 m). Geser terus ke t = 5 s untuk membuktikan total 20 m!`
      }
      bottomSlot={
        <div className="space-y-2 rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#c7cad4]">
              Misi: Geser waktu ke <span className="text-[#7fd1a8]">t = 5 s</span>
            </span>
            <span className="font-hud text-sm text-[#f6d878] tabular-nums">
              t = {timeSec} s · Luas = {areaTotal} m
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={timeSec}
            onChange={(e) => handleTimeChange(Number(e.target.value))}
            aria-label="Waktu tempuh dalam detik"
            className="w-full accent-[#7fd1a8] cursor-pointer"
          />
          <div className="flex justify-between font-hud text-[11px] text-[#9ea2b0] tabular-nums">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleTimeChange(s)}
                className={`rounded px-2 py-0.5 cursor-pointer ${
                  timeSec === s ? 'bg-[#12201b] font-bold text-[#7fd1a8]' : 'hover:text-white'
                }`}
              >
                {s} s{s === 5 ? ' ★' : ''}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Lintasan Atas + Grafik v-t Berblok Luas */}
          <div className="md:col-span-7">
            <svg
              viewBox="0 0 336 232"
              className="h-auto w-full"
              role="img"
              aria-label="Lintasan mobil bergerak dengan kecepatan tetap 4 m/s dan grafik v-t berarsir luas per detik"
            >
              {/* Lintasan mobil atas */}
              <g filter={filterUrl}>
                <line x1="44" y1="36" x2="284" y2="36" stroke={CHALK_PALETTE.muted} strokeWidth="2" />
                {[0, 4, 8, 12, 16, 20].map((m) => (
                  <line key={`tm-${m}`} x1={trackX(m)} y1="31" x2={trackX(m)} y2="41" stroke={CHALK_PALETTE.muted} strokeWidth="1.4" />
                ))}
                {/* Jejak perpindahan */}
                <line
                  x1={trackX(0)}
                  y1="36"
                  x2={trackX(4 * animTimeSec)}
                  y2="36"
                  stroke={CHALK_PALETTE.green}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </g>

              {/* Mobil tajam dengan ban bergulir fisis tanpa selip (0 filter kapur) */}
              <PropCar
                x={trackX(4 * animTimeSec)}
                y={36}
                color={CHALK_PALETTE.green}
                scale={0.62}
                headlightsOn={false}
              />

              {/* Blok persegi panjang berarsir lembut (4 x 1 = 4 m per detik) */}
              <g>
                {Array.from({ length: timeSec }).map((_, idx) => (
                  <rect
                    key={`blk-${idx}`}
                    x={gx(idx) + 1}
                    y={gy(4)}
                    width={44}
                    height={gy(0) - gy(4)}
                    fill="rgba(127, 209, 168, 0.16)"
                    stroke={CHALK_PALETTE.green}
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                ))}
              </g>

              {/* Sumbu Grafik v-t & Garis v = 4 m/s */}
              <g filter={filterUrl}>
                <line x1="48" y1="196" x2="294" y2="196" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                <line x1="48" y1="196" x2="48" y2="82" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                <line
                  x1={gx(0)}
                  y1={gy(4)}
                  x2={gx(5)}
                  y2={gy(4)}
                  stroke={CHALK_PALETTE.amber}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>

              {/* LAYER TEKS TAJAM (ZERO FILTER) */}
              <g>
                {[0, 4, 8, 12, 16, 20].map((m) => (
                  <text
                    key={`tml-${m}`}
                    x={trackX(m)}
                    y="54"
                    textAnchor="middle"
                    fill={m === areaTotal ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
                    fontSize="9.5"
                    fontWeight={m === areaTotal ? '700' : '500'}
                  >
                    {m} m
                  </text>
                ))}

                <text x="48" y="75" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  v (m/s)
                </text>
                <text x="300" y="199" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  t (s)
                </text>
                <text x="40" y={gy(4) + 4} textAnchor="end" fill={CHALK_PALETTE.amber} fontSize="11" fontWeight="700">
                  4
                </text>
                <text x="40" y="199" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10">
                  0
                </text>
                {[1, 2, 3, 4, 5].map((s) => (
                  <text
                    key={`tl-${s}`}
                    x={gx(s)}
                    y="212"
                    textAnchor="middle"
                    fill={s <= timeSec ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
                    fontSize="10"
                    fontWeight={s === timeSec ? '700' : '500'}
                  >
                    {s}
                  </text>
                ))}

                {Array.from({ length: timeSec }).map((_, idx) => (
                  <text
                    key={`bl-${idx}`}
                    x={gx(idx) + 23}
                    y={(gy(4) + gy(0)) / 2 + 4}
                    textAnchor="middle"
                    fill={CHALK_PALETTE.green}
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    +4 m
                  </text>
                ))}
              </g>
            </svg>
          </div>

          {/* KANAN: Hitungan Luas KaTeX ('=' Sejajar Vertikal) */}
          <div className="space-y-3 md:col-span-5">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              Luas Arsiran = Perpindahan
            </p>
            <div className="rounded-xl border border-[#7fd1a8]/50 bg-[#7fd1a8]/[0.07] p-3.5">
              <div className="overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                <MathFormula
                  latex={`\\begin{aligned} \\Delta x &= \\text{Luas di bawah grafik } v\\text{-}t \\\\[3pt] &= v \\times t \\\\ &= 4 \\times ${timeSec} \\\\ &= ${areaTotal}\\text{ m} \\end{aligned}`}
                  displayMode
                />
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#9ea2b0]">
              Lihat lintasan atas: saat <MathFormula latex={`t = ${timeSec}\\text{ s}`} />, posisi mobil tepat di{' '}
              <strong className="text-[#7fd1a8]">{areaTotal} m</strong>.
            </p>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
