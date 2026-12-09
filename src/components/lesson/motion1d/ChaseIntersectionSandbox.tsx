import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { PropCar } from '../../ui/props'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface ChaseIntersectionSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function ChaseIntersectionSandbox({
  step,
  callbacks,
  isSolved,
}: ChaseIntersectionSandboxProps) {
  const [timeSec, setTimeSec] = useState<number>(isSolved ? 5 : 0)
  const [animTimeSec, setAnimTimeSec] = useState<number>(isSolved ? 5 : 0)
  const animTimeRef = useRef<number>(isSolved ? 5 : 0)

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

  const posA = 6 * timeSec
  const posB = 20 + 2 * timeSec
  const animPosA = 6 * animTimeSec
  const animPosB = 20 + 2 * animTimeSec
  const isMeeting = timeSec === 5

  // Track 0..36 m -> x 36..292
  const trackX = (m: number) => 36 + (m / 36) * 256
  // Grafik x-t: t 0..6 -> x 46..286 (40 px/s), x 0..36 -> y 202..76
  const gx = (t: number) => 46 + t * 40
  const gy = (xVal: number) => 202 - (xVal / 36) * 124

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`m1d-chase-${timeSec}`}
      insight={
        isMeeting
          ? 'Tepat di t = 5 s, Mobil A menyusul Mobil B pada posisi 30 m—tepat di titik potong kedua garis x-t!'
          : `Saat t = ${timeSec} s: Mobil A di ${posA} m, Mobil B di ${posB} m. Geser slider sampai keduanya tepat sejajar!`
      }
      bottomSlot={
        <div className="space-y-2 rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#c7cad4]">
              Misi: Cari titik potong saat Mobil A menyusul Mobil B
            </span>
            <span className="font-hud text-sm text-[#f6d878] tabular-nums">t = {timeSec} s</span>
          </div>
          <input
            type="range"
            min={0}
            max={6}
            step={1}
            value={timeSec}
            onChange={(e) => handleTimeChange(Number(e.target.value))}
            aria-label="Waktu kejar-kejaran dalam detik"
            className="w-full accent-[#7fd1a8] cursor-pointer"
          />
          <div className="flex justify-between font-hud text-[11px] text-[#9ea2b0] tabular-nums">
            {[0, 1, 2, 3, 4, 5, 6].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleTimeChange(s)}
                className={`rounded px-2 py-0.5 cursor-pointer ${
                  timeSec === s
                    ? s === 5
                      ? 'bg-[#12201b] font-bold text-[#7fd1a8]'
                      : 'bg-[#221f13] font-bold text-[#f6d878]'
                    : 'hover:text-white'
                }`}
              >
                {s} s
              </button>
            ))}
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Lintasan Kejar-Kejaran + Grafik x-t */}
          <div className="md:col-span-7">
            <svg
              viewBox="0 0 338 238"
              className="h-auto w-full"
              role="img"
              aria-label="Mobil A mengejar Mobil B dan grafik x terhadap t yang berpotongan pada t sama dengan 5 detik dan posisi 30 meter"
            >
              {/* Lintasan 2 mobil di atas */}
              <g filter={filterUrl}>
                <line x1="36" y1="30" x2="292" y2="30" stroke={CHALK_PALETTE.muted} strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />
                <line x1="36" y1="44" x2="292" y2="44" stroke={CHALK_PALETTE.muted} strokeWidth="2" />
              </g>

              {/* Mobil A & B tajam dengan roda bergulir fisis tanpa selip (0 filter kapur) */}
              <PropCar
                x={trackX(animPosA)}
                y={29}
                color={CHALK_PALETTE.blue}
                scale={0.54}
                headlightsOn={false}
              />
              <PropCar
                x={trackX(animPosB)}
                y={44}
                color={CHALK_PALETTE.amber}
                scale={0.54}
                headlightsOn={false}
              />

              {/* Sumbu Grafik x-t */}
              <g filter={filterUrl}>
                <line x1="46" y1="202" x2="296" y2="202" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                <line x1="46" y1="202" x2="46" y2="74" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />

                {/* Garis penuh pudar sebagai jejak arah + garis aktif sampai timeSec */}
                <line
                  x1={gx(0)}
                  y1={gy(0)}
                  x2={gx(6)}
                  y2={gy(36)}
                  stroke={CHALK_PALETTE.blue}
                  strokeWidth="1.3"
                  strokeDasharray="4 4"
                  opacity="0.35"
                />
                <line
                  x1={gx(0)}
                  y1={gy(20)}
                  x2={gx(6)}
                  y2={gy(32)}
                  stroke={CHALK_PALETTE.amber}
                  strokeWidth="1.3"
                  strokeDasharray="4 4"
                  opacity="0.35"
                />

                {timeSec > 0 ? (
                  <>
                    <line
                      x1={gx(0)}
                      y1={gy(0)}
                      x2={gx(timeSec)}
                      y2={gy(posA)}
                      stroke={CHALK_PALETTE.blue}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <line
                      x1={gx(0)}
                      y1={gy(20)}
                      x2={gx(timeSec)}
                      y2={gy(posB)}
                      stroke={CHALK_PALETTE.amber}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </>
                ) : null}

                {/* Titik posisi saat ini */}
                <circle cx={gx(timeSec)} cy={gy(posA)} r="4" fill={CHALK_PALETTE.blue} />
                <circle cx={gx(timeSec)} cy={gy(posB)} r="4" fill={CHALK_PALETTE.amber} />

                {/* Lingkaran sorotan saat berpotongan di (5 s, 30 m) */}
                {isMeeting ? (
                  <>
                    <circle
                      cx={gx(5)}
                      cy={gy(30)}
                      r="10"
                      fill="rgba(127, 209, 168, 0.16)"
                      stroke={CHALK_PALETTE.green}
                      strokeWidth="2.2"
                    />
                    <line
                      x1={gx(5)}
                      y1={gy(30)}
                      x2={gx(5)}
                      y2={202}
                      stroke={CHALK_PALETTE.green}
                      strokeWidth="1.3"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1={46}
                      y1={gy(30)}
                      x2={gx(5)}
                      y2={gy(30)}
                      stroke={CHALK_PALETTE.green}
                      strokeWidth="1.3"
                      strokeDasharray="4 4"
                    />
                  </>
                ) : null}
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x={trackX(animPosA)} y="13" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="9.5" fontWeight="700">
                  A ({posA} m)
                </text>
                <text x={trackX(animPosB)} y="57" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="9.5" fontWeight="700">
                  B ({posB} m)
                </text>

                <text x="46" y="68" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  x (m)
                </text>
                <text x="302" y="205" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  t (s)
                </text>
                <text x="38" y={gy(20) + 3} textAnchor="end" fill={CHALK_PALETTE.amber} fontSize="9.5" fontWeight="700">
                  20
                </text>
                <text x="38" y={gy(30) + 3} textAnchor="end" fill={isMeeting ? CHALK_PALETTE.green : CHALK_PALETTE.muted} fontSize="9.5" fontWeight="700">
                  30
                </text>
                <text x="38" y="205" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  0
                </text>
                {[0, 1, 2, 3, 4, 5, 6].map((s) => (
                  <text
                    key={`ct-${s}`}
                    x={gx(s)}
                    y="218"
                    textAnchor="middle"
                    fill={s === 5 && isMeeting ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
                    fontSize="9.5"
                    fontWeight={s === 5 && isMeeting ? '700' : '500'}
                  >
                    {s}
                  </text>
                ))}

                {isMeeting ? (
                  <text x={gx(5) - 14} y={gy(30) - 12} textAnchor="end" fill={CHALK_PALETTE.green} fontSize="10.5" fontWeight="700">
                    Tersusul (5 s, 30 m)!
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Penurunan KaTeX Murni dari xA = xB ('=' Sejajar Vertikal) */}
          <div className="space-y-2.5 md:col-span-5">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              Syarat Bertemu: Posisi Sama (<MathFormula latex="x_A = x_B" />)
            </p>

            <div className="rounded-xl border border-[#7fd1a8]/50 bg-[#7fd1a8]/[0.06] p-3">
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                <MathFormula
                  latex={`\\begin{aligned} x_A &= x_B \\\\ 6t &= 20 + 2t \\\\ 6t - 2t &= 20 \\\\ 4t &= 20 \\\\ t &= \\frac{20}{4} \\\\ t &= 5\\text{ s} \\end{aligned}`}
                  displayMode
                />
              </div>
            </div>

            {isMeeting ? (
              <div className="rounded-xl border border-[#6ca6ff]/50 bg-[#6ca6ff]/[0.07] p-3">
                <p className="mb-1 text-xs font-bold text-[#6ca6ff]">Posisi saat tersusul:</p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                  <MathFormula
                    latex={`\\begin{aligned} x_A &= 6 \\times 5 \\\\ &= 30\\text{ m} \\end{aligned}`}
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
