import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface RotateRoadVerticalSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type CaseId = 'freefall' | 'down' | 'up'

const CASES: Record<
  CaseId,
  {
    label: string
    v0Latex: string
    v0Num: number
    arrowDir: 'none' | 'down' | 'up'
    desc: string
  }
> = {
  freefall: {
    label: 'Jatuh Bebas (v₀ = 0)',
    v0Latex: 'v_0 = 0\\text{ m/s}',
    v0Num: 0,
    arrowDir: 'none',
    desc: 'Dilepaskan tanpa dorongan. Gravitasi langsung menariknya makin cepat ke bawah (−10, −20, −30 m/s).',
  },
  down: {
    label: 'Lempar Bawah (v₀ = −5)',
    v0Latex: 'v_0 = -5\\text{ m/s}',
    v0Num: -5,
    arrowDir: 'down',
    desc: 'Panah v₀ dan panah g sama-sama ke bawah! Benda langsung dipercepat ke bawah (−15, −25 m/s).',
  },
  up: {
    label: 'Lempar Atas (v₀ = +20)',
    v0Latex: 'v_0 = +20\\text{ m/s}',
    v0Num: 20,
    arrowDir: 'up',
    desc: 'Panah v₀ ke atas (+) melawan panah g ke bawah (−)! Benda melambat sampai puncak lalu berbalik turun.',
  },
}

