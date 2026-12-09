import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

type CoffeeChoice = 'A' | 'B' | 'C'

const OPTIONS: Array<{ id: CoffeeChoice; label: string }> = [
  {
    id: 'A',
    label: 'A. Pakai cangkir besar untuk kopi yang ditiup, cangkir kecil untuk yang didiamkan.',
  },
  {
    id: 'B',
    label:
      'B. Dua cangkir identik dengan isi & suhu awal sama persis; satu ditiup, satu didiamkan, lalu cek suhunya setelah 2 menit.',
  },
  {
    id: 'C',
    label: 'C. Cukup tiup satu cangkir saja, lalu cicipi pakai lidah apakah terasa lebih dingin.',
  },
]

interface HotCoffeeDisguiseChallengeProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function HotCoffeeDisguiseChallenge({
  step,
  callbacks,
  isSolved,
}: HotCoffeeDisguiseChallengeProps) {
  const [picked, setPicked] = useState<CoffeeChoice | null>(isSolved ? 'B' : null)

  const handleChoose = (choice: CoffeeChoice) => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === 'B') {
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const wrongFb = step.feedback?.incorrect[choice]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const isCorrect = picked === 'B'

  const renderCup = (
    cx: number,
    cy: number,
    scale: number,
    strokeColor: string,
    title: string,
    tempText?: string
  ) => (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Garis uap panas */}
      <g opacity="0.65" filter="none">
        <path
          d={`M ${-12 * scale} ${-48 * scale} Q ${-18 * scale} ${-62 * scale} ${-10 * scale} ${-74 * scale}`}
          fill="none"
          stroke={CHALK_PALETTE.amber}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d={`M ${2 * scale} ${-52 * scale} Q ${-4 * scale} ${-66 * scale} ${4 * scale} ${-78 * scale}`}
          fill="none"
          stroke={CHALK_PALETTE.amber}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d={`M ${15 * scale} ${-46 * scale} Q ${9 * scale} ${-60 * scale} ${16 * scale} ${-70 * scale}`}
          fill="none"
          stroke={CHALK_PALETTE.amber}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      {/* Badan Cangkir */}
      <path
        d={`M ${-32 * scale} ${-36 * scale} L ${32 * scale} ${-36 * scale} L ${26 * scale} ${14 * scale} Q ${24 * scale} ${26 * scale} ${12 * scale} ${26 * scale} L ${-12 * scale} ${26 * scale} Q ${-24 * scale} ${26 * scale} ${-26 * scale} ${14 * scale} Z`}
        fill="#15171d"
        stroke={strokeColor}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Gagang Cangkir */}
      <path
        d={`M ${30 * scale} ${-26 * scale} Q ${48 * scale} ${-24 * scale} ${46 * scale} ${-6 * scale} Q ${44 * scale} ${10 * scale} ${27 * scale} ${8 * scale}`}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Tatakan */}
      <line
        x1={-40 * scale}
        y1={30 * scale}
        x2={40 * scale}
        y2={30 * scale}
        stroke={CHALK_PALETTE.white}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.6"
      />
      <text
        x="0"
        y={64}
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        fill={strokeColor}
      >
        {title}
      </text>
      {tempText ? (
        <text
          x="0"
          y={4}
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill={CHALK_PALETTE.amber}
          className="font-hud tabular-nums"
        >
          {tempText}
        </text>
      ) : null}
    </g>
  )

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        isCorrect
          ? 'Satu variabel diubah (ditiup vs didiamkan), semua hal lain identik, dan hasil diukur pakai angka suhu + waktu.'
          : 'Pilih satu rancangan pembuktian di bawah yang paling adil dan terukur.'
      }
      bottomSlot={
        <div className="space-y-2">
          {OPTIONS.map((opt) => {
            const isPicked = picked === opt.id
            const isRightPicked = isPicked && opt.id === 'B'
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChoose(opt.id)}
                className={`w-full rounded-xl border px-4 py-3 text-left text-xs leading-relaxed font-semibold transition-transform active:scale-[0.99] cursor-pointer sm:text-sm ${
                  isRightPicked
                    ? 'border-[#7fd1a8] bg-[#11211b] text-[#7fd1a8]'
                    : isPicked
                      ? 'border-[#f6d878]/75 bg-[#1b1912] text-[#f6d878]'
                      : 'border-[#242731] bg-[#13151b] text-[#d8dae2] hover:border-[#4b5163] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 256"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Dua cangkir kopi panas mengepul di papan tulis gelap"
        >
          {/* Meja Dasar */}
          <line
            x1="56"
            y1="202"
            x2="584"
            y2="202"
            stroke={CHALK_PALETTE.white}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.45"
            filter={filterUrl}
          />

          {/* Cangkir Kiri (Ditiup) */}
          <g filter={filterUrl}>
            {renderCup(
              216,
              164,
              picked === 'A' ? 1.18 : 1,
              isCorrect ? CHALK_PALETTE.green : CHALK_PALETTE.blue,
              'Kopi 1 (Ditiup)',
              isCorrect ? '85°C' : undefined
            )}
          </g>

          {/* Panah Tiupan Lembut ke Cangkir Kiri */}
          <ChalkArrow
            x1={84}
            y1={116}
            x2={166}
            y2={122}
            color={CHALK_PALETTE.blue}
            strokeWidth={2.4}
            label="Ditiup"
            labelDx={-4}
            labelDy={-12}
            filterUrl={filterUrl}
          />

          {/* Cangkir Kanan (Didiamkan — tersembunyi samar jika user pilih C) */}
          <g
            filter={filterUrl}
            style={{ opacity: picked === 'C' ? 0.2 : 1, transition: 'opacity 300ms ease' }}
          >
            {renderCup(
              436,
              164,
              picked === 'A' ? 0.78 : 1,
              isCorrect ? CHALK_PALETTE.green : CHALK_PALETTE.white,
              'Kopi 2 (Didiamkan)',
              isCorrect ? '85°C' : undefined
            )}
          </g>

          {/* Lencana Timer & Suhu Sama saat jawaban B dipilih */}
          {isCorrect ? (
            <g transform="translate(326, 52)">
              <rect
                x="-118"
                y="-18"
                width="236"
                height="34"
                rx="9"
                fill="#11211b"
                stroke={CHALK_PALETTE.green}
                strokeWidth="1.6"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={CHALK_PALETTE.green}
                className="font-hud tabular-nums"
              >
                Cangkir &amp; Isi Sama · Cek 2:00
              </text>
            </g>
          ) : null}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
