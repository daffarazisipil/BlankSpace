import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE, clientToSvgPoint } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

const ORIGIN_X = 320
const CELL = 42
const MIN_UNITS = -6
const MAX_UNITS = 6
const REF_Y = 86
const DRAG_Y = 196

interface VectorScaleDragSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function VectorScaleDragSandbox({
  step,
  callbacks,
  isSolved,
}: VectorScaleDragSandboxProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [units, setUnits] = useState<number>(1)
  const [isDragging, setIsDragging] = useState(false)
  const lastUnitRef = useRef<number>(1)

  const evaluateAnswer = (valueUnits: number) => {
    if (valueUnits === -4) {
      chalkSfx.correct()
      const correctFb = step.feedback?.correct
      callbacks.onSolved(
        correctFb
          ? { tone: 'correct', text: correctFb.text, audioUrl: correctFb.audioUrl }
          : undefined
      )
      return
    }

    chalkSfx.nudge()
    if (valueUnits === 4) {
      const fb = step.feedback?.incorrect.wrongDirection
      if (fb) callbacks.onFeedback({ tone: 'hint', text: fb.text, audioUrl: fb.audioUrl })
      return
    }

    if (valueUnits < 0) {
      const fb = step.feedback?.incorrect.wrongLength
      if (fb) callbacks.onFeedback({ tone: 'hint', text: fb.text, audioUrl: fb.audioUrl })
      return
    }

    const fb = step.feedback?.incorrect.wrongBoth
    if (fb) callbacks.onFeedback({ tone: 'hint', text: fb.text, audioUrl: fb.audioUrl })
  }

  const updateUnitsFromPointer = (clientX: number, clientY: number) => {
    const svgEl = svgRef.current
    if (!svgEl) return
    const pt = clientToSvgPoint(svgEl, clientX, clientY)
    const rawUnits = Math.round((pt.x - ORIGIN_X) / CELL)
    const clamped = Math.max(MIN_UNITS, Math.min(MAX_UNITS, rawUnits))

    if (clamped !== lastUnitRef.current) {
      lastUnitRef.current = clamped
      setUnits(clamped)
      if (clamped === -4) {
        chalkSfx.snap()
      } else {
        chalkSfx.tick()
      }
    }
  }

  const handlePointerDown = (event: ReactPointerEvent<SVGGElement>) => {
    event.stopPropagation()
    chalkSfx.unlockAudio()
    setIsDragging(true)
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Ignore synthetic event capture errors
    }
    updateUnitsFromPointer(event.clientX, event.clientY)
  }

  const handlePointerMove = (event: ReactPointerEvent<SVGGElement>) => {
    if (!isDragging) return
    event.stopPropagation()
    updateUnitsFromPointer(event.clientX, event.clientY)
  }

  const handlePointerUp = (event: ReactPointerEvent<SVGGElement>) => {
    if (!isDragging) return
    event.stopPropagation()
    setIsDragging(false)
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    } catch {
      // Ignore release capture errors
    }
    evaluateAnswer(lastUnitRef.current)
  }

  const tipX = ORIGIN_X + units * CELL
  const absUnits = Math.abs(units)
  const dirLabel = units === 0 ? 'diam (0)' : units > 0 ? 'ke kanan' : 'ke kiri'
  const speedValue = absUnits * 5
  const isTargetMatch = units === -4

  const gridCols = Array.from({ length: MAX_UNITS - MIN_UNITS + 1 }, (_, i) => MIN_UNITS + i)

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        isSolved
          ? 'Panjang 4 kotak ke kiri mewakili 20 ke kiri (dua kali lipat dari patokan 10 = 2 kotak).'
          : 'Seret titik ujung panah oranye di papan tulis ke kiri atau kanan, lalu lepaskan untuk mengecek.'
      }
      bottomSlot={
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#242731] bg-[#13151b] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm">
            <span className="text-[#9ea2b0]">
              Target:{' '}
              <strong className="font-semibold text-[#f4f3ef]">20 ke kiri</strong>
            </span>
            <span className="text-[#9ea2b0]">
              Panahmu:{' '}
              <strong
                className={`font-hud font-bold tabular-nums ${
                  isTargetMatch ? 'text-[#7fd1a8]' : 'text-[#f6d878]'
                }`}
              >
                {absUnits} kotak ({speedValue} {dirLabel})
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => evaluateAnswer(units)}
            className="inline-flex h-9 items-center rounded-lg border border-[#2f3443] bg-[#181b23] px-3.5 text-xs font-semibold text-[#f4f3ef] transition-transform active:scale-[0.98] hover:border-[#6ca6ff] cursor-pointer"
          >
            Cek Panahku
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          ref={svgRef}
          viewBox="0 0 640 272"
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label="Kanvas grid untuk menyeret panjang dan arah panah kecepatan"
        >
          {/* Grid Kapur Tipis Fungsional */}
          <g opacity="0.34">
            {gridCols.map((col) => {
              const x = ORIGIN_X + col * CELL
              const isOrigin = col === 0
              return (
                <line
                  key={`v-${col}`}
                  x1={x}
                  y1="30"
                  x2={x}
                  y2="244"
                  stroke={isOrigin ? CHALK_PALETTE.white : CHALK_PALETTE.guide}
                  strokeWidth={isOrigin ? '1.4' : '1'}
                  strokeDasharray={isOrigin ? '4 4' : undefined}
                />
              )
            })}
            {[44, 86, 128, 154, 196, 238].map((y) => (
              <line
                key={`h-${y}`}
                x1={ORIGIN_X + MIN_UNITS * CELL}
                y1={y}
                x2={ORIGIN_X + MAX_UNITS * CELL}
                y2={y}
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1"
              />
            ))}
          </g>

          {/* Label Patokan Atas (Terkunci) */}
          <text
            x={ORIGIN_X + MIN_UNITS * CELL}
            y="54"
            fontSize="12"
            fontWeight="600"
            fill={CHALK_PALETTE.muted}
          >
            Patokan (terkunci):
          </text>
          <ChalkArrow
            x1={ORIGIN_X}
            y1={REF_Y}
            x2={ORIGIN_X + 2 * CELL}
            y2={REF_Y}
            color={CHALK_PALETTE.white}
            strokeWidth={3.4}
            showOriginDot={true}
            label="10 ke kanan (2 kotak)"
            labelDx={34}
            labelDy={-16}
            filterUrl={filterUrl}
          />

          {/* Label Panah Interaktif Bawah */}
          <text
            x={ORIGIN_X + MIN_UNITS * CELL}
            y="164"
            fontSize="12"
            fontWeight="600"
            fill={CHALK_PALETTE.amber}
          >
            Targetmu: Kecepatan 20 ke kiri (seret titik ujung)
          </text>

          {/* Panah Interaktif */}
          <circle cx={ORIGIN_X} cy={DRAG_Y} r="4.5" fill={CHALK_PALETTE.white} />
          {units !== 0 ? (
            <ChalkArrow
              x1={ORIGIN_X}
              y1={DRAG_Y}
              x2={tipX}
              y2={DRAG_Y}
              color={isTargetMatch ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
              strokeWidth={3.8}
              filterUrl={filterUrl}
            />
          ) : null}

          {/* Label Panjang Kotak Dinamis di Bawah Panah */}
          <text
            x={(ORIGIN_X + tipX) / 2}
            y={DRAG_Y + 32}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="700"
            fill={isTargetMatch ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
            className="font-hud tabular-nums"
          >
            {absUnits === 0 ? '0 kotak' : `${absUnits} kotak ${dirLabel}`}
          </text>

          {/* Handle Seret Ramah Jari & Mouse */}
          <g
            role="slider"
            tabIndex={0}
            aria-label="Seret ujung panah kecepatan"
            aria-valuemin={MIN_UNITS}
            aria-valuemax={MAX_UNITS}
            aria-valuenow={units}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault()
                const next = Math.max(MIN_UNITS, units - 1)
                lastUnitRef.current = next
                setUnits(next)
                if (next === -4) chalkSfx.snap()
                else chalkSfx.tick()
                evaluateAnswer(next)
              } else if (e.key === 'ArrowRight') {
                e.preventDefault()
                const next = Math.min(MAX_UNITS, units + 1)
                lastUnitRef.current = next
                setUnits(next)
                if (next === -4) chalkSfx.snap()
                else chalkSfx.tick()
                evaluateAnswer(next)
              }
            }}
            className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}
          >
            <circle cx={tipX} cy={DRAG_Y} r="26" fill="transparent" />
            <circle
              cx={tipX}
              cy={DRAG_Y}
              r={isDragging ? 13 : 11}
              fill="#101115"
              stroke={isTargetMatch ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
              strokeWidth="2.8"
            />
            <circle
              cx={tipX}
              cy={DRAG_Y}
              r="3.5"
              fill={isTargetMatch ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
            />
          </g>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
