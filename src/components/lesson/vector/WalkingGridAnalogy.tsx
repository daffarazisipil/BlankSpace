import { useState } from 'react'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

const TOTAL_STEPS = 4
const START_X = 164
const START_Y = 234
const TILE = 56

const STEP_INSIGHTS: Record<number, string> = {
  1: 'Mulai berdiri di satu ubin pojok kiri bawah lantai keramik.',
  2: 'Kamu melangkah 4 ubin lurus ke kanan (capek kaki = 4 langkah).',
  3: 'Lalu belok 3 ubin ke atas (total capek kaki sekarang = 7 langkah).',
  4: 'Tali lurus dari start ke posisimu sekarang panjangnya tepat 5 langkah miring, bukan 7.',
}

export function WalkingGridAnalogy() {
  const [step, setStep] = useState(4)
  const [replayCount, setReplayCount] = useState(0)

  const midX = START_X + 4 * TILE
  const midY = START_Y
  const endX = midX
  const endY = START_Y - 3 * TILE

  const handlePrev = () => {
    setStep((prev) => Math.max(1, prev - 1))
  }

  const handleNext = () => {
    setStep((prev) => Math.min(TOTAL_STEPS, prev + 1))
  }

  const handleToggleAll = () => {
    setStep((prev) => (prev >= TOTAL_STEPS ? 1 : TOTAL_STEPS))
  }

  const handleReplay = () => {
    setReplayCount((prev) => prev + 1)
  }

  return (
    <ChalkboardEngine
      mode="sequential"
      triggerKey={`walk-${step}-${replayCount}`}
      insight={STEP_INSIGHTS[step]}
      sequential={{
        step,
        totalSteps: TOTAL_STEPS,
        onPrev: handlePrev,
        onNext: handleNext,
        onToggleAll: handleToggleAll,
        onReplay: handleReplay,
      }}
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 290"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Analogi berjalan 4 kotak ke kanan dan 3 kotak ke atas dengan jarak tali lurus 5"
        >
          {/* Lantai Keramik Kotak-Kotak Tipis */}
          <g opacity="0.34">
            {[0, 1, 2, 3, 4, 5].map((c) => {
              const x = START_X + c * TILE
              return (
                <line
                  key={`vx-${c}`}
                  x1={x}
                  y1={endY - TILE * 0.5}
                  x2={x}
                  y2={START_Y + 24}
                  stroke={CHALK_PALETTE.guide}
                  strokeWidth="1"
                />
              )
            })}
            {[0, 1, 2, 3].map((r) => {
              const y = START_Y - r * TILE
              return (
                <line
                  key={`hy-${r}`}
                  x1={START_X - 24}
                  y1={y}
                  x2={START_X + 5 * TILE}
                  y2={y}
                  stroke={CHALK_PALETTE.guide}
                  strokeWidth="1"
                />
              )
            })}
          </g>

          {/* Langkah 1: Titik Start */}
          <circle cx={START_X} cy={START_Y} r="5.5" fill={CHALK_PALETTE.white} />
          <text
            x={START_X - 8}
            y={START_Y + 24}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill={CHALK_PALETTE.white}
          >
            Start
          </text>

          {/* Langkah 2: 4 Langkah ke Kanan */}
          {step >= 2 ? (
            <ChalkArrow
              x1={START_X}
              y1={START_Y}
              x2={midX}
              y2={midY}
              color={CHALK_PALETTE.blue}
              strokeWidth={3.6}
              label="4 langkah ke kanan"
              labelDx={0}
              labelDy={24}
              filterUrl={filterUrl}
              animateDraw={step === 2 || replayCount > 0}
              delayMs={0}
              durationMs={640}
            />
          ) : null}

          {/* Langkah 3: Belok 3 Langkah ke Atas */}
          {step >= 3 ? (
            <g>
              {/* Siku-siku di pojok kanan bawah */}
              <path
                d={`M ${midX - 13} ${midY} L ${midX - 13} ${midY - 13} L ${midX} ${midY - 13}`}
                fill="none"
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.5"
              />
              <ChalkArrow
                x1={midX}
                y1={midY}
                x2={endX}
                y2={endY}
                color={CHALK_PALETTE.orange}
                strokeWidth={3.6}
                label="3 langkah ke atas"
                labelDx={70}
                labelDy={4}
                filterUrl={filterUrl}
                animateDraw={step === 3 || replayCount > 0}
                delayMs={step === 3 ? 0 : 620}
                durationMs={580}
              />
              {/* Karakter / Posisi Akhir Kaki */}
              <circle
                cx={endX}
                cy={endY}
                r="6"
                fill="#101115"
                stroke={CHALK_PALETTE.orange}
                strokeWidth="2.4"
              />
              <text
                x={endX + 46}
                y={endY - 8}
                fontSize="12"
                fontWeight="700"
                fill={CHALK_PALETTE.orange}
              >
                Posisi sekarang
              </text>
            </g>
          ) : null}

          {/* Langkah 4: Tali Lurus Miring = 5 */}
          {step >= 4 ? (
            <ChalkArrow
              x1={START_X}
              y1={START_Y}
              x2={endX}
              y2={endY}
              color={CHALK_PALETTE.coral}
              strokeWidth={4}
              label="Tali lurus = 5"
              labelDx={-52}
              labelDy={-14}
              filterUrl={filterUrl}
              animateDraw={true}
              delayMs={replayCount > 0 ? 1180 : 40}
              durationMs={760}
            />
          ) : null}

          {/* Ringkasan Angka di Pojok Kiri Atas Papan */}
          <g className="font-hud tabular-nums">
            <text x="36" y="42" fontSize="11.5" fill={CHALK_PALETTE.muted}>
              Total capek kaki: {step === 1 ? 0 : step === 2 ? 4 : 7} langkah
            </text>
            {step >= 4 ? (
              <text x="36" y="64" fontSize="12" fontWeight="700" fill={CHALK_PALETTE.coral}>
                Jarak tali lurus: 5 langkah
              </text>
            ) : null}
          </g>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
