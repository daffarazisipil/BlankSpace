import { Scissors } from 'lucide-react'
import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface BikeRateCompareSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function BikeRateCompareSandbox({
  step,
  callbacks,
  isSolved,
}: BikeRateCompareSandboxProps) {
  const [isSliced, setIsSliced] = useState<boolean>(isSolved)
  const [picked, setPicked] = useState<'A' | 'B' | null>(isSolved ? 'B' : null)

  const handleToggleSlice = () => {
    chalkSfx.unlockAudio()
    const next = !isSliced
    chalkSfx.switchClick(next)
    setIsSliced(next)
  }

  const handlePickBike = (bike: 'A' | 'B') => {
    chalkSfx.unlockAudio()
    setPicked(bike)

    if (bike === 'B') {
      if (!isSliced) setIsSliced(true)
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const wrongFb = step.feedback?.incorrect.A
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  // Skala lintasan: 14 px per meter, mulai dari X0 = 84 (30m = 420px -> x=504; 20m = 280px -> x=364)
  const X0 = 84
  const PX_PER_M = 14

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        picked === 'B'
          ? 'Sepeda B melaju 10 meter tiap 1 detik (2 kali lebih cepat dari Sepeda A yang 5 meter tiap 1 detik).'
          : isSliced
            ? 'Lihat potongan 1 detik pertama di sisi kiri: mana sepeda yang melesat lebih jauh dalam 1 detik?'
            : 'Klik "Potong Rata per 1 Detik" untuk membagi lintasan keduanya ke jatah waktu yang adil.'
      }
      topSlot={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleToggleSlice}
            aria-pressed={isSliced}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold transition-transform active:scale-[0.98] cursor-pointer sm:text-sm ${
              isSliced
                ? 'border border-[#6ca6ff] bg-[#131e31] text-[#f4f3ef]'
                : 'bg-[#f4f3ef] text-[#101115] hover:opacity-90'
            }`}
          >
            <Scissors className="h-4 w-4" aria-hidden="true" />
            <span>{isSliced ? 'Potongan per 1 Detik Aktif' : 'Potong Rata per 1 Detik'}</span>
          </button>

          {isSliced ? (
            <div className="flex items-center gap-3 font-hud text-xs font-bold tabular-nums">
              <span className="text-[#6ca6ff]">A: 5 m/detik</span>
              <span className="text-[#6f7485]">vs</span>
              <span className="text-[#f4a668]">B: 10 m/detik</span>
            </div>
          ) : null}
        </div>
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handlePickBike('A')}
            className={`min-h-11 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
              picked === 'A'
                ? 'border-[#f6d878]/75 bg-[#1b1912] text-[#f6d878]'
                : 'border-[#242731] bg-[#13151b] text-[#d8dae2] hover:border-[#4b5163] hover:text-white'
            }`}
          >
            Sepeda A lebih cepat
          </button>
          <button
            type="button"
            onClick={() => handlePickBike('B')}
            className={`min-h-11 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
              picked === 'B'
                ? 'border-[#7fd1a8] bg-[#11211b] text-[#7fd1a8]'
                : 'border-[#242731] bg-[#13151b] text-[#d8dae2] hover:border-[#4b5163] hover:text-white'
            }`}
          >
            Sepeda B lebih cepat
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 264"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Perbandingan lintasan Sepeda A 30 meter dalam 6 detik dan Sepeda B 20 meter dalam 2 detik"
        >
          {/* SEPEDA A: 30m dalam 6 detik -> 6 ruas x 5m (70px per ruas) */}
          <text x={X0} y="42" fontSize="12.5" fontWeight="700" fill={CHALK_PALETTE.blue}>
            Sepeda A: 30 meter dalam 6 detik
          </text>

          <g filter={filterUrl}>
            <rect
              x={X0}
              y="56"
              width={30 * PX_PER_M}
              height="34"
              rx="6"
              fill="#121a28"
              stroke={CHALK_PALETTE.blue}
              strokeWidth="2.3"
            />
          </g>

          {isSliced ? (
            <g>
              {/* Sorotan ruas 1 detik pertama (5m = 70px) */}
              <rect
                x={X0}
                y="56"
                width={5 * PX_PER_M}
                height="34"
                rx="6"
                fill={CHALK_PALETTE.blue}
                opacity="0.28"
              />
              {[1, 2, 3, 4, 5].map((i) => {
                const x = X0 + i * 5 * PX_PER_M
                return (
                  <line
                    key={`sa-${i}`}
                    x1={x}
                    y1="56"
                    x2={x}
                    y2="90"
                    stroke={CHALK_PALETTE.blue}
                    strokeWidth="1.6"
                    strokeDasharray="3 3"
                  />
                )
              })}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <text
                  key={`ta-${i}`}
                  x={X0 + i * 5 * PX_PER_M + 35}
                  y="77"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={i === 0 ? CHALK_PALETTE.white : CHALK_PALETTE.blue}
                  className="font-hud tabular-nums"
                >
                  5 m
                </text>
              ))}
              {/* Lencana 5 m/detik */}
              <rect
                x="520"
                y="58"
                width="94"
                height="30"
                rx="8"
                fill="#131e31"
                stroke={CHALK_PALETTE.blue}
                strokeWidth="1.6"
              />
              <text
                x="567"
                y="77"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={CHALK_PALETTE.blue}
                className="font-hud tabular-nums"
              >
                5 m/dtk
              </text>
            </g>
          ) : (
            <text
              x={X0 + 15 * PX_PER_M}
              y="77"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={CHALK_PALETTE.blue}
              className="font-hud"
            >
              30 meter total (6 detik)
            </text>
          )}

          {/* SEPEDA B: 20m dalam 2 detik -> 2 ruas x 10m (140px per ruas) */}
          <text x={X0} y="148" fontSize="12.5" fontWeight="700" fill={CHALK_PALETTE.orange}>
            Sepeda B: 20 meter dalam 2 detik
          </text>

          <g filter={filterUrl}>
            <rect
              x={X0}
              y="162"
              width={20 * PX_PER_M}
              height="34"
              rx="6"
              fill="#221912"
              stroke={CHALK_PALETTE.orange}
              strokeWidth="2.3"
            />
          </g>

          {isSliced ? (
            <g>
              {/* Sorotan ruas 1 detik pertama (10m = 140px) */}
              <rect
                x={X0}
                y="162"
                width={10 * PX_PER_M}
                height="34"
                rx="6"
                fill={CHALK_PALETTE.orange}
                opacity="0.3"
              />
              <line
                x1={X0 + 10 * PX_PER_M}
                y1="162"
                x2={X0 + 10 * PX_PER_M}
                y2="196"
                stroke={CHALK_PALETTE.orange}
                strokeWidth="1.8"
                strokeDasharray="3 3"
              />
              <text
                x={X0 + 5 * PX_PER_M}
                y="183"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={CHALK_PALETTE.white}
                className="font-hud tabular-nums"
              >
                10 m (1 dtk)
              </text>
              <text
                x={X0 + 15 * PX_PER_M}
                y="183"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={CHALK_PALETTE.orange}
                className="font-hud tabular-nums"
              >
                10 m
              </text>

              {/* Lencana 10 m/detik */}
              <rect
                x="520"
                y="164"
                width="94"
                height="30"
                rx="8"
                fill="#11211b"
                stroke={CHALK_PALETTE.green}
                strokeWidth="1.8"
              />
              <text
                x="567"
                y="183"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={CHALK_PALETTE.green}
                className="font-hud tabular-nums"
              >
                10 m/dtk
              </text>

              {/* Catatan Perbandingan 1 Detik */}
              <text x={X0} y="226" fontSize="11.5" fill={CHALK_PALETTE.green}>
                Dalam 1 detik pertama: B melesat 10 m (2x lebih jauh dari A yang cuma 5 m)!
              </text>
            </g>
          ) : (
            <text
              x={X0 + 10 * PX_PER_M}
              y="183"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={CHALK_PALETTE.orange}
              className="font-hud"
            >
              20 meter total (2 detik)
            </text>
          )}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
