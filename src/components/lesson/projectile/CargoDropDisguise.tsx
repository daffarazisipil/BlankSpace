import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkCargoPlane } from '../../ui/ChalkCargoPlane'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface CargoDropDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type ChoiceId = 'twoHundred' | 'fourHundred' | 'zero'

const OPTIONS: Array<{ id: ChoiceId; label: string }> = [
  { id: 'twoHundred', label: '200 m sebelum target' },
  { id: 'fourHundred', label: '400 m sebelum target' },
  { id: 'zero', label: 'Tepat di atas target (0 m)' },
]

const MAX_T = 4
const DURATION_MS = 2600

export function CargoDropDisguise({ step, callbacks, isSolved }: CargoDropDisguiseProps) {
  const [picked, setPicked] = useState<ChoiceId | null>(isSolved ? 'twoHundred' : null)
  const [simT, setSimT] = useState<number>(isSolved ? MAX_T : 0)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)

  const rafRef = useRef<number | null>(null)
  const lastSecRef = useRef<number>(0)

  const showProof = isSolved || picked === 'twoHundred'

  const stopAnim = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setIsPlaying(false)
  }

  const startAnim = () => {
    stopAnim()
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    lastSecRef.current = 0
    setSimT(0)
    setIsPlaying(true)

    let t0: number | null = null
    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const p = Math.min(1, (now - t0) / DURATION_MS)
      const curT = p * MAX_T
      setSimT(curT)

      const whole = Math.floor(curT)
      if (whole > lastSecRef.current && whole < MAX_T) {
        lastSecRef.current = whole
        chalkSfx.tick()
      }

      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        lastSecRef.current = MAX_T
        setSimT(MAX_T)
        setIsPlaying(false)
        chalkSfx.snap()
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handlePick = (id: ChoiceId) => {
    chalkSfx.unlockAudio()
    setPicked(id)
    if (id === 'twoHundred') {
      startAnim()
      window.setTimeout(() => chalkSfx.correct(), 220)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }
    chalkSfx.nudge()
    const fb = step.feedback?.incorrect[id]
    if (fb) {
      callbacks.onFeedback({ tone: 'hint', text: fb.text, audioUrl: fb.audioUrl })
    }
  }

  // Skala: x 0..200 m -> 56..268, y 0..80 m -> 196..48
  const gx = (xm: number) => 56 + (xm / 200) * 212
  const gy = (ym: number) => 196 - (ym / 80) * 148

  const curX = 50 * simT
  const curY = Math.max(0, 80 - 5 * simT * simT)
  const planePxX = gx(curX)
  const cratePxY = Math.min(174, gy(curY) - 4)
  const landed = simT >= MAX_T - 0.02

  // Jejak lengkungan paket real-time dari 0 sampai simT
  const crateTrailPoints = Array.from({ length: 29 })
    .map((_, idx) => {
      const t = (idx / 28) * simT
      const xm = 50 * t
      const ym = Math.max(0, 80 - 5 * t * t)
      return `${gx(xm).toFixed(1)},${Math.min(184, gy(ym) + 5).toFixed(1)}`
    })
    .join(' ')

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 6A · UJI PENYAMARAN — PESAWAT BANTUAN MENJATUHKAN PAKET
        </p>
      }
      insight={
        showProof
          ? 'Paket jatuh 4 detik (Sumbu Y) sambil terus meluncur 50 m/s ke depan (Sumbu X) — selalu tepat di bawah pesawat sampai mendarat di Posko!'
          : 'Cari waktu jatuh bebas 80 m dari Sumbu Y dulu, lalu kalikan dengan kecepatan mendatar pesawat 50 m/s!'
      }
      bottomSlot={
        <div className="space-y-2.5">
          <div className="space-y-2">
            {OPTIONS.map((opt) => {
              const isSelected = picked === opt.id
              const isRight = opt.id === 'twoHundred' && showProof
              const isWrong = isSelected && opt.id !== 'twoHundred'
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePick(opt.id)}
                  className={`w-full rounded-xl border px-4 py-2.5 text-left text-xs font-bold transition-colors sm:text-sm ${
                    isRight
                      ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                      : isWrong
                        ? 'border-[#f2726f] bg-[#f2726f]/12 text-[#f2726f]'
                        : 'border-[#2c3140] bg-[#151822] text-[#f4f3ef] hover:border-[#6ca6ff]/60 hover:bg-[#1a1f2d]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-hud text-[11px] text-[#9ea2b0] tabular-nums">
              t = {simT.toFixed(2)} s · x = {curX.toFixed(0)} m · y = {curY.toFixed(1)} m
            </span>
            <button
              type="button"
              onClick={startAnim}
              className="rounded-lg border border-[#f6d878]/60 bg-[#f6d878]/12 px-3.5 py-1.5 text-xs font-bold text-[#f6d878] transition-colors hover:bg-[#f6d878]/20"
            >
              {isPlaying || simT > 0 ? '↺ Ulang Simulasi' : '▶ Putar Simulasi'}
            </button>
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Simulasi Real-Time Pesawat Kargo + Paket Bantuan */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 344 232"
              className="h-auto w-full"
              role="img"
              aria-label="Animasi real-time pesawat kargo terbang mendatar 50 meter per detik menjatuhkan paket bantuan yang selalu berada tepat di bawah pesawat hingga mendarat di posko 200 meter di depan"
            >
              <g filter={filterUrl}>
                {/* Tanah */}
                <line x1="20" y1="196" x2="324" y2="196" stroke={CHALK_PALETTE.white} strokeWidth="2.2" />

                {/* Garis ketinggian 80 m di kiri */}
                <line x1={gx(0)} y1={gy(80) + 6} x2={gx(0)} y2="196" stroke={CHALK_PALETTE.muted} strokeWidth="1.4" strokeDasharray="4 4" />

                {/* Jalur pesawat mendatar */}
                <line
                  x1={gx(0) + 30}
                  y1={gy(80)}
                  x2={gx(200)}
                  y2={gy(80)}
                  stroke={CHALK_PALETTE.blue}
                  strokeWidth="1.3"
                  strokeDasharray="5 4"
                  opacity="0.45"
                />

                {/* Garis vertikal real-time yang membuktikan paket SELALU tepat di bawah pesawat */}
                {simT > 0.02 ? (
                  <line
                    x1={planePxX}
                    y1={gy(80) + 7}
                    x2={planePxX}
                    y2={cratePxY}
                    stroke={CHALK_PALETTE.green}
                    strokeWidth="1.4"
                    strokeDasharray="4 3"
                  />
                ) : null}

                {/* Jejak parabola kuning yang tergambar real-time di belakang paket */}
                {simT > 0.02 ? (
                  <polyline
                    points={crateTrailPoints}
                    fill="none"
                    stroke={CHALK_PALETTE.amber}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d={`M ${gx(0)} ${gy(80) + 7} Q ${gx(100)} ${gy(80) + 7} ${gx(200)} 184`}
                    fill="none"
                    stroke={CHALK_PALETTE.muted}
                    strokeWidth="1.8"
                    strokeDasharray="5 4"
                    opacity="0.45"
                  />
                )}

                {/* Posko Target di 200 m */}
                <rect
                  x={gx(200) - 12}
                  y="184"
                  width="24"
                  height="12"
                  rx="2"
                  fill={landed ? 'rgba(127, 209, 168, 0.32)' : 'rgba(242, 114, 111, 0.2)'}
                  stroke={landed ? CHALK_PALETTE.green : CHALK_PALETTE.coral}
                  strokeWidth="2"
                />
              </g>

              {/* LAYER TAJAM (DI LUAR <g filter>, 0 FILTER KAPUR) */}
              {/* Bayangan posisi awal (t = 0) agar terlihat jejak titik lepas saat pesawat terbang */}
              {simT > 0.2 ? (
                <ChalkCargoPlane x={gx(0)} y={gy(80)} color="#60a5fa" opacity={0.32} dashed />
              ) : null}

              {/* Pesawat kargo aktif yang terbang mulus dari x=0 -> 200 m */}
              <ChalkCargoPlane
                x={planePxX}
                y={gy(80)}
                color={landed ? '#4ade80' : '#60a5fa'}
                opacity={landed ? 0.95 : 1}
              />

              {/* Ikon Paket Bantuan Mini (10x9 px kuning, meluncur real-time tepat di bawah pesawat) */}
              <g transform={`translate(${planePxX - 5}, ${simT <= 0.02 ? gy(80) + 6 : cratePxY})`}>
                <rect
                  x="0"
                  y="0"
                  width="10"
                  height="9"
                  rx="1.4"
                  fill="#1f2533"
                  stroke="#facc15"
                  strokeWidth="1.4"
                />
                <line x1="5" y1="0.5" x2="5" y2="8.5" stroke="#facc15" strokeWidth="1" strokeOpacity="0.85" />
                <line x1="0.5" y1="4.5" x2="9.5" y2="4.5" stroke="#facc15" strokeWidth="1" strokeOpacity="0.85" />
              </g>

              {/* Panah kecepatan mendatar pesawat di titik start (+34 px dari pusat pesawat) */}
              {simT < 0.8 ? (
                <ChalkArrow
                  x1={gx(0) + 34}
                  y1={gy(80)}
                  x2={gx(0) + 86}
                  y2={gy(80)}
                  color={CHALK_PALETTE.blue}
                  strokeWidth={2.4}
                  filterUrl={filterUrl}
                />
              ) : null}

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x={gx(0) + 60} y={gy(80) - 13} textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="9.8" fontWeight="700">
                  vₓ = 50 m/s
                </text>
                <text x={gx(0) - 8} y="124" textAnchor="end" fill={CHALK_PALETTE.coral} fontSize="9.8" fontWeight="700">
                  80 m
                </text>
                <text x={gx(200) + 17} y="193" textAnchor="start" fill={landed ? CHALK_PALETTE.green : CHALK_PALETTE.coral} fontSize="9.5" fontWeight="700">
                  POSKO
                </text>
                <text x={gx(100)} y="216" textAnchor="middle" fill={showProof || landed ? CHALK_PALETTE.green : CHALK_PALETTE.amber} fontSize="10" fontWeight="700">
                  {showProof || landed ? 'Jarak lepas = 200 m (t = 4 s) ✓' : 'Jarak lepas x = ?'}
                </text>
              </g>
            </svg>
          </div>

          {/* KANAN: Panel Analisis KaTeX Vertikal Sumbu Y & Sumbu X */}
          <div className="space-y-2.5 md:col-span-6">
            {showProof ? (
              <>
                <div className="rounded-xl border border-[#f2726f]/45 bg-[#f2726f]/[0.06] p-3">
                  <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#f2726f] uppercase">
                    1. Sumbu Y — Jatuh Bebas 80 m
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} \\Delta y &= v_{0y} t - \\frac{1}{2} g t^2 \\\\[3pt] -80 &= 0 - \\frac{1}{2}(10)t^2 \\\\ -80 &= -5t^2 \\\\[3pt] t^2 &= \\frac{-80}{-5} \\\\ t^2 &= 16 \\\\ t &= \\sqrt{16} \\\\ t &= 4\\text{ s} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3">
                  <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                    2. Sumbu X — GLB 50 m/s
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} x &= v_x \\times t \\\\ &= 50 \\times 4 \\\\ &= 200\\text{ m} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Data Pesawat &amp; Paket
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} v_x &= 50\\text{ m/s (mendatar)} \\\\ v_{0y} &= 0\\text{ m/s} \\\\ \\Delta y &= -80\\text{ m} \\\\ g &= 10\\text{ m/s}^2 \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs text-[#9ea2b0]">
                  Cari waktu jatuh <MathFormula latex="t" /> dari Sumbu Y dulu, baru hitung jarak{' '}
                  <MathFormula latex="x = v_x \times t" />!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
