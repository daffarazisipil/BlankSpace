import { Ruler, Timer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { PropCar } from '../../ui/props'
import { ChalkboardEngine } from '../ChalkboardEngine'

const START_X = 104
const END_X = 524
const ROAD_Y = 212

interface MeasureCarSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function MeasureCarSandbox({ step, callbacks, isSolved }: MeasureCarSandboxProps) {
  const [hasRuler, setHasRuler] = useState(isSolved)
  const [hasStopwatch, setHasStopwatch] = useState(isSolved)
  const [carX, setCarX] = useState(isSolved ? END_X : START_X + 120)
  const [elapsedSec, setElapsedSec] = useState(isSolved ? 2.0 : 0)
  const [measuredDone, setMeasuredDone] = useState(isSolved)

  const rafRef = useRef<number | null>(null)
  const solvedRef = useRef(isSolved)
  const callbacksRef = useRef(callbacks)

  useEffect(() => {
    callbacksRef.current = callbacks
  }, [callbacks])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  // Jalankan animasi mobil sinkron meteran 0m -> 20m & stopwatch 0.0 -> 2.0 dtk begitu kedua alat terpasang
  useEffect(() => {
    if (!hasRuler || !hasStopwatch || measuredDone) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      const id = window.setTimeout(() => {
        setCarX(END_X)
        setElapsedSec(2.0)
        setMeasuredDone(true)
        chalkSfx.correct()
      }, 40)
      return () => window.clearTimeout(id)
    }

    const durationMs = 2000
    const startTime = performance.now()

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs)
      setCarX(START_X + t * (END_X - START_X))
      setElapsedSec(t * 2.0)

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        setCarX(END_X)
        setElapsedSec(2.0)
        setMeasuredDone(true)
        chalkSfx.correct()
      }
    }

    rafRef.current = window.requestAnimationFrame(tick)
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [hasRuler, hasStopwatch, measuredDone])

  useEffect(() => {
    if (measuredDone && !solvedRef.current) {
      solvedRef.current = true
      const fb = step.feedback?.correct
      callbacksRef.current.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }, [measuredDone, step.feedback])

  const bothInstalled = hasRuler && hasStopwatch
  const currentMeters = Math.max(0, Math.min(20, ((carX - START_X) / (END_X - START_X)) * 20))

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        measuredDone
          ? 'Begitu diukur, perdebatan selesai: mobil menempuh 20 meter dalam 2,0 detik.'
          : 'Klik kedua tombol alat di bawah untuk memasang penggaris jarak dan stopwatch ke papan tulis.'
      }
      bottomSlot={
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#242731] bg-[#13151b] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                chalkSfx.switchClick(true)
                setHasRuler(true)
              }}
              disabled={hasRuler}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-xs font-bold transition-transform active:scale-[0.98] sm:text-sm ${
                hasRuler
                  ? 'border border-[#325949] bg-[#11211b] text-[#7fd1a8] cursor-default'
                  : 'bg-[#f4f3ef] text-[#101115] cursor-pointer hover:opacity-90'
              }`}
            >
              <Ruler className="h-4 w-4" aria-hidden="true" />
              <span>{hasRuler ? 'Penggaris Jarak Terpasang' : 'Pasang Penggaris Jarak'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                chalkSfx.switchClick(true)
                setHasStopwatch(true)
              }}
              disabled={hasStopwatch}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-xs font-bold transition-transform active:scale-[0.98] sm:text-sm ${
                hasStopwatch
                  ? 'border border-[#325949] bg-[#11211b] text-[#7fd1a8] cursor-default'
                  : 'bg-[#f4f3ef] text-[#101115] cursor-pointer hover:opacity-90'
              }`}
            >
              <Timer className="h-4 w-4" aria-hidden="true" />
              <span>{hasStopwatch ? 'Stopwatch Terpasang' : 'Pasang Stopwatch'}</span>
            </button>
          </div>

          {bothInstalled ? (
            <div className="font-hud text-xs font-bold text-[#f6d878] tabular-nums sm:text-sm">
              {currentMeters.toFixed(0)} m · {elapsedSec.toFixed(1).replace('.', ',')} dtk
            </div>
          ) : null}
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 278"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Mobil kapur di jalan datar dengan penggaris jarak dan stopwatch"
        >
          {/* Jalan Datar Kapur */}
          <line
            x1="44"
            y1={ROAD_Y}
            x2="596"
            y2={ROAD_Y}
            stroke={CHALK_PALETTE.white}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.55"
            filter={filterUrl}
          />

          {/* Dua Balon Dialog Perdebatan (Memudar Begitu Kedua Alat Terpasang) */}
          <g
            style={{
              opacity: bothInstalled ? 0.14 : 0.96,
              transition: 'opacity 420ms ease',
            }}
          >
            {/* Balon Kiri (koordinat absolut agar tidak terpotong filter userSpaceOnUse) */}
            <g>
              <rect
                x="56"
                y="44"
                width="160"
                height="40"
                rx="12"
                fill="#15171d"
                stroke={CHALK_PALETTE.amber}
                strokeWidth="1.8"
                filter={filterUrl}
              />
              <text
                x="136"
                y="69"
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill={CHALK_PALETTE.amber}
              >
                &quot;Kenceng banget!&quot;
              </text>
            </g>

            {/* Balon Kanan */}
            <g>
              <rect
                x="286"
                y="44"
                width="154"
                height="40"
                rx="12"
                fill="#15171d"
                stroke={CHALK_PALETTE.lavender}
                strokeWidth="1.8"
                filter={filterUrl}
              />
              <text
                x="363"
                y="69"
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill={CHALK_PALETTE.lavender}
              >
                &quot;Ah, biasa aja!&quot;
              </text>
            </g>
          </g>

          {/* Kesimpulan Angka Tegas Saat Pengukuran Selesai */}
          {measuredDone ? (
            <g transform="translate(260, 74)">
              <rect
                x="-148"
                y="-26"
                width="296"
                height="48"
                rx="12"
                fill="#11211b"
                stroke={CHALK_PALETTE.green}
                strokeWidth="2"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill={CHALK_PALETTE.green}
                className="font-hud tabular-nums"
              >
                20 meter dalam 2 detik
              </text>
            </g>
          ) : null}

          {/* Stopwatch Kapur di Pojok Kanan Atas */}
          {hasStopwatch ? (
            <g transform="translate(534, 72)">
              <g filter={filterUrl}>
                <circle
                  cx="0"
                  cy="0"
                  r="34"
                  fill="#131823"
                  stroke={CHALK_PALETTE.amber}
                  strokeWidth="2.2"
                />
                <line x1="0" y1="-34" x2="0" y2="-42" stroke={CHALK_PALETTE.amber} strokeWidth="2.4" />
                <line x1="-8" y1="-42" x2="8" y2="-42" stroke={CHALK_PALETTE.amber} strokeWidth="2.4" strokeLinecap="round" />
              </g>
              <text
                x="0"
                y="5"
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill={CHALK_PALETTE.amber}
                className="font-hud tabular-nums"
              >
                {elapsedSec.toFixed(1).replace('.', ',')}
              </text>
              <text
                x="0"
                y="20"
                textAnchor="middle"
                fontSize="9.5"
                fill={CHALK_PALETTE.muted}
                className="font-hud"
              >
                detik
              </text>
            </g>
          ) : null}

          {/* Penggaris Meteran Kapur di Jalan (0m - 20m) */}
          {hasRuler ? (
            <g>
              <line
                x1={START_X}
                y1={ROAD_Y + 24}
                x2={END_X}
                y2={ROAD_Y + 24}
                stroke={CHALK_PALETTE.blue}
                strokeWidth="2.4"
                strokeLinecap="round"
                filter={filterUrl}
              />
              {[0, 5, 10, 15, 20].map((m) => {
                const x = START_X + (m / 20) * (END_X - START_X)
                return (
                  <g key={m}>
                    <line
                      x1={x}
                      y1={ROAD_Y + 16}
                      x2={x}
                      y2={ROAD_Y + 32}
                      stroke={CHALK_PALETTE.blue}
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y={ROAD_Y + 48}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="700"
                      fill={CHALK_PALETTE.blue}
                      className="font-hud tabular-nums"
                    >
                      {m}m
                    </text>
                  </g>
                )
              })}
            </g>
          ) : null}

          {/* Mobil Tajam Beroda Bergulir Fisis Tanpa Selip (0 Filter Kapur) */}
          <PropCar
            x={carX}
            y={ROAD_Y}
            color={CHALK_PALETTE.blue}
            scale={1.32}
            headlightsOn
            isBraking={measuredDone}
          />
        </svg>
      )}
    </ChalkboardEngine>
  )
}
