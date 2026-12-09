import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface RiverPythagorasHookProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
}

type HookChoice = '7' | '5' | '1'

export function RiverPythagorasHook({ step, callbacks }: RiverPythagorasHookProps) {
  const [picked, setPicked] = useState<HookChoice | null>(null)

  const handlePick = (choice: HookChoice) => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === '5') {
      chalkSfx.chalkStroke({ fromGesture: true })
      window.setTimeout(() => chalkSfx.snap(), 260)
      window.setTimeout(() => chalkSfx.correct(), 420)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const key = choice === '7' ? 'seven' : 'one'
    const wrongFb = step.feedback?.incorrect[key]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const showProof = picked === '5'

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`vmath-hook-${picked ?? 'idle'}`}
      insight={
        showProof
          ? 'Jejak perahu menutup jadi segitiga siku-siku (3 dan 4), sehingga laju miringnya selalu dihitung lewat sisi miring Pythagoras = 5 m/s.'
          : 'Bayangkan perahu naik 3 kotak ke Utara sambil ikut geser 4 kotak ke Timur dalam 1 detik.'
      }
      bottomSlot={
        <div className="grid grid-cols-3 gap-2.5">
          {(
            [
              { id: '7', label: '7 m/s' },
              { id: '5', label: '5 m/s' },
              { id: '1', label: '1 m/s' },
            ] as const
          ).map((opt) => {
            const isSelected = picked === opt.id
            const isRight = opt.id === '5'
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt.id)}
                className={`min-h-12 rounded-xl border px-3 py-2.5 text-center font-hud text-sm font-bold tabular-nums transition-transform active:scale-[0.98] cursor-pointer sm:text-base ${
                  isSelected
                    ? isRight
                      ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                      : 'border-[#f2726f] bg-[#241416] text-[#f2726f]'
                    : 'border-[#2a2e3a] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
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
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Grid Sungai & Segitiga Siku-Siku */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 304 240"
              className="h-auto w-full"
              role="img"
              aria-label="Papan tulis grid menunjukkan perahu ke Utara 3 m/s didorong arus ke Timur 4 m/s membentuk segitiga siku-siku dengan sisi miring 5 m/s"
            >
              {/* Grid kapur tipis (5x4 kotak @ 40px) */}
              <g opacity="0.24">
                {[0, 1, 2, 3, 4, 5].map((col) => (
                  <line
                    key={`gx-${col}`}
                    x1={76 + col * 40}
                    y1={36}
                    x2={76 + col * 40}
                    y2={196}
                    stroke={CHALK_PALETTE.muted}
                    strokeWidth="1"
                  />
                ))}
                {[0, 1, 2, 3, 4].map((row) => (
                  <line
                    key={`gy-${row}`}
                    x1={76}
                    y1={36 + row * 40}
                    x2={276}
                    y2={36 + row * 40}
                    stroke={CHALK_PALETTE.muted}
                    strokeWidth="1"
                  />
                ))}
              </g>

              {/* Panah Utara 3 m/s */}
              <ChalkArrow
                x1={116}
                y1={186}
                x2={116}
                y2={66}
                color={CHALK_PALETTE.blue}
                strokeWidth={3.2}
                showOriginDot
                filterUrl={filterUrl}
              />

              {/* Panah Arus Timur 4 m/s */}
              <ChalkArrow
                x1={116}
                y1={showProof ? 66 : 186}
                x2={276}
                y2={showProof ? 66 : 186}
                color={CHALK_PALETTE.amber}
                strokeWidth={3.2}
                filterUrl={filterUrl}
                animateDraw={showProof}
                delayMs={60}
                durationMs={340}
              />

              {showProof ? (
                <g filter={filterUrl}>
                  <path
                    d="M 116 80 L 130 80 L 130 66"
                    fill="none"
                    stroke={CHALK_PALETTE.white}
                    strokeWidth="2"
                  />
                  <line
                    x1={116}
                    y1={186}
                    x2={276}
                    y2={186}
                    stroke={CHALK_PALETTE.muted}
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                  />
                </g>
              ) : (
                <g filter={filterUrl}>
                  <path
                    d="M 116 172 L 130 172 L 130 186"
                    fill="none"
                    stroke={CHALK_PALETTE.muted}
                    strokeWidth="1.8"
                  />
                </g>
              )}

              {showProof ? (
                <ChalkArrow
                  x1={116}
                  y1={186}
                  x2={276}
                  y2={66}
                  color={CHALK_PALETTE.green}
                  strokeWidth={3.8}
                  filterUrl={filterUrl}
                  animateDraw
                  delayMs={240}
                  durationMs={420}
                />
              ) : (
                <g filter={filterUrl}>
                  <line
                    x1={116}
                    y1={186}
                    x2={272}
                    y2={69}
                    stroke={CHALK_PALETTE.muted}
                    strokeWidth="2.2"
                    strokeDasharray="6 6"
                  />
                </g>
              )}

              <g filter={filterUrl}>
                <path
                  d="M 106 194 L 126 194 L 122 202 L 110 202 Z"
                  fill="none"
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </g>

              {/* LAYER TEKS TAJAM (ZERO FILTER) */}
              <g>
                <text x="76" y="25" fill={CHALK_PALETTE.muted} fontSize="11" fontWeight="700">
                  1 kotak = 1 m/s
                </text>
                <text
                  x="104"
                  y="130"
                  textAnchor="end"
                  fill={CHALK_PALETTE.blue}
                  fontSize="12.5"
                  fontWeight="700"
                >
                  3 m/s
                </text>
                <text
                  x="104"
                  y="146"
                  textAnchor="end"
                  fill={CHALK_PALETTE.muted}
                  fontSize="10"
                >
                  (Utara)
                </text>
                <text
                  x="196"
                  y={showProof ? 52 : 208}
                  textAnchor="middle"
                  fill={CHALK_PALETTE.amber}
                  fontSize="12.5"
                  fontWeight="700"
                >
                  Arus 4 m/s (Timur)
                </text>
                <text
                  x="208"
                  y="144"
                  fill={showProof ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
                  fontSize="13"
                  fontWeight="700"
                >
                  {showProof ? 'R = 5 m/s' : 'R = ?'}
                </text>
              </g>
            </svg>
          </div>

          {/* KANAN: Pembuktian KaTeX ('=' Sejajar Vertikal) */}
          <div className="space-y-3 md:col-span-6">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              {showProof ? 'Segitiga Siku-Siku Terbentuk' : 'Dua Gerak Saling Tegak Lurus'}
            </p>

            {showProof ? (
              <>
                <div className="rounded-xl border border-[#7fd1a8]/50 bg-[#7fd1a8]/[0.07] p-3.5 text-[#f4f3ef]">
                  <p className="mb-1.5 text-xs text-[#d8dae2]">
                    Tinggi = <strong>3 m/s</strong> · Alas = <strong>4 m/s</strong>
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-1 text-sm text-[#7fd1a8]">
                    <MathFormula
                      latex={`\\begin{aligned} R &= \\sqrt{3^2 + 4^2} \\\\ &= \\sqrt{25} \\\\ &= 5\\text{ m/s} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#7fd1a8]/40 bg-[#12201b]/70 px-3.5 py-2.5 text-xs">
                  <p className="font-bold text-[#7fd1a8]">Enak kalau pas tegak lurus 90°!</p>
                  <p className="mt-0.5 text-[#d8dae2]">
                    Gimana kalau panahnya miring di sudut nanggung?
                  </p>
                </div>
              </>
            ) : (
              <div className="space-y-2 rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-4 text-sm text-[#d8dae2]">
                <p>
                  Mesin mendorong ke Utara: <strong className="text-[#6ca6ff]">3 m/s</strong>
                </p>
                <p>
                  Arus mendorong ke Timur: <strong className="text-[#f6d878]">4 m/s</strong>
                </p>
                <p className="pt-1 text-xs text-[#9ea2b0]">
                  Pilih tebakanmu di bawah untuk melihat lintasan asli perahunya!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
