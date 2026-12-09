import { useState } from 'react'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { ChalkboardEngine } from '../ChalkboardEngine'

const TOTAL_STEPS = 3

const STEP_INSIGHTS = [
  'Jembatan timbang truk skalanya lompat per 100 kg, sehingga truk ini terbaca 2000 kg.',
  'Sekarang kita lempar sebutir kelereng seberat 5 gram (0,005 kg) ke dalam bak truk.',
  'Menulis 2000,005 kg tidak masuk akal karena timbangan truk nggak sanggup merasakan selisih di bawah 100 kg!',
]

export function TruckMarbleFallback() {
  const [step, setStep] = useState(1)
  const [replayCount, setReplayCount] = useState(0)

  return (
    <ChalkboardEngine
      mode="sequential"
      triggerKey={`truck-fb-${step}-${replayCount}`}
      insight={STEP_INSIGHTS[step - 1]}
      sequential={{
        step,
        totalSteps: TOTAL_STEPS,
        onPrev: () => setStep((s) => Math.max(1, s - 1)),
        onNext: () => setStep((s) => Math.min(TOTAL_STEPS, s + 1)),
        onToggleAll: () => setStep((s) => (s >= TOTAL_STEPS ? 1 : TOTAL_STEPS)),
        onReplay: () => setReplayCount((c) => c + 1),
      }}
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 238"
          className="h-auto w-full"
          role="img"
          aria-label="Analogi truk di atas timbangan 100 kg ditambah sebutir kelereng 5 gram"
        >
          {/* Jembatan timbang di bawah */}
          <rect
            x="56"
            y="168"
            width="310"
            height="20"
            rx="4"
            fill="#191e2b"
            stroke={CHALK_PALETTE.white}
            strokeWidth="2"
            filter={filterUrl}
          />
          <text x="211" y="208" textAnchor="middle" fontSize="11" fill={CHALK_PALETTE.muted} className="font-hud">
            Timbangan Truk · Skala Terkecil 100 kg
          </text>

          {/* Bak & kabin truk */}
          <g filter={filterUrl}>
            <rect
              x="92"
              y="76"
              width="160"
              height="72"
              rx="6"
              fill="#151923"
              stroke={CHALK_PALETTE.blue}
              strokeWidth="2.4"
            />
            <path
              d="M 252 98 L 316 98 L 332 122 L 332 148 L 252 148 Z"
              fill="#151923"
              stroke={CHALK_PALETTE.blue}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="134" cy="154" r="14" fill="#101115" stroke={CHALK_PALETTE.white} strokeWidth="2.4" />
            <circle cx="294" cy="154" r="14" fill="#101115" stroke={CHALK_PALETTE.white} strokeWidth="2.4" />
          </g>
          <text x="172" y="118" textAnchor="middle" fontSize="13" fontWeight="700" fill={CHALK_PALETTE.blue} className="font-hud tabular-nums">
            Truk · 2000 kg
          </text>

          {/* Kelereng 5 gram masuk pada Step 2 & 3 */}
          {step >= 2 ? (
            <g>
              <circle
                cx="172"
                cy={step === 2 ? 46 : 86}
                r="7"
                fill={CHALK_PALETTE.amber}
                filter={filterUrl}
              />
              <text
                x="172"
                y="30"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={CHALK_PALETTE.amber}
                className="font-hud tabular-nums"
              >
                + Kelereng 5 g (0,005 kg)
              </text>
            </g>
          ) : null}

          {/* Layar Timbangan di kanan */}
          <rect
            x="404"
            y="60"
            width="206"
            height="128"
            rx="10"
            fill="#12151e"
            stroke={step === 3 ? CHALK_PALETTE.green : '#2a2e3a'}
            strokeWidth="2"
            filter={filterUrl}
          />
          <text x="507" y="84" textAnchor="middle" fontSize="10.5" fill={CHALK_PALETTE.muted} className="font-hud">
            Layar Timbangan
          </text>

          {step < 3 ? (
            <text
              x="507"
              y="134"
              textAnchor="middle"
              fontSize="24"
              fontWeight="700"
              fill={CHALK_PALETTE.white}
              className="font-hud tabular-nums"
            >
              2000 kg
            </text>
          ) : (
            <g>
              <text
                x="507"
                y="118"
                textAnchor="middle"
                fontSize="18"
                fontWeight="700"
                fill={CHALK_PALETTE.coral}
                textDecoration="line-through"
                className="font-hud tabular-nums"
              >
                2000,005 kg
              </text>
              <text
                x="507"
                y="156"
                textAnchor="middle"
                fontSize="22"
                fontWeight="700"
                fill={CHALK_PALETTE.green}
                className="font-hud tabular-nums"
              >
                Tetap 2000 kg
              </text>
            </g>
          )}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
