import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { PropCar } from '../../ui/props'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface XtVtGraphOriginSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type Phase = 'A' | 'B' | 'C'
type ScenarioId = 'slow' | 'fast' | 'rest' | 'reverse'

const SCENARIOS: Record<
  ScenarioId,
  { label: string; badge: string; v: number; x0: number; eqLatex: string; color: string; desc: string }
> = {
  slow: {
    label: 'Pelan (+2 m/s)',
    badge: '+2 m/s',
    v: 2,
    x0: 0,
    eqLatex: '2t',
    color: CHALK_PALETTE.blue,
    desc: 'Garis x-t miring landai naik; grafik v-t mendatar di +2 m/s.',
  },
  fast: {
    label: 'Ngebut (+6 m/s)',
    badge: '+6 m/s',
    v: 6,
    x0: 0,
    eqLatex: '6t',
    color: CHALK_PALETTE.amber,
    desc: 'Garis x-t jauh lebih curam naik; grafik v-t mendatar tinggi di +6 m/s.',
  },
  rest: {
    label: 'Diam (0 m/s)',
    badge: '0 m/s',
    v: 0,
    x0: 4,
    eqLatex: '4',
    color: CHALK_PALETTE.muted,
    desc: 'Posisi diam di 4 m (garis x-t datar); grafik v-t menempel di 0 m/s.',
  },
  reverse: {
    label: 'Mundur (−4 m/s)',
    badge: '−4 m/s',
    v: -4,
    x0: 16,
    eqLatex: '16 - 4t',
    color: CHALK_PALETTE.coral,
    desc: 'Garis x-t miring turun kembali ke 0 m; grafik v-t mendatar di bawah sumbu (−4 m/s).',
  },
}

const PHASE_A_POINTS = [
  { t: 0, x: 0 },
  { t: 1, x: 2 },
  { t: 2, x: 4 },
  { t: 3, x: 6 },
  { t: 4, x: 8 },
] as const

