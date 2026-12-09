import { useEffect, useId, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkSvgFilterDefs } from '../../ui/ChalkboardSurface'

interface PendulumFairTestSpotFlawProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function PendulumFairTestSpotFlaw({
  step,
  callbacks,
  isSolved,
}: PendulumFairTestSpotFlawProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `bs-pendulum-chalk-${uid}`
  const filterUrl = `url(#${filterId})`

  const [pickedCard, setPickedCard] = useState<'left' | 'right' | null>(isSolved ? 'right' : null)
  const [rightBallRadius, setRightBallRadius] = useState<number>(isSolved ? 10 : 21)
  const [rightAngleDeg, setRightAngleDeg] = useState<number>(isSolved ? 25 : 56)
  const [isHighlightingFlaw, setIsHighlightingFlaw] = useState(false)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const runNormalizeAnimation = () => {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      setRightBallRadius(10)
      setRightAngleDeg(25)
      setIsHighlightingFlaw(false)
      return
    }

    setIsHighlightingFlaw(true)
    const startR = 21
    const endR = 10
    const startDeg = 56
    const endDeg = 25
    const duration = 760

    window.setTimeout(() => {
      const startTime = performance.now()
      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration)
        const eased = 1 - Math.pow(1 - t, 3)
        setRightBallRadius(startR + (endR - startR) * eased)
        setRightAngleDeg(startDeg + (endDeg - startDeg) * eased)
        if (t < 1) {
          rafRef.current = window.requestAnimationFrame(tick)
        } else {
          setRightBallRadius(endR)
          setRightAngleDeg(endDeg)
          setIsHighlightingFlaw(false)
          chalkSfx.snap()
          rafRef.current = null
        }
      }
      rafRef.current = window.requestAnimationFrame(tick)
    }, 320)
  }

  const handleSelect = (card: 'left' | 'right') => {
    chalkSfx.unlockAudio()
    setPickedCard(card)

    if (card === 'right') {
      chalkSfx.correct()
      if (rightBallRadius > 10.5 || rightAngleDeg > 26) {
        runNormalizeAnimation()
      }
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const wrongFb = step.feedback?.incorrect.left
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const isFixed = pickedCard === 'right' && rightBallRadius <= 10.5 && rightAngleDeg <= 26

  const renderPendulum = (
    pivotX: number,
    length: number,
    angleDeg: number,
    ballR: number,
    color: string,
    label: string,
    highlightError = false
  ) => {
    const pivotY = 26
    const rad = (angleDeg * Math.PI) / 180
    const bobX = pivotX + length * Math.sin(rad)
    const bobY = pivotY + length * Math.cos(rad)

    return (
      <g>
        {/* Garis acuan vertikal putus-putus */}
        <line
          x1={pivotX}
          y1={pivotY}
          x2={pivotX}
          y2={pivotY + length + 10}
          stroke={CHALK_PALETTE.guide}
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        {/* Busur sudut lepas */}
        <path
          d={`M ${pivotX} ${pivotY + 34} A 34 34 0 0 0 ${(pivotX + 34 * Math.sin(rad)).toFixed(1)} ${(pivotY + 34 * Math.cos(rad)).toFixed(1)}`}
          fill="none"
          stroke={highlightError ? CHALK_PALETTE.coral : CHALK_PALETTE.amber}
          strokeWidth={highlightError ? '2.4' : '1.5'}
        />
        <text
          x={pivotX + 26 * Math.sin(rad * 0.55) + 12}
          y={pivotY + 48}
          fontSize="10.5"
          fontWeight="700"
          fill={highlightError ? CHALK_PALETTE.coral : CHALK_PALETTE.amber}
          className="font-hud tabular-nums"
        >
          {Math.round(angleDeg)}°
        </text>
        {/* Tali bandul */}
        <line
          x1={pivotX}
          y1={pivotY}
          x2={bobX}
          y2={bobY}
          stroke={CHALK_PALETTE.white}
          strokeWidth="2.2"
          strokeLinecap="round"
          filter={filterUrl}
        />
        {/* Bola bandul */}
        <circle
          cx={bobX}
          cy={bobY}
          r={ballR}
          fill="#15171d"
          stroke={highlightError ? CHALK_PALETTE.coral : color}
          strokeWidth={highlightError ? '3' : '2.4'}
          filter={filterUrl}
        />
        <text
          x={pivotX}
          y="196"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill={CHALK_PALETTE.muted}
        >
          {label}
        </text>
      </g>
    )
  }

  return (
    <div className="space-y-3">
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <ChalkSvgFilterDefs id={filterId} />
      </svg>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {/* Kartu Kiri: Uji Adil */}
        <button
          type="button"
          onClick={() => handleSelect('left')}
          aria-label="Pilih Kartu Kiri: Percobaan A"
          className={`rounded-2xl border bg-[#0c0d10] p-4 text-left transition-transform active:scale-[0.99] cursor-pointer ${
            pickedCard === 'left'
              ? 'border-[#f6d878]/75'
              : 'border-[#242731] hover:border-[#4b5163]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
              Kartu Kiri · Rancangan A
            </span>
            <span className="font-hud text-[10px] text-[#6f7485]">Uji Panjang Tali</span>
          </div>

          <svg viewBox="0 0 296 208" className="h-auto w-full select-none">
            <line x1="22" y1="26" x2="274" y2="26" stroke={CHALK_PALETTE.white} strokeWidth="2.6" strokeLinecap="round" filter={filterUrl} />
            {renderPendulum(76, 82, 25, 10, CHALK_PALETTE.blue, 'Tali pendek')}
            {renderPendulum(174, 122, 25, 10, CHALK_PALETTE.blue, 'Tali panjang')}
          </svg>
        </button>

        {/* Kartu Kanan: Curang / Tidak Adil -> Menyusut & Disamakan Saat Diklik */}
        <button
          type="button"
          onClick={() => handleSelect('right')}
          aria-label="Pilih Kartu Kanan: Percobaan B"
          className={`rounded-2xl border bg-[#0c0d10] p-4 text-left transition-transform active:scale-[0.99] cursor-pointer ${
            pickedCard === 'right'
              ? 'border-[#7fd1a8]'
              : 'border-[#242731] hover:border-[#4b5163]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
              Kartu Kanan · Rancangan B
            </span>
            <span
              className={`font-hud text-[10px] ${
                isFixed ? 'text-[#7fd1a8]' : 'text-[#6f7485]'
              }`}
            >
              {isFixed ? 'Sekarang Adil!' : 'Uji Panjang Tali'}
            </span>
          </div>

          <svg viewBox="0 0 296 208" className="h-auto w-full select-none">
            <line x1="22" y1="26" x2="274" y2="26" stroke={CHALK_PALETTE.white} strokeWidth="2.6" strokeLinecap="round" filter={filterUrl} />
            {renderPendulum(68, 82, 25, 10, CHALK_PALETTE.blue, 'Tali pendek')}
            {renderPendulum(
              152,
              120,
              rightAngleDeg,
              rightBallRadius,
              isFixed ? CHALK_PALETTE.green : CHALK_PALETTE.coral,
              'Tali panjang',
              isHighlightingFlaw || (!isFixed && pickedCard === 'right')
            )}
          </svg>
        </button>
      </div>

      <p className="px-1 text-xs leading-relaxed text-[#9ea2b0] sm:text-sm">
        {isFixed
          ? 'Bola dan sudut lepas sudah disamakan. Sekarang hanya panjang talinya yang berbeda, jadi hasilnya adil.'
          : 'Bandingkan kedua rancangan di atas, lalu klik kartu percobaan yang tidak adil.'}
      </p>
    </div>
  )
}
