import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

type RiverOptionId = 'left' | 'center' | 'right'

const TARGETS: Array<{ id: RiverOptionId; label: string; x: number; y: number }> = [
  { id: 'left', label: 'Kiri Dermaga', x: 145, y: 66 },
  { id: 'center', label: 'Tepat Dermaga', x: 320, y: 66 },
  { id: 'right', label: 'Kanan Dermaga', x: 495, y: 66 },
]

interface RiverBoatChoiceProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
}

export function RiverBoatChoice({ step, callbacks }: RiverBoatChoiceProps) {
  const [selected, setSelected] = useState<RiverOptionId | null>(null)
  const [animRun, setAnimRun] = useState(0)

  const handleChoose = (optionId: RiverOptionId) => {
    chalkSfx.unlockAudio()
    setSelected(optionId)
    setAnimRun((prev) => prev + 1)

    if (optionId === 'right') {
      chalkSfx.correct()
      const correctFb = step.feedback?.correct
      callbacks.onSolved(
        correctFb
          ? { tone: 'correct', text: correctFb.text, audioUrl: correctFb.audioUrl }
          : undefined
      )
    } else {
      chalkSfx.nudge()
      const wrongFb = step.feedback?.incorrect[optionId]
      if (wrongFb) {
        callbacks.onFeedback({
          tone: 'hint',
          text: wrongFb.text,
          audioUrl: wrongFb.audioUrl,
        })
      }
    }
  }

  const isCorrect = selected === 'right'
  const isWrongCenter = selected === 'center'
  const isWrongLeft = selected === 'left'

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`river-${selected ?? 'idle'}-${animRun}`}
      insight={
        isCorrect
          ? 'Dorongan lurus ke atas + arus deras ke kanan menghasilkan gerak miring ke kanan atas.'
          : 'Klik salah satu dari 3 titik di tepi seberang sungai untuk menguji tebakanmu.'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {TARGETS.map((target) => {
            const isPicked = selected === target.id
            const isRightPicked = isPicked && target.id === 'right'
            return (
              <button
                key={target.id}
                type="button"
                onClick={() => handleChoose(target.id)}
                className={`min-h-11 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
                  isRightPicked
                    ? 'border-[#6ca6ff] bg-[#131d2e] text-[#f4f3ef]'
                    : isPicked
                      ? 'border-[#f6d878]/70 bg-[#1a1813] text-[#f6d878]'
                      : 'border-[#242731] bg-[#13151b] text-[#d8dae2] hover:border-[#4b5163] hover:text-white'
                }`}
              >
                {target.label}
              </button>
            )
          })}
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 300"
          className="h-auto w-full"
          role="img"
          aria-label="Simulasi perahu menyeberangi sungai berarus deras ke kanan"
        >
          {/* Tepi Sungai Atas & Bawah */}
          <line
            x1="28"
            y1="74"
            x2="612"
            y2="74"
            stroke={CHALK_PALETTE.white}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.55"
            filter={filterUrl}
          />
          <line
            x1="28"
            y1="242"
            x2="612"
            y2="242"
            stroke={CHALK_PALETTE.white}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.55"
            filter={filterUrl}
          />

          {/* Garis Arus Sungai Mengalir ke Kanan */}
          {[116, 158, 200].map((y, rowIdx) => (
            <g key={y} className={isWrongLeft ? 'animate-pulse' : undefined}>
              <ChalkArrow
                x1={74 + rowIdx * 24}
                y1={y}
                x2={176 + rowIdx * 24}
                y2={y}
                color={isWrongLeft ? CHALK_PALETTE.amber : CHALK_PALETTE.blue}
                strokeWidth={isWrongLeft ? 2.6 : 1.9}
                filterUrl={filterUrl}
              />
              <ChalkArrow
                x1={250 + rowIdx * 18}
                y1={y}
                x2={360 + rowIdx * 18}
                y2={y}
                color={isWrongLeft ? CHALK_PALETTE.amber : CHALK_PALETTE.blue}
                strokeWidth={isWrongLeft ? 2.6 : 1.9}
                filterUrl={filterUrl}
              />
              <ChalkArrow
                x1={434 + rowIdx * 14}
                y1={y}
                x2={548 + rowIdx * 14}
                y2={y}
                color={isWrongLeft ? CHALK_PALETTE.amber : CHALK_PALETTE.blue}
                strokeWidth={isWrongLeft ? 2.6 : 1.9}
                filterUrl={filterUrl}
              />
            </g>
          ))}

          <text
            x="558"
            y="102"
            textAnchor="end"
            fontSize="12"
            fontWeight="600"
            fill={isWrongLeft ? CHALK_PALETTE.amber : CHALK_PALETTE.blue}
          >
            Arus deras ke kanan
          </text>

          {/* Dermaga Kayu di Seberang Atas Tengah */}
          <g filter={filterUrl}>
            <rect
              x="292"
              y="56"
              width="56"
              height="18"
              rx="3"
              fill="#1b1f29"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="2.1"
            />
            <line x1="306" y1="56" x2="306" y2="74" stroke={CHALK_PALETTE.amber} strokeWidth="1.4" />
            <line x1="320" y1="56" x2="320" y2="74" stroke={CHALK_PALETTE.amber} strokeWidth="1.4" />
            <line x1="334" y1="56" x2="334" y2="74" stroke={CHALK_PALETTE.amber} strokeWidth="1.4" />
          </g>
          <text
            x="320"
            y="45"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={CHALK_PALETTE.amber}
          >
            DERMAGA
          </text>

          {/* 3 Titik Klik di Tepi Seberang */}
          {TARGETS.map((target) => {
            const isPicked = selected === target.id
            const strokeColor =
              isPicked && target.id === 'right'
                ? CHALK_PALETTE.green
                : isPicked
                  ? CHALK_PALETTE.amber
                  : CHALK_PALETTE.white

            return (
              <g
                key={target.id}
                role="button"
                tabIndex={0}
                aria-label={`Pilih ${target.label}`}
                onClick={() => handleChoose(target.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleChoose(target.id)
                  }
                }}
                className="cursor-pointer"
              >
                <circle cx={target.x} cy={target.y} r="22" fill="transparent" />
                <circle
                  cx={target.x}
                  cy={target.y}
                  r={isPicked ? 9 : 7}
                  fill={isPicked ? strokeColor : '#15171d'}
                  stroke={strokeColor}
                  strokeWidth="2.2"
                />
                {target.id !== 'center' ? (
                  <text
                    x={target.x}
                    y="45"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="600"
                    fill={isPicked ? strokeColor : CHALK_PALETTE.muted}
                  >
                    {target.label}
                  </text>
                ) : null}
              </g>
            )
          })}

          {/* Lintasan Reaksi Saat Pilihan Diklik */}
          {isCorrect ? (
            <g>
              {/* Garis bantu niat lurus ke atas + seretan arus */}
              <line
                x1="320"
                y1="234"
                x2="320"
                y2="82"
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.6"
                strokeDasharray="5 5"
              />
              <line
                x1="320"
                y1="82"
                x2="486"
                y2="82"
                stroke={CHALK_PALETTE.blue}
                strokeWidth="1.8"
                strokeDasharray="5 5"
              />
              {/* Lintasan nyata perahu miring ke kanan atas */}
              <ChalkArrow
                x1={320}
                y1={234}
                x2={488}
                y2={78}
                color={CHALK_PALETTE.coral}
                strokeWidth={3.4}
                label="Lintasan Nyata"
                labelDx={34}
                labelDy={16}
                filterUrl={filterUrl}
                animateDraw={true}
                delayMs={40}
                durationMs={760}
              />
              {/* Posisi Perahu Mendarat di Kanan Dermaga */}
              <g transform="translate(495, 84) rotate(40)" filter={filterUrl}>
                <path
                  d="M 0 -13 Q 10 -2 8 12 L -8 12 Q -10 -2 0 -13 Z"
                  fill="#15171d"
                  stroke={CHALK_PALETTE.coral}
                  strokeWidth="2.2"
                />
              </g>
            </g>
          ) : null}

          {isWrongCenter ? (
            <g>
              {/* Perahu mencoba lurus tapi langsung terseret miring ke kanan */}
              <line
                x1="320"
                y1="234"
                x2="320"
                y2="90"
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.5"
                strokeDasharray="4 5"
              />
              <path
                d="M 320 234 Q 345 162 478 82"
                fill="none"
                stroke={CHALK_PALETTE.amber}
                strokeWidth="2.8"
                strokeLinecap="round"
                filter={filterUrl}
                data-chalk-draw="true"
                data-chalk-delay="30"
                data-chalk-dur="720"
                data-chalk-color={CHALK_PALETTE.amber}
              />
              <text
                x="430"
                y="175"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill={CHALK_PALETTE.amber}
              >
                Keseret ke kanan!
              </text>
            </g>
          ) : null}

          {/* Perahu Awal di Tepi Bawah (Moncong Menghadap Lurus ke Atas) */}
          <g transform="translate(320, 248)" filter={filterUrl}>
            <path
              d="M 0 -18 Q 13 -3 10 15 L -10 15 Q -13 -3 0 -18 Z"
              fill="#15171d"
              stroke={CHALK_PALETTE.white}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <line x1="-16" y1="2" x2="16" y2="2" stroke={CHALK_PALETTE.white} strokeWidth="1.8" strokeLinecap="round" />
          </g>
          <text
            x="320"
            y="282"
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill={CHALK_PALETTE.white}
          >
            Perahumu (dayung lurus ke atas)
          </text>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
