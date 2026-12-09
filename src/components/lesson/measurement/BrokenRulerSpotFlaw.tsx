import { useEffect, useId, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkSvgFilterDefs } from '../../ui/ChalkboardSurface'

interface BrokenRulerSpotFlawProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

// Skala penggaris: 0..8 cm pada viewBox lebar 296 (x = 24 + cm * 31)
const RULER_X0 = 24
const PX_PER_CM = 31

export function BrokenRulerSpotFlaw({
  step,
  callbacks,
  isSolved,
}: BrokenRulerSpotFlawProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `bs-ruler-chalk-${uid}`
  const filterUrl = `url(#${filterId})`

  const [pickedCard, setPickedCard] = useState<'left' | 'right' | null>(isSolved ? 'right' : null)
  const [rightStartCm, setRightStartCm] = useState<number>(isSolved ? 2 : 0)
  const [isBlinkingVoid, setIsBlinkingVoid] = useState<boolean>(false)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const runCorrectionAnimation = () => {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      setRightStartCm(2)
      setIsBlinkingVoid(false)
      return
    }

    setIsBlinkingVoid(true)
    const duration = 740

    window.setTimeout(() => {
      let startTime: number | null = null
      const tick = (now: number) => {
        if (startTime === null) startTime = now
        const t = Math.min(1, (now - startTime) / duration)
        const eased = 1 - Math.pow(1 - t, 3)
        setRightStartCm(eased * 2)
        if (t < 1) {
          rafRef.current = window.requestAnimationFrame(tick)
        } else {
          setRightStartCm(2)
          setIsBlinkingVoid(false)
          chalkSfx.snap()
          rafRef.current = null
        }
      }
      rafRef.current = window.requestAnimationFrame(tick)
    }, 340)
  }

  const handleSelect = (card: 'left' | 'right') => {
    chalkSfx.unlockAudio()
    setPickedCard(card)

    if (card === 'right') {
      chalkSfx.correct()
      if (rightStartCm < 1.95) {
        runCorrectionAnimation()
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

  const isFixed = pickedCard === 'right' && rightStartCm >= 1.95
  const rightMeasuredLen = 6.5 - rightStartCm

  const cmToX = (cm: number) => RULER_X0 + cm * PX_PER_CM

  const renderBrokenRulerAndBlock = (showVoidHighlight: boolean) => (
    <g>
      {/* Area kosong/patah 0 sampai 2 cm */}
      {showVoidHighlight ? (
        <rect
          x={cmToX(0)}
          y="78"
          width={cmToX(2) - cmToX(0)}
          height="52"
          rx="4"
          fill={CHALK_PALETTE.coral}
          opacity="0.22"
          className="animate-pulse"
        />
      ) : null}
      <text
        x={(cmToX(0) + cmToX(1.6)) / 2}
        y="112"
        textAnchor="middle"
        fontSize="9.5"
        fill={showVoidHighlight ? CHALK_PALETTE.coral : CHALK_PALETTE.guide}
        className="font-hud"
      >
        patah
      </text>

      {/* Balok Kayu diletakkan tepat dari 2 cm sampai 6,5 cm */}
      <rect
        x={cmToX(2)}
        y="62"
        width={cmToX(6.5) - cmToX(2)}
        height="34"
        rx="4"
        fill="#221912"
        stroke={CHALK_PALETTE.amber}
        strokeWidth="2.3"
        filter={filterUrl}
      />
      <text
        x={(cmToX(2) + cmToX(6.5)) / 2}
        y="83"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={CHALK_PALETTE.amber}
      >
        Balok Kayu
      </text>

      {/* Garis Proyeksi Vertikal di 2 cm dan 6,5 cm */}
      <line
        x1={cmToX(2)}
        y1="96"
        x2={cmToX(2)}
        y2="124"
        stroke={CHALK_PALETTE.blue}
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />
      <line
        x1={cmToX(6.5)}
        y1="96"
        x2={cmToX(6.5)}
        y2="124"
        stroke={CHALK_PALETTE.blue}
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />

      {/* Penggaris Patah mulai dari ~1,6 cm sampai 8 cm */}
      <path
        d={`M ${cmToX(1.65)} 104 L ${cmToX(8)} 104 L ${cmToX(8)} 136 L ${cmToX(1.55)} 136 L ${cmToX(1.8)} 125 L ${cmToX(1.5)} 115 Z`}
        fill="#141720"
        stroke={CHALK_PALETTE.white}
        strokeWidth="2"
        strokeLinejoin="round"
        filter={filterUrl}
      />

      {/* Garis Skala 2..7 cm dan 0,5 cm */}
      {[2, 3, 4, 5, 6, 7].map((n) => {
        const x = cmToX(n)
        return (
          <g key={`tk-${n}`}>
            <line x1={x} y1="104" x2={x} y2="116" stroke={CHALK_PALETTE.white} strokeWidth="1.6" />
            <text
              x={x}
              y="130"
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
      {[2.5, 3.5, 4.5, 5.5, 6.5, 7.5].map((n) => (
        <line
          key={`hf-${n}`}
          x1={cmToX(n)}
          y1="104"
          x2={cmToX(n)}
          y2="112"
          stroke={n === 6.5 ? CHALK_PALETTE.amber : CHALK_PALETTE.guide}
          strokeWidth={n === 6.5 ? '1.8' : '1.2'}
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
        {/* Kartu Kiri: Benar (6,5 - 2 = 4,5 cm) */}
        <button
          type="button"
          onClick={() => handleSelect('left')}
          aria-label="Pilih Kartu Kiri: Catatan 4,5 cm"
          className={`rounded-2xl border bg-[#0c0d10] p-4 text-left transition-transform active:scale-[0.99] cursor-pointer ${
            pickedCard === 'left'
              ? 'border-[#f6d878]/75'
              : 'border-[#242731] hover:border-[#4b5163]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
              Kartu Kiri · Orang A
            </span>
            <span className="font-hud text-xs font-bold text-[#7fd1a8] tabular-nums">
              6,5 - 2 = 4,5 cm
            </span>
          </div>

          <svg viewBox="0 0 296 178" className="h-auto w-full select-none">
            {renderBrokenRulerAndBlock(false)}
            {/* Rentang ukur tepat 2..6,5 */}
            <line
              x1={cmToX(2)}
              y1="44"
              x2={cmToX(6.5)}
              y2="44"
              stroke={CHALK_PALETTE.green}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <line x1={cmToX(2)} y1="38" x2={cmToX(2)} y2="50" stroke={CHALK_PALETTE.green} strokeWidth="2.2" />
            <line x1={cmToX(6.5)} y1="38" x2={cmToX(6.5)} y2="50" stroke={CHALK_PALETTE.green} strokeWidth="2.2" />
            <text
              x={(cmToX(2) + cmToX(6.5)) / 2}
              y="32"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={CHALK_PALETTE.green}
              className="font-hud tabular-nums"
            >
              4,5 cm
            </text>
            <text x="148" y="164" textAnchor="middle" fontSize="11" fill={CHALK_PALETTE.muted}>
              Menghitung selisih: ujung akhir (6,5) - awal (2)
            </text>
          </svg>
        </button>

        {/* Kartu Kanan: Jebakan Klasik (langsung tulis 6,5 cm -> mengoreksi diri ke 4,5 cm) */}
        <button
          type="button"
          onClick={() => handleSelect('right')}
          aria-label="Pilih Kartu Kanan: Catatan 6,5 cm"
          className={`rounded-2xl border bg-[#0c0d10] p-4 text-left transition-transform active:scale-[0.99] cursor-pointer ${
            pickedCard === 'right'
              ? 'border-[#7fd1a8]'
              : 'border-[#242731] hover:border-[#4b5163]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
              Kartu Kanan · Orang B
            </span>
            <span
              className={`font-hud text-xs font-bold tabular-nums ${
                isFixed ? 'text-[#7fd1a8]' : 'text-[#f2726f]'
              }`}
            >
              {isFixed ? 'Terkoreksi: 4,5 cm' : `Tercatat: ${rightMeasuredLen.toFixed(1).replace('.', ',')} cm`}
            </span>
          </div>

          <svg viewBox="0 0 296 178" className="h-auto w-full select-none">
            {renderBrokenRulerAndBlock(isBlinkingVoid || (!isFixed && pickedCard === 'right'))}
            {/* Garis ukur yang awalnya keliru dari 0..6,5, lalu bergeser ke 2..6,5 */}
            <line
              x1={cmToX(rightStartCm)}
              y1="44"
              x2={cmToX(6.5)}
              y2="44"
              stroke={isFixed ? CHALK_PALETTE.green : CHALK_PALETTE.coral}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <line
              x1={cmToX(rightStartCm)}
              y1="38"
              x2={cmToX(rightStartCm)}
              y2="50"
              stroke={isFixed ? CHALK_PALETTE.green : CHALK_PALETTE.coral}
              strokeWidth="2.2"
            />
            <line
              x1={cmToX(6.5)}
              y1="38"
              x2={cmToX(6.5)}
              y2="50"
              stroke={isFixed ? CHALK_PALETTE.green : CHALK_PALETTE.coral}
              strokeWidth="2.2"
            />
            {/* Lingkaran pada angka ujung kanan 6,5 sebelum dikoreksi */}
            {!isFixed ? (
              <circle
                cx={cmToX(6.5)}
                cy="112"
                r="11"
                fill="none"
                stroke={CHALK_PALETTE.coral}
                strokeWidth="1.8"
                strokeDasharray="3 3"
              />
            ) : null}
            <text
              x={(cmToX(rightStartCm) + cmToX(6.5)) / 2}
              y="32"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={isFixed ? CHALK_PALETTE.green : CHALK_PALETTE.coral}
              className="font-hud tabular-nums"
            >
              {rightMeasuredLen.toFixed(1).replace('.', ',')} cm
            </text>
            <text x="148" y="164" textAnchor="middle" fontSize="11" fill={CHALK_PALETTE.muted}>
              {isFixed
                ? 'Area kosong 0-2 cm dibuang -> panjang asli 4,5 cm'
                : 'Langsung melingkari angka 6,5 di ujung kanan'}
            </text>
          </svg>
        </button>
      </div>

      <p className="px-1 text-xs leading-relaxed text-[#9ea2b0] sm:text-sm">
        {isFixed
          ? 'Area kosong 0 sampai 2 cm tidak boleh ikut dihitung. Panjang asli balok adalah 4,5 cm.'
          : 'Bandingkan cara baca kedua penggaris patah di atas, lalu klik kartu yang keliru.'}
      </p>
    </div>
  )
}
