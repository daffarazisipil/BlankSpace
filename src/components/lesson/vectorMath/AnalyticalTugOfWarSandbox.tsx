import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface AnalyticalTugOfWarSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function AnalyticalTugOfWarSandbox({
  step,
  callbacks,
  isSolved,
}: AnalyticalTugOfWarSandboxProps) {
  const [stage, setStage] = useState<0 | 1 | 2 | 3 | 4>(isSolved ? 4 : 0)

  const handleStage = (next: 1 | 2 | 3 | 4) => {
    chalkSfx.unlockAudio()
    setStage(next)
    if (next === 1) {
      chalkSfx.chalkStroke({ fromGesture: true })
    } else if (next === 2) {
      chalkSfx.tick()
    } else if (next === 3) {
      chalkSfx.snap()
    } else {
      chalkSfx.snap()
      if (!isSolved) {
        window.setTimeout(() => chalkSfx.correct(), 220)
        const fb = step.feedback?.correct
        callbacks.onSolved(
          fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
        )
      }
    }
  }

  // Pusat kotak di (154, 148), skala 14px per N
  const cx = 154
  const cy = 148
  const sc = 14

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`vmath-tug-${stage}`}
      insight={
        stage === 0
          ? 'Ada 3 gaya sekaligus menarik satu kotak. Mulai dari langkah 1: pecah dulu panah yang miring!'
          : stage === 1
            ? 'F1 = 10 N (37°) dipecah menjadi +8 N ke kanan dan +6 N ke atas. Sekarang semua panah sejajar sumbu!'
            : stage === 2
              ? 'Tarik tambang per sumbu: kanan-kiri menang +3 N (kanan), atas-bawah menang +4 N (atas).'
              : stage === 3
                ? 'Sisa ΣFx = +3 N dan ΣFy = +4 N digabung balik dengan Pythagoras -> panjang total R = 5 N!'
                : 'Seberapa tinggi naik dibanding seberapa jauh maju (Depan/Samping = 4/3) itulah rasio kemiringan tan α -> 53°!'
      }
      bottomSlot={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => handleStage(1)}
            className={`min-h-11 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
              stage >= 1
                ? 'border-[#f6e27f] bg-[#221f13] text-[#f6e27f]'
                : 'border-[#3a3f4d] bg-[#181b24] text-[#f4f3ef] hover:border-[#f6e27f]'
            }`}
          >
            1. Pecah Panah
          </button>
          <button
            type="button"
            disabled={stage < 1}
            onClick={() => handleStage(2)}
            className={`min-h-11 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
              stage >= 2
                ? 'border-[#7ba4ff] bg-[#162033] text-[#7ba4ff]'
                : 'border-[#3a3f4d] bg-[#181b24] text-[#f4f3ef] hover:border-[#7ba4ff]'
            }`}
          >
            2. Tarik Tambang
          </button>
          <button
            type="button"
            disabled={stage < 2}
            onClick={() => handleStage(3)}
            className={`min-h-11 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
              stage >= 3
                ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                : 'border-[#3a3f4d] bg-[#181b24] text-[#f4f3ef] hover:border-[#7fd1a8]'
            }`}
          >
            3. Gabung Balik
          </button>
          <button
            type="button"
            disabled={stage < 3}
            onClick={() => handleStage(4)}
            className={`min-h-11 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
              stage >= 4
                ? 'border-[#c4a1ff] bg-[#1f182e] text-[#c4a1ff]'
                : 'border-[#3a3f4d] bg-[#181b24] text-[#f4f3ef] hover:border-[#c4a1ff]'
            }`}
          >
            4. Cek Arah (tan α)
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Ilustrasi SVG Gaya & Tarik Tambang */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 306 256"
              className="h-auto w-full"
              role="img"
              aria-label="Metode analitis tiga gaya dengan tarik tambang sumbu X dan Y, Pythagoras 5 N, dan penurunan sudut tan alfa 53 derajat"
            >
              <g filter={filterUrl}>
                <line
                  x1="34"
                  y1={cy}
                  x2="288"
                  y2={cy}
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <line
                  x1={cx}
                  y1="30"
                  x2={cx}
                  y2="236"
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <rect
                  x={cx - 11}
                  y={cy - 11}
                  width="22"
                  height="22"
                  rx="4"
                  fill="#1b1e27"
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="1.8"
                />
              </g>

              {stage <= 1 ? (
                <>
                  <ChalkArrow
                    x1={cx}
                    y1={cy}
                    x2={cx + 8 * sc}
                    y2={cy - 6 * sc}
                    color={CHALK_PALETTE.blue}
                    strokeWidth={stage === 1 ? 2.2 : 3.2}
                    dashed={stage === 1}
                    filterUrl={filterUrl}
                  />
                  <ChalkArrow
                    x1={cx}
                    y1={cy}
                    x2={cx - 5 * sc}
                    y2={cy}
                    color={CHALK_PALETTE.coral}
                    strokeWidth={3}
                    filterUrl={filterUrl}
                  />
                  <ChalkArrow
                    x1={cx}
                    y1={cy}
                    x2={cx}
                    y2={cy + 2 * sc + 14}
                    color={CHALK_PALETTE.coral}
                    strokeWidth={3}
                    filterUrl={filterUrl}
                  />

                  {stage === 1 ? (
                    <>
                      <ChalkArrow
                        x1={cx}
                        y1={cy}
                        x2={cx + 8 * sc}
                        y2={cy}
                        color={CHALK_PALETTE.amber}
                        strokeWidth={3.4}
                        filterUrl={filterUrl}
                        animateDraw
                        durationMs={340}
                      />
                      <ChalkArrow
                        x1={cx}
                        y1={cy}
                        x2={cx}
                        y2={cy - 6 * sc}
                        color={CHALK_PALETTE.amber}
                        strokeWidth={3.4}
                        filterUrl={filterUrl}
                        animateDraw
                        delayMs={140}
                        durationMs={340}
                      />
                    </>
                  ) : null}
                </>
              ) : null}

              {stage >= 2 ? (
                <>
                  {stage === 4 ? (
                    <polygon
                      points={`${cx},${cy} ${cx + 3 * 22},${cy} ${cx + 3 * 22},${cy - 4 * 22}`}
                      fill="rgba(196, 161, 255, 0.14)"
                      stroke={CHALK_PALETTE.lavender}
                      strokeWidth="1.4"
                    />
                  ) : null}

                  <ChalkArrow
                    x1={cx}
                    y1={cy}
                    x2={cx + 3 * 22}
                    y2={cy}
                    color={CHALK_PALETTE.amber}
                    strokeWidth={3.4}
                    filterUrl={filterUrl}
                  />
                  <ChalkArrow
                    x1={stage >= 3 ? cx + 3 * 22 : cx}
                    y1={cy}
                    x2={stage >= 3 ? cx + 3 * 22 : cx}
                    y2={cy - 4 * 22}
                    color={CHALK_PALETTE.blue}
                    strokeWidth={3.4}
                    filterUrl={filterUrl}
                  />

                  {stage >= 3 ? (
                    <>
                      <g filter={filterUrl}>
                        <path
                          d={`M ${cx + 3 * 22 - 12} ${cy} L ${cx + 3 * 22 - 12} ${cy - 12} L ${cx + 3 * 22} ${cy - 12}`}
                          fill="none"
                          stroke={CHALK_PALETTE.white}
                          strokeWidth="1.8"
                        />
                        {stage === 4 ? (
                          <path
                            d={`M ${cx + 28} ${cy} A 28 28 0 0 0 ${cx + 17} ${cy - 22}`}
                            fill="none"
                            stroke={CHALK_PALETTE.lavender}
                            strokeWidth="2.4"
                          />
                        ) : null}
                      </g>
                      <ChalkArrow
                        x1={cx}
                        y1={cy}
                        x2={cx + 3 * 22}
                        y2={cy - 4 * 22}
                        color={CHALK_PALETTE.green}
                        strokeWidth={3.8}
                        filterUrl={filterUrl}
                        animateDraw={stage === 3}
                        durationMs={360}
                      />
                    </>
                  ) : null}
                </>
              ) : null}

              {/* LAYER TEKS TAJAM (ZERO FILTER) */}
              <g>
                <text x="286" y={cy + 14} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10.5">
                  +X
                </text>
                <text x={cx + 8} y="36" fill={CHALK_PALETTE.muted} fontSize="10.5">
                  +Y
                </text>

                {stage <= 1 ? (
                  <>
                    <text x={cx + 76} y={cy - 68} fill={CHALK_PALETTE.blue} fontSize="11.5" fontWeight="700">
                      F1 = 10 N (37°)
                    </text>
                    <text x={cx - 46} y={cy - 10} textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="11.5" fontWeight="700">
                      F2 = 5 N
                    </text>
                    <text x={cx + 12} y={cy + 44} fill={CHALK_PALETTE.coral} fontSize="11.5" fontWeight="700">
                      F3 = 2 N
                    </text>
                    {stage === 1 ? (
                      <>
                        <text x={cx + 76} y={cy + 17} textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="11.5" fontWeight="700">
                          +8 N
                        </text>
                        <text x={cx - 10} y={cy - 54} textAnchor="end" fill={CHALK_PALETTE.amber} fontSize="11.5" fontWeight="700">
                          +6 N
                        </text>
                      </>
                    ) : null}
                  </>
                ) : (
                  <>
                    <text x={cx + 33} y={cy + 18} textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="12" fontWeight="700">
                      ΣFx = +3 N
                    </text>
                    {stage === 4 ? (
                      <text x={cx + 33} y={cy + 32} textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="10">
                        (Samping)
                      </text>
                    ) : null}
                    <text
                      x={stage >= 3 ? cx + 74 : cx - 10}
                      y={cy - 44}
                      textAnchor={stage >= 3 ? 'start' : 'end'}
                      fill={CHALK_PALETTE.blue}
                      fontSize="12"
                      fontWeight="700"
                    >
                      ΣFy = +4 N
                    </text>
                    {stage === 4 ? (
                      <text x={cx + 74} y={cy - 30} fill={CHALK_PALETTE.blue} fontSize="10">
                        (Depan)
                      </text>
                    ) : null}
                    {stage >= 3 ? (
                      <text x={cx + 18} y={cy - 52} textAnchor="end" fill={CHALK_PALETTE.green} fontSize="12.5" fontWeight="700">
                        R = 5 N
                      </text>
                    ) : null}
                    {stage === 4 ? (
                      <text x={cx + 30} y={cy - 10} fill={CHALK_PALETTE.lavender} fontSize="12" fontWeight="700">
                        α
                      </text>
                    ) : null}
                  </>
                )}
              </g>
            </svg>
          </div>

          {/* KANAN: Rekap Tarik Tambang & Arah KaTeX ('=' Sejajar Vertikal & Pecahan 2 Tingkat) */}
          <div className="space-y-2.5 md:col-span-6">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              Rekap Tarik Tambang Sumbu X &amp; Y
            </p>

            {/* Step 1 */}
            <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 px-3.5 py-2.5">
              <p className={`text-xs font-bold ${stage >= 1 ? 'text-[#f6d878]' : 'text-[#9ea2b0]'}`}>
                1) Pecah panah miring F₁ (10 N, 37°):
              </p>
              {stage >= 1 ? (
                <div className="mt-1 grid grid-cols-2 gap-3 overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef]">
                  <MathFormula
                    latex={`\\begin{aligned} F_{1x} &= 10\\cos 37^\\circ \\\\ &= 10 \\times 0{,}8 \\\\ &= +8\\text{ N} \\end{aligned}`}
                  />
                  <MathFormula
                    latex={`\\begin{aligned} F_{1y} &= 10\\sin 37^\\circ \\\\ &= 10 \\times 0{,}6 \\\\ &= +6\\text{ N} \\end{aligned}`}
                  />
                </div>
              ) : (
                <p className="mt-1 text-xs text-[#9ea2b0]">
                  Klik &ldquo;1. Pecah Panah&rdquo; agar semua sejajar sumbu X &amp; Y.
                </p>
              )}
            </div>

            {/* Step 2 */}
            {stage >= 2 ? (
              <div className="rounded-xl border border-[#6ca6ff]/45 bg-[#6ca6ff]/[0.06] px-3.5 py-2.5">
                <p className="text-xs font-bold text-[#6ca6ff]">2) Tarik tambang per sumbu:</p>
                <div className="mt-1 grid grid-cols-2 gap-3 overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef]">
                  <MathFormula
                    latex={`\\begin{aligned} \\Sigma F_x &= +8 - 5 \\\\ &= +3\\text{ N (kanan)} \\end{aligned}`}
                  />
                  <MathFormula
                    latex={`\\begin{aligned} \\Sigma F_y &= +6 - 2 \\\\ &= +4\\text{ N (atas)} \\end{aligned}`}
                  />
                </div>
              </div>
            ) : null}

            {/* Step 3 */}
            {stage >= 3 ? (
              <div className="rounded-xl border border-[#7fd1a8]/50 bg-[#7fd1a8]/[0.07] px-3.5 py-2.5">
                <p className="text-xs font-bold text-[#7fd1a8]">3) Gabung balik pakai Pythagoras:</p>
                <div className="mt-1 overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} R &= \\sqrt{(\\Sigma F_x)^2 + (\\Sigma F_y)^2} \\\\ &= \\sqrt{3^2 + 4^2} \\\\ &= \\sqrt{25} \\\\ &= 5\\text{ N} \\end{aligned}`}
                  />
                </div>
              </div>
            ) : null}

            {/* Step 4 */}
            {stage === 4 ? (
              <div className="rounded-xl border border-[#c5a3f5]/55 bg-[#c5a3f5]/[0.09] px-3.5 py-2.5">
                <p className="text-xs font-bold text-[#c5a3f5]">
                  4) Kemiringan = Naik ÷ Maju = Depan ÷ Samping:
                </p>
                <div className="mt-1 overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} \\tan\\alpha &= \\frac{\\text{Depan}}{\\text{Samping}} \\\\[4pt] &= \\frac{\\Sigma F_y}{\\Sigma F_x} \\\\[4pt] &= \\frac{4}{3} \\implies \\alpha = 53^\\circ \\text{ dari } +X \\end{aligned}`}
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
