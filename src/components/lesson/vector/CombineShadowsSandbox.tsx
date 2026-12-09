import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

const OX = 286
const OY = 236
const UNIT = 38

interface CombineShadowsSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function CombineShadowsSandbox({
  step,
  callbacks,
  isSolved,
}: CombineShadowsSandboxProps) {
  const [phase, setPhase] = useState<0 | 1 | 2>(isSolved ? 2 : 0)

  const p1x = OX + 5 * UNIT
  const p1y = OY - 2 * UNIT
  const p2x = OX - 2 * UNIT
  const p2y = OY - 2 * UNIT

  const sumX = OX + 3 * UNIT
  const sumY = OY - 4 * UNIT

  const handleCombineShadows = () => {
    chalkSfx.chalkStroke({ fromGesture: true })
    setPhase(1)
  }

  const handleDrawFinal = () => {
    chalkSfx.correct()
    setPhase(2)
    const fb = step.feedback?.correct
    callbacks.onSolved(
      fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
    )
  }

  const handleReset = () => {
    chalkSfx.tick()
    setPhase(0)
  }

  const insightText =
    phase === 0
      ? 'Klik tombol 1 untuk menggabungkan semua bayangan lantai (+5 dan -2) serta dinding (+2 dan +2).'
      : phase === 1
        ? 'Panah miring lama memudar, menyisakan 3 ke kanan dan 4 ke atas (tegak lurus!). Sekarang klik tombol 2.'
        : 'Karena tinggal 3 ke kanan dan 4 ke atas, hasilnya langsung ketemu lewat segitiga siku-siku = 5.'

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`combine-${phase}`}
      insight={insightText}
      bottomSlot={
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#242731] bg-[#13151b] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCombineShadows}
              disabled={phase >= 1}
              className={`inline-flex min-h-10 items-center rounded-lg px-3.5 text-xs font-bold transition-transform active:scale-[0.98] sm:text-sm ${
                phase === 0
                  ? 'bg-[#f4f3ef] text-[#101115] cursor-pointer hover:opacity-90'
                  : 'border border-[#325949] bg-[#11211b] text-[#7fd1a8] cursor-default'
              }`}
            >
              1. Gabungkan Bayangan Lantai &amp; Dinding
            </button>

            <button
              type="button"
              onClick={handleDrawFinal}
              disabled={phase < 1 || phase >= 2}
              className={`inline-flex min-h-10 items-center rounded-lg px-3.5 text-xs font-bold transition-transform active:scale-[0.98] sm:text-sm ${
                phase === 1
                  ? 'bg-[#f4f3ef] text-[#101115] cursor-pointer hover:opacity-90'
                  : phase === 2
                    ? 'border border-[#325949] bg-[#11211b] text-[#7fd1a8] cursor-default'
                    : 'border border-[#242731] bg-[#15171d] text-[#6f7485] cursor-not-allowed'
              }`}
            >
              2. Tarik Garis Akhir
            </button>
          </div>

          {phase > 0 ? (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#2a2e3a] px-2.5 text-xs font-medium text-[#9ea2b0] hover:border-[#4b5163] hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ulangi</span>
            </button>
          ) : null}
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 294"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Menggabungkan bayangan lantai dan dinding dari dua panah miring"
        >
          {/* Sumbu Dasar Halus */}
          <line
            x1="120"
            y1={OY}
            x2="540"
            y2={OY}
            stroke={CHALK_PALETTE.guide}
            strokeWidth="1.2"
            strokeDasharray="4 5"
          />
          <line
            x1={OX}
            y1="38"
            x2={OX}
            y2={OY + 24}
            stroke={CHALK_PALETTE.guide}
            strokeWidth="1.2"
            strokeDasharray="4 5"
          />

          {/* Dua Panah Miring Asli (Memudar saat phase >= 1) */}
          <g style={{ opacity: phase === 0 ? 1 : 0.2, transition: 'opacity 380ms ease' }}>
            {/* Panah 1: (+5, +2) */}
            <line
              x1={p1x}
              y1={p1y}
              x2={p1x}
              y2={OY}
              stroke={CHALK_PALETTE.blue}
              strokeWidth="1.3"
              strokeDasharray="4 4"
            />
            <ChalkArrow
              x1={OX}
              y1={OY}
              x2={p1x}
              y2={p1y}
              color={CHALK_PALETTE.blue}
              strokeWidth={3.2}
              label="Panah 1 (+5, +2)"
              labelDx={28}
              labelDy={-14}
              filterUrl={filterUrl}
            />

            {/* Panah 2: (-2, +2) */}
            <line
              x1={p2x}
              y1={p2y}
              x2={p2x}
              y2={OY}
              stroke={CHALK_PALETTE.lavender}
              strokeWidth="1.3"
              strokeDasharray="4 4"
            />
            <ChalkArrow
              x1={OX}
              y1={OY}
              x2={p2x}
              y2={p2y}
              color={CHALK_PALETTE.lavender}
              strokeWidth={3.2}
              label="Panah 2 (-2, +2)"
              labelDx={-34}
              labelDy={-14}
              filterUrl={filterUrl}
            />
          </g>

          {/* Kotak di Pangkal */}
          <rect
            x={OX - 13}
            y={OY - 13}
            width="26"
            height="26"
            rx="3"
            fill="#15171d"
            stroke={CHALK_PALETTE.white}
            strokeWidth="2"
            filter={filterUrl}
          />

          {/* Tahap 1: Bayangan Lantai (+3) & Bayangan Dinding (+4) */}
          {phase >= 1 ? (
            <g>
              <ChalkArrow
                x1={OX}
                y1={OY}
                x2={sumX}
                y2={OY}
                color={CHALK_PALETTE.blue}
                strokeWidth={3.8}
                label="Lantai = 5 - 2 = 3"
                labelDx={16}
                labelDy={26}
                filterUrl={filterUrl}
                animateDraw={phase === 1}
                delayMs={20}
                durationMs={560}
              />
              <ChalkArrow
                x1={OX}
                y1={OY}
                x2={OX}
                y2={sumY}
                color={CHALK_PALETTE.green}
                strokeWidth={3.8}
                label="Dinding = 2 + 2 = 4"
                labelDx={-82}
                labelDy={4}
                filterUrl={filterUrl}
                animateDraw={phase === 1}
                delayMs={240}
                durationMs={560}
              />
            </g>
          ) : null}

          {/* Tahap 2: Segitiga Siku-Siku + Hasil Akhir = 5 */}
          {phase >= 2 ? (
            <g>
              {/* Garis bantu segitiga siku-siku */}
              <line
                x1={sumX}
                y1={OY}
                x2={sumX}
                y2={sumY}
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
              <line
                x1={OX}
                y1={sumY}
                x2={sumX}
                y2={sumY}
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
              {/* Siku-siku di kanan bawah */}
              <path
                d={`M ${sumX - 13} ${OY} L ${sumX - 13} ${OY - 13} L ${sumX} ${OY - 13}`}
                fill="none"
                stroke={CHALK_PALETTE.amber}
                strokeWidth="1.6"
              />
              <ChalkArrow
                x1={OX}
                y1={OY}
                x2={sumX}
                y2={sumY}
                color={CHALK_PALETTE.coral}
                strokeWidth={4.2}
                label="Hasil Akhir = 5"
                labelDx={56}
                labelDy={-4}
                filterUrl={filterUrl}
                animateDraw={true}
                delayMs={40}
                durationMs={760}
              />
            </g>
          ) : null}

          {/* Ringkasan Hitungan Cepat di Kiri Atas */}
          <g className="font-hud tabular-nums">
            <text x="28" y="38" fontSize="11.5" fill={CHALK_PALETTE.blue}>
              Lantai: (+5) + (-2) = {phase >= 1 ? '+3 kanan' : '?'}
            </text>
            <text x="28" y="58" fontSize="11.5" fill={CHALK_PALETTE.green}>
              Dinding: (+2) + (+2) = {phase >= 1 ? '+4 atas' : '?'}
            </text>
            {phase >= 2 ? (
              <text x="28" y="78" fontSize="12" fontWeight="700" fill={CHALK_PALETTE.coral}>
                Segitiga 3 &amp; 4 -&gt; Hasil = 5
              </text>
            ) : null}
          </g>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
