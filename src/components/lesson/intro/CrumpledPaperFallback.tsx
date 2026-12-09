import { useState } from 'react'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

const TOTAL_STEPS = 3

const STEP_INSIGHTS: Record<number, string> = {
  1: 'Dua lembar kertas identik ini punya berat yang sama persis (5 gram = 5 gram).',
  2: 'Kertas kiri diremas jadi bola padat, kertas kanan dibiarkan lembaran lebar.',
  3: 'Lembaran lebar melambat bukan karena ringan, melainkan karena menabrak jauh lebih banyak udara.',
}

export function CrumpledPaperFallback() {
  const [step, setStep] = useState(3)
  const [replayCount, setReplayCount] = useState(0)

  return (
    <ChalkboardEngine
      mode="sequential"
      triggerKey={`paper-${step}-${replayCount}`}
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
          viewBox="0 0 640 268"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Perbandingan kertas diremas dan kertas lembaran dengan berat identik"
        >
          {/* Garis Lantai */}
          <line
            x1="48"
            y1="234"
            x2="592"
            y2="234"
            stroke={CHALK_PALETTE.white}
            strokeWidth="2"
            opacity="0.45"
            filter={filterUrl}
          />

          {/* Label Berat Identik */}
          <text
            x="320"
            y="34"
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="700"
            fill={CHALK_PALETTE.green}
            className="font-hud"
          >
            Berat Keduanya Sama Persis: 5 gram = 5 gram
          </text>

          {/* Kertas Kiri: Diremas Jadi Bola (Step 2+) atau Lembaran Awal (Step 1) */}
          {step === 1 ? (
            <g>
              <g filter={filterUrl}>
                <rect
                  x="154"
                  y="74"
                  width="82"
                  height="46"
                  rx="4"
                  fill="#15171d"
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="2.4"
                />
              </g>
              <text x="195" y="102" textAnchor="middle" fontSize="12" fill={CHALK_PALETTE.white}>
                Kertas A (5 g)
              </text>
            </g>
          ) : (
            <g>
              {/* Bola Kertas Padat */}
              <g transform={`translate(195, ${step >= 3 ? 216 : 96})`} filter={filterUrl}>
                <path
                  d="M -14 -4 L -8 -14 L 5 -15 L 15 -6 L 13 9 L 2 15 L -11 11 Z"
                  fill="#191c25"
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              </g>
              <text x="195" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill={CHALK_PALETTE.white}>
                Diremas Padat (5 g)
              </text>
              {step >= 3 ? (
                <ChalkArrow
                  x1={195}
                  y1={96}
                  x2={195}
                  y2={194}
                  color={CHALK_PALETTE.green}
                  strokeWidth={3.2}
                  label="Jatuh cepat"
                  labelDx={-58}
                  labelDy={4}
                  filterUrl={filterUrl}
                  animateDraw={true}
                  delayMs={20}
                  durationMs={560}
                />
              ) : null}
            </g>
          )}

          {/* Kertas Kanan: Lembaran Lebar */}
          <g>
            <g transform={`translate(432, ${step >= 3 ? 136 : 96})`} filter={filterUrl}>
              <path
                d="M -46 -6 Q -16 -14 14 -4 Q 32 2 46 -6 L 42 10 Q 18 18 -14 8 Q -34 2 -46 10 Z"
                fill="#1b1914"
                stroke={CHALK_PALETTE.amber}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </g>
            <text x="432" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill={CHALK_PALETTE.amber}>
              Lembaran Lebar (5 g)
            </text>

            {/* Panah Hambatan Udara Menahan Lembaran di Step 3 */}
            {step >= 3 ? (
              <g>
                {[398, 432, 466].map((x, idx) => (
                  <ChalkArrow
                    key={x}
                    x1={x}
                    y1={192}
                    x2={x}
                    y2={156}
                    color={CHALK_PALETTE.blue}
                    strokeWidth={2.4}
                    filterUrl={filterUrl}
                    animateDraw={true}
                    delayMs={180 + idx * 100}
                    durationMs={420}
                  />
                ))}
                <text
                  x="432"
                  y="214"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={CHALK_PALETTE.blue}
                >
                  Nabrak banyak udara!
                </text>
              </g>
            ) : null}
          </g>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
