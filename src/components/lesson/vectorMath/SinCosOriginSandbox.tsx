import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkFlashlight } from '../../ui/ChalkFlashlight'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface SinCosOriginSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type Phase = 'A' | 'B' | 'C'
const SCALES = [5, 10, 20] as const

export function SinCosOriginSandbox({ step, callbacks, isSolved }: SinCosOriginSandboxProps) {
  const [phase, setPhase] = useState<Phase>(isSolved ? 'C' : 'A')
  const [scaleIdx, setScaleIdx] = useState<number>(1) // 0->5N, 1->10N, 2->20N
  const [testedScales, setTestedScales] = useState<Set<number>>(() => new Set([1]))
  const [movedF, setMovedF] = useState<boolean>(isSolved)
  const [angleOnWall, setAngleOnWall] = useState<boolean>(isSolved)
  const [topLampOn, setTopLampOn] = useState<boolean>(true)
  const [sideLampOn, setSideLampOn] = useState<boolean>(true)

  const toggleTopLamp = () => {
    chalkSfx.unlockAudio()
    setTopLampOn((prev) => {
      const next = !prev
      chalkSfx.switchClick(next)
      return next
    })
  }

  const toggleSideLamp = () => {
    chalkSfx.unlockAudio()
    setSideLampOn((prev) => {
      const next = !prev
      chalkSfx.switchClick(next)
      return next
    })
  }

  const F = phase === 'A' ? SCALES[scaleIdx] : 10
  // Pada sudut 37°: cos 37° = 0.8 (Samping), sin 37° = 0.6 (Depan)
  const sampingVal = Number((F * 0.8).toFixed(1))
  const depanVal = Number((F * 0.6).toFixed(1))
  const fxVal = angleOnWall && phase === 'C' ? depanVal : sampingVal
  const fyVal = angleOnWall && phase === 'C' ? sampingVal : depanVal

  const handleScaleChange = (nextIdx: number) => {
    chalkSfx.unlockAudio()
    setScaleIdx(nextIdx)
    chalkSfx.tick()
    window.setTimeout(() => chalkSfx.snap(), 70)
    setTestedScales((prev) => {
      const next = new Set(prev)
      next.add(nextIdx)
      return next
    })
  }

  const handleGoPhase = (nextPhase: Phase) => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setPhase(nextPhase)
    if (nextPhase !== 'C') {
      setAngleOnWall(false)
    }
  }

  const handleMoveF = () => {
    chalkSfx.unlockAudio()
    chalkSfx.snap()
    window.setTimeout(() => chalkSfx.chalkStroke(), 100)
    setMovedF(true)
  }

  const handleToggleWall = (onWall: boolean) => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(onWall)
    setAngleOnWall(onWall)
    if (onWall && !isSolved) {
      window.setTimeout(() => chalkSfx.correct(), 220)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }

  // Geometri segitiga siku-siku di sisi kiri papan (origin digeser ke kiri di (74, 216) agar kanan lega untuk senter samping)
  const visualFactor = phase === 'A' ? (scaleIdx === 0 ? 0.62 : scaleIdx === 1 ? 0.80 : 0.96) : 0.82
  const ox = 74
  const oy = 216
  // Jika sudut 37° di lantai: dx:dy = 4:3; jika sudut 37° di dinding (Fase C onWall): dx:dy = 3:4
  const isWallMode = phase === 'C' && angleOnWall
  const dx = Math.round((isWallMode ? 112 : 148) * visualFactor)
  const dy = Math.round((isWallMode ? 148 : 111) * visualFactor)
  const tipX = ox + dx
  const tipY = oy - dy

  // Geometri Senter Atas (di atas panah, menghadap lurus ke bawah) & Senter Samping (di kanan panah, menghadap lurus ke kiri)
  const topLampX = (ox + tipX) / 2
  const topLampY = 52
  const sideLampX = 278
  const sideLampY = (oy + tipY) / 2

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`vmath-sincos-${phase}-${scaleIdx}-${movedF}-${angleOnWall}`}
      insight={
        phase === 'A'
          ? 'Mau panahnya 5 N, 10 N, atau 20 N, selama sudutnya 37°, rasio Samping/Miring selalu 0,8 (cos 37°) dan Depan/Miring selalu 0,6 (sin 37°).'
          : phase === 'B'
            ? movedF
              ? 'Rumus Fx = F cos θ dan Fy = F sin θ bukan jatuh dari langit, cuma hasil memindahkan F ke ruas sebelah!'
              : 'Klik tombol Pindahkan F untuk melihat bagaimana rumus Fx dan Fy lahir langsung dari definisi rasio.'
            : isWallMode
              ? 'Sudut 37° pindah menempel di sumbu Y -> sisi Samping pindah ke Fy (pakai cos) dan sisi Depan pindah ke Fx (pakai sin)!'
              : 'Sekarang geser saklar untuk memindahkan sudut 37° ke dinding (sumbu Y) dan lihat apa yang ikut berubah!'
      }
      bottomSlot={
        <div className="space-y-3">
          {/* Tab Indikator 3 Fase */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'A', label: 'A. Rasio Tetap' },
                { id: 'B', label: 'B. Pindah Ruas' },
                { id: 'C', label: 'C. Pindah Sudut' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleGoPhase(item.id)}
                className={`min-h-10 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  phase === item.id
                    ? 'border-[#7ba4ff] bg-[#162033] text-[#7ba4ff]'
                    : 'border-[#262a34] bg-[#13151b] text-[#9ea2b0] hover:border-[#3c4150] hover:text-[#f4f3ef]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Kontrol Spesifik per Fase */}
          {phase === 'A' ? (
            <div className="flex flex-col gap-3 rounded-xl border border-[#242731] bg-[#13151b] p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#c7cad4]">Skala Panjang Panah (Sudut tetap 37°)</span>
                  <span className="font-hud text-[#f6e27f] tabular-nums">{F} N</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {SCALES.map((val, idx) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleScaleChange(idx)}
                      className={`min-h-10 rounded-lg border text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                        scaleIdx === idx
                          ? 'border-[#f6e27f] bg-[#242012] text-[#f6e27f]'
                          : 'border-[#2a2e3a] bg-[#15171d] text-[#c7cad4] hover:border-[#4b5163]'
                      }`}
                    >
                      {val} N
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleGoPhase('B')}
                className={`min-h-11 shrink-0 rounded-xl px-4 text-xs font-bold transition-opacity cursor-pointer ${
                  testedScales.size >= 2
                    ? 'bg-[#f4f3ef] text-[#101115] hover:opacity-90'
                    : 'border border-[#3a3f4d] bg-[#1a1d26] text-[#c7cad4] hover:border-[#5a6175]'
                }`}
              >
                Lanjut ke Fase B →
              </button>
            </div>
          ) : null}

          {phase === 'B' ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
              <button
                type="button"
                onClick={handleMoveF}
                className={`min-h-11 rounded-xl px-4 text-xs font-bold transition-transform active:scale-[0.98] cursor-pointer ${
                  movedF
                    ? 'border border-[#7fd1a8]/60 bg-[#12201b] text-[#7fd1a8]'
                    : 'bg-[#f6e27f] text-[#101115] hover:opacity-90'
                }`}
              >
                {movedF ? '✓ F Sudah Dipindah Ruas' : 'Pindahkan F ke Ruas Kiri →'}
              </button>

              {movedF ? (
                <button
                  type="button"
                  onClick={() => handleGoPhase('C')}
                  className="min-h-11 rounded-xl bg-[#f4f3ef] px-4 text-xs font-bold text-[#101115] transition-opacity hover:opacity-90 cursor-pointer"
                >
                  Lanjut ke Fase C: Pindah Sudut →
                </button>
              ) : (
                <span className="text-xs text-[#9ea2b0]">
                  Turunkan rumus Fx &amp; Fy langsung dari definisi perbandingan!
                </span>
              )}
            </div>
          ) : null}

          {phase === 'C' ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleToggleWall(false)}
                className={`min-h-12 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  !angleOnWall
                    ? 'border-[#7ba4ff] bg-[#162033] text-[#7ba4ff]'
                    : 'border-[#2a2e3a] bg-[#13151b] text-[#9ea2b0] hover:border-[#4b5163]'
                }`}
              >
                Sudut 37° di Lantai (Sumbu X)
              </button>
              <button
                type="button"
                onClick={() => handleToggleWall(true)}
                className={`min-h-12 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  angleOnWall
                    ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                    : 'border-[#f6e27f]/60 bg-[#221f13] text-[#f6e27f] hover:border-[#f6e27f]'
                }`}
              >
                Pindah Sudut 37° ke Dinding (Sumbu Y)
              </button>
            </div>
          ) : null}
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Ilustrasi SVG Senter & Segitiga Siku-Siku */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 330 272"
              className="h-auto w-full"
              role="img"
              aria-label="Penurunan asal cos dan sin dari sorotan senter atas dan samping yang memproyeksikan bayangan vektor pada segitiga siku-siku 37 derajat"
            >
              {/* 2 Senter Tajam + Kerucut Cahaya (DI LUAR <g filter>, 0 filter kapur) */}
              <ChalkFlashlight
                x={topLampX}
                y={topLampY}
                direction="down"
                beamLength={oy - topLampY}
                beamSpread={Math.max(26, dx / 2)}
                color="#facc15"
                coreColor="#fef9c3"
                isOn={topLampOn}
                scale={0.95}
                onClick={toggleTopLamp}
                ariaLabel="Nyalakan atau matikan Senter Atas"
              />
              <ChalkFlashlight
                x={sideLampX}
                y={sideLampY}
                direction="left"
                beamLength={sideLampX - ox}
                beamSpread={Math.max(26, dy / 2)}
                color="#fb7185"
                coreColor="#ffe4e6"
                isOn={sideLampOn}
                scale={0.95}
                onClick={toggleSideLamp}
                ariaLabel="Nyalakan atau matikan Senter Samping"
              />

              {/* Sumbu X (lantai) dan Sumbu Y (dinding) */}
              <g filter={filterUrl}>
                <line
                  x1={ox - 12}
                  y1={oy}
                  x2={256}
                  y2={oy}
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.6"
                  strokeDasharray="4 4"
                />
                <line
                  x1={ox}
                  y1={oy + 12}
                  x2={ox}
                  y2={32}
                  stroke={CHALK_PALETTE.muted}
                  strokeWidth="1.6"
                  strokeDasharray="4 4"
                />

                {/* Segitiga Siku-Siku Proyeksi & Bayangan Menyala di Sumbu */}
                {isWallMode ? (
                  <>
                    <line
                      x1={ox}
                      y1={oy}
                      x2={tipX}
                      y2={oy}
                      stroke={topLampOn ? CHALK_PALETTE.coral : CHALK_PALETTE.guide}
                      strokeWidth="2.4"
                      strokeDasharray="4 4"
                      opacity={topLampOn ? 0.72 : 0.4}
                    />
                    <line
                      x1={ox}
                      y1={tipY}
                      x2={tipX}
                      y2={tipY}
                      stroke={topLampOn ? CHALK_PALETTE.coral : CHALK_PALETTE.guide}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      opacity={topLampOn ? 1 : 0.45}
                    />
                    <line
                      x1={ox}
                      y1={oy}
                      x2={ox}
                      y2={tipY}
                      stroke={sideLampOn ? CHALK_PALETTE.amber : CHALK_PALETTE.guide}
                      strokeWidth="3.6"
                      strokeLinecap="round"
                      opacity={sideLampOn ? 1 : 0.45}
                    />
                    <path
                      d={`M ${ox} ${tipY + 13} L ${ox + 13} ${tipY + 13} L ${ox + 13} ${tipY}`}
                      fill="none"
                      stroke={CHALK_PALETTE.white}
                      strokeWidth="1.8"
                    />
                    <path
                      d={`M ${ox} ${oy - 32} A 32 32 0 0 1 ${ox + 19} ${oy - 26}`}
                      fill="none"
                      stroke={CHALK_PALETTE.green}
                      strokeWidth="2.2"
                    />
                  </>
                ) : (
                  <>
                    <line
                      x1={ox}
                      y1={oy}
                      x2={tipX}
                      y2={oy}
                      stroke={topLampOn ? CHALK_PALETTE.amber : CHALK_PALETTE.guide}
                      strokeWidth="3.6"
                      strokeLinecap="round"
                      opacity={topLampOn ? 1 : 0.45}
                    />
                    <line
                      x1={ox}
                      y1={oy}
                      x2={ox}
                      y2={tipY}
                      stroke={sideLampOn ? CHALK_PALETTE.coral : CHALK_PALETTE.guide}
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      opacity={sideLampOn ? 0.95 : 0.45}
                    />
                    <line
                      x1={tipX}
                      y1={oy}
                      x2={tipX}
                      y2={tipY}
                      stroke={sideLampOn ? CHALK_PALETTE.coral : CHALK_PALETTE.guide}
                      strokeWidth="3"
                      strokeLinecap="round"
                      opacity={sideLampOn ? 1 : 0.45}
                    />
                    <line
                      x1={ox}
                      y1={tipY}
                      x2={tipX}
                      y2={tipY}
                      stroke={CHALK_PALETTE.muted}
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                    <path
                      d={`M ${tipX - 13} ${oy} L ${tipX - 13} ${oy - 13} L ${tipX} ${oy - 13}`}
                      fill="none"
                      stroke={CHALK_PALETTE.white}
                      strokeWidth="1.8"
                    />
                    <path
                      d={`M ${ox + 32} ${oy} A 32 32 0 0 0 ${ox + 26} ${oy - 19}`}
                      fill="none"
                      stroke={CHALK_PALETTE.green}
                      strokeWidth="2.2"
                    />
                  </>
                )}
              </g>

              {/* Senter sudah dirender bersih oleh <ChalkFlashlight> di atas */}

              {/* Panah Miring F */}
              <ChalkArrow
                x1={ox}
                y1={oy}
                x2={tipX}
                y2={tipY}
                color={CHALK_PALETTE.blue}
                strokeWidth={3.6}
                showOriginDot
                filterUrl={filterUrl}
              />

              {/* LAYER TEKS TAJAM (ZERO FILTER) */}
              <g>
                <text x="262" y={oy + 4} fill={CHALK_PALETTE.muted} fontSize="11" fontWeight="700">
                  +X
                </text>
                <text x={ox - 8} y="34" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="11" fontWeight="700">
                  +Y
                </text>

                {isWallMode ? (
                  <>
                    <text
                      x={(ox + tipX) / 2 + 22}
                      y={(oy + tipY) / 2 + 12}
                      textAnchor="start"
                      fill={CHALK_PALETTE.blue}
                      fontSize="12"
                      fontWeight="700"
                    >
                      F = {F} N
                    </text>
                    <text
                      x={(ox + tipX) / 2 + 22}
                      y={(oy + tipY) / 2 + 25}
                      textAnchor="start"
                      fill={CHALK_PALETTE.muted}
                      fontSize="10"
                    >
                      (Miring)
                    </text>
                  </>
                ) : (
                  <>
                    <text
                      x={(ox + tipX) / 2 - 14}
                      y={(oy + tipY) / 2 - 22}
                      textAnchor="middle"
                      fill={CHALK_PALETTE.blue}
                      fontSize="12"
                      fontWeight="700"
                    >
                      F = {F} N
                    </text>
                    <text
                      x={(ox + tipX) / 2 - 14}
                      y={(oy + tipY) / 2 - 10}
                      textAnchor="middle"
                      fill={CHALK_PALETTE.muted}
                      fontSize="10"
                    >
                      (Miring)
                    </text>
                  </>
                )}

                {isWallMode ? (
                  <text x={ox + 15} y={oy - 38} fill={CHALK_PALETTE.green} fontSize="11.5" fontWeight="700">
                    37°
                  </text>
                ) : (
                  <text x={ox + 37} y={oy - 9} fill={CHALK_PALETTE.green} fontSize="11.5" fontWeight="700">
                    37°
                  </text>
                )}

                {isWallMode ? (
                  <>
                    <text
                      x={ox - 9}
                      y={(oy + tipY) / 2 - 2}
                      textAnchor="end"
                      fill={sideLampOn ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      Fy = {fyVal} N
                    </text>
                    <text
                      x={ox - 9}
                      y={(oy + tipY) / 2 + 11}
                      textAnchor="end"
                      fill={sideLampOn ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                      fontSize="9.5"
                    >
                      (Samping)
                    </text>
                    <text
                      x={(ox + tipX) / 2}
                      y={tipY - 10}
                      textAnchor="middle"
                      fill={topLampOn ? CHALK_PALETTE.coral : CHALK_PALETTE.muted}
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      Fx = {fxVal} N (Depan)
                    </text>
                  </>
                ) : (
                  <>
                    <text
                      x={(ox + tipX) / 2}
                      y={oy + 19}
                      textAnchor="middle"
                      fill={topLampOn ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      Fx = {fxVal} N (Samping)
                    </text>
                    <text
                      x={ox - 9}
                      y={(oy + tipY) / 2 - 2}
                      textAnchor="end"
                      fill={sideLampOn ? CHALK_PALETTE.coral : CHALK_PALETTE.muted}
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      Fy = {fyVal} N
                    </text>
                    <text
                      x={ox - 9}
                      y={(oy + tipY) / 2 + 11}
                      textAnchor="end"
                      fill={sideLampOn ? CHALK_PALETTE.coral : CHALK_PALETTE.muted}
                      fontSize="9.5"
                    >
                      (Depan)
                    </text>
                  </>
                )}
              </g>
            </svg>
          </div>

          {/* KANAN: Kartu Hitungan KaTeX (Pecahan 2 Tingkat & '=' Sejajar Vertikal) */}
          <div className="space-y-3 md:col-span-6">
            {phase === 'A' ? (
              <>
                <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Fase A · Rasio Bayangan Selalu Tetap
                </p>

                <div className="rounded-xl border border-[#f6d878]/50 bg-[#f6d878]/[0.06] p-3.5 text-[#f4f3ef]">
                  <div className="overflow-x-auto overflow-y-hidden py-1 text-sm text-[#f6d878]">
                    <MathFormula
                      latex={`\\begin{aligned} \\frac{\\text{Samping}}{\\text{Miring}} &= \\frac{${String(sampingVal).replace('.', ',')}}{${F}} \\\\ &= 0{,}8 \\quad (\\text{dinamai } \\cos 37^\\circ) \\end{aligned}`}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#d8dae2]">
                    Angka <strong className="text-[#f6d878]">0,8</strong> ini tidak pernah berubah di sudut 37°.
                  </p>
                </div>

                <div className="rounded-xl border border-[#f2726f]/50 bg-[#f2726f]/[0.06] p-3.5 text-[#f4f3ef]">
                  <div className="overflow-x-auto overflow-y-hidden py-1 text-sm text-[#f2726f]">
                    <MathFormula
                      latex={`\\begin{aligned} \\frac{\\text{Depan}}{\\text{Miring}} &= \\frac{${String(depanVal).replace('.', ',')}}{${F}} \\\\ &= 0{,}6 \\quad (\\text{dinamai } \\sin 37^\\circ) \\end{aligned}`}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#d8dae2]">
                    Mau panahnya 5 N atau 20 N, rasionya tetap <strong className="text-[#f2726f]">0,6</strong>.
                  </p>
                </div>
              </>
            ) : null}

            {phase === 'B' ? (
              <>
                <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  Fase B · Turunkan Rumus Lewat Pindah Ruas
                </p>

                <div className="rounded-xl border border-[#f6d878]/50 bg-[#f6d878]/[0.06] p-3.5 text-[#f4f3ef]">
                  <div className="overflow-x-auto overflow-y-hidden py-1 text-sm text-[#f4f3ef]">
                    <MathFormula
                      latex={
                        movedF
                          ? `\\begin{aligned} \\cos\\theta &= \\frac{\\text{Samping}}{\\text{Miring}} \\\\ &= \\frac{F_x}{F} \\\\[4pt] F_x &= F \\cdot \\cos\\theta \\\\ &= 10 \\times 0{,}8 \\\\ &= 8\\text{ N} \\end{aligned}`
                          : `\\begin{aligned} \\cos\\theta &= \\frac{\\text{Samping}}{\\text{Miring}} \\\\ &= \\frac{F_x}{F} \\end{aligned}`
                      }
                    />
                  </div>
                  {!movedF ? (
                    <p className="mt-2 text-xs text-[#9ea2b0]">
                      Kalikan kedua ruas dengan <strong className="text-[#f6d878]">F</strong> untuk menurunkan <strong className="text-[#f6d878]">Fx</strong>.
                    </p>
                  ) : null}
                </div>

                <div className="rounded-xl border border-[#f2726f]/50 bg-[#f2726f]/[0.06] p-3.5 text-[#f4f3ef]">
                  <div className="overflow-x-auto overflow-y-hidden py-1 text-sm text-[#f4f3ef]">
                    <MathFormula
                      latex={
                        movedF
                          ? `\\begin{aligned} \\sin\\theta &= \\frac{\\text{Depan}}{\\text{Miring}} \\\\ &= \\frac{F_y}{F} \\\\[4pt] F_y &= F \\cdot \\sin\\theta \\\\ &= 10 \\times 0{,}6 \\\\ &= 6\\text{ N} \\end{aligned}`
                          : `\\begin{aligned} \\sin\\theta &= \\frac{\\text{Depan}}{\\text{Miring}} \\\\ &= \\frac{F_y}{F} \\end{aligned}`
                      }
                    />
                  </div>
                  {!movedF ? (
                    <p className="mt-2 text-xs text-[#9ea2b0]">
                      Kalikan kedua ruas dengan <strong className="text-[#f2726f]">F</strong> untuk menurunkan <strong className="text-[#f2726f]">Fy</strong>.
                    </p>
                  ) : null}
                </div>
              </>
            ) : null}

            {phase === 'C' ? (
              <>
                <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                  {isWallMode
                    ? 'Fase C · Sudut 37° Menempel di Dinding (Y)'
                    : 'Fase C · Sudut 37° Menempel di Lantai (X)'}
                </p>

                <div className="rounded-xl border border-[#f6d878]/55 bg-[#f6d878]/[0.07] p-3.5 text-[#f4f3ef]">
                  <p className="mb-1.5 text-xs font-bold text-[#f6d878]">
                    Sisi Samping (nempel sudut) = {isWallMode ? 'Fy' : 'Fx'}
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-1 text-sm text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} \\cos 37^\\circ &= \\frac{${isWallMode ? 'F_y' : 'F_x'}}{F} \\\\[3pt] ${isWallMode ? 'F_y' : 'F_x'} &= F \\cos 37^\\circ \\\\ &= 10 \\times 0{,}8 \\\\ &= 8\\text{ N} \\end{aligned}`}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#f2726f]/55 bg-[#f2726f]/[0.07] p-3.5 text-[#f4f3ef]">
                  <p className="mb-1.5 text-xs font-bold text-[#f2726f]">
                    Sisi Depan (seberang sudut) = {isWallMode ? 'Fx' : 'Fy'}
                  </p>
                  <div className="overflow-x-auto overflow-y-hidden py-1 text-sm text-[#f4f3ef]">
                    <MathFormula
                      latex={`\\begin{aligned} \\sin 37^\\circ &= \\frac{${isWallMode ? 'F_x' : 'F_y'}}{F} \\\\[3pt] ${isWallMode ? 'F_x' : 'F_y'} &= F \\sin 37^\\circ \\\\ &= 10 \\times 0{,}6 \\\\ &= 6\\text{ N} \\end{aligned}`}
                    />
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
