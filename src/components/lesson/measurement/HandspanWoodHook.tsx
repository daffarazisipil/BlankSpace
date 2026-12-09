import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

type WoodChoice = 'short' | 'fit' | 'long'

const OPTIONS: Array<{ id: WoodChoice; label: string }> = [
  { id: 'short', label: 'Kependekan' },
  { id: 'fit', label: 'Pas Banget' },
  { id: 'long', label: 'Kepanjangan (Nggak Muat)' },
]

interface HandspanWoodHookProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
}

export function HandspanWoodHook({ step, callbacks }: HandspanWoodHookProps) {
  const [selected, setSelected] = useState<WoodChoice | null>(null)
  const [deliverRun, setDeliverRun] = useState(0)

  const handleChoose = (choice: WoodChoice) => {
    chalkSfx.unlockAudio()
    setSelected(choice)
    setDeliverRun((prev) => prev + 1)

    if (choice === 'long') {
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

  const hasDelivered = selected !== null

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`wood-${selected ?? 'idle'}-${deliverRun}`}
      insight={
        hasDelivered
          ? '5 jengkal tangan tukang kayu jauh lebih lebar daripada 5 jengkal tanganmu, sehingga papan menonjol keluar.'
          : 'Bandingkan lebar tangan pembeli dan tukang kayu di papan, lalu pilih apa yang terjadi saat papan datang.'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {OPTIONS.map((opt) => {
            const isPicked = selected === opt.id
            const isRight = isPicked && opt.id === 'long'
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChoose(opt.id)}
                className={`min-h-11 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-transform active:scale-[0.98] cursor-pointer sm:text-sm ${
                  isRight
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
          viewBox="0 0 640 286"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Pembeli bertangan kecil mengukur 5 jengkal meja dan tukang kayu bertangan besar memotong 5 jengkal papan"
        >
          {/* Garis Pembatas Tengah Atas (Antar Dua Panel Kecil) */}
          <line
            x1="312"
            y1="22"
            x2="312"
            y2="148"
            stroke={CHALK_PALETTE.guide}
            strokeWidth="1.2"
            strokeDasharray="4 5"
          />

          {/* PANEL KIRI: Pembeli (Tangan Kecil = 5 jengkal kecil = 150px) */}
          <text x="34" y="34" fontSize="12" fontWeight="700" fill={CHALK_PALETTE.blue}>
            1. Kamu (tangan kecil)
          </text>
          <text x="34" y="52" fontSize="11" fill={CHALK_PALETTE.muted}>
            Ukur celah meja: pas 5 jengkal
          </text>

          {/* 5 Lengkung Jengkal Kecil (30px per jengkal) */}
          <g filter={filterUrl}>
            {[0, 1, 2, 3, 4].map((i) => {
              const x0 = 46 + i * 30
              return (
                <path
                  key={`s-${i}`}
                  d={`M ${x0} 104 Q ${x0 + 15} 78 ${x0 + 30} 104`}
                  fill="none"
                  stroke={CHALK_PALETTE.blue}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              )
            })}
            <line
              x1="46"
              y1="108"
              x2="196"
              y2="108"
              stroke={CHALK_PALETTE.white}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>
          <text x="121" y="130" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.blue} className="font-hud">
            5 jengkal kecil
          </text>

          {/* PANEL KANAN: Tukang Kayu (Tangan Besar = 5 jengkal besar = 250px) */}
          <text x="336" y="34" fontSize="12" fontWeight="700" fill={CHALK_PALETTE.orange}>
            2. Tukang Kayu (tangan dewasa)
          </text>
          <text x="336" y="52" fontSize="11" fill={CHALK_PALETTE.muted}>
            Potong papan: pas 5 jengkal juga!
          </text>

          {/* 5 Lengkung Jengkal Besar (50px per jengkal) */}
          <g filter={filterUrl}>
            {[0, 1, 2, 3, 4].map((i) => {
              const x0 = 344 + i * 50
              return (
                <path
                  key={`b-${i}`}
                  d={`M ${x0} 104 Q ${x0 + 25} 68 ${x0 + 50} 104`}
                  fill="none"
                  stroke={CHALK_PALETTE.orange}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              )
            })}
            <rect
              x="344"
              y="108"
              width="250"
              height="12"
              rx="3"
              fill="#221912"
              stroke={CHALK_PALETTE.orange}
              strokeWidth="2.1"
            />
          </g>
          <text x="469" y="140" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.orange} className="font-hud">
            5 jengkal besar
          </text>

          {/* AREA BAWAH: Meja Pembeli & Papan Kiriman Diletakkan di Atasnya */}
          <text x="46" y="176" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.muted}>
            Celah Mejamu (lebar 5 jengkal kecil):
          </text>

          {/* Rangka Celah Meja (lebar 150px: x=46..196) */}
          <g filter={filterUrl}>
            <path
              d="M 46 248 L 46 206 L 196 206 L 196 248"
              fill="none"
              stroke={CHALK_PALETTE.white}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="46"
              y1="224"
              x2="196"
              y2="224"
              stroke={CHALK_PALETTE.blue}
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />
          </g>

          {/* Papan Kiriman Tukang Kayu (250px) Muncul Saat Pilihan Diklik */}
          {hasDelivered ? (
            <g>
              <rect
                x="46"
                y="192"
                width="250"
                height="14"
                rx="3"
                fill="#221912"
                stroke={CHALK_PALETTE.orange}
                strokeWidth="2.4"
                filter={filterUrl}
              />
              {/* Tanda Kelebihan Panjang Menonjol Keluar (x=196..296) */}
              <ChalkArrow
                x1={196}
                y1={226}
                x2={296}
                y2={226}
                color={CHALK_PALETTE.coral}
                strokeWidth={3.2}
                label="Kelebihan jauh!"
                labelDx={16}
                labelDy={22}
                filterUrl={filterUrl}
                animateDraw={true}
                delayMs={40}
                durationMs={620}
              />
              <text
                x="336"
                y="204"
                fontSize="12"
                fontWeight="700"
                fill={CHALK_PALETTE.coral}
              >
                Papan menonjol keluar &amp; nggak muat!
              </text>
            </g>
          ) : (
            <text x="220" y="222" fontSize="12" fill={CHALK_PALETTE.guide}>
              Pilih tebakanmu di bawah untuk mencoba pasang papan kirimannya...
            </text>
          )}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
