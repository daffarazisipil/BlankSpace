import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkFlashlight } from '../../ui/ChalkFlashlight'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface TwoFlashlightsParabolaSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

const CHECKPOINTS = [0, 1, 2, 3, 4] as const
const MAX_T = 4
const DURATION_MS = 3200

export function TwoFlashlightsParabolaSandbox({
  step,
  callbacks,
  isSolved,
}: TwoFlashlightsParabolaSandboxProps) {
  const [lightsOn, setLightsOn] = useState<boolean>(isSolved)
  const [timeSec, setTimeSec] = useState<number>(isSolved ? 4 : 0)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)

  const rafRef = useRef<number | null>(null)
  const solvedRef = useRef<boolean>(isSolved)
  const timeRef = useRef<number>(isSolved ? 4 : 0)
  const lastSecRef = useRef<number>(0)

  useEffect(() => {
    solvedRef.current = isSolved
  }, [isSolved])

  const triggerSolvedIfNeeded = () => {
    if (!solvedRef.current) {
      solvedRef.current = true
      window.setTimeout(() => chalkSfx.correct(), 180)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }

  const pauseAnim = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setIsPlaying(false)
  }

  const playFrom = (startT: number) => {
    pauseAnim()
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    const initialT = startT >= MAX_T - 0.05 ? 0 : startT
    timeRef.current = initialT
    lastSecRef.current = Math.floor(initialT)
    setTimeSec(initialT)
    setIsPlaying(true)

    const remainingFrac = (MAX_T - initialT) / MAX_T
    const totalMs = Math.max(200, DURATION_MS * remainingFrac)
    const t0 = performance.now()

    const tick = (now: number) => {
      const frac = Math.min(1, (now - t0) / totalMs)
      const curT = initialT + frac * (MAX_T - initialT)
      timeRef.current = curT
      setTimeSec(curT)

      const whole = Math.floor(curT)
      if (whole > lastSecRef.current && whole < MAX_T) {
        lastSecRef.current = whole
        chalkSfx.tick()
      }

      if (frac < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        timeRef.current = MAX_T
        lastSecRef.current = MAX_T
        setTimeSec(MAX_T)
        setIsPlaying(false)
        chalkSfx.snap()
        triggerSolvedIfNeeded()
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handleToggleLights = () => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(true)
    setLightsOn(true)
  }

  const handleManualTime = (nextT: number, fromButton = false) => {
    pauseAnim()
    chalkSfx.unlockAudio()
    timeRef.current = nextT
    lastSecRef.current = Math.floor(nextT)
    setTimeSec(nextT)
    if (nextT >= 3.95) {
      chalkSfx.snap()
      triggerSolvedIfNeeded()
    } else if (fromButton && nextT === 2) {
      chalkSfx.snap()
    } else if (fromButton) {
      chalkSfx.tick()
    }
  }

  // Koordinat kanvas (ruang lega atas & kanan agar badan ChalkFlashlight tidak terpotong di t=0..4 s)
  const wallX = 48
  const floorY = 216
  const topLampY = 48
  const rightLampX = 336
  const gx = (xm: number) => wallX + (xm / 60) * 212
  const gy = (ym: number) => floorY - (ym / 20) * 120

  // Fisika kontinu real-time
  const curX = 15 * timeSec
  const curY = Math.max(0, 20 * timeSec - 5 * timeSec * timeSec)
  const curVy = 20 - 10 * timeSec
  const ballX = gx(curX)
  const ballY = gy(curY)

  const parabolaPath = Array.from({ length: 33 })
    .map((_, idx) => {
      const t = (idx / 32) * MAX_T
      const xm = 15 * t
      const ym = Math.max(0, 20 * t - 5 * t * t)
      return `${gx(xm).toFixed(1)},${gy(ym).toFixed(1)}`
    })
    .join(' ')

  const vyDisplay =
    Math.abs(curVy) < 0.05
      ? '0'
      : curVy > 0
        ? `+${curVy.toFixed(0)}`
        : `−${Math.abs(curVy).toFixed(0)}`

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 2 · {lightsOn ? 'FASE B — BAYANGAN X (GLB) + BAYANGAN Y (VERTIKAL)' : 'FASE A — PECAH PAKAI 2 SENTER'}
        </p>
      }
      insight={
        !lightsOn
          ? 'Nyalakan 2 Senter untuk memecah tendangan miring 25 m/s (53°) menjadi bayangan lantai (+X) dan tembok (+Y)!'
          : timeSec >= 3.95
            ? 'Bayangan lantai maju tetap +15 m tiap detik (GLB); bayangan tembok naik-turun persis Gerak Vertikal!'
            : 'Tekan ▶ Putar atau geser slider sampai 4 s dan amati kedua senter meluncur mulus bersama bola!'
      }
      bottomSlot={
        !lightsOn ? (
          <button
            type="button"
            onClick={handleToggleLights}
            className="w-full rounded-xl border border-[#f6d878]/70 bg-[#f6d878]/15 px-4 py-2.5 text-sm font-bold text-[#f6d878] transition-colors hover:bg-[#f6d878]/25"
          >
            Nyalakan 2 Senter (Atas +X &amp; Samping +Y)
          </button>
        ) : (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => (isPlaying ? pauseAnim() : playFrom(timeRef.current))}
                  className="rounded-lg border border-[#7fd1a8]/70 bg-[#7fd1a8]/15 px-3 py-1 text-xs font-bold text-[#7fd1a8] transition-colors hover:bg-[#7fd1a8]/25"
                >
                  {isPlaying ? '⏸ Jeda' : '▶ Putar'}
                </button>
                <button
                  type="button"
                  onClick={() => playFrom(0)}
                  className="rounded-lg border border-[#2c3140] bg-[#151822] px-2.5 py-1 text-xs font-bold text-[#d8dae2] transition-colors hover:border-[#f6d878]/60 hover:text-[#f6d878]"
                >
                  ↺ Ulang
                </button>
              </div>
              <span className="font-hud font-bold text-[#f6d878] tabular-nums">
                t = {timeSec.toFixed(1)} s · x = {curX.toFixed(0)} m (vₓ = 15) · y = {curY.toFixed(1)} m (vᵧ = {vyDisplay})
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={4}
              step={0.05}
              value={timeSec}
              onChange={(e) => handleManualTime(Number(e.target.value), false)}
              aria-label="Geser waktu bola parabola dari 0 sampai 4 detik"
              className="w-full accent-[#f6d878]"
            />
            <div className="grid grid-cols-5 gap-1.5">
              {CHECKPOINTS.map((sec) => {
                const isActive = Math.abs(timeSec - sec) < 0.12
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleManualTime(sec, true)}
                    className={`rounded-lg border py-1.5 text-xs font-bold transition-colors ${
                      isActive
                        ? sec === 4
                          ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                          : 'border-[#f6d878] bg-[#f6d878]/15 text-[#f6d878]'
                        : 'border-[#2c3140] bg-[#151822] text-[#9ea2b0] hover:text-white'
                    }`}
                  >
                    {sec} s{sec === 4 ? ' ★' : ''}
                  </button>
                )
              })}
            </div>
          </div>
        )
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Papan 2 Senter + Lengkungan Parabola + Bayangan X & Y */}
          <div className="md:col-span-7">
            <svg
              viewBox="0 0 388 268"
              className="h-auto w-full"
              role="img"
              aria-label="Animasi parabola bola ditendang 25 meter per detik sudut 53 derajat dengan dua senter tajam bergerak mengikuti bola"
            >
              {/* LAYER SENTER TAJAM + KERUCUT CAHAYA (DI LUAR <g filter>, 0 FILTER KAPUR) */}
              <ChalkFlashlight
                x={ballX}
                y={topLampY}
                direction="down"
                beamLength={floorY - topLampY}
                beamSpread={26}
                color="#facc15"
                coreColor="#fef9c3"
                isOn={lightsOn}
                scale={0.95}
              />
              <ChalkFlashlight
                x={rightLampX}
                y={ballY}
                direction="left"
                beamLength={rightLampX - wallX}
                beamSpread={24}
                color="#fb7185"
                coreColor="#ffe4e6"
                isOn={lightsOn}
                scale={0.95}
              />

              <g filter={filterUrl}>
                {/* Sumbu lantai +X & tembok +Y */}
                <line x1={wallX} y1={floorY} x2="296" y2={floorY} stroke={CHALK_PALETTE.white} strokeWidth="2" />
                <line x1={wallX} y1={floorY} x2={wallX} y2="66" stroke={CHALK_PALETTE.white} strokeWidth="2" />

                {/* Lengkungan Parabola */}
                <polyline
                  points={parabolaPath}
                  fill="none"
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.8"
                  strokeDasharray="5 4"
                />

                {/* Tanda langkah sama lebar di lantai (0, 15, 30, 45, 60) + bayangan aktif meluncur */}
                {lightsOn ? (
                  <>
                    {CHECKPOINTS.map((sec) =>
                      timeSec >= sec ? (
                        <circle key={`shx-${sec}`} cx={gx(15 * sec)} cy={floorY} r="3.2" fill={CHALK_PALETTE.amber} opacity="0.65" />
                      ) : null
                    )}
                    <circle cx={ballX} cy={floorY} r="5.5" fill={CHALK_PALETTE.amber} />
                    <circle cx={wallX} cy={ballY} r="5.5" fill={CHALK_PALETTE.coral} />
                  </>
                ) : null}

                {/* Bola utama pada parabola */}
                <circle cx={ballX} cy={ballY} r="6.5" fill="#151822" stroke={CHALK_PALETTE.blue} strokeWidth="2.4" />
              </g>

              {/* Panah kecepatan awal miring saat belum nyala, atau komponen vx & vy real-time saat nyala */}
              {!lightsOn ? (
                <ChalkArrow
                  x1={gx(0)}
                  y1={gy(0)}
                  x2={gx(0) + 52}
                  y2={gy(0) - 68}
                  color={CHALK_PALETTE.blue}
                  strokeWidth={3}
                  filterUrl={filterUrl}
                />
              ) : (
                <>
                  {/* Panah vx KONSTAN selalu sama panjang */}
                  <ChalkArrow
                    x1={ballX}
                    y1={ballY}
                    x2={ballX + 34}
                    y2={ballY}
                    color={CHALK_PALETTE.amber}
                    strokeWidth={2.6}
                    filterUrl={filterUrl}
                  />
                  {/* Panah vy berubah mulus sesuai t */}
                  {curVy > 0.6 ? (
                    <ChalkArrow
                      x1={ballX}
                      y1={ballY}
                      x2={ballX}
                      y2={ballY - curVy * 1.9}
                      color={CHALK_PALETTE.coral}
                      strokeWidth={2.6}
                      filterUrl={filterUrl}
                    />
                  ) : null}
                  {curVy < -0.6 ? (
                    <ChalkArrow
                      x1={ballX}
                      y1={ballY}
                      x2={ballX}
                      y2={Math.min(230, ballY + Math.abs(curVy) * 1.9)}
                      color={CHALK_PALETTE.coral}
                      strokeWidth={2.6}
                      filterUrl={filterUrl}
                    />
                  ) : null}
                </>
              )}

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="38" y="76" textAnchor="end" fill={CHALK_PALETTE.coral} fontSize="9.8" fontWeight="700">
                  +Y
                </text>
                <text x="296" y="238" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="9.8" fontWeight="700">
                  +X (m)
                </text>
                <text x="40" y={gy(20) + 4} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.2">
                  20
                </text>
                <text x="40" y={gy(15) + 4} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.2">
                  15
                </text>
                <text x="40" y={floorY + 4} textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="9.2">
                  0
                </text>

                {[0, 15, 30, 45, 60].map((xm) => (
                  <text
                    key={`xl-${xm}`}
                    x={gx(xm)}
                    y="240"
                    textAnchor="middle"
                    fill={lightsOn && Math.abs(curX - xm) < 2 ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                    fontSize="9.2"
                    fontWeight={lightsOn && Math.abs(curX - xm) < 2 ? '700' : '500'}
                  >
                    {xm}
                  </text>
                ))}

                {!lightsOn ? (
                  <text x={gx(0) + 58} y={gy(0) - 64} textAnchor="start" fill={CHALK_PALETTE.blue} fontSize="10" fontWeight="700">
                    v₀ = 25 m/s (53°)
                  </text>
                ) : (
                  <text x="174" y="257" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="9.4" fontWeight="700">
                    Langkah lantai sama lebar: +15 m tiap detik (GLB)
                  </text>
                )}
              </g>
            </svg>
          </div>

          {/* KANAN: KaTeX Vertikal Pemecahan Komponen */}
          <div className="space-y-2.5 md:col-span-5">
            {lightsOn ? (
              <>
                <div className="rounded-xl border border-[#f6d878]/45 bg-[#f6d878]/[0.06] p-3">
                  <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#f6d878] uppercase">
                    Senter Atas · Sumbu X (GLB)
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} v_x &= v_0 \\cos 53^\\circ \\\\ &= 25 \\times 0{,}6 \\\\ &= 15\\text{ m/s (tetap terus)} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#f2726f]/45 bg-[#f2726f]/[0.06] p-3">
                  <p className="mb-1 font-hud text-[10.5px] font-bold tracking-wide text-[#f2726f] uppercase">
                    Senter Samping · Sumbu Y (Vertikal)
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} v_{0y} &= v_0 \\sin 53^\\circ \\\\ &= 25 \\times 0{,}8 \\\\ &= 20\\text{ m/s (Gerak Vertikal)} \\end{aligned}`}
                      displayMode
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
                <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Bekal dari Modul Vektor
                </p>
                <div className="mt-1.5 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef]">
                  <MathFormula
                    latex={`\\begin{aligned} v_0 &= 25\\text{ m/s} \\\\ \\theta &= 53^\\circ \\\\ \\cos 53^\\circ &= 0{,}6 \\\\ \\sin 53^\\circ &= 0{,}8 \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-2 text-xs text-[#9ea2b0]">
                  Klik tombol <strong>&ldquo;Nyalakan 2 Senter&rdquo;</strong> untuk melihat dua bayangan gerak
                  1D yang membentuk parabola!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