export function XtVtGraphOriginSandbox({
  step,
  callbacks,
  isSolved,
}: XtVtGraphOriginSandboxProps) {
  const [phase, setPhase] = useState<Phase>(isSolved ? 'C' : 'A')
  const [recordedCount, setRecordedCount] = useState<number>(isSolved ? 5 : 1) // 1..5 (t=0..4)
  const [slopeShown, setSlopeShown] = useState<boolean>(isSolved)
  const [scenario, setScenario] = useState<ScenarioId>('slow')
  const [testedScenarios, setTestedScenarios] = useState<Set<ScenarioId>>(() => new Set(['slow']))
  const [animCarPosM, setAnimCarPosM] = useState<number>(isSolved ? 8 : 0)
  const animCarPosRef = useRef<number>(isSolved ? 8 : 0)

  const handleRecordNext = () => {
    chalkSfx.unlockAudio()
    setRecordedCount((prev) => {
      const next = Math.min(5, prev + 1)
      if (next === 5) {
        chalkSfx.snap()
      } else {
        chalkSfx.tick()
      }
      return next
    })
  }

  const handleGoPhase = (nextPhase: Phase) => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setPhase(nextPhase)
  }

  const handleShowSlope = () => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    window.setTimeout(() => chalkSfx.snap(), 160)
    setSlopeShown(true)
  }

  const handlePickScenario = (id: ScenarioId) => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(id !== 'rest')
    setScenario(id)
    const next = new Set(testedScenarios)
    next.add(id)
    setTestedScenarios(next)
    if (next.size >= 2 && !isSolved) {
      window.setTimeout(() => chalkSfx.correct(), 200)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }

  const activeScenario = phase === 'C' ? SCENARIOS[scenario] : SCENARIOS.slow
  const activeTime = phase === 'A' ? recordedCount - 1 : 4
  const carPosM =
    phase === 'A'
      ? PHASE_A_POINTS[recordedCount - 1].x
      : phase === 'B'
        ? 8
        : activeScenario.x0 + activeScenario.v * 2

  // Animasikan mobil mulus 60fps: transisi halus pada Fase A/B, gerak penuh 0..4s pada Fase C (termasuk mundur -4 m/s!)
  useEffect(() => {
    let rafId = 0
    let t0: number | null = null

    if (phase === 'C') {
      const sc = SCENARIOS[scenario]
      const durationMs = 2400
      const tick = (now: number) => {
        if (t0 === null) t0 = now
        const f = Math.min(1, (now - t0) / durationMs)
        const nextM = sc.x0 + sc.v * (f * 4)
        animCarPosRef.current = nextM
        setAnimCarPosM(nextM)
        if (f < 1) {
          rafId = window.requestAnimationFrame(tick)
        }
      }
      rafId = window.requestAnimationFrame(tick)
      return () => window.cancelAnimationFrame(rafId)
    }

    const startVal = animCarPosRef.current
    const targetVal = carPosM
    if (Math.abs(targetVal - startVal) < 0.001) return undefined

    const durationMs = 420
    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const f = Math.min(1, (now - t0) / durationMs)
      const ease = 1 - Math.pow(1 - f, 3)
      const nextVal = startVal + (targetVal - startVal) * ease
      animCarPosRef.current = nextVal
      setAnimCarPosM(nextVal)
      if (f < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [phase, scenario, carPosM])

  // Skala lintasan atas (0..24 m untuk fase C ngebut, 0..10 m untuk fase A/B)
  const trackMaxM = phase === 'C' && (scenario === 'fast' || scenario === 'reverse') ? 24 : 10
  const trackX = (m: number) => 38 + (Math.max(0, Math.min(trackMaxM, m)) / trackMaxM) * 240

  // Koordinat grafik x-t (sisi kiri: x 46..196, y 72..182)
  const xtMaxY = phase === 'C' && (scenario === 'fast' || scenario === 'reverse') ? 24 : 10
  const xtPlotX = (t: number) => 46 + (t / 4) * 144
  const xtPlotY = (xVal: number) => 182 - (xVal / xtMaxY) * 104

  // Koordinat grafik v-t (sisi kanan SVG pada Fase B & C: x 244..346, y 72..182, range v = -6..+6)
  const vtPlotX = (t: number) => 238 + (t / 4) * 102
  const vtZeroY = 136
  const vtPlotY = (vVal: number) => vtZeroY - (vVal / 6) * 56

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`m1d-xtvt-${phase}-${recordedCount}-${slopeShown}-${scenario}`}
      insight={
        phase === 'A'
          ? recordedCount < 5
            ? 'Klik "Catat +1 Detik" untuk merekam posisi mobil tiap detik ke tabel dan grafik x-t.'
            : 'Semua 5 titik sejajar membentuk garis miring lurus! Lanjut ke Fase B untuk mengukur kemiringannya.'
          : phase === 'B'
            ? slopeShown
              ? 'Kemiringan garis x-t adalah 2 m/s (selalu tetap), maka grafik v-t berbentuk garis lurus mendatar di angka 2 m/s!'
              : 'Klik "Hitung Kemiringan" untuk melihat lahirnya kecepatan dari segitiga tangga grafik x-t.'
            : activeScenario.desc
      }
      bottomSlot={
        <div className="space-y-3">
          {/* Tab 3 Fase */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'A', label: 'A. Rekam Titik' },
                { id: 'B', label: 'B. Kemiringan → v-t' },
                { id: 'C', label: 'C. 4 Skenario' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleGoPhase(item.id)}
                className={`min-h-10 rounded-lg border px-2 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  phase === item.id
                    ? 'border-[#6ca6ff] bg-[#162033] text-[#6ca6ff]'
                    : 'border-[#262a34] bg-[#13151b] text-[#9ea2b0] hover:border-[#3c4150] hover:text-[#f4f3ef]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {phase === 'A' ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#242731] bg-[#13151b] p-3">
              <button
                type="button"
                disabled={recordedCount >= 5}
                onClick={handleRecordNext}
                className="min-h-11 rounded-xl bg-[#f6d878] px-4 text-xs font-bold text-[#101115] transition-opacity hover:opacity-90 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                {recordedCount >= 5
                  ? '✓ Detik ke-4 Tercatat'
                  : `Catat +1 Detik (t = ${recordedCount} s)`}
              </button>
              {recordedCount >= 5 ? (
                <button
                  type="button"
                  onClick={() => handleGoPhase('B')}
                  className="min-h-11 rounded-xl bg-[#f4f3ef] px-4 text-xs font-bold text-[#101115] hover:opacity-90 cursor-pointer"
                >
                  Lanjut ke Fase B →
                </button>
              ) : (
                <span className="text-xs text-[#9ea2b0]">
                  Tercatat: {recordedCount}/5 titik (t = {activeTime} s)
                </span>
              )}
            </div>
          ) : null}

          {phase === 'B' ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#242731] bg-[#13151b] p-3">
              <button
                type="button"
                onClick={handleShowSlope}
                className={`min-h-11 rounded-xl px-4 text-xs font-bold transition-colors cursor-pointer ${
                  slopeShown
                    ? 'border border-[#7fd1a8]/60 bg-[#12201b] text-[#7fd1a8]'
                    : 'bg-[#f6d878] text-[#101115] hover:opacity-90'
                }`}
              >
                {slopeShown ? '✓ Kemiringan & Grafik v-t Aktif' : 'Hitung Kemiringan →'}
              </button>
              {slopeShown ? (
                <button
                  type="button"
                  onClick={() => handleGoPhase('C')}
                  className="min-h-11 rounded-xl bg-[#f4f3ef] px-4 text-xs font-bold text-[#101115] hover:opacity-90 cursor-pointer"
                >
                  Lanjut ke Fase C: 4 Skenario →
                </button>
              ) : (
                <span className="text-xs text-[#9ea2b0]">
                  Ukur kenaikan Δx dibagi waktu Δt dari titik (2 s, 4 m) ke (4 s, 8 m).
                </span>
              )}
            </div>
          ) : null}

          {phase === 'C' ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['slow', 'fast', 'rest', 'reverse'] as const).map((id) => {
                const sc = SCENARIOS[id]
                const isActive = scenario === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handlePickScenario(id)}
                    className={`min-h-11 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                        : 'border-[#2a2e3a] bg-[#13151b] text-[#c7cad4] hover:border-[#4b5163]'
                    }`}
                  >
                    {sc.label}
                  </button>
                )
              })}
              <p className="col-span-2 text-[11px] text-[#9ea2b0] sm:col-span-4">
                Uji minimal 2 skenario ({testedScenarios.size}/4 dicoba) untuk melihat kaitan langsung grafik x-t dan v-t.
              </p>
            </div>
          ) : null}
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Lintasan Mobil + Grafik x-t (dan v-t saat Fase B/C) */}
          <div className={phase === 'A' ? 'md:col-span-7' : 'md:col-span-7'}>
            <svg
              viewBox="0 0 364 220"
              className="h-auto w-full"
              role="img"
              aria-label="Lintasan mobil di atas dan grafik posisi terhadap waktu serta grafik kecepatan terhadap waktu di bawah"
            >
              {/* LINTASAN ATAS */}
              <g filter={filterUrl}>
                <line x1="38" y1="34" x2="278" y2="34" stroke={CHALK_PALETTE.muted} strokeWidth="2" />
                {[0, 0.25, 0.5, 0.75, 1].map((f, idx) => (
                  <line
                    key={`tr-${idx}`}
                    x1={38 + f * 240}
                    y1="29"
                    x2={38 + f * 240}
                    y2="39"
                    stroke={CHALK_PALETTE.muted}
                    strokeWidth="1.4"
                  />
                ))}
              </g>

              {/* Mobil tajam beroda bergulir fisis tanpa selip (0 filter kapur; otomatis putar mundur di skenario reverse) */}
              <PropCar
                x={trackX(animCarPosM)}
                y={34}
                color={activeScenario.color}
                scale={0.62}
                headlightsOn={false}
                isBraking={phase === 'C' && scenario === 'rest'}
              />

              {/* GRAFIK x-t (KIRI BAWAH) */}
              <g filter={filterUrl}>
                <line x1="46" y1="182" x2="198" y2="182" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                <line x1="46" y1="182" x2="46" y2="70" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />

                {/* Garis x-t */}
                {phase === 'A' ? (
                  <>
                    {recordedCount === 5 ? (
                      <line
                        x1={xtPlotX(0)}
                        y1={xtPlotY(0)}
                        x2={xtPlotX(4)}
                        y2={xtPlotY(8)}
                        stroke={CHALK_PALETTE.blue}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        data-chalk-draw="true"
                        data-chalk-dur="380"
                      />
                    ) : null}
                    {PHASE_A_POINTS.slice(0, recordedCount).map((pt) => (
                      <circle
                        key={`pt-${pt.t}`}
                        cx={xtPlotX(pt.t)}
                        cy={xtPlotY(pt.x)}
                        r="4"
                        fill={CHALK_PALETTE.amber}
                      />
                    ))}
                  </>
                ) : phase === 'B' ? (
                  <>
                    <line
                      x1={xtPlotX(0)}
                      y1={xtPlotY(0)}
                      x2={xtPlotX(4)}
                      y2={xtPlotY(8)}
                      stroke={CHALK_PALETTE.blue}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    {slopeShown ? (
                      <>
                        {/* Segitiga tangga kemiringan (2,4) -> (4,4) -> (4,8) */}
                        <line
                          x1={xtPlotX(2)}
                          y1={xtPlotY(4)}
                          x2={xtPlotX(4)}
                          y2={xtPlotY(4)}
                          stroke={CHALK_PALETTE.amber}
                          strokeWidth="2.2"
                          strokeDasharray="4 3"
                        />
                        <line
                          x1={xtPlotX(4)}
                          y1={xtPlotY(4)}
                          x2={xtPlotX(4)}
                          y2={xtPlotY(8)}
                          stroke={CHALK_PALETTE.coral}
                          strokeWidth="2.2"
                          strokeDasharray="4 3"
                        />
                        <circle cx={xtPlotX(2)} cy={xtPlotY(4)} r="4" fill={CHALK_PALETTE.amber} />
                        <circle cx={xtPlotX(4)} cy={xtPlotY(8)} r="4" fill={CHALK_PALETTE.coral} />
                      </>
                    ) : null}
                  </>
                ) : (
                  <line
                    x1={xtPlotX(0)}
                    y1={xtPlotY(activeScenario.x0)}
                    x2={xtPlotX(4)}
                    y2={xtPlotY(activeScenario.x0 + activeScenario.v * 4)}
                    stroke={activeScenario.color}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                )}

                {/* GRAFIK v-t (KANAN BAWAH saat Fase B slopeShown atau Fase C) */}
                {(phase === 'B' && slopeShown) || phase === 'C' ? (
                  <>
                    {/* Sumbu v-t dengan sumbu t di tengah (y=136) agar bisa menampung kecepatan negatif */}
                    <line x1="238" y1={vtZeroY} x2="348" y2={vtZeroY} stroke={CHALK_PALETTE.white} strokeWidth="1.6" />
                    <line x1="238" y1="186" x2="238" y2="72" stroke={CHALK_PALETTE.white} strokeWidth="1.6" />
                    <line
                      x1={vtPlotX(0)}
                      y1={vtPlotY(phase === 'B' ? 2 : activeScenario.v)}
                      x2={vtPlotX(4)}
                      y2={vtPlotY(phase === 'B' ? 2 : activeScenario.v)}
                      stroke={phase === 'B' ? CHALK_PALETTE.green : activeScenario.color}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      data-chalk-draw="true"
                      data-chalk-dur="320"
                    />
                  </>
                ) : null}
              </g>

              {/* LAYER TEKS TAJAM (ZERO FILTER) */}
              <g>
                <text x="38" y="49" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  0 m
                </text>
                <text x="278" y="49" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  {trackMaxM} m
                </text>
                <text x="290" y="37" fill={activeScenario.color} fontSize="10" fontWeight="700">
                  x = {Math.round(animCarPosM)} m
                </text>

                {/* Label grafik x-t */}
                <text x="46" y="64" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  x (m)
                </text>
                <text x="202" y="185" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                  t (s)
                </text>
                {[0, 2, 4].map((t) => (
                  <text key={`xt-t-${t}`} x={xtPlotX(t)} y="196" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="9.5">
                    {t}
                  </text>
                ))}
                <text x="39" y={xtPlotY(xtMaxY) + 4} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  {xtMaxY}
                </text>
                <text x="39" y={xtPlotY(xtMaxY / 2) + 4} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  {xtMaxY / 2}
                </text>

                {phase === 'B' && slopeShown ? (
                  <>
                    <text x={(xtPlotX(2) + xtPlotX(4)) / 2} y={xtPlotY(4) + 14} textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="10" fontWeight="700">
                      Δt = 2 s
                    </text>
                    <text x={xtPlotX(4) + 6} y={(xtPlotY(4) + xtPlotY(8)) / 2 + 3} fill={CHALK_PALETTE.coral} fontSize="10" fontWeight="700">
                      Δx = 4 m
                    </text>
                  </>
                ) : null}

                {/* Label grafik v-t */}
                {(phase === 'B' && slopeShown) || phase === 'C' ? (
                  <>
                    <text x="238" y="65" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                      v (m/s)
                    </text>
                    <text x="348" y={vtZeroY + 13} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.5">
                      t (s)
                    </text>
                    <text x="232" y={vtZeroY + 3} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9">
                      0
                    </text>
                    <text
                      x={vtPlotX(2)}
                      y={vtPlotY(phase === 'B' ? 2 : activeScenario.v) - 8}
                      textAnchor="middle"
                      fill={phase === 'B' ? CHALK_PALETTE.green : activeScenario.color}
                      fontSize="10.5"
                      fontWeight="700"
                    >
                      v = {phase === 'B' ? '+2' : activeScenario.v > 0 ? `+${activeScenario.v}` : activeScenario.v} m/s
                    </text>
                    <text x="292" y="204" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="9.5">
                      Grafik v-t (konstan)
                    </text>
                  </>
                ) : null}
              </g>
            </svg>
          </div>

          {/* KANAN: Tabel Rekam / Hitungan KaTeX ('=' Sejajar Vertikal) */}
          <div className="space-y-2.5 md:col-span-5">
            {phase === 'A' ? (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3">
                <p className="mb-2 font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Fase A · Tabel Rekam Posisi
                </p>
                <div className="grid grid-cols-2 gap-1.5 border-b border-[#242731] pb-1.5 text-xs font-bold text-[#9ea2b0]">
                  <span>Waktu (<MathFormula latex="t" />)</span>
                  <span>Posisi (<MathFormula latex="x" />)</span>
                </div>
                <div className="mt-1.5 space-y-1 font-hud text-xs tabular-nums">
                  {PHASE_A_POINTS.slice(0, recordedCount).map((pt) => (
                    <div
                      key={pt.t}
                      className="grid grid-cols-2 rounded-md bg-white/[0.03] px-2 py-1 text-[#f4f3ef]"
                    >
                      <span className="text-[#f6d878]">{pt.t} s</span>
                      <span className="text-[#6ca6ff]">{pt.x} m</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {phase === 'B' ? (
              <div className="rounded-xl border border-[#7fd1a8]/45 bg-[#7fd1a8]/[0.06] p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                  Fase B · Kemiringan = Kecepatan
                </p>
                {slopeShown ? (
                  <div className="overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                    <MathFormula
                      latex={`\\begin{aligned} v &= \\frac{\\Delta x}{\\Delta t} \\\\[3pt] &= \\frac{8 - 4}{4 - 2} \\\\[3pt] &= \\frac{4}{2} \\\\ &= 2\\text{ m/s} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                ) : (
                  <p className="text-xs text-[#9ea2b0]">
                    Klik <strong className="text-[#f6d878]">&ldquo;Hitung Kemiringan&rdquo;</strong> untuk
                    menghitung rasio kenaikan <MathFormula latex="\Delta x" /> dibagi{' '}
                    <MathFormula latex="\Delta t" />.
                  </p>
                )}
              </div>
            ) : null}

            {phase === 'C' ? (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Fase C · Pola Grafik ({activeScenario.label})
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v &= ${activeScenario.v > 0 ? `+${activeScenario.v}` : activeScenario.v}\\text{ m/s (konstan)} \\\\[3pt] x(t) &= ${activeScenario.eqLatex} \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">{activeScenario.desc}</p>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
