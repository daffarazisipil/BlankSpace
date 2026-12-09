import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface AngleCannonSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type AngleDeg = 15 | 30 | 45 | 60 | 75

const ANGLE_SPECS: Record<
  AngleDeg,
  { color: string; rangeM: number; rangeLabel: string; maxHeightM: number; pairNote: string }
> = {
  15: {
    color: CHALK_PALETTE.coral,
    rangeM: 20.0,
    rangeLabel: '20,0 m',
    maxHeightM: 1.34,
    pairNote: 'Pasangan 15° + 75° = 90° → jatuh di 20,0 m!',
  },
  30: {
    color: CHALK_PALETTE.blue,
    rangeM: 34.64,
    rangeLabel: '34,6 m',
    maxHeightM: 5.0,
    pairNote: 'Pasangan 30° + 60° = 90° → jatuh di 34,6 m!',
  },
  45: {
    color: CHALK_PALETTE.green,
    rangeM: 40.0,
    rangeLabel: '40,0 m',
    maxHeightM: 10.0,
    pairNote: 'Sudut 45° = jarak terjauh maksimum (40,0 m)!',
  },
  60: {
    color: CHALK_PALETTE.amber,
    rangeM: 34.64,
    rangeLabel: '34,6 m',
    maxHeightM: 15.0,
    pairNote: 'Pasangan 60° + 30° = 90° → jatuh di 34,6 m!',
  },
  75: {
    color: '#c7a4ff',
    rangeM: 20.0,
    rangeLabel: '20,0 m',
    maxHeightM: 18.66,
    pairNote: 'Pasangan 75° + 15° = 90° → jatuh di 20,0 m!',
  },
}

const ANGLES: AngleDeg[] = [15, 30, 45, 60, 75]

interface ActiveShot {
  angle: AngleDeg
  t: number
  tTotal: number
}

