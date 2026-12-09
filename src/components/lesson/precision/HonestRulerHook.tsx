import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { SvgFraction } from '../../ui/SvgFraction'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface HonestRulerHookProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
}

type StudentKey = 'raka' | 'nadia' | 'bima'

// Zoomed ruler: 2.0 cm .. 3.0 cm -> x = 90 .. 550 (460 px per 1 cm = 46 px per 1 mm)
const RULER_X0 = 90
const PX_PER_MM = 46
const mmToX = (mmOffsetFrom20: number) => RULER_X0 + mmOffsetFrom20 * PX_PER_MM

export function HonestRulerHook({ step, callbacks }: HonestRulerHookProps) {
  const [picked, setPicked] = useState<StudentKey | null>(null)
  const isCorrect = picked === 'bima'

  const handlePick = (choice: StudentKey) => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === 'bima') {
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

  // Nail tip sits at 2.45 cm -> 4.5 mm past 2.0 cm
  const nailTipX = mmToX(4.5)

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        isCorrect
          ? 'Aturan jujur: x ± Δx (Δx = 1/2 × NST). Kalau penggaris mentok di setengah milimeter, gimana caranya ngukur sampai sepersepuluh milimeter?'
          : 'Ujung paku berada persis di tengah 2,4 cm dan 2,5 cm. Klik catatan yang angkanya jelas mengarang!'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              {
                key: 'raka' as const,
                name: 'Raka',
                reading: '2,4 cm',
                note: 'Cuma ambil garis terakhir',
              },
              {
                key: 'nadia' as const,
                name: 'Nadia',
                reading: '2,45 cm',
                note: 'Taksir tengah 2,4 dan 2,5',
              },
              {
                key: 'bima' as const,
                name: 'Bima',
                reading: '2,4538 cm',
                note: 'Tulis 4 angka belakang koma',
              },
            ] as const
          ).map((item) => {
            const active = picked === item.key
            const isBimaWin = active && item.key === 'bima'
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handlePick(item.key)}
                className={`rounded-xl border px-4 py-3 text-left transition-transform active:scale-[0.98] cursor-pointer ${
                  isBimaWin
                    ? 'border-[#7fd1a8] bg-[#12201b] text-[#f4f3ef]'
                    : active
                      ? 'border-[#f6d878]/75 bg-[#1b1913] text-[#f4f3ef]'
                      : 'border-[#242731] bg-[#13151b] text-[#d8dae2] hover:border-[#4b5163] hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-hud text-[11px] font-semibold tracking-[0.12em] text-[#9ea2b0]">
                    {item.name}
                  </span>
                  <span className="font-hud text-sm font-bold text-[#f4f3ef] tabular-nums">
                    {item.reading}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#9ea2b0]">{item.note}</p>
              </button>
            )
          })}
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 245"
          className="h-auto w-full"
          role="img"
          aria-label="Paku kecil di atas penggaris biasa berskala 1 mm, ujungnya tepat di tengah antara 2,4 cm dan 2,5 cm"
        >
          {/* Judul kecil zoom lens */}
          <text
            x="24"
            y="24"
            fontSize="11.5"
            fontWeight="600"
            fill={CHALK_PALETTE.muted}
            className="font-hud"
          >
            Zoom Penggaris Biasa (NST = 1 mm = 0,1 cm)
          </text>

          {/* Paku kecil (kepala di kiri luar frame -> badan sampai ujung 2,45 cm) */}
          <g filter={filterUrl}>
            <rect
              x="24"
              y="62"
              width={nailTipX - 42}
              height="24"
              rx="3"
              fill="#1b202c"
              stroke={CHALK_PALETTE.blue}
              strokeWidth="2.4"
            />
            <polygon
              points={`${nailTipX - 18},62 ${nailTipX},74 ${nailTipX - 18},86`}
              fill="#232a3a"
              stroke={CHALK_PALETTE.blue}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Kepala paku di kiri */}
            <rect
              x="16"
              y="52"
              width="12"
              height="44"
              rx="3"
              fill="#232a3a"
              stroke={CHALK_PALETTE.blue}
              strokeWidth="2.4"
            />
          </g>
          <text
            x={(24 + nailTipX - 18) / 2}
            y="78"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill={CHALK_PALETTE.blue}
          >
            Paku Kecil
          </text>

          {/* Garis proyeksi ujung paku ke tengah 2,4 dan 2,5 */}
          <line
            x1={nailTipX}
            y1="74"
            x2={nailTipX}
            y2="146"
            stroke={CHALK_PALETTE.amber}
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <circle cx={nailTipX} cy="74" r="4" fill={CHALK_PALETTE.amber} />
          <text
            x={nailTipX}
            y="47"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={CHALK_PALETTE.amber}
            className="font-hud tabular-nums"
          >
            Tengah 2,4 & 2,5 cm
          </text>

          {/* Rentang ketidakpastian ± 0,05 cm saat sudah terjawab */}
          {isCorrect ? (
            <g>
              <rect
                x={mmToX(4)}
                y="102"
                width={PX_PER_MM}
                height="40"
                rx="4"
                fill={CHALK_PALETTE.green}
                opacity="0.16"
              />
              <line
                x1={mmToX(4)}
                y1="106"
                x2={mmToX(5)}
                y2="106"
                stroke={CHALK_PALETTE.green}
                strokeWidth="2.2"
              />
              <line x1={mmToX(4)} y1="101" x2={mmToX(4)} y2="111" stroke={CHALK_PALETTE.green} strokeWidth="2" />
              <line x1={mmToX(5)} y1="101" x2={mmToX(5)} y2="111" stroke={CHALK_PALETTE.green} strokeWidth="2" />
              <text
                x={mmToX(7.55)}
                y="84"
                textAnchor="middle"
                fontSize="13.5"
                fontWeight="700"
                fill={CHALK_PALETTE.green}
                className="font-hud tabular-nums"
              >
                2,45 ± 0,05 cm
              </text>
              <text
                x={mmToX(7.55) - 48}
                y="108"
                textAnchor="end"
                fontSize="10.5"
                fill={CHALK_PALETTE.muted}
                className="font-hud tabular-nums"
              >
                Δx =
              </text>
              <SvgFraction
                x={mmToX(7.55) - 34}
                y={108}
                numerator="1"
                denominator="2"
                color={CHALK_PALETTE.muted}
                fontSize={9.5}
                barWidth={14}
                strokeWidth={1.2}
                filterUrl={filterUrl}
              />
              <text
                x={mmToX(7.55) - 22}
                y="108"
                textAnchor="start"
                fontSize="10.5"
                fill={CHALK_PALETTE.muted}
                className="font-hud tabular-nums"
              >
                × 0,1 cm = 0,05 cm
              </text>
            </g>
          ) : (
            <text
              x={mmToX(7.6)}
              y="88"
              textAnchor="middle"
              fontSize="11.5"
              fill={CHALK_PALETTE.guide}
              className="font-hud"
            >
              Tak ada garis di antara 2,4 & 2,5
            </text>
          )}

          {/* Badan penggaris */}
          <rect
            x="40"
            y="142"
            width="560"
            height="62"
            rx="6"
            fill="#141720"
            stroke={CHALK_PALETTE.white}
            strokeWidth="2"
            filter={filterUrl}
          />

          {/* Garis skala 2,0 cm sampai 3,0 cm (per 1 mm) */}
          {Array.from({ length: 11 }, (_, idx) => {
            const x = mmToX(idx)
            const isMajor = idx === 0 || idx === 10
            const isHalf = idx === 5
            const isBracket = idx === 4 || idx === 5
            const tickH = isMajor ? 28 : isHalf ? 22 : 16
            return (
              <g key={`mm-${idx}`}>
                <line
                  x1={x}
                  y1="142"
                  x2={x}
                  y2={142 + tickH}
                  stroke={isBracket ? CHALK_PALETTE.amber : CHALK_PALETTE.white}
                  strokeWidth={isMajor ? '2.2' : isBracket ? '2' : '1.4'}
                  strokeLinecap="round"
                />
                {isMajor ? (
                  <text
                    x={x}
                    y="192"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill={CHALK_PALETTE.white}
                    className="font-hud tabular-nums"
                  >
                    {idx === 0 ? '2,0 cm' : '3,0 cm'}
                  </text>
                ) : isBracket ? (
                  <text
                    x={x}
                    y="190"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill={CHALK_PALETTE.amber}
                    className="font-hud tabular-nums"
                  >
                    {idx === 4 ? '2,4' : '2,5'}
                  </text>
                ) : null}
              </g>
            )
          })}

          {/* Catatan bawah papan tentang ukur berulang */}
          <text
            x="320"
            y="228"
            textAnchor="middle"
            fontSize="11.5"
            fill={isCorrect ? CHALK_PALETTE.white : CHALK_PALETTE.muted}
          >
            {isCorrect
              ? 'Ukur sekali: Δx = 1/2 × NST  ·  Ukur berulang & berubah-ubah: Δx dari sebaran data'
              : 'Setiap garis kecil berjarak 1 mm (0,1 cm). Angka ke-3 & ke-4 di belakang koma mustahil terlihat.'}
          </text>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
