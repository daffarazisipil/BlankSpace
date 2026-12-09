import { Fuel } from 'lucide-react'
import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { PropCar } from '../../ui/props'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface FuelEconomyDisguiseChallengeProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function FuelEconomyDisguiseChallenge({
  step,
  callbacks,
  isSolved,
}: FuelEconomyDisguiseChallengeProps) {
  const [showHelper, setShowHelper] = useState<boolean>(isSolved)
  const [picked, setPicked] = useState<'A' | 'B' | null>(isSolved ? 'B' : null)

  const handleChoose = (car: 'A' | 'B') => {
    chalkSfx.unlockAudio()
    setPicked(car)

    if (car === 'B') {
      setShowHelper(true)
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const wrongFb = step.feedback?.incorrect.A
    if (showHelper) {
      callbacks.onFeedback({
        tone: 'hint',
        text: 'Lihat hasil per 1 liternya di papan tulis: Mobil A menempuh 15 km/liter, sedangkan Mobil B menempuh 20 km/liter. Pilih mobil yang melaju lebih jauh tiap 1 liternya.',
        audioUrl: wrongFb?.audioUrl,
      })
      return
    }
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const isCorrect = picked === 'B'

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        isCorrect
          ? 'Mobil B menempuh 20 km per 1 liter (lebih hemat dibanding Mobil A yang 15 km per 1 liter).'
          : 'Pilih mobil yang lebih irit, atau klik "Samakan ke 1 Liter" bila ingin mengecek perbandingan per liternya.'
      }
      topSlot={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
            Uji Transfer · Sewa Mobil Paling Irit
          </span>
          <button
            type="button"
            onClick={() => {
              chalkSfx.unlockAudio()
              const next = !showHelper
              chalkSfx.switchClick(next)
              setShowHelper(next)
            }}
            aria-pressed={showHelper}
            className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
              showHelper
                ? 'border-[#7fd1a8] bg-[#11211b] text-[#7fd1a8]'
                : 'border-[#242731] bg-[#13151b] text-[#9ea2b0] hover:border-[#4b5163] hover:text-white'
            }`}
          >
            <Fuel className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showHelper ? 'Sembunyikan Bantuan' : 'Samakan ke 1 Liter'}</span>
          </button>
        </div>
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleChoose('A')}
            className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
              picked === 'A'
                ? 'border-[#f6d878]/75 bg-[#1b1912] text-[#f6d878]'
                : 'border-[#242731] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
            }`}
          >
            Mobil A (4 liter -&gt; 60 km)
          </button>
          <button
            type="button"
            onClick={() => handleChoose('B')}
            className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
              picked === 'B'
                ? 'border-[#7fd1a8] bg-[#11211b] text-[#7fd1a8]'
                : 'border-[#242731] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
            }`}
          >
            Mobil B (500 ml -&gt; 10 km)
          </button>
        </div>
      }
    >
      {() => (
        <svg
          viewBox="0 0 640 268"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Perbandingan efisiensi bensin Mobil A dan Mobil B"
        >
          {/* Garis Pemisah Tengah */}
          <line
            x1="320"
            y1="22"
            x2="320"
            y2="246"
            stroke={CHALK_PALETTE.guide}
            strokeWidth="1.2"
            strokeDasharray="4 5"
          />

          {/* MOBIL A */}
          <text x="160" y="38" textAnchor="middle" fontSize="14" fontWeight="700" fill={CHALK_PALETTE.blue}>
            Mobil A
          </text>
          <PropCar x={160} y={96} color={CHALK_PALETTE.blue} scale={1.15} headlightsOn={false} />
          <text
            x="160"
            y="124"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill={CHALK_PALETTE.white}
            className="font-hud tabular-nums"
          >
            4 liter -&gt; 60 km
          </text>

          {showHelper ? (
            <g>
              <rect
                x="26"
                y="148"
                width="268"
                height="82"
                rx="10"
                fill="#121a28"
                stroke={CHALK_PALETTE.blue}
                strokeWidth="1.6"
              />
              <text x="160" y="171" textAnchor="middle" fontSize="11.5" fill={CHALK_PALETTE.muted}>
                Bagi rata ke 1 liter:
              </text>
              <text
                x="160"
                y="195"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={CHALK_PALETTE.blue}
                className="font-hud tabular-nums"
              >
                60 km : 4 liter = 15 km/liter
              </text>
              {/* Bar visual proporsional 15 km */}
              <rect x="66" y="210" width="135" height="8" rx="4" fill={CHALK_PALETTE.blue} opacity="0.75" />
            </g>
          ) : (
            <text x="160" y="178" textAnchor="middle" fontSize="11.5" fill={CHALK_PALETTE.guide}>
              Berapa km tiap 1 liter bensin?
            </text>
          )}

          {/* MOBIL B */}
          <text
            x="480"
            y="38"
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill={isCorrect ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
          >
            Mobil B
          </text>
          <PropCar
            x={480}
            y={96}
            color={isCorrect ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
            scale={1.15}
            headlightsOn={false}
          />
          <text
            x="480"
            y="124"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill={CHALK_PALETTE.white}
            className="font-hud tabular-nums"
          >
            500 mililiter -&gt; 10 km
          </text>

          {showHelper ? (
            <g>
              <rect
                x="346"
                y="148"
                width="268"
                height="82"
                rx="10"
                fill="#11211b"
                stroke={CHALK_PALETTE.green}
                strokeWidth="1.8"
              />
              <text x="480" y="171" textAnchor="middle" fontSize="11.5" fill={CHALK_PALETTE.muted}>
                500 ml = 0,5 liter (setengah liter)
              </text>
              <text
                x="480"
                y="195"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={CHALK_PALETTE.green}
                className="font-hud tabular-nums"
              >
                10 km x 2 = 20 km/liter
              </text>
              {/* Bar visual proporsional 20 km (lebih panjang dari 15 km) */}
              <rect x="386" y="210" width="180" height="8" rx="4" fill={CHALK_PALETTE.green} opacity="0.85" />
            </g>
          ) : (
            <text x="480" y="178" textAnchor="middle" fontSize="11.5" fill={CHALK_PALETTE.guide}>
              Ingat: 1 liter = 1.000 mililiter
            </text>
          )}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
