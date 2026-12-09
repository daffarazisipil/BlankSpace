import { ArrowLeftRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface PipeUnitCompareSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function PipeUnitCompareSandbox({
  step,
  callbacks,
  isSolved,
}: PipeUnitCompareSandboxProps) {
  const [guess, setGuess] = useState<'A' | 'B' | null>(isSolved ? 'A' : null)
  const [isConverted, setIsConverted] = useState<boolean>(isSolved)

  const solvedRef = useRef(isSolved)
  const callbacksRef = useRef(callbacks)
  useEffect(() => {
    callbacksRef.current = callbacks
  }, [callbacks])

  useEffect(() => {
    if (isConverted && guess === 'A' && !solvedRef.current) {
      solvedRef.current = true
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacksRef.current.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }, [isConverted, guess, step.feedback])

  const handleGuess = (pipe: 'A' | 'B') => {
    chalkSfx.unlockAudio()
    setGuess(pipe)

    if (pipe === 'B') {
      chalkSfx.nudge()
      const wrongFb = step.feedback?.incorrect.B
      if (wrongFb) {
        callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
      }
      return
    }

    chalkSfx.snap()
    if (!isConverted) {
      callbacks.onFeedback({
        tone: 'hint',
        text: 'Insting bagus! Sekarang klik "Ubah ke Satuan Sama (cm)" untuk membuktikan seberapa panjang Pipa A dibanding Pipa B.',
      })
    }
  }

  const handleConvert = () => {
    chalkSfx.switchClick(true)
    setIsConverted(true)
    if (guess === 'B' || guess === null) {
      setGuess('A')
    }
  }

  // Skala 3 px per cm mulai x=88 (0 cm -> 150 cm = 450 px, berakhir di x=538)
  const X0 = 88
  const PX_PER_CM = 3

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`pipe-${isConverted ? 'cm' : 'raw'}`}
      insight={
        isConverted
          ? '1,5 meter = 150 cm, ternyata 30 cm lebih panjang daripada 120 cm. Angka tanpa satuan itu buta!'
          : 'Pilih tebakanmu dulu (Pipa A atau Pipa B), lalu klik "Ubah ke Satuan Sama (cm)" untuk membuka skalanya.'
      }
      topSlot={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleGuess('A')}
              className={`inline-flex h-10 items-center rounded-xl border px-3.5 text-xs font-semibold transition-transform active:scale-[0.98] cursor-pointer sm:text-sm ${
                guess === 'A'
                  ? 'border-[#6ca6ff] bg-[#131e31] text-[#f4f3ef]'
                  : 'border-[#242731] bg-[#13151b] text-[#d8dae2] hover:border-[#4b5163]'
              }`}
            >
              Pipa A (1,5 meter)
            </button>
            <button
              type="button"
              onClick={() => handleGuess('B')}
              className={`inline-flex h-10 items-center rounded-xl border px-3.5 text-xs font-semibold transition-transform active:scale-[0.98] cursor-pointer sm:text-sm ${
                guess === 'B'
                  ? 'border-[#f6d878]/75 bg-[#1b1912] text-[#f6d878]'
                  : 'border-[#242731] bg-[#13151b] text-[#d8dae2] hover:border-[#4b5163]'
              }`}
            >
              Pipa B (120 sentimeter)
            </button>
          </div>

          <button
            type="button"
            onClick={handleConvert}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold transition-transform active:scale-[0.98] cursor-pointer sm:text-sm ${
              isConverted
                ? 'border border-[#325949] bg-[#11211b] text-[#7fd1a8]'
                : 'bg-[#f4f3ef] text-[#101115] hover:opacity-90'
            }`}
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span>{isConverted ? 'Sudah dalam Satuan cm' : 'Ubah ke Satuan Sama (cm)'}</span>
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 272"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Perbandingan pipa 1,5 meter dan 120 sentimeter setelah disamakan ke sentimeter"
        >
          {/* PIPA A */}
          <text x={X0} y="42" fontSize="12.5" fontWeight="700" fill={CHALK_PALETTE.blue}>
            Pipa A: {isConverted ? '1,5 meter = 150 cm' : '1,5 meter'}
          </text>

          {!isConverted ? (
            <g>
              {/* Siluet tersamar (panjang visual disamarkan dulu agar tidak membocorkan jawaban) */}
              <g filter={filterUrl}>
                <rect
                  x={X0}
                  y="54"
                  width="380"
                  height="28"
                  rx="6"
                  fill="#141824"
                  stroke={CHALK_PALETTE.blue}
                  strokeWidth="2.2"
                  strokeDasharray="6 5"
                />
              </g>
              <text
                x={X0 + 190}
                y="72"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={CHALK_PALETTE.blue}
                className="font-hud"
              >
                1,5 meter (skala masih tersembunyi)
              </text>
            </g>
          ) : (
            <g>
              {/* 1 meter = 100 cm + 0,5 meter = 50 cm */}
              <rect
                x={X0}
                y="54"
                width={100 * PX_PER_CM}
                height="28"
                rx="5"
                fill="#132033"
                stroke={CHALK_PALETTE.blue}
                strokeWidth="2.4"
                filter={filterUrl}
              />
              <rect
                x={X0 + 100 * PX_PER_CM}
                y="54"
                width={50 * PX_PER_CM}
                height="28"
                rx="5"
                fill="#182b44"
                stroke={CHALK_PALETTE.blue}
                strokeWidth="2.4"
                filter={filterUrl}
              />
              <text
                x={X0 + 50 * PX_PER_CM}
                y="72"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={CHALK_PALETTE.white}
                className="font-hud tabular-nums"
              >
                1 m = 100 cm
              </text>
              <text
                x={X0 + 125 * PX_PER_CM}
                y="72"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={CHALK_PALETTE.blue}
                className="font-hud tabular-nums"
              >
                + 50 cm
              </text>
            </g>
          )}

          {/* PIPA B */}
          <text x={X0} y="132" fontSize="12.5" fontWeight="700" fill={CHALK_PALETTE.amber}>
            Pipa B: 120 cm
          </text>

          {!isConverted ? (
            <g>
              <g filter={filterUrl}>
                <rect
                  x={X0}
                  y="144"
                  width="380"
                  height="28"
                  rx="6"
                  fill="#1c1912"
                  stroke={CHALK_PALETTE.amber}
                  strokeWidth="2.2"
                  strokeDasharray="6 5"
                />
              </g>
              <text
                x={X0 + 190}
                y="162"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={CHALK_PALETTE.amber}
                className="font-hud"
              >
                120 sentimeter (skala masih tersembunyi)
              </text>
            </g>
          ) : (
            <g>
              <rect
                x={X0}
                y="144"
                width={120 * PX_PER_CM}
                height="28"
                rx="5"
                fill="#211c12"
                stroke={CHALK_PALETTE.amber}
                strokeWidth="2.4"
                filter={filterUrl}
              />
              <text
                x={X0 + 60 * PX_PER_CM}
                y="162"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={CHALK_PALETTE.amber}
                className="font-hud tabular-nums"
              >
                120 cm
              </text>

              {/* Panah Selisih +30 cm */}
              <line
                x1={X0 + 120 * PX_PER_CM}
                y1="86"
                x2={X0 + 120 * PX_PER_CM}
                y2="210"
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
              <ChalkArrow
                x1={X0 + 120 * PX_PER_CM}
                y1={158}
                x2={X0 + 150 * PX_PER_CM}
                y2={158}
                color={CHALK_PALETTE.green}
                strokeWidth={3}
                label="+30 cm lebih panjang!"
                labelDx={16}
                labelDy={-16}
                filterUrl={filterUrl}
                animateDraw={true}
                delayMs={60}
                durationMs={560}
              />
            </g>
          )}

          {/* Penggaris Skala Kapur di Bawah Saat Sudah Disamakan ke cm */}
          {isConverted ? (
            <g>
              <line
                x1={X0}
                y1="216"
                x2={X0 + 160 * PX_PER_CM}
                y2="216"
                stroke={CHALK_PALETTE.white}
                strokeWidth="2"
                opacity="0.55"
                filter={filterUrl}
              />
              {[0, 50, 100, 120, 150].map((cm) => {
                const x = X0 + cm * PX_PER_CM
                return (
                  <g key={cm}>
                    <line
                      x1={x}
                      y1="208"
                      x2={x}
                      y2="224"
                      stroke={cm === 150 ? CHALK_PALETTE.blue : cm === 120 ? CHALK_PALETTE.amber : CHALK_PALETTE.guide}
                      strokeWidth="1.8"
                    />
                    <text
                      x={x}
                      y="242"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={cm === 150 ? CHALK_PALETTE.blue : cm === 120 ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                      className="font-hud tabular-nums"
                    >
                      {cm} cm
                    </text>
                  </g>
                )
              })}
            </g>
          ) : null}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