export function RotateRoadVerticalSandbox({
  step,
  callbacks,
  isSolved,
}: RotateRoadVerticalSandboxProps) {
  const [rotated, setRotated] = useState<boolean>(isSolved)
  const [activeCase, setActiveCase] = useState<CaseId>('freefall')
  const [testedCases, setTestedCases] = useState<Set<CaseId>>(() => new Set(['freefall']))

  const handleRotate = () => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    window.setTimeout(() => chalkSfx.snap(), 160)
    setRotated(true)
  }

  const handlePickCase = (id: CaseId) => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(id === 'up')
    setActiveCase(id)
    const next = new Set(testedCases)
    next.add(id)
    setTestedCases(next)
    if (next.size >= 2 && !isSolved) {
      window.setTimeout(() => chalkSfx.correct(), 180)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }

  const info = CASES[activeCase]

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 2 · {rotated ? 'FASE B — 3 KASUS, NOL RUMUS BARU' : 'FASE A — PUTAR JALANAN 90°'}
        </p>
      }
      insight={
        rotated
          ? 'Konvensi konsisten: atas = +, bawah = −, jadi a selalu −g = −10 m/s². Cukup ganti nilai v₀ untuk ketiga kasus!'
          : 'Ini jalanan GLBB horizontal dari bab sebelumnya. Putar 90° ke atas untuk melihat lahirnya Gerak Vertikal!'
      }
      bottomSlot={
        <div className="space-y-2.5">
          {!rotated ? (
            <button
              type="button"
              onClick={handleRotate}
              className="w-full rounded-xl border border-[#f6d878]/70 bg-[#f6d878]/15 px-4 py-2.5 text-sm font-bold text-[#f6d878] transition-colors hover:bg-[#f6d878]/25"
            >
              Putar Jalanan 90° ke Atas ↻
            </button>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(['freefall', 'down', 'up'] as const).map((cid) => (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => handlePickCase(cid)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                      activeCase === cid
                        ? 'border-[#6ca6ff] bg-[#6ca6ff]/15 text-[#6ca6ff]'
                        : 'border-[#2c3140] bg-[#151822] text-[#d8dae2] hover:border-[#6ca6ff]/50'
                    }`}
                  >
                    {CASES[cid].label}
                  </button>
                ))}
              </div>
              <p className="font-hud text-[11px] text-[#9ea2b0]">
                {testedCases.size >= 2 || isSolved
                  ? `Teruji ${testedCases.size}/3 kasus — rumusnya tetap 100% sama ✓`
                  : 'Coba klik minimal 1 kasus lain (Lempar Bawah / Lempar Atas) untuk membandingkan arah panah!'}
              </p>
            </div>
          )}
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Jalanan Horizontal -> Vertikal 90° */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 320 220"
              className="h-auto w-full"
              role="img"
              aria-label={
                rotated
                  ? 'Lintasan vertikal sumbu y dengan atas positif, bawah negatif, dan percepatan gravitasi selalu mengarah ke bawah'
                  : 'Lintasan horizontal sumbu x GLBB sebelum diputar 90 derajat'
              }
            >
              {!rotated ? (
                <>
                  {/* MODE HORIZONTAL (SEBELUM DIPUTAR) */}
                  <g filter={filterUrl}>
                    <line x1="36" y1="126" x2="284" y2="126" stroke={CHALK_PALETTE.white} strokeWidth="2.4" />
                    <circle cx="152" cy="112" r="10" fill="#151822" stroke={CHALK_PALETTE.blue} strokeWidth="2.4" />
                  </g>
                  <ChalkArrow x1={168} y1={112} x2={236} y2={112} color={CHALK_PALETTE.blue} strokeWidth={3} filterUrl={filterUrl} />
                  <ChalkArrow x1={168} y1={84} x2={224} y2={84} color={CHALK_PALETTE.coral} strokeWidth={2.8} filterUrl={filterUrl} />
                  <g>
                    <text x="160" y="34" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="10.5" fontWeight="700">
                      GLBB HORIZONTAL (BAB SEBELUMNYA)
                    </text>
                    <text x="278" y="146" textAnchor="end" fill={CHALK_PALETTE.white} fontSize="11" fontWeight="700">
                      +x (Kanan)
                    </text>
                    <text x="42" y="146" textAnchor="start" fill={CHALK_PALETTE.muted} fontSize="10.5">
                      −x (Kiri)
                    </text>
                    <text x="202" y="104" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="10.5" fontWeight="700">
                      v₀
                    </text>
                    <text x="196" y="75" textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="10.5" fontWeight="700">
                      a (konstan)
                    </text>
                  </g>
                </>
              ) : (
                <>
                  {/* MODE VERTIKAL (SETELAH DIPUTAR 90°) */}
                  <g filter={filterUrl}>
                    {/* Sumbu vertikal y */}
                    <line x1="122" y1="26" x2="122" y2="196" stroke={CHALK_PALETTE.white} strokeWidth="2.4" />
                    {/* Bola di tengah lintasan */}
                    <circle cx="122" cy="110" r="11" fill="#151822" stroke={CHALK_PALETTE.amber} strokeWidth="2.4" />
                  </g>

                  {/* Panah g SELALU KE BAWAH di sebelah kanan sumbu */}
                  <ChalkArrow
                    x1={194}
                    y1={76}
                    x2={194}
                    y2={146}
                    color={CHALK_PALETTE.coral}
                    strokeWidth={3.2}
                    filterUrl={filterUrl}
                  />

                  {/* Panah v0 sesuai kasus */}
                  {info.arrowDir === 'up' ? (
                    <ChalkArrow
                      x1={122}
                      y1={96}
                      x2={122}
                      y2={42}
                      color={CHALK_PALETTE.blue}
                      strokeWidth={3.2}
                      filterUrl={filterUrl}
                    />
                  ) : null}
                  {info.arrowDir === 'down' ? (
                    <ChalkArrow
                      x1={122}
                      y1={124}
                      x2={122}
                      y2={166}
                      color={CHALK_PALETTE.blue}
                      strokeWidth={3.2}
                      filterUrl={filterUrl}
                    />
                  ) : null}

                  {/* LAYER TEKS TAJAM */}
                  <g>
                    <text x="122" y="18" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="10.8" fontWeight="700">
                      +y (Atas = +)
                    </text>
                    <text x="122" y="212" textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="10.8" fontWeight="700">
                      −y (Bawah = −)
                    </text>
                    <text x="206" y="106" textAnchor="start" fill={CHALK_PALETTE.coral} fontSize="10.5" fontWeight="700">
                      a = −g
                    </text>
                    <text x="206" y="121" textAnchor="start" fill={CHALK_PALETTE.coral} fontSize="10" fontWeight="700">
                      = −10 m/s²
                    </text>
                    <text x="206" y="135" textAnchor="start" fill={CHALK_PALETTE.muted} fontSize="9">
                      (selalu ke bawah)
                    </text>
                    <text x="98" y="114" textAnchor="end" fill={CHALK_PALETTE.blue} fontSize="10.2" fontWeight="700">
                      {info.v0Num === 0
                        ? 'v₀ = 0'
                        : info.v0Num > 0
                          ? `v₀ = +${info.v0Num}`
                          : `v₀ = −${Math.abs(info.v0Num)}`}
                    </text>
                  </g>
                </>
              )}
            </svg>
          </div>

          {/* KANAN: Transformasi 3 Rumus GLBB (Nol Rumus Baru!) */}
          <div className="space-y-2.5 md:col-span-6">
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                rotated
                  ? 'border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07]'
                  : 'border-[#2a2e3a] bg-[#13151b]/90'
              }`}
            >
              <p
                className={`mb-1.5 font-hud text-[11px] font-bold tracking-wide uppercase ${
                  rotated ? 'text-[#7fd1a8]' : 'text-[#9ea2b0]'
                }`}
              >
                {rotated
                  ? '3 Rumus GLBB Vertikal (Ganti x → y, a → −g)'
                  : '3 Rumus GLBB Horizontal (Bab Sebelumnya)'}
              </p>
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                <MathFormula
                  latex={
                    rotated
                      ? `\\begin{aligned} v_t &= v_0 - g t \\\\[3pt] \\Delta y &= v_0 t - \\frac{1}{2} g t^2 \\\\[3pt] v_t^2 &= v_0^2 - 2 g \\Delta y \\end{aligned}`
                      : `\\begin{aligned} v_t &= v_0 + a t \\\\[3pt] \\Delta x &= v_0 t + \\frac{1}{2} a t^2 \\\\[3pt] v_t^2 &= v_0^2 + 2 a \\Delta x \\end{aligned}`
                  }
                  displayMode
                />
              </div>
            </div>

            {rotated ? (
              <div className="rounded-xl border border-[#6ca6ff]/40 bg-[#13151b]/90 p-3">
                <p className="font-hud text-[11px] font-bold tracking-wide text-[#6ca6ff] uppercase">
                  Kasus Aktif · <MathFormula latex={info.v0Latex} />
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#d8dae2]">{info.desc}</p>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
