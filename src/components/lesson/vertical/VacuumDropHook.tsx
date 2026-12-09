import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface VacuumDropHookProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type AirMode = 'air' | 'vacuum'
type ChoiceId = 'iron' | 'same' | 'feather'

const CHOICES: Array<{ id: ChoiceId; label: string }> = [
  { id: 'iron', label: 'Bola besi jauh lebih dulu' },
  { id: 'same', label: 'Sampai bersamaan persis' },
  { id: 'feather', label: 'Bulu ayam duluan' },
]

export function VacuumDropHook({ step, callbacks, isSolved }: VacuumDropHookProps) {
  const [airMode, setAirMode] = useState<AirMode>('vacuum')
  const [dropPhase, setDropPhase] = useState<number>(isSolved ? 3 : 0) // 0=atas, 1..3=detik jatuh
  const [picked, setPicked] = useState<ChoiceId | null>(isSolved ? 'same' : null)

  const showSolved = isSolved || picked === 'same'

  const handleToggleAir = (mode: AirMode) => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(mode === 'vacuum')
    setAirMode(mode)
    setDropPhase(0)
  }

  const handleDrop = () => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setDropPhase((prev) => {
      const next = prev >= 3 ? 0 : prev + 1
      if (next === 3) {
        window.setTimeout(() => chalkSfx.snap(), 140)
      } else if (next > 0) {
        window.setTimeout(() => chalkSfx.tick(), 100)
      }
      return next
    })
  }

  const handlePick = (id: ChoiceId) => {
    chalkSfx.unlockAudio()
    setPicked(id)
    if (id === 'same') {
      setAirMode('vacuum')
      setDropPhase(3)
      chalkSfx.chalkStroke({ fromGesture: true })
      window.setTimeout(() => chalkSfx.correct(), 180)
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

  // Posisi jatuh dalam tabung (y: 44 = puncak, 182 = lantai dasar)
  const ironYs = [44, 60, 108, 182] as const
  const featherAirYs = [44, 68, 94, 122] as const
  const ironY = ironYs[dropPhase]
  const featherY = airMode === 'vacuum' ? ironYs[dropPhase] : featherAirYs[dropPhase]
  const currentV = dropPhase * -10

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 1 · PANTIKAN INTUISI — TABUNG RUANG HAMPA
        </p>
      }
      insight={
        showSolved
          ? 'Tanpa hambatan udara, semua benda jatuh dengan percepatan gravitasi sama: g ≈ 10 m/s² ke bawah!'
          : 'Coba ubah saklar Udara Biasa vs Ruang Hampa dan tekan "Jatuhkan!", lalu tentukan jawabannya!'
      }
      bottomSlot={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleToggleAir('air')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  airMode === 'air'
                    ? 'border-[#6ca6ff] bg-[#6ca6ff]/15 text-[#6ca6ff]'
                    : 'border-[#2c3140] bg-[#151822] text-[#9ea2b0]'
                }`}
              >
                Udara Biasa
              </button>
              <button
                type="button"
                onClick={() => handleToggleAir('vacuum')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  airMode === 'vacuum'
                    ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                    : 'border-[#2c3140] bg-[#151822] text-[#9ea2b0]'
                }`}
              >
                Ruang Hampa (0 Udara)
              </button>
            </div>

            <button
              type="button"
              onClick={handleDrop}
              className="rounded-lg border border-[#f6d878]/60 bg-[#f6d878]/15 px-3.5 py-1.5 text-xs font-bold text-[#f6d878] transition-colors hover:bg-[#f6d878]/25"
            >
              {dropPhase === 0
                ? 'Jatuhkan! (t = 0 → 1 s)'
                : dropPhase < 3
                  ? `Lanjut Jatuh (t = ${dropPhase} → ${dropPhase + 1} s)`
                  : 'Ulangi dari Atas'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {CHOICES.map((c) => {
              const isSelected = picked === c.id
              const isRight = c.id === 'same' && showSolved
              const isWrong = isSelected && c.id !== 'same'
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handlePick(c.id)}
                  className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition-colors sm:text-sm ${
                    isRight
                      ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                      : isWrong
                        ? 'border-[#f2726f] bg-[#f2726f]/12 text-[#f2726f]'
                        : 'border-[#2c3140] bg-[#151822] text-[#f4f3ef] hover:border-[#6ca6ff]/60 hover:bg-[#1a1f2d]'
                  }`}
                >
                  {c.label}
                </button>
              )
            })}
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Tabung Kaca Kapur */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 320 222"
              className="h-auto w-full"
              role="img"
              aria-label="Tabung kaca kapur berisi bola besi 5 kilogram dan bulu ayam jatuh bersamaan di ruang hampa"
            >
              {/* LAYER BENTUK KAPUR */}
              <g filter={filterUrl}>
                {/* Tabung Kaca */}
                <rect
                  x="76"
                  y="24"
                  width="156"
                  height="174"
                  rx="16"
                  fill={airMode === 'vacuum' ? 'rgba(127,209,168,0.03)' : 'rgba(108,166,255,0.05)'}
                  stroke={airMode === 'vacuum' ? CHALK_PALETTE.green : CHALK_PALETTE.blue}
                  strokeWidth="2.2"
                />
                {/* Lantai dasar tabung */}
                <line x1="82" y1="192" x2="226" y2="192" stroke={CHALK_PALETTE.muted} strokeWidth="2.4" />

                {/* Partikel angin halus kalau mode Udara Biasa */}
                {airMode === 'air' ? (
                  <>
                    <path d="M 164 134 Q 178 128 192 134" fill="none" stroke={CHALK_PALETTE.blue} strokeWidth="1.4" opacity="0.6" />
                    <path d="M 168 152 Q 182 146 196 152" fill="none" stroke={CHALK_PALETTE.blue} strokeWidth="1.4" opacity="0.6" />
                    <path d="M 162 170 Q 176 164 190 170" fill="none" stroke={CHALK_PALETTE.blue} strokeWidth="1.4" opacity="0.6" />
                  </>
                ) : null}

                {/* Garis sejajar saat ruang hampa */}
                {airMode === 'vacuum' && dropPhase > 0 ? (
                  <line
                    x1="114"
                    y1={ironY}
                    x2="194"
                    y2={featherY}
                    stroke={CHALK_PALETTE.green}
                    strokeWidth="1.4"
                    strokeDasharray="4 3"
                  />
                ) : null}

                {/* Bola Besi 5 kg (kiri) */}
                <circle
                  cx="124"
                  cy={ironY}
                  r="11"
                  fill="#1a1f2b"
                  stroke={CHALK_PALETTE.white}
                  strokeWidth="2.4"
                />
                {/* Bulu Ayam Kapur (kanan) */}
                <path
                  d={`M 184 ${featherY - 8} Q 198 ${featherY - 3} 192 ${featherY + 9} Q 180 ${featherY + 5} 184 ${featherY - 8} Z`}
                  fill="rgba(246, 216, 120, 0.25)"
                  stroke={CHALK_PALETTE.amber}
                  strokeWidth="2"
                />
                <line
                  x1="184"
                  y1={featherY - 6}
                  x2="191"
                  y2={featherY + 11}
                  stroke={CHALK_PALETTE.amber}
                  strokeWidth="1.5"
                />
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text
                  x="154"
                  y="16"
                  textAnchor="middle"
                  fill={airMode === 'vacuum' ? CHALK_PALETTE.green : CHALK_PALETTE.blue}
                  fontSize="10.2"
                  fontWeight="700"
                >
                  {airMode === 'vacuum' ? 'MODE: RUANG HAMPA' : 'MODE: UDARA BIASA'}
                </text>
                <text x="124" y="212" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="9.8" fontWeight="700">
                  Bola Besi (5 kg)
                </text>
                <text x="192" y="212" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="9.8" fontWeight="700">
                  Bulu Ayam
                </text>

                {/* Indikator kecepatan tiap detik di sisi kanan tabung */}
                <text x="242" y="48" textAnchor="start" fill={dropPhase === 0 ? CHALK_PALETTE.amber : CHALK_PALETTE.muted} fontSize="9.2" fontWeight="700">
                  0 s · 0 m/s
                </text>
                <text x="242" y="65" textAnchor="start" fill={dropPhase === 1 ? CHALK_PALETTE.amber : CHALK_PALETTE.muted} fontSize="9.2" fontWeight="700">
                  1 s · −10 m/s
                </text>
                <text x="242" y="112" textAnchor="start" fill={dropPhase === 2 ? CHALK_PALETTE.amber : CHALK_PALETTE.muted} fontSize="9.2" fontWeight="700">
                  2 s · −20 m/s
                </text>
                <text x="242" y="185" textAnchor="start" fill={dropPhase === 3 ? CHALK_PALETTE.green : CHALK_PALETTE.muted} fontSize="9.2" fontWeight="700">
                  3 s · −30 m/s
                </text>
              </g>
            </svg>
          </div>

          {/* KANAN: Catatan Kecepatan Serempak & Intuisi Gravitasi */}
          <div className="space-y-2.5 md:col-span-6">
            <div className="rounded-xl border border-[#2a2e3a] bg-[#13151b]/90 p-3.5">
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
                Status Jatuh Saat Ini (t = {dropPhase} s)
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-[#282d3b] bg-white/[0.03] p-2.5">
                  <p className="text-[#9ea2b0]">Bola Besi (5 kg)</p>
                  <p className="mt-1 font-hud text-sm font-bold text-[#f4f3ef]">{currentV} m/s</p>
                </div>
                <div className="rounded-lg border border-[#282d3b] bg-white/[0.03] p-2.5">
                  <p className="text-[#9ea2b0]">Bulu Ayam</p>
                  <p className="mt-1 font-hud text-sm font-bold text-[#f6d878]">
                    {airMode === 'vacuum' ? `${currentV} m/s` : dropPhase === 0 ? '0 m/s' : '−3 m/s (tertahan)'}
                  </p>
                </div>
              </div>
            </div>

            {showSolved ? (
              <div className="rounded-xl border border-[#7fd1a8]/55 bg-[#7fd1a8]/[0.07] p-3.5">
                <p className="mb-1 font-hud text-[11px] font-bold tracking-wide text-[#7fd1a8] uppercase">
                  Percepatan Gravitasi Bumi (Sama Untuk Semua!)
                </p>
                <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                  <MathFormula
                    latex={`\\begin{aligned} a &= -g \\\\ &\\approx -10\\text{ m/s}^2\\text{ (ke bawah)} \\end{aligned}`}
                    displayMode
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#d8dae2]">
                  Nilai aslinya sekitar <MathFormula latex="9{,}8\text{ m/s}^2" />; kita bulatkan jadi{' '}
                  <MathFormula latex="10\text{ m/s}^2" /> supaya fokus penuh ke logika fisikanya.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
