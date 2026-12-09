import { useState } from 'react'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { ChalkboardEngine } from '../ChalkboardEngine'

const TOTAL_STEPS = 3

const STEP_INSIGHTS = [
  'Posisi 0,0 mm: garis 0 sejajar, tapi garis ke-1 nonius sengaja tertinggal 0,1 mm dan garis ke-2 tertinggal 0,2 mm.',
  'Geser kanan 0,1 mm: garis ke-1 nonius langsung menyusul dan sejajar lurus dengan garis skala utama!',
  'Geser kanan 0,2 mm: giliran garis ke-2 nonius yang sejajar lurus. Nomor garis yang berimpit = desimal 0,01 cm!',
]

// Zoom ekstrem: 1 mm = 170 px (0.1 mm = 17 px)
const BASE_X = 115
const PX_PER_MM = 170

export function VernierRunnersFallback() {
  const [step, setStep] = useState(1)
  const [replayCount, setReplayCount] = useState(0)

  const shiftMm = step === 1 ? 0 : step === 2 ? 0.1 : 0.2
  const shiftPx = shiftMm * PX_PER_MM

  const alignedIndex = step === 1 ? 0 : step === 2 ? 1 : 2
  const alignedX = BASE_X + alignedIndex * PX_PER_MM

  return (
    <ChalkboardEngine
      mode="sequential"
      triggerKey={`vernier-fb-${step}-${replayCount}`}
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
          viewBox="0 0 640 245"
          className="h-auto w-full"
          role="img"
          aria-label="Zoom ekstrem 2 garis pertama jangka sorong dengan analogi dua pelari beda langkah 0,1 mm"
        >
          <text
            x="24"
            y="24"
            fontSize="12"
            fontWeight="700"
            fill={CHALK_PALETTE.amber}
            className="font-hud tabular-nums"
          >
            Zoom Ekstrem · Geser Maju: {shiftMm.toFixed(1).replace('.', ',')} mm
          </text>

          {/* Sorotan kapur kuning pada garis yang berimpit */}
          <rect
            x={alignedX - 16}
            y="44"
            width="32"
            height="148"
            rx="6"
            fill={CHALK_PALETTE.amber}
            opacity="0.16"
          />
          <line
            x1={alignedX}
            y1="44"
            x2={alignedX}
            y2="192"
            stroke={CHALK_PALETTE.amber}
            strokeWidth="2"
            strokeDasharray="5 4"
          />

          {/* Pelari Atas: Skala Utama (langkah 1,0 mm) */}
          <text x="24" y="62" fontSize="11.5" fontWeight="600" fill={CHALK_PALETTE.white}>
            Atas (1,0 mm)
          </text>
          <line
            x1="90"
            y1="96"
            x2="580"
            y2="96"
            stroke={CHALK_PALETTE.white}
            strokeWidth="2.2"
            filter={filterUrl}
          />
          {[0, 1, 2].map((k) => {
            const x = BASE_X + k * PX_PER_MM
            const isAligned = k === alignedIndex
            return (
              <g key={`top-${k}`}>
                <line
                  x1={x}
                  y1="66"
                  x2={x}
                  y2="96"
                  stroke={isAligned ? CHALK_PALETTE.amber : CHALK_PALETTE.white}
                  strokeWidth={isAligned ? '3.4' : '2.4'}
                  strokeLinecap="round"
                  filter={filterUrl}
                />
                <text
                  x={x}
                  y="56"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={isAligned ? CHALK_PALETTE.amber : CHALK_PALETTE.white}
                  className="font-hud tabular-nums"
                >
                  {k} mm
                </text>
              </g>
            )
          })}

          {/* Pelari Bawah: Skala Nonius (langkah 0,9 mm) */}
          <text x="24" y="168" fontSize="11.5" fontWeight="600" fill={CHALK_PALETTE.blue}>
            Bawah (0,9 mm)
          </text>
          <line
            x1={90 + shiftPx}
            y1="138"
            x2={550 + shiftPx}
            y2="138"
            stroke={CHALK_PALETTE.blue}
            strokeWidth="2.2"
            filter={filterUrl}
          />
          {[0, 1, 2].map((k) => {
            const x = BASE_X + shiftPx + k * (0.9 * PX_PER_MM)
            const isAligned = k === alignedIndex
            const gapMm = Number((k * 0.1 - shiftMm).toFixed(1))
            return (
              <g key={`bot-${k}`}>
                <line
                  x1={x}
                  y1="138"
                  x2={x}
                  y2="168"
                  stroke={isAligned ? CHALK_PALETTE.amber : CHALK_PALETTE.blue}
                  strokeWidth={isAligned ? '3.4' : '2.4'}
                  strokeLinecap="round"
                  filter={filterUrl}
                />
                <text
                  x={x}
                  y="186"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={isAligned ? CHALK_PALETTE.amber : CHALK_PALETTE.blue}
                  className="font-hud tabular-nums"
                >
                  Garis {k}
                </text>

                {/* Indikator selisih awal di posisi step 1 */}
                {step === 1 && k > 0 ? (
                  <g>
                    <line
                      x1={x}
                      y1="118"
                      x2={BASE_X + k * PX_PER_MM}
                      y2="118"
                      stroke={CHALK_PALETTE.coral}
                      strokeWidth="2"
                    />
                    <text
                      x={(x + BASE_X + k * PX_PER_MM) / 2}
                      y="112"
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill={CHALK_PALETTE.coral}
                      className="font-hud tabular-nums"
                    >
                      -{gapMm.toFixed(1).replace('.', ',')}
                    </text>
                  </g>
                ) : null}
              </g>
            )
          })}

          {/* Badge keterangan sejajar di bawah */}
          <text
            x="320"
            y="224"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill={CHALK_PALETTE.green}
            className="font-hud tabular-nums"
          >
            {step === 1
              ? 'Geser 0,0 mm -> Garis 0 sejajar'
              : step === 2
                ? 'Geser +0,1 mm -> Garis 1 langsung sejajar lurus!'
                : 'Geser +0,2 mm -> Garis 2 langsung sejajar lurus!'}
          </text>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
