import { useState } from 'react'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

const TOTAL_STEPS = 3
const OX = 210
const UNIT = 56

const STEP_INSIGHTS: Record<number, string> = {
  1: 'Bayangan Panah 1 menarik kotak ke kanan sejauh 5 satuan (+5).',
  2: 'Bayangan Panah 2 menarik balik ke kiri sejauh 2 satuan (-2), arahnya berlawanan.',
  3: 'Dua satuan saling menghabisi di tengah jalan, jadi sisa tarikan ke kanannya tinggal 3.',
}

export function OppositeFloorFallback() {
  const [step, setStep] = useState(3)
  const [replayCount, setReplayCount] = useState(0)

  return (
    <ChalkboardEngine
      mode="sequential"
      triggerKey={`opp-floor-${step}-${replayCount}`}
      insight={STEP_INSIGHTS[step]}
      sequential={{
        step,
        totalSteps: TOTAL_STEPS,
        onPrev: () => {
          setStep((prev) => Math.max(1, prev - 1))
        },
        onNext: () => {
          setStep((prev) => Math.min(TOTAL_STEPS, prev + 1))
        },
        onToggleAll: () => {
          setStep((prev) => (prev >= TOTAL_STEPS ? 1 : TOTAL_STEPS))
        },
        onReplay: () => {
          setReplayCount((prev) => prev + 1)
        },
      }}
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 240"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Penjelasan visual +5 ke kanan dikurangi 2 ke kiri menghasilkan sisa 3 ke kanan"
        >
          {/* Garis Bilangan Lantai */}
          <line
            x1="76"
            y1="142"
            x2="564"
            y2="142"
            stroke={CHALK_PALETTE.guide}
            strokeWidth="1.4"
          />
          {[-2, -1, 0, 1, 2, 3, 4, 5].map((n) => {
            const x = OX + n * UNIT
            return (
              <g key={n}>
                <line
                  x1={x}
                  y1="136"
                  x2={x}
                  y2="148"
                  stroke={n === 0 ? CHALK_PALETTE.white : CHALK_PALETTE.guide}
                  strokeWidth={n === 0 ? '2' : '1.2'}
                />
                <text
                  x={x}
                  y="168"
                  textAnchor="middle"
                  fontSize="11"
                  fill={n === 0 ? CHALK_PALETTE.white : CHALK_PALETTE.muted}
                  className="font-hud tabular-nums"
                >
                  {n}
                </text>
              </g>
            )
          })}

          {/* Langkah 1: +5 ke Kanan */}
          <ChalkArrow
            x1={OX}
            y1={84}
            x2={OX + 5 * UNIT}
            y2={84}
            color={CHALK_PALETTE.blue}
            strokeWidth={3.6}
            showOriginDot={true}
            label="Bayangan Panah 1: +5 ke kanan"
            labelDx={0}
            labelDy={-14}
            filterUrl={filterUrl}
            animateDraw={step === 1 || replayCount > 0}
            delayMs={0}
            durationMs={620}
          />

          {/* Langkah 2: -2 ke Kiri (Berlawanan Arah) */}
          {step >= 2 ? (
            <ChalkArrow
              x1={OX + 5 * UNIT}
              y1={116}
              x2={OX + 3 * UNIT}
              y2={116}
              color={CHALK_PALETTE.lavender}
              strokeWidth={3.6}
              showOriginDot={true}
              label="Tarik balik: -2 ke kiri"
              labelDx={0}
              labelDy={-12}
              filterUrl={filterUrl}
              animateDraw={step === 2 || replayCount > 0}
              delayMs={step === 2 ? 0 : 620}
              durationMs={520}
            />
          ) : null}

          {/* Langkah 3: Sisa Tarikan Bersih = +3 ke Kanan */}
          {step >= 3 ? (
            <g>
              <rect
                x={OX + 3 * UNIT}
                y="74"
                width={2 * UNIT}
                height="52"
                rx="6"
                fill={CHALK_PALETTE.guide}
                opacity="0.14"
              />
              <ChalkArrow
                x1={OX}
                y1={202}
                x2={OX + 3 * UNIT}
                y2={202}
                color={CHALK_PALETTE.green}
                strokeWidth={4}
                showOriginDot={true}
                label="Sisa bersih: +3 ke kanan"
                labelDx={0}
                labelDy={-14}
                filterUrl={filterUrl}
                animateDraw={true}
                delayMs={replayCount > 0 ? 1140 : 40}
                durationMs={660}
              />
            </g>
          ) : null}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
