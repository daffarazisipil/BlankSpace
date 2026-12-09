import { Check, Play, RotateCcw, Wind } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

const START_Y = 76
const FLOOR_Y = 248

interface GalileoVacuumSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function GalileoVacuumSandbox({
  step,
  callbacks,
  isSolved,
}: GalileoVacuumSandboxProps) {
  const [airMode, setAirMode] = useState<'full' | 'vacuum'>('full')
  const [isDropping, setIsDropping] = useState(false)
  const [ballY, setBallY] = useState(START_Y)
  const [featherY, setFeatherY] = useState(START_Y)
  const [featherSway, setFeatherSway] = useState(0)
  const [ballTime, setBallTime] = useState<number | null>(null)
  const [featherTime, setFeatherTime] = useState<number | null>(null)
  const [testedFull, setTestedFull] = useState(isSolved)
  const [testedVacuum, setTestedVacuum] = useState(isSolved)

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

  useEffect(() => {
    if (testedFull && testedVacuum && !solvedRef.current) {
      solvedRef.current = true
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacksRef.current.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }, [testedFull, testedVacuum, step.feedback])

  const resetDrop = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setIsDropping(false)
    setBallY(START_Y)
    setFeatherY(START_Y)
    setFeatherSway(0)
    setBallTime(null)
    setFeatherTime(null)
  }

  const handleChangeAir = (nextMode: 'full' | 'vacuum') => {
    chalkSfx.switchClick(nextMode === 'vacuum')
    setAirMode(nextMode)
    resetDrop()
  }

  const handleDrop = () => {
    chalkSfx.unlockAudio()
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const isVacuum = airMode === 'vacuum'

    if (reducedMotion) {
      setBallY(FLOOR_Y)
      setFeatherY(FLOOR_Y)
      setFeatherSway(0)
      setBallTime(0.7)
      setFeatherTime(isVacuum ? 0.7 : 2.1)
      if (isVacuum) {
        chalkSfx.snap()
        setTestedVacuum(true)
      } else {
        chalkSfx.tick()
        setTestedFull(true)
      }
      return
    }

    setIsDropping(true)
    setBallY(START_Y)
    setFeatherY(START_Y)
    setFeatherSway(0)
    setBallTime(0)
    setFeatherTime(0)

    const ballDur = 720
    const featherDur = isVacuum ? 720 : 2050
    const startTime = performance.now()
    let ballLandedSound = false

    const tick = (now: number) => {
      const elapsed = now - startTime
      const tb = Math.min(1, elapsed / ballDur)
      const tf = Math.min(1, elapsed / featherDur)

      const nextBallY = START_Y + tb * tb * (FLOOR_Y - START_Y)
      const nextFeatherY = isVacuum
        ? START_Y + tf * tf * (FLOOR_Y - START_Y)
        : START_Y + tf * (FLOOR_Y - START_Y)

      setBallY(nextBallY)
      setFeatherY(nextFeatherY)
      setFeatherSway(isVacuum || tf >= 1 ? 0 : Math.sin(tf * Math.PI * 5) * 16)
      setBallTime(Number((Math.min(elapsed, ballDur) / 1000).toFixed(2)))
      setFeatherTime(Number((Math.min(elapsed, featherDur) / 1000).toFixed(2)))

      if (tb >= 1 && !ballLandedSound) {
        ballLandedSound = true
        if (isVacuum) {
          chalkSfx.snap()
        } else {
          chalkSfx.tick()
        }
      }

      if (tb < 1 || tf < 1) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        setIsDropping(false)
        if (isVacuum) {
          setTestedVacuum(true)
        } else {
          chalkSfx.tick()
          setTestedFull(true)
        }
      }
    }

    rafRef.current = window.requestAnimationFrame(tick)
  }

  const isVacuum = airMode === 'vacuum'
  const landedTogether = isVacuum && ballY >= FLOOR_Y - 1 && featherY >= FLOOR_Y - 1

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        testedFull && testedVacuum
          ? 'Di ruang vakum, bola besi dan bulu mendarat di detik yang sama persis.'
          : testedFull
            ? 'Sekarang sedot udaranya ke KOSONG (VAKUM), lalu klik Jatuhkan Bareng sekali lagi!'
            : 'Uji dulu saat udara PENUH, lalu sedot udara ke KOSONG (VAKUM) untuk melihat perbedaannya.'
      }
      topSlot={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-hud text-[11px] font-semibold ${
                testedFull
                  ? 'border-[#325949] bg-[#11211b] text-[#7fd1a8]'
                  : 'border-[#242731] bg-[#13151b] text-[#9ea2b0]'
              }`}
            >
              {testedFull ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
              <span>1. Uji Udara Penuh</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-hud text-[11px] font-semibold ${
                testedVacuum
                  ? 'border-[#325949] bg-[#11211b] text-[#7fd1a8]'
                  : 'border-[#242731] bg-[#13151b] text-[#9ea2b0]'
              }`}
            >
              {testedVacuum ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
              <span>2. Uji Vakum</span>
            </span>
          </div>

          {/* Saklar Udara: PENUH / KOSONG (VAKUM) */}
          <div
            role="radiogroup"
            aria-label="Kondisi udara di dalam tabung"
            className="inline-flex rounded-xl border border-[#242731] bg-[#13151b] p-1"
          >
            <button
              type="button"
              role="radio"
              aria-checked={!isVacuum}
              onClick={() => handleChangeAir('full')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                !isVacuum
                  ? 'bg-[#f4f3ef] text-[#101115]'
                  : 'text-[#9ea2b0] hover:text-white'
              }`}
            >
              <Wind className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Udara: PENUH</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={isVacuum}
              onClick={() => handleChangeAir('vacuum')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                isVacuum
                  ? 'bg-[#6ca6ff] text-[#0c0d10]'
                  : 'text-[#9ea2b0] hover:text-white'
              }`}
            >
              <span>KOSONG (VAKUM)</span>
            </button>
          </div>
        </div>
      }
      bottomSlot={
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#242731] bg-[#13151b] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
            <span className="text-[#9ea2b0]">
              Bola Besi:{' '}
              <strong className="font-hud text-[#f4f3ef] tabular-nums">
                {ballTime !== null ? `${ballTime.toFixed(2).replace('.', ',')} dtk` : '-'}
              </strong>
            </span>
            <span className="text-[#9ea2b0]">
              Bulu:{' '}
              <strong className="font-hud text-[#f6d878] tabular-nums">
                {featherTime !== null ? `${featherTime.toFixed(2).replace('.', ',')} dtk` : '-'}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDrop}
              disabled={isDropping}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#f4f3ef] px-4 text-xs font-bold text-[#101115] transition-transform active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Jatuhkan Bareng</span>
            </button>
            <button
              type="button"
              onClick={() => {
                chalkSfx.tick()
                resetDrop()
              }}
              aria-label="Atur ulang posisi benda"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#2a2e3a] px-2.5 text-xs font-medium text-[#9ea2b0] hover:border-[#4b5163] hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 292"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Tabung Galileo menjatuhkan bola besi dan bulu burung"
        >
          {/* Tabung Kaca Kapur Tinggi */}
          <g filter={filterUrl}>
            <rect
              x="196"
              y="26"
              width="248"
              height="242"
              rx="18"
              fill={isVacuum ? '#0d111a' : '#12151d'}
              stroke={isVacuum ? CHALK_PALETTE.blue : CHALK_PALETTE.white}
              strokeWidth="2.4"
              opacity="0.82"
            />
            {/* Garis Lantai Dalam Tabung */}
            <line
              x1="204"
              y1={FLOOR_Y + 12}
              x2="436"
              y2={FLOOR_Y + 12}
              stroke={CHALK_PALETTE.guide}
              strokeWidth="1.6"
            />
          </g>

          {/* Indikator Status Udara di Luar Kiri Tabung */}
          <text
            x="174"
            y="60"
            textAnchor="end"
            fontSize="11.5"
            fontWeight="700"
            fill={isVacuum ? CHALK_PALETTE.blue : CHALK_PALETTE.muted}
            className="font-hud"
          >
            {isVacuum ? 'RUANG VAKUM' : 'UDARA PENUH'}
          </text>
          <text
            x="174"
            y="78"
            textAnchor="end"
            fontSize="11"
            fill={CHALK_PALETTE.guide}
          >
            {isVacuum ? '0 partikel udara' : 'Ada hambatan udara'}
          </text>

          {/* Partikel Udara Halus Saat Udara PENUH */}
          {!isVacuum ? (
            <g opacity="0.34" fill={CHALK_PALETTE.blue}>
              {[
                [230, 118],
                [296, 134],
                [394, 112],
                [252, 168],
                [344, 160],
                [410, 186],
                [278, 214],
                [368, 224],
                [226, 232],
              ].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="2.1" />
              ))}
            </g>
          ) : null}

          {/* Garis Sejajar Saat Mendarat Bersamaan di Vakum */}
          {landedTogether ? (
            <g>
              <line
                x1="226"
                y1={FLOOR_Y + 2}
                x2="414"
                y2={FLOOR_Y + 2}
                stroke={CHALK_PALETTE.green}
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <text
                x="466"
                y={FLOOR_Y + 6}
                fontSize="12"
                fontWeight="700"
                fill={CHALK_PALETTE.green}
              >
                Mendarat bersamaan!
              </text>
            </g>
          ) : null}

          {/* Bola Besi (Kiri) */}
          <g transform={`translate(268, ${ballY})`} filter={filterUrl}>
            <circle
              cx="0"
              cy="0"
              r="14"
              fill="#1b202b"
              stroke={CHALK_PALETTE.white}
              strokeWidth="2.6"
            />
            <circle cx="-4" cy="-4" r="3" fill={CHALK_PALETTE.white} opacity="0.65" />
          </g>
          <text
            x="268"
            y="50"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="600"
            fill={CHALK_PALETTE.white}
          >
            Bola Besi
          </text>

          {/* Bulu Burung (Kanan) */}
          <g
            transform={`translate(${372 + featherSway}, ${featherY}) rotate(${featherSway * 0.7})`}
            filter={filterUrl}
          >
            <path
              d="M -16 4 Q -2 -12 18 -6 Q 10 8 -16 4 Z"
              fill="#1c1914"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <line
              x1="-18"
              y1="6"
              x2="14"
              y2="-5"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
          <text
            x="372"
            y="50"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="600"
            fill={CHALK_PALETTE.amber}
          >
            Bulu Burung
          </text>

          {/* Garis Kapur Hambatan Udara di Bawah Bulu Saat Jatuh di Udara Penuh */}
          {!isVacuum && featherY > START_Y + 12 && featherY < FLOOR_Y - 8 ? (
            <g>
              <ChalkArrow
                x1={372 + featherSway}
                y1={featherY + 34}
                x2={372 + featherSway}
                y2={featherY + 14}
                color={CHALK_PALETTE.blue}
                strokeWidth={2.2}
                filterUrl={filterUrl}
              />
              <text
                x="462"
                y={featherY + 24}
                fontSize="11.5"
                fontWeight="600"
                fill={CHALK_PALETTE.blue}
              >
                Ditahan udara!
              </text>
            </g>
          ) : null}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
