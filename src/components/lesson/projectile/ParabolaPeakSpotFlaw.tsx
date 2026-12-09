import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface ParabolaPeakSpotFlawProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type CardPick = 'honest' | 'flawed'

const CLIMB_DURATION_MS = 1750

export function ParabolaPeakSpotFlaw({ step, callbacks, isSolved }: ParabolaPeakSpotFlawProps) {
  const [picked, setPicked] = useState<CardPick | null>(isSolved ? 'flawed' : null)
  // progress: 0 (kiri bawah) -> 1 (tepat freeze di titik puncak)
  const [climbProgress, setClimbProgress] = useState<number>(0)
  const [isFrozen, setIsFrozen] = useState<boolean>(false)
  const [replayCount, setReplayCount] = useState<number>(0)

  const rafRef = useRef<number | null>(null)
  const showSolved = isSolved || picked === 'flawed'

  useEffect(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    const t0 = performance.now()
    const tick = (now: number) => {
      const linear = Math.min(1, (now - t0) / CLIMB_DURATION_MS)
      // Slow-motion cubic ease-out menjelang puncak agar terasa melambat lalu freeze!
      const eased = 1 - Math.pow(1 - linear, 3)
      setClimbProgress(eased)
      if (linear < 1) {
        setIsFrozen(false)
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        setClimbProgress(1)
        setIsFrozen(true)
      }
    }
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [replayCount])

  const handleReplay = () => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setClimbProgress(0)
    setIsFrozen(false)
    setReplayCount((c) => c + 1)
  }

  const handlePick = (card: CardPick) => {
    chalkSfx.unlockAudio()
    setPicked(card)
    if (card === 'flawed') {
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }
    chalkSfx.nudge()
    const fb = step.feedback?.incorrect.honest
    if (fb) {
      callbacks.onFeedback({ tone: 'hint', text: fb.text, audioUrl: fb.audioUrl })
    }
  }

  // Parabola kiri -> puncak -> kanan: P0=(48,122), P1=(168,-12), P2=(288,122)
  // Puncak tepat di u = 0.5 -> (168, 55)
  const u = climbProgress * 0.5
  const ballX = (1 - u) * (1 - u) * 48 + 2 * (1 - u) * u * 168 + u * u * 288
  const ballY = (1 - u) * (1 - u) * 122 + 2 * (1 - u) * u * -12 + u * u * 122
  // Panah vy menyusut halus dari 38px ke 0 tepat saat tiba di puncak
  const vyLen = (1 - climbProgress) * 38

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 5 · CARI YANG JANGGAL — TITIK PUNCAK PARABOLA
        </p>
      }
      insight={
        showSolved
          ? 'Di puncak parabola hanya vᵧ yang nol! Kecepatan mendatar vₓ = 15 m/s masih melaju penuh ke kanan.'
          : 'Amati bola melambat lalu freeze tepat di puncak lintasan parabola. Kartu mana yang jatuh ke jebakan?'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handlePick('honest')}
            className={`rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
              picked === 'honest'
                ? 'border-[#f2726f] bg-[#f2726f]/12 text-[#f2726f]'
                : 'border-[#2c3140] bg-[#151822] text-[#f4f3ef] hover:border-[#6ca6ff]/60'
            }`}
          >
            Kartu Kiri Janggal
          </button>
          <button
            type="button"
            onClick={() => handlePick('flawed')}
            className={`rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
              showSolved
                ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                : 'border-[#2c3140] bg-[#151822] text-[#f4f3ef] hover:border-[#6ca6ff]/60'
            }`}
          >
            Kartu Kanan Janggal
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="space-y-4">
          {/* Slow-Motion -> Freeze di Titik Puncak Parabola */}
          <div className="mx-auto max-w-md space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 font-hud text-[10.5px] font-bold tracking-wide uppercase transition-colors ${
                  isFrozen
                    ? 'border-[#f6d878]/70 bg-[#f6d878]/15 text-[#f6d878]'
                    : 'border-[#6ca6ff]/50 bg-[#6ca6ff]/10 text-[#6ca6ff]'
                }`}
              >
                {isFrozen ? '⏸ FREEZE DI PUNCAK' : '▶ SLOW-MOTION KE PUNCAK...'}
              </span>
              <button
                type="button"
                onClick={handleReplay}
                className="rounded-lg border border-[#2c3140] bg-[#151822] px-2.5 py-1 text-[11px] font-bold text-[#d8dae2] transition-colors hover:border-[#f6d878]/60 hover:text-[#f6d878]"
              >
                ↺ Putar Ulang
              </button>
            </div>

            <svg
              viewBox="0 0 360 138"
              className="h-auto w-full"
              role="img"
              aria-label="Animasi bola meluncur menuju titik puncak parabola lalu freeze dengan v y menyusut jadi nol, v x tetap 15 meter per detik ke kanan, dan panah gravitasi tetap ke bawah"
            >
              <g filter={filterUrl}>
                {/* Lengkungan parabola penuh */}
                <path
                  d="M 48 122 Q 168 -12 288 122"
                  fill="none"
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                />
                {/* Bola aktif bergerak -> freeze di puncak (168, 55) */}
                <circle
                  cx={ballX}
                  cy={ballY}
                  r="10.5"
                  fill="#151822"
                  stroke={isFrozen ? CHALK_PALETTE.amber : CHALK_PALETTE.blue}
                  strokeWidth="2.4"
                />
              </g>

              {/* Panah vy menyusut halus menjadi 0 saat mencapai puncak */}
              {vyLen > 2 ? (
                <ChalkArrow
                  x1={ballX}
                  y1={ballY - 12}
                  x2={ballX}
                  y2={ballY - 12 - vyLen}
                  color={CHALK_PALETTE.blue}
                  strokeWidth={2.6}
                  filterUrl={filterUrl}
                />
              ) : null}

              {/* Panah vx ke kanan SELALU PENUH SOLID */}
              <ChalkArrow
                x1={ballX + 13}
                y1={ballY}
                x2={ballX + 86}
                y2={ballY}
                color={CHALK_PALETTE.amber}
                strokeWidth={3.2}
                filterUrl={filterUrl}
              />

              {/* Panah gravitasi ke bawah (berdenyut halus saat freeze) */}
              <g className={isFrozen ? 'animate-pulse' : undefined}>
                <ChalkArrow
                  x1={ballX}
                  y1={ballY + 13}
                  x2={ballX}
                  y2={Math.min(130, ballY + 60)}
                  color={CHALK_PALETTE.coral}
                  strokeWidth={3}
                  filterUrl={filterUrl}
                />
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="168" y="20" textAnchor="middle" fill={isFrozen ? CHALK_PALETTE.amber : CHALK_PALETTE.white} fontSize="10.2" fontWeight="700">
                  {isFrozen ? 'TITIK PUNCAK PARABOLA (vᵧ = 0)' : 'MENDEKATI PUNCAK...'}
                </text>
                <text x={ballX + 52} y={ballY - 10} textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="10.2" fontWeight="700">
                  vₓ = 15 m/s
                </text>
                <text x={ballX + 14} y={Math.min(126, ballY + 46)} textAnchor="start" fill={CHALK_PALETTE.coral} fontSize="10" fontWeight="700">
                  g = −10 m/s²
                </text>
              </g>
            </svg>
          </div>

          {/* Dua Kartu Pilihan */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Kartu Kiri (Jujur) */}
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                showSolved ? 'border-[#7fd1a8]/70 bg-[#12141a]' : 'border-[#2c3140] bg-[#12141a]'
              }`}
            >
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#f4f3ef] uppercase">
                Kartu Kiri
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                Di titik puncak parabola, hanya kecepatan vertikalnya yang nol (<MathFormula latex="v_y = 0" />).
                Kecepatan mendatarnya masih melaju penuh (<MathFormula latex="v_x = 15\text{ m/s}" />), sehingga
                kecepatan total bola <strong>bukan nol</strong> melainkan{' '}
                <MathFormula latex="15\text{ m/s}" /> ke kanan, dan percepatan gravitasi tetap{' '}
                <MathFormula latex="-10\text{ m/s}^2" /> ke bawah.
              </p>
            </div>

            {/* Kartu Kanan (Janggal) */}
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                showSolved
                  ? 'border-[#f2726f] bg-[#f2726f]/[0.07]'
                  : 'border-[#2c3140] bg-[#12141a]'
              }`}
            >
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#f4f3ef] uppercase">
                Kartu Kanan {showSolved ? '· Janggal ✗' : ''}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                &ldquo;Sama seperti lempar lurus ke atas, di titik puncak parabola bola berhenti total sehingga
                kecepatan totalnya nol (<MathFormula latex="v = 0" />).&rdquo;
              </p>
              {showSolved ? (
                <p className="mt-2.5 text-xs font-semibold text-[#f2726f]">
                  Keliru! Kalau kecepatan total di puncak jadi nol, bola bakal jatuh lurus tegak ke bawah
                  seperti batu—bukan melengkung mulus ke kanan!
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
