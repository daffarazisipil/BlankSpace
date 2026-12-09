import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface ParallelogramDeriveSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type DerivePhase = 'A' | 'B'

export function ParallelogramDeriveSandbox({
  step,
  callbacks,
  isSolved,
}: ParallelogramDeriveSandboxProps) {
  const [phase, setPhase] = useState<DerivePhase>(isSolved ? 'B' : 'A')
  const [deriveStep, setDeriveStep] = useState<0 | 1 | 2 | 3>(isSolved ? 3 : 0)
  const [angleDeg, setAngleDeg] = useState<number>(isSolved ? 60 : 90)

  const handleDeriveStep = (next: 1 | 2 | 3) => {
    chalkSfx.unlockAudio()
    setDeriveStep(next)
    if (next === 3) {
      chalkSfx.snap()
    } else {
      chalkSfx.chalkStroke({ fromGesture: true })
    }
  }

  const handleAngleChange = (deg: number) => {
    chalkSfx.unlockAudio()
    setAngleDeg(deg)
    chalkSfx.tick()

    if (deg === 0 || deg === 60 || deg === 90 || deg === 120 || deg === 180) {
      window.setTimeout(() => chalkSfx.snap(), 60)
    }

    if (deg === 60 && !isSolved) {
      window.setTimeout(() => chalkSfx.correct(), 220)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }

  // Hitungan live untuk Fase B (A = 5 N, B = 3 N)
  const rad = (angleDeg * Math.PI) / 180
  const cosVal = Math.cos(rad)
  const rSq = 25 + 9 + 30 * cosVal
  const rVal = Math.sqrt(Math.max(0, rSq))
  const rSqDisplay = Math.abs(rSq - Math.round(rSq)) < 0.02 ? String(Math.round(rSq)) : rSq.toFixed(1)
  const rDisplay = Math.abs(rVal - Math.round(rVal)) < 0.02 ? String(Math.round(rVal)) : rVal.toFixed(2)

  // Koordinat Fase B (origin (138, 196), skala 24px/N)
  const oxB = 138
  const oyB = 196
  const scaleB = 23
  const axB = oxB + 5 * scaleB // 253
  const bxB = oxB + Math.cos(rad) * 3 * scaleB
  const byB = oyB - Math.sin(rad) * 3 * scaleB
  const rxB = axB + Math.cos(rad) * 3 * scaleB
  const ryB = oyB - Math.sin(rad) * 3 * scaleB

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`vmath-para-${phase}-${deriveStep}-${angleDeg}`}
      insight={
        phase === 'A'
          ? deriveStep === 0
            ? 'Jajargenjang tidak punya sudut siku-siku. Klik langkah 1 untuk membuat segitiga siku-siku buatan!'
            : deriveStep === 1
              ? 'Garis bantu memunculkan Segitiga Besar beralas (A + B cos θ) dan Segitiga Kecil bersisi miring B.'
              : deriveStep === 2
                ? 'Perhatikan dua suku ujung kanan: (B cos θ)² + (B sin θ)². Lihat segitiga kecil di gambar!'
                : 'Pythagoras segitiga kecil membuktikan (B cos θ)² + (B sin θ)² = B²! Rumus jajargenjang lahir 100% dari Pythagoras.'
          : angleDeg === 60
            ? 'Misi tuntas! Di 60° (cos 60° = 0,5), gaya 5 N dan 3 N menghasilkan √49 = 7 N.'
            : angleDeg === 0
              ? 'Di 0° (searah): cos 0° = 1 -> √64 = 8 N (persis 5 + 3).'
              : angleDeg === 90
                ? 'Di 90° (tegak lurus): cos 90° = 0 -> suku 2AB cos θ hilang, balik jadi Pythagoras √34!'
                : angleDeg === 180
                  ? 'Di 180° (berlawanan): cos 180° = -1 -> √4 = 2 N (persis 5 - 3).'
                  : 'Misi mini: geser sudut sampai tepat di 60° untuk membuktikan hasil 7 N!'
      }
      bottomSlot={
        <div className="space-y-3">
          {/* Tab Fase A / Fase B */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                chalkSfx.unlockAudio()
                chalkSfx.chalkStroke({ fromGesture: true })
                setPhase('A')
              }}
              className={`min-h-10 rounded-lg border px-3 text-xs font-bold transition-colors cursor-pointer ${
                phase === 'A'
                  ? 'border-[#7ba4ff] bg-[#162033] text-[#7ba4ff]'
                  : 'border-[#262a34] bg-[#13151b] text-[#9ea2b0] hover:text-[#f4f3ef]'
              }`}
            >
              Fase A · Turunkan Rumus (3 Klik)
            </button>
            <button
              type="button"
              onClick={() => {
                chalkSfx.unlockAudio()
                chalkSfx.chalkStroke({ fromGesture: true })
                setPhase('B')
              }}
              className={`min-h-10 rounded-lg border px-3 text-xs font-bold transition-colors cursor-pointer ${
                phase === 'B'
                  ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                  : 'border-[#262a34] bg-[#13151b] text-[#9ea2b0] hover:text-[#f4f3ef]'
              }`}
            >
              Fase B · Tes Rumus (0°–180°)
            </button>
          </div>

          {phase === 'A' ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => handleDeriveStep(1)}
                  className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    deriveStep >= 1
                      ? 'border-[#f6e27f] bg-[#221f13] text-[#f6e27f]'
                      : 'border-[#3a3f4d] bg-[#181b24] text-[#f4f3ef] hover:border-[#f6e27f]'
                  }`}
                >
                  1. Tarik Garis Bantu
                </button>
                <button
                  type="button"
                  disabled={deriveStep < 1}
                  onClick={() => handleDeriveStep(2)}
                  className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                    deriveStep >= 2
                      ? 'border-[#7ba4ff] bg-[#162033] text-[#7ba4ff]'
                      : 'border-[#3a3f4d] bg-[#181b24] text-[#f4f3ef] hover:border-[#7ba4ff]'
                  }`}
                >
                  2. Pythagoras Besar
                </button>
                <button
                  type="button"
                  disabled={deriveStep < 2}
                  onClick={() => handleDeriveStep(3)}
                  className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                    deriveStep >= 3
                      ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                      : 'border-[#3a3f4d] bg-[#181b24] text-[#f4f3ef] hover:border-[#7fd1a8]'
                  }`}
                >
                  3. Trik Segitiga Kecil
                </button>
              </div>
              {deriveStep === 3 ? (
                <button
                  type="button"
                  onClick={() => {
                    chalkSfx.unlockAudio()
                    chalkSfx.chalkStroke({ fromGesture: true })
                    setPhase('B')
                  }}
                  className="min-h-11 w-full rounded-xl bg-[#f4f3ef] px-4 text-xs font-bold text-[#101115] transition-opacity hover:opacity-90 cursor-pointer"
                >
                  Lanjut ke Fase B: Uji Sudut ke 60° →
                </button>
              ) : null}
            </div>
          ) : (
            <div className="space-y-2.5 rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#c7cad4]">
                  Misi: Geser sudut ke <span className="text-[#7fd1a8]">60°</span> (A = 5 N, B = 3 N)
                </span>
                <span className="font-hud text-sm text-[#f6e27f] tabular-nums">θ = {angleDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={180}
                step={5}
                value={angleDeg}
                onChange={(e) => handleAngleChange(Number(e.target.value))}
                aria-label="Sudut antara dua vektor A dan B"
                className="w-full accent-[#7fd1a8] cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {[0, 60, 90, 120, 180].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAngleChange(preset)}
                    className={`min-h-8 rounded-lg border px-2.5 text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                      angleDeg === preset
                        ? preset === 60
                          ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                          : 'border-[#f6e27f] bg-[#221f13] text-[#f6e27f]'
                        : 'border-[#2a2e3a] bg-[#15171d] text-[#9ea2b0] hover:text-[#f4f3ef]'
                    }`}
                  >
                    {preset}°{preset === 60 ? ' ★' : ''}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      }
    >
      {({ filterUrl }) =>
        phase === 'A' ? (
          <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
            {/* KIRI: Ilustrasi SVG Jajargenjang & Garis Bantu */}
            <div className="md:col-span-5">
              <svg
                viewBox="0 0 272 252"
                className="h-auto w-full"
                role="img"
                aria-label="Penurunan visual rumus resultan jajargenjang murni dari Pythagoras segitiga besar dan trik segitiga kecil"
              >
                {deriveStep === 3 ? (
                  <polygon
                    points="170,206 224,206 224,114"
                    fill="rgba(246, 226, 127, 0.16)"
                    stroke={CHALK_PALETTE.amber}
                    strokeWidth="1.6"
                  />
                ) : null}

                <g filter={filterUrl}>
                  <line
                    x1="98"
                    y1="114"
                    x2="224"
                    y2="114"
                    stroke={CHALK_PALETTE.muted}
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                  />
                  <line
                    x1="170"
                    y1="206"
                    x2="224"
                    y2="114"
                    stroke={deriveStep === 3 ? CHALK_PALETTE.amber : CHALK_PALETTE.blue}
                    strokeWidth={deriveStep === 3 ? 3 : 2}
                    strokeDasharray={deriveStep >= 1 ? undefined : '5 5'}
                  />
                  <path
                    d="M 74 206 A 30 30 0 0 0 60 181"
                    fill="none"
                    stroke={CHALK_PALETTE.amber}
                    strokeWidth="1.8"
                  />

                  {deriveStep >= 1 ? (
                    <>
                      <line
                        x1="170"
                        y1="206"
                        x2="224"
                        y2="206"
                        stroke={CHALK_PALETTE.amber}
                        strokeWidth="2.4"
                        strokeDasharray="5 4"
                        data-chalk-draw="true"
                      />
                      <line
                        x1="224"
                        y1="114"
                        x2="224"
                        y2="206"
                        stroke={CHALK_PALETTE.coral}
                        strokeWidth="2.4"
                        strokeDasharray="5 4"
                      />
                      <path
                        d="M 212 206 L 212 194 L 224 194"
                        fill="none"
                        stroke={CHALK_PALETTE.white}
                        strokeWidth="1.8"
                      />
                      <path
                        d="M 194 206 A 24 24 0 0 0 182 186"
                        fill="none"
                        stroke={CHALK_PALETTE.amber}
                        strokeWidth="1.8"
                      />
                    </>
                  ) : null}
                </g>

                <ChalkArrow
                  x1={44}
                  y1={206}
                  x2={170}
                  y2={206}
                  color={CHALK_PALETTE.white}
                  strokeWidth={3.2}
                  showOriginDot
                  filterUrl={filterUrl}
                />
                <ChalkArrow
                  x1={44}
                  y1={206}
                  x2={98}
                  y2={114}
                  color={CHALK_PALETTE.blue}
                  strokeWidth={3.2}
                  filterUrl={filterUrl}
                />
                <ChalkArrow
                  x1={44}
                  y1={206}
                  x2={224}
                  y2={114}
                  color={CHALK_PALETTE.green}
                  strokeWidth={3.6}
                  filterUrl={filterUrl}
                />

                {/* LAYER TEKS TAJAM (ZERO FILTER) */}
                <g>
                  <text x="106" y="226" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="13" fontWeight="700">
                    A
                  </text>
                  <text x="60" y="152" fill={CHALK_PALETTE.blue} fontSize="13" fontWeight="700">
                    B
                  </text>
                  <text x="128" y="150" fill={CHALK_PALETTE.green} fontSize="13.5" fontWeight="700">
                    R
                  </text>
                  <text x="76" y="192" fill={CHALK_PALETTE.amber} fontSize="12" fontWeight="700">
                    θ
                  </text>

                  {deriveStep >= 1 ? (
                    <>
                      <text x="198" y="226" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="11.5" fontWeight="700">
                        B cos θ
                      </text>
                      <text x="234" y="164" fill={CHALK_PALETTE.coral} fontSize="11.5" fontWeight="700">
                        B sin θ
                      </text>
                      <text x="184" y="154" fill={CHALK_PALETTE.blue} fontSize="11.5" fontWeight="700">
                        B
                      </text>
                      <text x="195" y="196" fill={CHALK_PALETTE.amber} fontSize="11" fontWeight="700">
                        θ
                      </text>
                    </>
                  ) : null}
                </g>
              </svg>
            </div>

            {/* KANAN: Kartu Penurunan Aljabar KaTeX ('=' Sejajar Vertikal) */}
            <div className="space-y-2.5 md:col-span-7">
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                Penurunan Murni dari Pythagoras (0 Hafalan)
              </p>

              {deriveStep === 0 ? (
                <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-4 text-sm text-[#c7cad4]">
                  <p className="font-semibold text-[#f4f3ef]">Belum ada sudut siku-siku di sini!</p>
                  <p className="mt-1 text-xs text-[#9ea2b0]">
                    Klik <strong className="text-[#f6d878]">&ldquo;1. Tarik Garis Bantu&rdquo;</strong> di bawah untuk
                    menciptakan segitiga siku-siku besar.
                  </p>
                </div>
              ) : null}

              {deriveStep >= 1 ? (
                <div className="rounded-xl border border-[#f6d878]/45 bg-[#f6d878]/[0.06] px-3.5 py-2.5">
                  <p className="mb-1 text-xs font-bold text-[#f6d878]">1) Segitiga Besar terbentuk:</p>
                  <div className="overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                    <MathFormula
                      latex={`\\text{Alas} = A + B\\cos\\theta \\qquad \\text{Tinggi} = B\\sin\\theta`}
                    />
                  </div>
                </div>
              ) : null}

              {deriveStep >= 2 ? (
                <div className="rounded-xl border border-[#6ca6ff]/45 bg-[#6ca6ff]/[0.06] px-3.5 py-2.5">
                  <p className="mb-1 text-xs font-bold text-[#6ca6ff]">
                    2) Pasang Pythagoras Segitiga Besar:
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                    <MathFormula
                      latex={
                        deriveStep === 3
                          ? `\\begin{aligned} R^2 &= (A + B\\cos\\theta)^2 + (B\\sin\\theta)^2 \\\\[3pt] &= A^2 + 2AB\\cos\\theta \\\\ &\\quad + \\underbrace{(B\\cos\\theta)^2 + (B\\sin\\theta)^2}_{B^2\\text{ (segitiga kecil)}} \\\\[4pt] &= A^2 + B^2 + 2AB\\cos\\theta \\\\[3pt] R &= \\sqrt{A^2 + B^2 + 2AB\\cos\\theta} \\end{aligned}`
                          : `\\begin{aligned} R^2 &= (A + B\\cos\\theta)^2 + (B\\sin\\theta)^2 \\\\[3pt] &= A^2 + 2AB\\cos\\theta \\\\ &\\quad + (B\\cos\\theta)^2 + (B\\sin\\theta)^2 \\end{aligned}`
                      }
                    />
                  </div>
                </div>
              ) : null}

              {deriveStep === 3 ? (
                <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.08] px-3.5 py-2 text-xs text-[#7fd1a8]">
                  <strong>3) Trik Segitiga Kecil:</strong> alas <MathFormula latex="B\cos\theta" /> dan tinggi{' '}
                  <MathFormula latex="B\sin\theta" /> sisi miringnya <MathFormula latex="B" />, jadi jumlah kuadratnya otomatis{' '}
                  <MathFormula latex="B^2" />.
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
            {/* KIRI: Simulasi Jajargenjang Dinamis */}
            <div className="md:col-span-6">
              <svg
                viewBox="0 0 364 248"
                className="h-auto w-full"
                role="img"
                aria-label="Simulasi slider sudut antara dua vektor 5 N dan 3 N dari 0 sampai 180 derajat"
              >
                <g filter={filterUrl}>
                  {angleDeg > 0 && angleDeg < 180 ? (
                    <>
                      <line
                        x1={bxB}
                        y1={byB}
                        x2={rxB}
                        y2={ryB}
                        stroke={CHALK_PALETTE.muted}
                        strokeWidth="1.4"
                        strokeDasharray="5 4"
                      />
                      <line
                        x1={axB}
                        y1={oyB}
                        x2={rxB}
                        y2={ryB}
                        stroke={CHALK_PALETTE.muted}
                        strokeWidth="1.4"
                        strokeDasharray="5 4"
                      />
                    </>
                  ) : null}
                </g>

                <ChalkArrow
                  x1={oxB}
                  y1={oyB}
                  x2={axB}
                  y2={oyB}
                  color={CHALK_PALETTE.white}
                  strokeWidth={3}
                  showOriginDot
                  filterUrl={filterUrl}
                />
                <ChalkArrow
                  x1={oxB}
                  y1={oyB}
                  x2={bxB}
                  y2={byB}
                  color={CHALK_PALETTE.blue}
                  strokeWidth={3}
                  filterUrl={filterUrl}
                />
                <ChalkArrow
                  x1={oxB}
                  y1={oyB}
                  x2={rxB}
                  y2={ryB}
                  color={angleDeg === 60 ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                  strokeWidth={3.8}
                  filterUrl={filterUrl}
                />

                {/* LAYER TEKS TAJAM */}
                <g>
                  <text x={(oxB + axB) / 2} y={oyB + 20} textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="12" fontWeight="700">
                    A = 5 N
                  </text>
                  <text
                    x={bxB - (angleDeg > 90 ? 12 : -8)}
                    y={byB - 10}
                    textAnchor="middle"
                    fill={CHALK_PALETTE.blue}
                    fontSize="12"
                    fontWeight="700"
                  >
                    B = 3 N
                  </text>
                  <text
                    x={rxB}
                    y={ryB - 10}
                    textAnchor="end"
                    fill={angleDeg === 60 ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                    fontSize="12"
                    fontWeight="700"
                  >
                    R = {rDisplay.replace('.', ',')} N
                  </text>
                </g>
              </svg>
            </div>

            {/* KANAN: Hitungan KaTeX ('=' Sejajar Vertikal) */}
            <div className="space-y-3 md:col-span-6">
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                Fase B · Hitungan Langsung (θ = {angleDeg}°)
              </p>

              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <div className="overflow-x-auto overflow-y-hidden py-1 text-sm text-[#f4f3ef]">
                  <MathFormula
                    latex={`\\begin{aligned} \\cos ${angleDeg}^\\circ &= ${cosVal.toFixed(2).replace('.', ',')} \\\\[4pt] R &= \\sqrt{5^2 + 3^2 + 2(5)(3)\\cos ${angleDeg}^\\circ} \\\\[4pt] &= \\sqrt{${rSqDisplay.replace('.', ',')}} \\\\ &= ${rDisplay.replace('.', ',')}\\text{ N} \\end{aligned}`}
                  />
                </div>
              </div>

              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                  angleDeg === 60
                    ? 'border-[#7fd1a8]/60 bg-[#7fd1a8]/10 text-[#7fd1a8]'
                    : 'border-[#2a2e3a] bg-[#13151b] text-[#d8dae2]'
                }`}
              >
                <p className="font-bold">
                  {angleDeg === 60
                    ? '✓ Target 60° tercapai! R = 7 N'
                    : angleDeg === 0
                      ? 'Sudut 0°: searah maksimal (5 + 3 = 8 N)'
                      : angleDeg === 90
                        ? 'Sudut 90°: balik ke Pythagoras biasa!'
                        : angleDeg === 180
                          ? 'Sudut 180°: saling lawan (5 − 3 = 2 N)'
                          : 'Coba arahkan slider ke 60°!'}
                </p>
                <p className="mt-0.5 text-[11px] text-[#9ea2b0]">
                  {angleDeg === 60
                    ? '25 + 9 + 15 = 49, akarnya tepat 7 N.'
                    : 'Amati perubahan suku +2AB cos θ di atas.'}
                </p>
              </div>
            </div>
          </div>
        )
      }
    </ChalkboardEngine>
  )
}
