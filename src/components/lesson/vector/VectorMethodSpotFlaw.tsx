import { useEffect, useId, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkSvgFilterDefs } from '../../ui/ChalkboardSurface'
import { ChalkArrow } from '../ChalkboardEngine'

const CELL = 26
const ORIGIN_X = 72
const ORIGIN_Y = 178

interface VectorMethodSpotFlawProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function VectorMethodSpotFlaw({
  step,
  callbacks,
  isSolved,
}: VectorMethodSpotFlawProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `bs-spot-chalk-${uid}`
  const filterUrl = `url(#${filterId})`

  const [pickedCard, setPickedCard] = useState<'left' | 'right' | null>(isSolved ? 'right' : null)
  const [rightBUnits, setRightBUnits] = useState<number>(isSolved ? 2 : 5)
  const [isShrinking, setIsShrinking] = useState(false)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  const runShrinkAnimation = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      setRightBUnits(2)
      setIsShrinking(false)
      return
    }

    setIsShrinking(true)
    const startVal = 5
    const endVal = 2
    const duration = 760
    const startTime = performance.now()

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration)
      // Ease-out cubic lembut
      const eased = 1 - Math.pow(1 - t, 3)
      setRightBUnits(startVal + (endVal - startVal) * eased)
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        setRightBUnits(2)
        setIsShrinking(false)
        chalkSfx.snap()
        rafRef.current = null
      }
    }

    // Beri jeda kedip singkat 240ms agar mata melihat panah B yang kepanjangan sebelum menyusut
    window.setTimeout(() => {
      rafRef.current = window.requestAnimationFrame(tick)
    }, 240)
  }

  const handleSelectCard = (card: 'left' | 'right') => {
    chalkSfx.unlockAudio()
    setPickedCard(card)

    if (card === 'right') {
      chalkSfx.correct()
      if (rightBUnits > 2.05) {
        runShrinkAnimation()
      }
      const correctFb = step.feedback?.correct
      callbacks.onSolved(
        correctFb
          ? { tone: 'correct', text: correctFb.text, audioUrl: correctFb.audioUrl }
          : undefined
      )
      return
    }

    chalkSfx.nudge()
    const wrongFb = step.feedback?.incorrect.left
    if (wrongFb) {
      callbacks.onFeedback({
        tone: 'hint',
        text: wrongFb.text,
        audioUrl: wrongFb.audioUrl,
      })
    }
  }

  const isFixed = pickedCard === 'right' && rightBUnits <= 2.05
  const rightTipX = ORIGIN_X + 2 * CELL
  const rightTipY = ORIGIN_Y - rightBUnits * CELL

  const renderGrid = () => (
    <g opacity="0.32">
      {[0, 1, 2, 3, 4, 5].map((c) => (
        <line
          key={`gc-${c}`}
          x1={ORIGIN_X + c * CELL}
          y1={ORIGIN_Y - 5.5 * CELL}
          x2={ORIGIN_X + c * CELL}
          y2={ORIGIN_Y + 0.5 * CELL}
          stroke={CHALK_PALETTE.guide}
          strokeWidth="1"
        />
      ))}
      {[0, 1, 2, 3, 4, 5].map((r) => (
        <line
          key={`gr-${r}`}
          x1={ORIGIN_X - 0.5 * CELL}
          y1={ORIGIN_Y - r * CELL}
          x2={ORIGIN_X + 5.2 * CELL}
          y2={ORIGIN_Y - r * CELL}
          stroke={CHALK_PALETTE.guide}
          strokeWidth="1"
        />
      ))}
    </g>
  )

  return (
    <div className="space-y-3">
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <ChalkSvgFilterDefs id={filterId} />
      </svg>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {/* Kartu Kiri: Cara Sambung (Benar) */}
        <button
          type="button"
          onClick={() => handleSelectCard('left')}
          aria-label="Pilih Kartu Kiri: Cara Sambung"
          className={`group rounded-2xl border bg-[#0c0d10] p-4 text-left transition-transform active:scale-[0.99] cursor-pointer ${
            pickedCard === 'left'
              ? 'border-[#f6d878]/75'
              : 'border-[#242731] hover:border-[#4b5163]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
              Kartu Kiri · Cara Sambung
            </span>
            <span className="font-hud text-[10px] text-[#6f7485]">A (2) + B (2)</span>
          </div>

          <svg viewBox="0 0 260 210" className="h-auto w-full select-none">
            {renderGrid()}
            {/* Panah A: 2 kotak ke kanan */}
            <ChalkArrow
              x1={ORIGIN_X}
              y1={ORIGIN_Y}
              x2={ORIGIN_X + 2 * CELL}
              y2={ORIGIN_Y}
              color={CHALK_PALETTE.blue}
              strokeWidth={3.2}
              showOriginDot={true}
              label="A (2)"
              labelDx={0}
              labelDy={18}
              filterUrl={filterUrl}
            />
            {/* Panah B: disambung 2 kotak ke atas dari ujung A */}
            <ChalkArrow
              x1={ORIGIN_X + 2 * CELL}
              y1={ORIGIN_Y}
              x2={ORIGIN_X + 2 * CELL}
              y2={ORIGIN_Y - 2 * CELL}
              color={CHALK_PALETTE.amber}
              strokeWidth={3.2}
              label="B (2)"
              labelDx={26}
              labelDy={4}
              filterUrl={filterUrl}
            />
            {/* Resultan miring 45° */}
            <ChalkArrow
              x1={ORIGIN_X}
              y1={ORIGIN_Y}
              x2={ORIGIN_X + 2 * CELL}
              y2={ORIGIN_Y - 2 * CELL}
              color={CHALK_PALETTE.coral}
              strokeWidth={3.5}
              label="Hasil"
              labelDx={-22}
              labelDy={-10}
              filterUrl={filterUrl}
            />
          </svg>
        </button>

        {/* Kartu Kanan: Cara Pangkal Sama (Sengaja Salah -> Menyusut Halus Saat Diklik) */}
        <button
          type="button"
          onClick={() => handleSelectCard('right')}
          aria-label="Pilih Kartu Kanan: Cara Pangkal Sama"
          className={`group rounded-2xl border bg-[#0c0d10] p-4 text-left transition-transform active:scale-[0.99] cursor-pointer ${
            pickedCard === 'right'
              ? 'border-[#7fd1a8]'
              : 'border-[#242731] hover:border-[#4b5163]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
              Kartu Kanan · Cara Pangkal Sama
            </span>
            <span
              className={`font-hud text-[10px] tabular-nums ${
                isFixed ? 'text-[#7fd1a8]' : 'text-[#6f7485]'
              }`}
            >
              {isFixed ? 'Sudah Cocok!' : 'A (2) + B (?)'}
            </span>
          </div>

          <svg viewBox="0 0 260 210" className="h-auto w-full select-none">
            {renderGrid()}
            {/* Garis bantu sejajar abu-abu putus-putus */}
            <line
              x1={ORIGIN_X + 2 * CELL}
              y1={ORIGIN_Y}
              x2={rightTipX}
              y2={rightTipY}
              stroke={CHALK_PALETTE.guide}
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />
            <line
              x1={ORIGIN_X}
              y1={rightTipY}
              x2={rightTipX}
              y2={rightTipY}
              stroke={CHALK_PALETTE.guide}
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />

            {/* Panah A: 2 kotak ke kanan */}
            <ChalkArrow
              x1={ORIGIN_X}
              y1={ORIGIN_Y}
              x2={ORIGIN_X + 2 * CELL}
              y2={ORIGIN_Y}
              color={CHALK_PALETTE.blue}
              strokeWidth={3.2}
              showOriginDot={true}
              label="A (2)"
              labelDx={0}
              labelDy={18}
              filterUrl={filterUrl}
            />

            {/* Panah B: awalnya 5 kotak (salah), menyusut halus ke 2 kotak saat diklik */}
            <g className={isShrinking ? 'opacity-95' : undefined}>
              <ChalkArrow
                x1={ORIGIN_X}
                y1={ORIGIN_Y}
                x2={ORIGIN_X}
                y2={rightTipY}
                color={isFixed ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                strokeWidth={3.4}
                label={`B (${rightBUnits.toFixed(0)})`}
                labelDx={-28}
                labelDy={4}
                filterUrl={filterUrl}
              />
            </g>

            {/* Diagonal Resultan ikut menyusut hingga identik 45° dengan Kartu Kiri */}
            <ChalkArrow
              x1={ORIGIN_X}
              y1={ORIGIN_Y}
              x2={rightTipX}
              y2={rightTipY}
              color={CHALK_PALETTE.coral}
              strokeWidth={3.5}
              label="Hasil"
              labelDx={26}
              labelDy={-4}
              filterUrl={filterUrl}
            />
          </svg>
        </button>
      </div>

      <p className="px-1 text-xs leading-relaxed text-[#9ea2b0] sm:text-sm">
        {isFixed
          ? 'Begitu panjang panah B dibenarkan menjadi 2 kotak, arah dan panjang hasilnya identik 100%.'
          : 'Klik salah satu papan di atas yang menurutmu melanggar aturan panjang panah.'}
      </p>
    </div>
  )
}
