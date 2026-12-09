import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface GlbbGraphTrioSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type Phase = 'A' | 'B' | 'C'
type TwinFocus = 'glb' | 'glbb'
type DriveMode = 'accel' | 'brake'

const PHASE_A_POINTS = [
  { t: 0, v: 2 },
  { t: 1, v: 4 },
  { t: 2, v: 6 },
  { t: 3, v: 8 },
] as const

export function GlbbGraphTrioSandbox({ step, callbacks, isSolved }: GlbbGraphTrioSandboxProps) {
  const [phase, setPhase] = useState<Phase>(isSolved ? 'C' : 'A')
  const [recordedCount, setRecordedCount] = useState<number>(isSolved ? 4 : 1) // 1..4
  const [slopeShown, setSlopeShown] = useState<boolean>(isSolved)
  const [twinFocus, setTwinFocus] = useState<TwinFocus>('glb')
  const [driveMode, setDriveMode] = useState<DriveMode>('accel')
  const [testedModes, setTestedModes] = useState<Set<DriveMode>>(() => new Set(['accel']))

  const handleRecordNext = () => {
    chalkSfx.unlockAudio()
    setRecordedCount((prev) => {
      const next = Math.min(4, prev + 1)
      if (next === 4) {
        chalkSfx.snap()
      } else {
        chalkSfx.tick()
      }
      return next
    })
  }

  const handleShowSlope = () => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    window.setTimeout(() => chalkSfx.snap(), 160)
    setSlopeShown(true)
  }

  const handleGoPhase = (nextPhase: Phase) => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setPhase(nextPhase)
  }

  const handlePickTwin = (focus: TwinFocus) => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(focus === 'glbb')
    setTwinFocus(focus)
  }

  const handlePickDrive = (mode: DriveMode) => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(mode === 'accel')
    setDriveMode(mode)
    const next = new Set(testedModes)
    next.add(mode)
    setTestedModes(next)
    if (next.size >= 2 && !isSolved) {
      window.setTimeout(() => chalkSfx.correct(), 180)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }

  // Koordinat plot Fase A & C (trio grafik)
  // v-t kiri (x: 34..130, y: 122..32)
  const vtX = (t: number) => 34 + (t / 4) * 92
  const vtY = (v: number) => 122 - (v / 10) * 86
  // a-t tengah (x: 170..246, y: 122..32, zero at y=77)
  const atX = (t: number) => 170 + (t / 4) * 72
  const atZeroY = 77
  const atY = (a: number) => atZeroY - a * 16
  // x-t kanan (x: 282..354, y: 122..32)
  const xtX = (t: number) => 282 + (t / 4) * 68
  const xtY = (xVal: number) => 122 - (xVal / 24) * 84

  const isBraking = phase === 'C' && driveMode === 'brake'
  const xtParabolaPath = isBraking
    ? `M ${xtX(0)} ${xtY(0)} Q ${xtX(2)} ${xtY(16)} ${xtX(4)} ${xtY(16)}`
    : `M ${xtX(0)} ${xtY(0)} Q ${xtX(2)} ${xtY(6)} ${xtX(4)} ${xtY(24)}`

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 2 · FASE {phase} — TRIO GRAFIK GLBB
        </p>
      }
      insight={
        phase === 'A'
          ? slopeShown
            ? 'Kemiringan v-t konstan (+2 m/s²) → grafik a-t datar di +2, dan grafik x-t melengkung naik!'
            : 'Catat titik kecepatan tiap detik lalu hitung kemiringannya untuk menurunkan percepatan (a).'
          : phase === 'B'
            ? 'Garis miringnya KEMBAR, tapi arti fisikanya beda total! Selalu baca label sumbu tegaknya dulu.'
            : 'Bandingkan mode Ngegas (+2 m/s²) vs Ngerem (−2 m/s²): lihat ketiga grafik berubah serempak!'
      }
      bottomSlot={
        <div className="space-y-3">
          {/* Tab navigasi fase */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'A', label: 'Fase A · Trio Grafik' },
                { id: 'B', label: 'Fase B · Grafik Kembar' },
                { id: 'C', label: 'Fase C · Ngegas vs Ngerem' },
              ] as const
            ).map((tab) => {
              const disabled = tab.id !== 'A' && !slopeShown && !isSolved
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleGoPhase(tab.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    phase === tab.id
                      ? 'border-[#6ca6ff] bg-[#6ca6ff]/15 text-[#6ca6ff]'
                      : disabled
                        ? 'cursor-not-allowed border-[#222633] bg-[#12141b] text-[#5c6273]'
                        : 'border-[#2c3140] bg-[#151822] text-[#d8dae2] hover:border-[#6ca6ff]/50'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Kontrol spesifik tiap fase */}
          {phase === 'A' ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={recordedCount >= 4}
                onClick={handleRecordNext}
                className={`rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                  recordedCount >= 4
                    ? 'cursor-default border-[#2c3140] bg-[#151822] text-[#7fd1a8]'
                    : 'border-[#f6d878]/60 bg-[#f6d878]/15 text-[#f6d878] hover:bg-[#f6d878]/25'
                }`}
              >
                {recordedCount >= 4
                  ? 'Semua Titik (0–3 s) Tercatat ✓'
                  : `Catat +1 Detik (${recordedCount - 1} s → ${recordedCount} s)`}
              </button>

              <button
                type="button"
                disabled={recordedCount < 4 || slopeShown}
                onClick={handleShowSlope}
                className={`rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                  slopeShown
                    ? 'cursor-default border-[#7fd1a8]/50 bg-[#7fd1a8]/12 text-[#7fd1a8]'
                    : recordedCount < 4
                      ? 'cursor-not-allowed border-[#232734] bg-[#12141b] text-[#5c6273]'
                      : 'border-[#6ca6ff] bg-[#6ca6ff]/15 text-[#6ca6ff] hover:bg-[#6ca6ff]/25'
                }`}
              >
                {slopeShown ? 'Kemiringan (a) Terhitung ✓' : 'Hitung Kemiringan (a)'}
              </button>

              {slopeShown ? (
                <button
                  type="button"
                  onClick={() => handleGoPhase('B')}
                  className="rounded-xl border border-[#7fd1a8] bg-[#7fd1a8]/15 px-4 py-2 text-xs font-bold text-[#7fd1a8] hover:bg-[#7fd1a8]/25"
                >
                  Lanjut: Fase B →
                </button>
              ) : null}
            </div>
          ) : null}

          {phase === 'B' ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handlePickTwin('glb')}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                    twinFocus === 'glb'
                      ? 'border-[#6ca6ff] bg-[#6ca6ff]/15 text-[#6ca6ff]'
                      : 'border-[#2c3140] bg-[#151822] text-[#d8dae2]'
                  }`}
                >
                  Sorot Kiri: Garis Miring di x-t (GLB)
                </button>
                <button
                  type="button"
                  onClick={() => handlePickTwin('glbb')}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                    twinFocus === 'glbb'
                      ? 'border-[#f6d878] bg-[#f6d878]/15 text-[#f6d878]'
                      : 'border-[#2c3140] bg-[#151822] text-[#d8dae2]'
                  }`}
                >
                  Sorot Kanan: Garis Miring di v-t (GLBB)
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleGoPhase('C')}
                className="rounded-xl border border-[#7fd1a8] bg-[#7fd1a8]/15 px-4 py-2 text-xs font-bold text-[#7fd1a8] hover:bg-[#7fd1a8]/25"
              >
                Lanjut: Fase C →
              </button>
            </div>
          ) : null}

          {phase === 'C' ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handlePickDrive('accel')}
                  className={`rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                    driveMode === 'accel'
                      ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                      : 'border-[#2c3140] bg-[#151822] text-[#d8dae2]'
                  }`}
                >
                  Ngegas · Dipercepat (a = +2 m/s²)
                </button>
                <button
                  type="button"
                  onClick={() => handlePickDrive('brake')}
                  className={`rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                    driveMode === 'brake'
                      ? 'border-[#f2726f] bg-[#f2726f]/15 text-[#f2726f]'
                      : 'border-[#2c3140] bg-[#151822] text-[#d8dae2]'
                  }`}
                >
                  Ngerem · Diperlambat (a = −2 m/s²)
                </button>
              </div>
              <span className="font-hud text-[11px] text-[#9ea2b0]">
                {testedModes.size >= 2 || isSolved
                  ? 'Kedua mode teruji ✓'
                  : 'Coba klik Ngerem untuk membandingkan!'}
              </span>
            </div>
          ) : null}
        </div>
      }
    >
      {({ filterUrl }) =>
        phase === 'B' ? (
          /* FASE B: GRAFIK KEMBAR BEDA MAKNA */
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* KIRI: x-t miring naik (GLB) */}
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                twinFocus === 'glb'
                  ? 'border-[#6ca6ff]/70 bg-[#6ca6ff]/[0.07]'
                  : 'border-[#282d3b] bg-[#13151b]/80'
              }`}
            >
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#6ca6ff] uppercase">
                Sumbu Tegak x (m) → GLB
              </p>
              <svg
                viewBox="0 0 240 132"
                className="mt-2 h-auto w-full"
                role="img"
                aria-label="Grafik x terhadap t garis miring naik artinya gerak lurus beraturan dengan kecepatan konstan"
              >
                <g filter={filterUrl}>
                  <line x1="42" y1="106" x2="198" y2="106" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                  <line x1="42" y1="106" x2="42" y2="24" stroke={CHALK_PALETTE.blue} strokeWidth="2.4" />
                  <line
                    x1="42"
                    y1="96"
                    x2="188"
                    y2="34"
                    stroke={CHALK_PALETTE.blue}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
                <g>
                  <text x="42" y="16" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="11.5" fontWeight="700">
                    x (m)
                  </text>
                  <text x="204" y="109" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                    t (s)
                  </text>
                  <text x="148" y="96" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="10.2" fontWeight="700">
                    Kecepatan v tetap!
                  </text>
                </g>
              </svg>
              <p className="mt-1 text-xs leading-relaxed text-[#d8dae2]">
                Posisi bertambah sama besar tiap detik → <strong>kecepatan konstan</strong> (<MathFormula latex="a = 0" />).
              </p>
            </div>

            {/* KANAN: v-t miring naik (GLBB) */}
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                twinFocus === 'glbb'
                  ? 'border-[#f6d878]/70 bg-[#f6d878]/[0.07]'
                  : 'border-[#282d3b] bg-[#13151b]/80'
              }`}
            >
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#f6d878] uppercase">
                Sumbu Tegak v (m/s) → GLBB
              </p>
              <svg
                viewBox="0 0 240 132"
                className="mt-2 h-auto w-full"
                role="img"
                aria-label="Grafik v terhadap t garis miring naik artinya gerak lurus berubah beraturan dengan percepatan konstan"
              >
                <g filter={filterUrl}>
                  <line x1="42" y1="106" x2="198" y2="106" stroke={CHALK_PALETTE.white} strokeWidth="1.8" />
                  <line x1="42" y1="106" x2="42" y2="24" stroke={CHALK_PALETTE.amber} strokeWidth="2.4" />
                  <line
                    x1="42"
                    y1="96"
                    x2="188"
                    y2="34"
                    stroke={CHALK_PALETTE.amber}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
                <g>
                  <text x="42" y="16" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="11.5" fontWeight="700">
                    v (m/s)
                  </text>
                  <text x="204" y="109" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="10.5" fontWeight="700">
                    t (s)
                  </text>
                  <text x="144" y="96" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="10.2" fontWeight="700">
                    Kecepatan makin ngebut!
                  </text>
                </g>
              </svg>
              <p className="mt-1 text-xs leading-relaxed text-[#d8dae2]">
                Kecepatan terus naik teratur tiap detik → <strong>percepatan konstan</strong> (<MathFormula latex="a \neq 0" />).
              </p>
            </div>
          </div>
        ) : (
          /* FASE A & C: TRIO GRAFIK (v-t, a-t, x-t) + PANEL HITUNGAN KATEX */
          <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
            <div className="md:col-span-8">
              <svg
                viewBox="0 0 388 164"
                className="h-auto w-full"
                role="img"
                aria-label="Trio grafik GLBB: grafik v terhadap t miring, grafik a terhadap t mendatar konstan, dan grafik x terhadap t melengkung parabola"
              >
                {/* LAYER BENTUK KAPUR (DENGAN FILTER) */}
                <g filter={filterUrl}>
                  {/* 1. GRAFIK v-t */}
                  <line x1="34" y1="122" x2="132" y2="122" stroke={CHALK_PALETTE.white} strokeWidth="1.7" />
                  <line x1="34" y1="122" x2="34" y2="30" stroke={CHALK_PALETTE.white} strokeWidth="1.7" />

                  {phase === 'A' ? (
                    <>
                      {recordedCount >= 2 ? (
                        <line
                          x1={vtX(0)}
                          y1={vtY(2)}
                          x2={vtX(recordedCount - 1)}
                          y2={vtY(2 + (recordedCount - 1) * 2)}
                          stroke={CHALK_PALETTE.blue}
                          strokeWidth="2.6"
                          strokeLinecap="round"
                        />
                      ) : null}
                      {PHASE_A_POINTS.slice(0, recordedCount).map((pt) => (
                        <circle
                          key={`vp-${pt.t}`}
                          cx={vtX(pt.t)}
                          cy={vtY(pt.v)}
                          r="3.8"
                          fill={CHALK_PALETTE.amber}
                        />
                      ))}
                      {slopeShown ? (
                        <>
                          <line
                            x1={vtX(1)}
                            y1={vtY(4)}
                            x2={vtX(3)}
                            y2={vtY(4)}
                            stroke={CHALK_PALETTE.amber}
                            strokeWidth="1.9"
                            strokeDasharray="3 2"
                          />
                          <line
                            x1={vtX(3)}
                            y1={vtY(4)}
                            x2={vtX(3)}
                            y2={vtY(8)}
                            stroke={CHALK_PALETTE.coral}
                            strokeWidth="1.9"
                            strokeDasharray="3 2"
                          />
                        </>
                      ) : null}
                    </>
                  ) : (
                    <line
                      x1={vtX(0)}
                      y1={vtY(isBraking ? 8 : 2)}
                      x2={vtX(4)}
                      y2={vtY(isBraking ? 0 : 10)}
                      stroke={isBraking ? CHALK_PALETTE.coral : CHALK_PALETTE.green}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  )}

                  {/* 2. GRAFIK a-t & 3. GRAFIK x-t (muncul saat slopeShown atau Fase C) */}
                  {slopeShown || phase === 'C' ? (
                    <>
                      {/* a-t */}
                      <line x1="170" y1={atZeroY} x2="248" y2={atZeroY} stroke={CHALK_PALETTE.white} strokeWidth="1.5" />
                      <line x1="170" y1="122" x2="170" y2="30" stroke={CHALK_PALETTE.white} strokeWidth="1.5" />
                      <line
                        x1={atX(0)}
                        y1={atY(isBraking ? -2 : 2)}
                        x2={atX(4)}
                        y2={atY(isBraking ? -2 : 2)}
                        stroke={isBraking ? CHALK_PALETTE.coral : CHALK_PALETTE.green}
                        strokeWidth="3"
                        strokeLinecap="round"
                        data-chalk-draw="true"
                        data-chalk-dur="320"
                      />

                      {/* x-t parabola */}
                      <line x1="282" y1="122" x2="356" y2="122" stroke={CHALK_PALETTE.white} strokeWidth="1.5" />
                      <line x1="282" y1="122" x2="282" y2="30" stroke={CHALK_PALETTE.white} strokeWidth="1.5" />
                      <path
                        d={xtParabolaPath}
                        fill="none"
                        stroke={isBraking ? CHALK_PALETTE.coral : CHALK_PALETTE.amber}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        data-chalk-draw="true"
                        data-chalk-dur="380"
                      />
                    </>
                  ) : null}
                </g>

                {/* LAYER TEKS TAJAM (ZERO FILTER) */}
                <g>
                  {/* Label grafik v-t */}
                  <text x="34" y="21" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10" fontWeight="700">
                    v (m/s)
                  </text>
                  <text x="135" y="125" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="9.5" fontWeight="700">
                    t
                  </text>
                  {[0, 1, 2, 3].map((t) => (
                    <text key={`vt-t-${t}`} x={vtX(t)} y="135" textAnchor="middle" fill={CHALK_PALETTE.muted} fontSize="8.8">
                      {t}
                    </text>
                  ))}
                  <text x="28" y={vtY(2) + 3} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="8.8">
                    2
                  </text>
                  <text x="28" y={vtY(8) + 3} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="8.8">
                    8
                  </text>
                  <text x="82" y="152" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="9.2" fontWeight="700">
                    v-t (miring)
                  </text>

                  {phase === 'A' && slopeShown ? (
                    <>
                      <text x={(vtX(1) + vtX(3)) / 2} y={vtY(4) + 12} textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="8.8" fontWeight="700">
                        Δt=2
                      </text>
                      <text x={vtX(3) + 4} y={(vtY(4) + vtY(8)) / 2 + 3} fill={CHALK_PALETTE.coral} fontSize="8.8" fontWeight="700">
                        Δv=4
                      </text>
                    </>
                  ) : null}

                  {/* Label grafik a-t & x-t */}
                  {slopeShown || phase === 'C' ? (
                    <>
                      <text x="170" y="21" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10" fontWeight="700">
                        a (m/s²)
                      </text>
                      <text x="251" y={atZeroY + 3} textAnchor="start" fill={CHALK_PALETTE.white} fontSize="9.5" fontWeight="700">
                        t
                      </text>
                      <text x="165" y={atZeroY + 3} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="8.8">
                        0
                      </text>
                      <text
                        x={atX(2)}
                        y={isBraking ? atY(-2) + 13 : atY(2) - 7}
                        textAnchor="middle"
                        fill={isBraking ? CHALK_PALETTE.coral : CHALK_PALETTE.green}
                        fontSize="9.5"
                        fontWeight="700"
                      >
                        a = {isBraking ? '−2' : '+2'}
                      </text>
                      <text x="208" y="152" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="9.2" fontWeight="700">
                        a-t (datar)
                      </text>

                      <text x="282" y="21" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10" fontWeight="700">
                        x (m)
                      </text>
                      <text x="359" y="125" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="9.5" fontWeight="700">
                        t
                      </text>
                      <text x="318" y="152" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="9.2" fontWeight="700">
                        x-t (lengkung)
                      </text>
                    </>
                  ) : null}
                </g>
              </svg>
            </div>

            {/* KANAN: KaTeX Penurunan Kemiringan a / Status Mode */}
            <div className="space-y-2.5 md:col-span-4">
              {phase === 'A' ? (
                <div className="rounded-xl border border-[#7fd1a8]/45 bg-[#7fd1a8]/[0.06] p-3">
                  <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                    Kemiringan v-t = Percepatan
                  </p>
                  {slopeShown ? (
                    <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                      <MathFormula
                        latex={`\\begin{aligned} a &= \\frac{v_2 - v_1}{t_2 - t_1} \\\\[3pt] &= \\frac{8 - 4}{3 - 1} \\\\[3pt] &= \\frac{4}{2} \\\\ &= 2\\text{ m/s}^2 \\end{aligned}`}
                        displayMode
                      />
                    </div>
                  ) : (
                    <p className="text-xs leading-relaxed text-[#9ea2b0]">
                      Catat semua titik sampai <MathFormula latex="t = 3\text{ s}" />, lalu klik{' '}
                      <strong className="text-[#6ca6ff]">&ldquo;Hitung Kemiringan (a)&rdquo;</strong>.
                    </p>
                  )}
                </div>
              ) : (
                <div
                  className={`rounded-xl border p-3 ${
                    isBraking
                      ? 'border-[#f2726f]/50 bg-[#f2726f]/[0.07]'
                      : 'border-[#7fd1a8]/50 bg-[#7fd1a8]/[0.07]'
                  }`}
                >
                  <p
                    className={`mb-1.5 font-hud text-[11px] font-bold tracking-wide uppercase ${
                      isBraking ? 'text-[#f2726f]' : 'text-[#7fd1a8]'
                    }`}
                  >
                    {isBraking ? 'Mode Ngerem (Diperlambat)' : 'Mode Ngegas (Dipercepat)'}
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={
                        isBraking
                          ? `\\begin{aligned} v_0 &= 8\\text{ m/s} \\\\ a &= -2\\text{ m/s}^2 \\\\ v_t &= 8 - 2t \\end{aligned}`
                          : `\\begin{aligned} v_0 &= 2\\text{ m/s} \\\\ a &= +2\\text{ m/s}^2 \\\\ v_t &= 2 + 2t \\end{aligned}`
                      }
                      displayMode
                    />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                    {isBraking
                      ? 'Garis v-t miring turun ke 0, a-t datar di −2, dan kurva x-t melengkung makin landai.'
                      : 'Garis v-t miring naik, a-t datar di +2, dan kurva x-t melengkung makin curam.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )
      }
    </ChalkboardEngine>
  )
}