export function AngleCannonSandbox({ step, callbacks, isSolved }: AngleCannonSandboxProps) {
  const [selectedAngle, setSelectedAngle] = useState<AngleDeg>(45)
  const [trails, setTrails] = useState<AngleDeg[]>(isSolved ? [30, 45, 60] : [])
  const [activeShot, setActiveShot] = useState<ActiveShot | null>(null)

  const rafRef = useRef<number | null>(null)
  const solvedRef = useRef<boolean>(isSolved)
  const trailsRef = useRef<AngleDeg[]>(isSolved ? [30, 45, 60] : [])

  useEffect(() => {
    solvedRef.current = isSolved
  }, [isSolved])

  const stopFlight = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }

  useEffect(() => {
    return () => stopFlight()
  }, [])

  const handleSelectAngle = (deg: AngleDeg) => {
    chalkSfx.unlockAudio()
    chalkSfx.tick()
    setSelectedAngle(deg)
  }

  const handleFire = () => {
    stopFlight()
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })

    const deg = selectedAngle
    const rad = (deg * Math.PI) / 180
    const tTotal = (2 * 20 * Math.sin(rad)) / 10
    const durationMs = Math.max(700, tTotal * 480)
    const t0 = performance.now()

    setActiveShot({ angle: deg, t: 0, tTotal })

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs)
      const curT = p * tTotal
      if (p < 1) {
        setActiveShot({ angle: deg, t: curT, tTotal })
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        setActiveShot(null)
        chalkSfx.snap()
        const nextTrails = trailsRef.current.includes(deg)
          ? trailsRef.current
          : [...trailsRef.current, deg]
        trailsRef.current = nextTrails
        setTrails(nextTrails)
        if (nextTrails.length >= 3 && !solvedRef.current) {
          solvedRef.current = true
          window.setTimeout(() => chalkSfx.correct(), 220)
          const fb = step.feedback?.correct
          callbacks.onSolved(
            fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
          )
        }
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }

  const handleClear = () => {
    stopFlight()
    setActiveShot(null)
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(false)
    trailsRef.current = []
    setTrails([])
  }

  // Skala papan: x 0..42 m -> 38..318, y 0..20 m -> 192..34
  const gx = (xm: number) => 38 + (xm / 42) * 280
  const gy = (ym: number) => 192 - (ym / 20) * 156

  const buildTrailPoints = (deg: AngleDeg, maxT?: number) => {
    const rad = (deg * Math.PI) / 180
    const vx = 20 * Math.cos(rad)
    const v0y = 20 * Math.sin(rad)
    const tEnd = maxT ?? (2 * v0y) / 10
    return Array.from({ length: 29 })
      .map((_, i) => {
        const t = (i / 28) * tEnd
        const xm = vx * t
        const ym = Math.max(0, v0y * t - 5 * t * t)
        return `${gx(xm).toFixed(1)},${gy(ym).toFixed(1)}`
      })
      .join(' ')
  }

  const activeBallPos = activeShot
    ? (() => {
        const rad = (activeShot.angle * Math.PI) / 180
        const xm = 20 * Math.cos(rad) * activeShot.t
        const ym = Math.max(0, 20 * Math.sin(rad) * activeShot.t - 5 * activeShot.t * activeShot.t)
        return { x: gx(xm), y: gy(ym), color: ANGLE_SPECS[activeShot.angle].color }
      })()
    : null

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 4 · EKSPERIMEN MERIAM SUDUT (v₀ = 20 m/s)
        </p>
      }
      insight={
        trails.length >= 3
          ? 'Sudut 45° mencapai jarak terjauh (40,0 m), dan pasangan sudut komplemen (jumlah 90°) selalu mendarat di titik sama!'
          : `Pilih sudut lalu klik "Tembak!" (${trails.length}/3 sudut ditembakkan). Coba 45° dan pasangan 30° & 60°!`
      }
      bottomSlot={
        <div className="space-y-2.5">
          <div className="grid grid-cols-5 gap-1.5">
            {ANGLES.map((deg) => {
              const fired = trails.includes(deg)
              const active = selectedAngle === deg
              return (
                <button
                  key={deg}
                  type="button"
                  onClick={() => handleSelectAngle(deg)}
                  className={`rounded-lg border py-2 text-xs font-bold transition-colors ${
                    active
                      ? 'border-[#f6d878] bg-[#f6d878]/15 text-[#f6d878]'
                      : fired
                        ? 'border-[#7fd1a8]/50 bg-[#151822] text-[#7fd1a8]'
                        : 'border-[#2c3140] bg-[#151822] text-[#d8dae2] hover:border-[#6ca6ff]/60'
                  }`}
                >
                  {deg}° {fired ? '✓' : ''}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleFire}
              className="flex-1 rounded-xl border border-[#7fd1a8]/70 bg-[#7fd1a8]/15 px-4 py-2 text-xs font-bold text-[#7fd1a8] transition-colors hover:bg-[#7fd1a8]/25 sm:text-sm"
            >
              {activeShot ? `▶ Meluncur (${activeShot.angle}°)...` : `▶ Tembak Sudut ${selectedAngle}°!`}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-xl border border-[#2c3140] bg-[#151822] px-3.5 py-2 text-xs font-semibold text-[#9ea2b0] hover:text-white"
            >
              Bersihkan Jejak
            </button>
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Kanvas Jejak Tembakan Meriam Real-Time */}
          <div className="md:col-span-8">
            <svg
              viewBox="0 0 360 222"
              className="h-auto w-full"
              role="img"
              aria-label="Animasi eksperimen meriam sudut 15, 30, 45, 60, dan 75 derajat menunjukkan sudut 45 derajat terjauh 40 meter dan pasangan komplemen mendarat di titik sama"
            >
              <g filter={filterUrl}>
                {/* Tanah & garis skala */}
                <line x1="28" y1="192" x2="334" y2="192" stroke={CHALK_PALETTE.white} strokeWidth="2" />
                {[0, 20, 34.64, 40].map((m) => (
                  <line
                    key={`gt-${m}`}
                    x1={gx(m)}
                    y1="188"
                    x2={gx(m)}
                    y2="196"
                    stroke={CHALK_PALETTE.muted}
                    strokeWidth="1.4"
                  />
                ))}

                {/* Jejak lengkungan kapur tembakan sebelumnya */}
                {trails.map((deg) => {
                  const spec = ANGLE_SPECS[deg]
                  return (
                    <g key={`tr-${deg}`}>
                      <polyline
                        points={buildTrailPoints(deg)}
                        fill="none"
                        stroke={spec.color}
                        strokeWidth={deg === selectedAngle ? '2.8' : '2'}
                        strokeLinecap="round"
                        opacity={deg === selectedAngle ? 0.95 : 0.72}
                      />
                      <circle cx={gx(spec.rangeM)} cy="192" r="4.5" fill={spec.color} />
                    </g>
                  )
                })}

                {/* Jejak bertahap + bola aktif yang sedang melesat real-time */}
                {activeShot && activeBallPos ? (
                  <g>
                    <polyline
                      points={buildTrailPoints(activeShot.angle, activeShot.t)}
                      fill="none"
                      stroke={activeBallPos.color}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle
                      cx={activeBallPos.x}
                      cy={activeBallPos.y}
                      r="5.5"
                      fill={activeBallPos.color}
                      stroke={CHALK_PALETTE.white}
                      strokeWidth="1.4"
                    />
                  </g>
                ) : null}
              </g>

              {/* Laras Meriam berputar mulus via SVG/CSS transition (tajam, tanpa filter) */}
              <g>
                <g
                  style={{
                    transformOrigin: `${gx(0)}px ${gy(0)}px`,
                    transform: `rotate(${-selectedAngle}deg)`,
                    transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <rect
                    x={gx(0) - 2}
                    y={gy(0) - 3.5}
                    width="28"
                    height="7"
                    rx="2.5"
                    fill="#252c3d"
                    stroke={CHALK_PALETTE.white}
                    strokeWidth="1.5"
                  />
                </g>
                <circle cx={gx(0)} cy={gy(0)} r="7" fill="#151822" stroke={CHALK_PALETTE.amber} strokeWidth="2.2" />
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="339" y="195" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="9.8" fontWeight="700">
                  x
                </text>
                <text x={gx(0)} y="210" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="9.2">
                  0 m
                </text>
                <text x={gx(20)} y="210" textAnchor="middle" fill={trails.includes(15) || trails.includes(75) ? CHALK_PALETTE.coral : CHALK_PALETTE.muted} fontSize="9.2" fontWeight="700">
                  20,0 m
                </text>
                <text x={gx(34.64)} y="210" textAnchor="middle" fill={trails.includes(30) || trails.includes(60) ? CHALK_PALETTE.blue : CHALK_PALETTE.muted} fontSize="9.2" fontWeight="700">
                  34,6 m
                </text>
                <text x={gx(40) + 12} y="210" textAnchor="middle" fill={trails.includes(45) ? CHALK_PALETTE.green : CHALK_PALETTE.muted} fontSize="9.2" fontWeight="700">
                  40,0 m
                </text>

                {/* Label puncak tiap jejak yang sudah mendarat */}
                {trails.includes(75) ? (
                  <text x={gx(10)} y={gy(18.66) - 6} textAnchor="middle" fill={ANGLE_SPECS[75].color} fontSize="9.2" fontWeight="700">
                    75°
                  </text>
                ) : null}
                {trails.includes(60) ? (
                  <text x={gx(17.3)} y={gy(15) - 6} textAnchor="middle" fill={ANGLE_SPECS[60].color} fontSize="9.2" fontWeight="700">
                    60°
                  </text>
                ) : null}
                {trails.includes(45) ? (
                  <text x={gx(23.5)} y={gy(10) - 4} textAnchor="start" fill={ANGLE_SPECS[45].color} fontSize="9.5" fontWeight="700">
                    45° (Maks!)
                  </text>
                ) : null}
                {trails.includes(30) ? (
                  <text x={gx(22.5)} y={gy(5.2) - 4} textAnchor="start" fill={ANGLE_SPECS[30].color} fontSize="9.2" fontWeight="700">
                    30°
                  </text>
                ) : null}
                {trails.includes(15) ? (
                  <text x={gx(10)} y={gy(1.34) - 6} textAnchor="middle" fill={ANGLE_SPECS[15].color} fontSize="9.2" fontWeight="700">
                    15°
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Catatan Hasil Tembakan & Rahasia Sudut Komplemen */}
          <div className="space-y-2.5 md:col-span-4">
            <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3">
              <p className="mb-1.5 font-hud text-[10.5px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                Log Tembakan (<MathFormula latex="v_0 = 20\text{ m/s}" />)
              </p>
              {trails.length === 0 ? (
                <p className="text-xs text-[#9ea2b0]">
                  Belum ada jejak. Pilih sudut di bawah lalu klik <strong>Tembak!</strong>
                </p>
              ) : (
                <div className="space-y-1.5 text-xs">
                  {trails.map((deg) => (
                    <div
                      key={`log-${deg}`}
                      className="flex items-center justify-between rounded-md bg-white/[0.04] px-2.5 py-1.5 font-hud"
                    >
                      <span className="font-bold" style={{ color: ANGLE_SPECS[deg].color }}>
                        Sudut {deg}°
                      </span>
                      <span className="text-[#f4f3ef]">{ANGLE_SPECS[deg].rangeLabel}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {trails.length > 0 ? (
              <div className="rounded-xl border border-[#7fd1a8]/45 bg-[#7fd1a8]/[0.06] p-3">
                <p className="font-hud text-[10.5px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                  Pola Sudut {selectedAngle}°
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#d8dae2]">
                  {ANGLE_SPECS[selectedAngle].pairNote}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
