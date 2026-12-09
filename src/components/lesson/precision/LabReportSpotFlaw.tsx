import { useId, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkSvgFilterDefs } from '../../ui/ChalkboardSurface'

interface LabReportSpotFlawProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function LabReportSpotFlaw({ step, callbacks, isSolved }: LabReportSpotFlawProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `bs-lab-chalk-${uid}`
  const filterUrl = `url(#${filterId})`

  const [pickedCard, setPickedCard] = useState<'left' | 'right' | null>(isSolved ? 'right' : null)
  const isCaught = pickedCard === 'right'

  const handleSelect = (card: 'left' | 'right') => {
    chalkSfx.unlockAudio()
    setPickedCard(card)

    if (card === 'right') {
      chalkSfx.correct()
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

  // Mini micrometer showing 3.5 mm (bottom tick clearly visible) + 0.14 mm = 3.64 mm
  const renderMiniMicrometer = (highlightMissedHalf: boolean) => {
    const x0 = 32
    const pxPerMm = 34
    const datumY = 66
    const thimbleX = x0 + 3.64 * pxPerMm // ~155.8

    return (
      <g>
        {/* Sleeve */}
        <rect
          x="20"
          y="28"
          width="148"
          height="76"
          rx="5"
          fill="#141720"
          stroke={CHALK_PALETTE.white}
          strokeWidth="1.6"
          filter={filterUrl}
        />
        <line x1="26" y1={datumY} x2={thimbleX} y2={datumY} stroke={CHALK_PALETTE.white} strokeWidth="1.4" />

        {/* Top ticks 0..3 */}
        {[0, 1, 2, 3].map((n) => {
          const x = x0 + n * pxPerMm
          return (
            <g key={`mm-${n}`}>
              <line x1={x} y1={datumY} x2={x} y2={datumY - 16} stroke={CHALK_PALETTE.white} strokeWidth="1.6" />
              <text
                x={x}
                y={datumY - 21}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill={CHALK_PALETTE.white}
                className="font-hud tabular-nums"
              >
                {n}
              </text>
            </g>
          )
        })}

        {/* Bottom half ticks 0.5, 1.5, 2.5, 3.5 */}
        {[0.5, 1.5, 2.5, 3.5].map((h) => {
          const x = x0 + h * pxPerMm
          const isThreeHalf = h === 3.5
          return (
            <g key={`mh-${h}`}>
              {isThreeHalf && highlightMissedHalf ? (
                <circle
                  cx={x}
                  cy={datumY + 12}
                  r="11"
                  fill={CHALK_PALETTE.coral}
                  opacity="0.28"
                />
              ) : null}
              <line
                x1={x}
                y1={datumY}
                x2={x}
                y2={datumY + 15}
                stroke={
                  isThreeHalf
                    ? highlightMissedHalf
                      ? CHALK_PALETTE.coral
                      : CHALK_PALETTE.amber
                    : CHALK_PALETTE.guide
                }
                strokeWidth={isThreeHalf ? '2.4' : '1.3'}
              />
              {isThreeHalf ? (
                <text
                  x={x - 10}
                  y={datumY + 30}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill={highlightMissedHalf ? CHALK_PALETTE.coral : CHALK_PALETTE.amber}
                  className="font-hud tabular-nums"
                >
                  3,5
                </text>
              ) : null}
            </g>
          )
        })}

        {/* Thimble at 14 */}
        <path
          d={`M ${thimbleX} 24 L ${thimbleX + 12} 18 L 280 18 L 280 114 L ${thimbleX + 12} 114 L ${thimbleX} 108 Z`}
          fill="#191e2b"
          stroke={CHALK_PALETTE.blue}
          strokeWidth="1.8"
          filter={filterUrl}
        />
        <line x1={thimbleX} y1={datumY} x2={thimbleX + 25} y2={datumY} stroke={CHALK_PALETTE.amber} strokeWidth="2" />
        {[16, 15, 14, 13, 12].map((val, idx) => {
          const y = datumY + (idx - 2) * 14
          const isMid = val === 14
          return (
            <g key={`th-${val}`}>
              <line
                x1={thimbleX + 3}
                y1={y}
                x2={thimbleX + (isMid ? 22 : 14)}
                y2={y}
                stroke={isMid ? CHALK_PALETTE.amber : CHALK_PALETTE.white}
                strokeWidth={isMid ? '2.2' : '1.2'}
              />
              {isMid || val === 15 ? (
                <text
                  x={thimbleX + 30}
                  y={y + 3.5}
                  fontSize={isMid ? '11' : '9.5'}
                  fontWeight={isMid ? '700' : '500'}
                  fill={isMid ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                  className="font-hud tabular-nums"
                >
                  {val}
                </text>
              ) : null}
            </g>
          )
        })}
        <text x="242" y="69" textAnchor="middle" fontSize="9.5" fill={CHALK_PALETTE.muted} className="font-hud">
          +0,14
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
        {/* Kartu Kiri: Benar */}
        <button
          type="button"
          onClick={() => handleSelect('left')}
          aria-label="Pilih Kartu Kiri: Laporan Tim A"
          className={`rounded-2xl border bg-[#0c0d10] p-4 text-left transition-transform active:scale-[0.99] cursor-pointer ${
            pickedCard === 'left'
              ? 'border-[#f6d878]/75'
              : 'border-[#242731] hover:border-[#4b5163]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="font-hud text-[11px] font-semibold tracking-[0.12em] text-[#9ea2b0]">
              KARTU KIRI · TIM A
            </span>
            <span className="font-hud text-xs font-bold text-[#7fd1a8]">Laporan Rapi</span>
          </div>

          <svg viewBox="0 0 296 196" className="h-auto w-full select-none">
            {renderMiniMicrometer(false)}
            <rect
              x="16"
              y="124"
              width="264"
              height="62"
              rx="8"
              fill="#131620"
              stroke="#242731"
              strokeWidth="1.2"
            />
            <text x="26" y="144" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.white} className="font-hud tabular-nums">
              Tebal: 3,64 ± 0,005 mm
            </text>
            <text x="26" y="162" fontSize="10.5" fill={CHALK_PALETTE.muted} className="font-hud tabular-nums">
              Luas: 4,2 cm × 2,13 cm = 8,946
            </text>
            <text x="26" y="178" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.green} className="font-hud tabular-nums">
              Dilaporkan: 8,9 cm² (2 AP)
            </text>
          </svg>
        </button>

        {/* Kartu Kanan: Janggal (lewatkan 0,5 mm + salin 6 digit kalkulator) */}
        <button
          type="button"
          onClick={() => handleSelect('right')}
          aria-label="Pilih Kartu Kanan: Laporan Tim B"
          className={`rounded-2xl border bg-[#0c0d10] p-4 text-left transition-transform active:scale-[0.99] cursor-pointer ${
            isCaught
              ? 'border-[#7fd1a8]'
              : 'border-[#242731] hover:border-[#4b5163]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="font-hud text-[11px] font-semibold tracking-[0.12em] text-[#9ea2b0]">
              KARTU KANAN · TIM B
            </span>
            <span
              className={`font-hud text-xs font-bold ${
                isCaught ? 'text-[#7fd1a8]' : 'text-[#9ea2b0]'
              }`}
            >
              {isCaught ? '2 Kesalahan Ketahuan!' : 'Cek Laporan'}
            </span>
          </div>

          <svg viewBox="0 0 296 196" className="h-auto w-full select-none">
            {renderMiniMicrometer(isCaught)}
            <rect
              x="16"
              y="124"
              width="264"
              height="62"
              rx="8"
              fill={isCaught ? '#1c1418' : '#131620'}
              stroke={isCaught ? CHALK_PALETTE.coral : '#242731'}
              strokeWidth="1.2"
            />
            <text
              x="26"
              y="144"
              fontSize="11"
              fontWeight="700"
              fill={isCaught ? CHALK_PALETTE.coral : CHALK_PALETTE.white}
              className="font-hud tabular-nums"
            >
              Tebal: 3,14 ± 0,005 mm {isCaught ? '(lewat 0,5!)' : ''}
            </text>
            <text x="26" y="162" fontSize="10.5" fill={CHALK_PALETTE.muted} className="font-hud tabular-nums">
              Luas: 4,2 cm × 2,13 cm
            </text>
            <text
              x="26"
              y="178"
              fontSize="11"
              fontWeight="700"
              fill={isCaught ? CHALK_PALETTE.coral : CHALK_PALETTE.white}
              className="font-hud tabular-nums"
            >
              Dilaporkan: 8,94600 cm² {isCaught ? '(6 digit!)' : ''}
            </text>
          </svg>
        </button>
      </div>

      <p className="px-1 text-xs leading-relaxed text-[#9ea2b0] sm:text-sm">
        {isCaught
          ? 'Ketemu! Tim B lupa menambahkan garis 0,5 mm (seharusnya 3,64 mm) dan menyalin mentah 6 digit kalkulator (seharusnya 8,9 cm²).'
          : 'Perhatikan gambar skala mikrometer dan hasil luas di kedua kartu, lalu klik laporan yang janggal.'}
      </p>
    </div>
  )
}
