import { useState } from 'react'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { ChalkboardEngine } from '../ChalkboardEngine'

const TOTAL_STEPS = 3

const STEP_INSIGHTS: Record<number, string> = {
  1: 'Paket A total Rp10.000 dapat 2 bungkus; Paket B total Rp12.000 dapat 3 bungkus.',
  2: 'Bagi rata harga per 1 bungkus: Paket A Rp5.000/bungkus, Paket B cuma Rp4.000/bungkus.',
  3: 'Paket B lebih hemat! Sama seperti kecepatan: selalu cek jatah jarak per 1 detik.',
}

export function SnackPriceFallback() {
  const [step, setStep] = useState(3)
  const [replayCount, setReplayCount] = useState(0)

  return (
    <ChalkboardEngine
      mode="sequential"
      triggerKey={`snack-${step}-${replayCount}`}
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
          viewBox="0 0 640 256"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Analogi membandingkan harga jajan per 1 bungkus antara Paket A dan Paket B"
        >
          {/* Garis Pemisah Tengah */}
          <line
            x1="320"
            y1="24"
            x2="320"
            y2="230"
            stroke={CHALK_PALETTE.guide}
            strokeWidth="1.2"
            strokeDasharray="4 5"
          />

          {/* PAKET A: Rp10.000 (2 bungkus) */}
          <text x="160" y="38" textAnchor="middle" fontSize="13" fontWeight="700" fill={CHALK_PALETTE.blue}>
            Paket A: Rp10.000 (2 bungkus)
          </text>

          <g>
            <g filter={filterUrl}>
              {[0, 1].map((i) => (
                <rect
                  key={`pa-r-${i}`}
                  x={88 + i * 82}
                  y="62"
                  width="62"
                  height="68"
                  rx="8"
                  fill="#131e31"
                  stroke={CHALK_PALETTE.blue}
                  strokeWidth="2.2"
                />
              ))}
            </g>
            {[0, 1].map((i) => (
              <text
                key={`pa-t-${i}`}
                x={119 + i * 82}
                y="100"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={CHALK_PALETTE.white}
                className="font-hud tabular-nums"
              >
                {step >= 2 ? '5rb' : 'Jajan'}
              </text>
            ))}
          </g>

          {step >= 2 ? (
            <text
              x="160"
              y="164"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={CHALK_PALETTE.blue}
              className="font-hud tabular-nums"
            >
              Rp10.000 : 2 = Rp5.000 / bungkus
            </text>
          ) : null}

          {/* PAKET B: Rp12.000 (3 bungkus) */}
          <text x="480" y="38" textAnchor="middle" fontSize="13" fontWeight="700" fill={CHALK_PALETTE.amber}>
            Paket B: Rp12.000 (3 bungkus)
          </text>

          <g>
            <g filter={filterUrl}>
              {[0, 1, 2].map((i) => (
                <rect
                  key={`pb-r-${i}`}
                  x={372 + i * 74}
                  y="62"
                  width="58"
                  height="68"
                  rx="8"
                  fill={step >= 3 ? '#11211b' : '#211c12'}
                  stroke={step >= 3 ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                  strokeWidth="2.2"
                />
              ))}
            </g>
            {[0, 1, 2].map((i) => (
              <text
                key={`pb-t-${i}`}
                x={401 + i * 74}
                y="100"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={CHALK_PALETTE.white}
                className="font-hud tabular-nums"
              >
                {step >= 2 ? '4rb' : 'Jajan'}
              </text>
            ))}
          </g>

          {step >= 2 ? (
            <text
              x="480"
              y="164"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={step >= 3 ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
              className="font-hud tabular-nums"
            >
              Rp12.000 : 3 = Rp4.000 / bungkus
            </text>
          ) : null}

          {step >= 3 ? (
            <g>
              <rect
                x="378"
                y="188"
                width="204"
                height="34"
                rx="9"
                fill="#11211b"
                stroke={CHALK_PALETTE.green}
                strokeWidth="1.8"
              />
              <text
                x="480"
                y="210"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={CHALK_PALETTE.green}
              >
                Lebih hemat per 1 bungkus!
              </text>
            </g>
          ) : null}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
