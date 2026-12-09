import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkboardEngine } from '../ChalkboardEngine'
import { UnifiedMicrometerSvg } from './UnifiedMicrometerSvg'

interface MicrometerScrewSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type MicroPhase = 'action' | 'read'
type ActionStage = 'caliper_stuck' | 'ready' | 'dented' | 'ratchet_safe'

// Target wire thickness: 4.78 mm (478 hundredths of mm)
const TARGET_HUNDREDTHS = 478 // 4.78 mm
const MAX_HUNDREDTHS = 550 // 5.50 mm

// 3x Magnifier Loupe scale: 0 .. 5.5 mm mapped across x = 86 .. 416 (60 px per 1 mm)
const LOUPE_SLEEVE_X0 = 86
const LOUPE_PX_PER_MM = 60
const mmToLoupeX = (mm: number) => LOUPE_SLEEVE_X0 + mm * LOUPE_PX_PER_MM

export function MicrometerScrewSandbox({
  step,
  callbacks,
  isSolved,
}: MicrometerScrewSandboxProps) {
  const [phase, setPhase] = useState<MicroPhase>(isSolved ? 'read' : 'action')
  const [actionStage, setActionStage] = useState<ActionStage>(
    isSolved ? 'ratchet_safe' : 'caliper_stuck'
  )

  const [hundredths, setHundredths] = useState<number>(isSolved ? TARGET_HUNDREDTHS : 522)
  const [pickedChoice, setPickedChoice] = useState<string | null>(isSolved ? '4.78-005' : null)
  const [readingSolved, setReadingSolved] = useState<boolean>(isSolved)

  const actionDone = actionStage === 'ratchet_safe'

  const mm = hundredths / 100
  const halfStepsVisible = Math.floor(hundredths / 50)
  const mainVisibleMm = halfStepsVisible * 0.5
  const hasHalfTick = halfStepsVisible % 2 === 1
  const thimbleScale = hundredths % 50
  const isClamped = hundredths === TARGET_HUNDREDTHS

  const loupeThimbleX = mmToLoupeX(mm)
  const thimbleOffsets = [-3, -2, -1, 0, 1, 2, 3]
  const loupeDatumY = 294

  const switchPhase = (next: MicroPhase) => {
    if (next === phase) return
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(next === 'read')
    setPhase(next)
  }

  const handleCallMicrometer = () => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(true)
    setActionStage('ready')
  }

  const handleTurnMainThimble = () => {
    chalkSfx.unlockAudio()
    chalkSfx.nudge()
    setActionStage('dented')
  }

  const handleTurnRatchet = () => {
    chalkSfx.unlockAudio()
    chalkSfx.snap()
    setActionStage('ratchet_safe')
  }

  const updateReading = (nextHundredths: number) => {
    const clamped = Math.max(TARGET_HUNDREDTHS, Math.min(MAX_HUNDREDTHS, nextHundredths))
    if (clamped === hundredths) return
    chalkSfx.unlockAudio()
    setHundredths(clamped)
    if (clamped === TARGET_HUNDREDTHS) {
      chalkSfx.snap()
    } else {
      chalkSfx.tick()
    }
  }

  const handleAnswer = (choiceId: '4.28-005' | '4.78-005' | '4.78-05') => {
    chalkSfx.unlockAudio()
    setPickedChoice(choiceId)
    if (choiceId === '4.78-005') {
      setReadingSolved(true)
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }
    chalkSfx.nudge()
    const key = choiceId === '4.28-005' ? 'missedHalf' : 'wrongUnc'
    const wrongFb = step.feedback?.incorrect[key]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#242731] bg-[#13151b] p-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => switchPhase('action')}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                phase === 'action'
                  ? 'bg-[#f4f3ef] text-[#101115]'
                  : 'text-[#9ea2b0] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <span>Fase A · Kawat Penyok & Ratchet</span>
              {actionDone ? <span className="h-2 w-2 rounded-full bg-[#7fd1a8]" /> : null}
            </button>
            <button
              type="button"
              onClick={() => switchPhase('read')}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                phase === 'read'
                  ? 'bg-[#f4f3ef] text-[#101115]'
                  : 'text-[#9ea2b0] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <span>Fase B · Trik Ulir & Garis 0,5 mm</span>
              {readingSolved ? <span className="h-2 w-2 rounded-full bg-[#7fd1a8]" /> : null}
            </button>
          </div>
          <span className="px-2 font-hud text-[11px] font-semibold text-[#9ea2b0] tabular-nums">
            {phase === 'action' ? 'Ketelitian 0,01 mm' : '50 skala = 0,5 mm'}
          </span>
        </div>
      }
      insight={
        phase === 'action'
          ? actionStage === 'caliper_stuck'
            ? 'Kertas HVS / kawat tipis 0,08 mm lebih kecil dari langkah terkecil jangka sorong (0,1 mm), jadi jangka sorong mentok!'
            : actionStage === 'dented'
              ? 'Aduh, kawatnya penyok! Putar Ratchet Knob di ujung belakang supaya poros berhenti otomatis pas menyentuh kawat.'
              : actionStage === 'ratchet_safe'
                ? 'Klik aman! Ratchet Knob menjaga kawat tetap utuh di antara Poros Tetap & Poros Geser, lalu Pengunci menahan skalanya.'
                : 'Coba jepit kawat tembaga tipis ini! Lihat bedanya memutar selubung utama langsung vs memakai Ratchet Knob.'
          : isClamped
            ? 'Kawat sudah terjepit! Lihat Lensa Pembesar 3×: cek garis bawah 0,5 mm, lalu tambah skala putar (× 0,01 mm).'
            : 'Putar selubung mikrometer (-0,50 mm = 1 putaran penuh / 50 skala) sampai menjepit kawat, dan amati Lensa Pembesar 3×!'
      }
      bottomSlot={
        phase === 'action' ? (
          <div className="space-y-3 rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
            {actionStage === 'caliper_stuck' ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs leading-relaxed text-[#d8dae2]">
                  Jangka sorong mentok di <strong className="font-hud text-[#f2726f]">0,1 mm</strong>, nggak sanggup membaca tebal <strong className="font-hud text-[#f6d878]">0,08 mm</strong>.
                </p>
                <button
                  type="button"
                  onClick={handleCallMicrometer}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#f6d878] px-4 text-xs font-bold text-[#101115] transition-transform active:scale-[0.98] cursor-pointer"
                >
                  <span>Panggil Mikrometer Sekrup</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs font-medium text-[#d8dae2]">
                  {actionStage === 'dented'
                    ? 'Selubung utama bikin kawat penyok! Sekarang coba putar Ratchet Knob di ujung belakang:'
                    : actionStage === 'ratchet_safe'
                      ? 'Sempurna! Bagian utama mikrometer sudah menempel lewat aksi. Lanjut ke cara bacanya:'
                      : 'Kawat tembaga tipis siap dijepit. Bagaimana caramu merapatkan poros gesernya?'}
                </p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleTurnMainThimble}
                    className={`min-h-11 rounded-lg border px-3.5 py-2 text-left transition-transform active:scale-[0.98] cursor-pointer ${
                      actionStage === 'dented'
                        ? 'border-[#f2726f] bg-[#241416] text-[#f2726f]'
                        : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163]'
                    }`}
                  >
                    <div className="text-xs font-bold">Putar Selubung Utama Langsung</div>
                    <div className="mt-0.5 text-[11px] text-[#9ea2b0]">
                      Kencangkan langsung dengan tenaga tangan penuh
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={handleTurnRatchet}
                    className={`min-h-11 rounded-lg border px-3.5 py-2 text-left transition-transform active:scale-[0.98] cursor-pointer ${
                      actionStage === 'ratchet_safe'
                        ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                        : actionStage === 'dented'
                          ? 'border-[#f6d878] bg-[#1e1b12] text-[#f6d878]'
                          : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163]'
                    }`}
                  >
                    <div className="text-xs font-bold">Putar Ratchet Knob (Ujung Belakang)</div>
                    <div className="mt-0.5 text-[11px] text-[#9ea2b0]">
                      Pemutar halus yang berbunyi klik aman saat pas
                    </div>
                  </button>
                </div>

                {actionStage === 'ratchet_safe' ? (
                  <div className="flex justify-end pt-0.5">
                    <button
                      type="button"
                      onClick={() => switchPhase('read')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#f6d878] px-3.5 text-xs font-bold text-[#101115] transition-transform active:scale-[0.98] cursor-pointer"
                    >
                      <span>Lanjut ke Fase B · Trik Ulir & Garis 0,5 mm</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-hud text-xs font-semibold text-[#d8dae2] tabular-nums">
                  Bukaan Poros: {mm.toFixed(2).replace('.', ',')} mm · 1 Putaran (50 skala) = 0,50 mm
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateReading(hundredths - 50)}
                    disabled={hundredths <= TARGET_HUNDREDTHS}
                    className="h-8 rounded-lg border border-[#2a2e3a] bg-[#181b23] px-2.5 font-hud text-xs font-semibold text-[#f4f3ef] transition-transform active:scale-[0.97] disabled:opacity-40 cursor-pointer tabular-nums"
                  >
                    -1 Putaran
                  </button>
                  <button
                    type="button"
                    onClick={() => updateReading(hundredths - 1)}
                    disabled={hundredths <= TARGET_HUNDREDTHS}
                    className="h-8 rounded-lg border border-[#2a2e3a] bg-[#181b23] px-2.5 font-hud text-xs font-semibold text-[#f4f3ef] transition-transform active:scale-[0.97] disabled:opacity-40 cursor-pointer tabular-nums"
                  >
                    -0,01
                  </button>
                  <button
                    type="button"
                    onClick={() => updateReading(hundredths + 1)}
                    disabled={hundredths >= MAX_HUNDREDTHS}
                    className="h-8 rounded-lg border border-[#2a2e3a] bg-[#181b23] px-2.5 font-hud text-xs font-semibold text-[#f4f3ef] transition-transform active:scale-[0.97] disabled:opacity-40 cursor-pointer tabular-nums"
                  >
                    +0,01
                  </button>
                  <button
                    type="button"
                    onClick={() => updateReading(TARGET_HUNDREDTHS)}
                    disabled={isClamped}
                    className="h-8 rounded-lg bg-[#f6d878] px-3 text-xs font-bold text-[#101115] transition-transform active:scale-[0.97] disabled:opacity-45 cursor-pointer"
                  >
                    {isClamped ? 'Kawat Terjepit' : 'Jepit Kawat'}
                  </button>
                </div>
              </div>

              <input
                type="range"
                min={TARGET_HUNDREDTHS}
                max={MAX_HUNDREDTHS}
                step={1}
                value={hundredths}
                onChange={(e) => updateReading(Number(e.target.value))}
                aria-label="Putar selubung mikrometer sekrup per 0,01 mm"
                className="mt-3 w-full accent-[#f6d878] cursor-pointer"
              />
            </div>

            <div className="rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
              <p className="text-xs font-medium text-[#9ea2b0]">
                {isClamped
                  ? 'Misi Mini: Pilih laporan ketebalan kawat yang paling jujur (ingat garis 0,5 mm dan setengah NST):'
                  : 'Putar selubung sampai menjepit kawat dulu, lalu pilih laporan pengukurannya:'}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    { id: '4.28-005' as const, label: '4,28 ± 0,005 mm' },
                    { id: '4.78-005' as const, label: '4,78 ± 0,005 mm' },
                    { id: '4.78-05' as const, label: '4,78 ± 0,05 mm' },
                  ] as const
                ).map((opt) => {
                  const active = pickedChoice === opt.id
                  const win = active && opt.id === '4.78-005'
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!isClamped && !isSolved}
                      onClick={() => handleAnswer(opt.id)}
                      className={`min-h-10 rounded-lg border px-3 font-hud text-xs font-bold transition-transform active:scale-[0.98] tabular-nums sm:text-sm ${
                        !isClamped && !isSolved
                          ? 'border-[#20232d] bg-[#101218] text-[#52555f] cursor-not-allowed'
                          : win
                            ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8] cursor-pointer'
                            : active
                              ? 'border-[#f6d878]/75 bg-[#1b1913] text-[#f6d878] cursor-pointer'
                              : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163] cursor-pointer'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )
      }
    >
      {({ filterUrl }) =>
        phase === 'action' ? (
          actionStage === 'caliper_stuck' ? (
            <svg
              viewBox="0 0 680 250"
              className="h-auto w-full"
              role="img"
              aria-label="Jangka sorong mentok saat mengukur kertas HVS atau kawat tipis 0,08 mm"
            >
              <text x="24" y="26" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.coral} className="font-hud">
                Masalah 2 · Jangka Sorong Mentok di Bawah 0,1 mm
              </text>

              <g filter={filterUrl}>
                <path d="M 96 54 L 146 54 L 146 152 L 114 152 L 96 128 Z" fill="#1a1f2b" stroke={CHALK_PALETTE.white} strokeWidth="2" />
                <path d="M 156 54 L 206 54 L 206 128 L 188 152 L 156 152 Z" fill="#1a1f2b" stroke={CHALK_PALETTE.blue} strokeWidth="2" />
                <rect x="149" y="44" width="4" height="122" rx="1" fill={CHALK_PALETTE.amber} />
              </g>
              <text x="151" y="186" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.amber} className="font-hud">
                Kertas / Kawat 0,08 mm
              </text>

              <rect
                x="252"
                y="56"
                width="408"
                height="132"
                rx="12"
                fill="#181418"
                stroke={CHALK_PALETTE.coral}
                strokeWidth="2"
                filter={filterUrl}
              />
              <text x="456" y="92" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={CHALK_PALETTE.coral} className="font-hud">
                SKALA NONIUS MENTOK!
              </text>
              <text x="456" y="122" textAnchor="middle" fontSize="11.5" fill={CHALK_PALETTE.white} className="font-hud tabular-nums">
                Tebal 0,08 mm &lt; NST Jangka Sorong (0,1 mm)
              </text>
              <text x="456" y="150" textAnchor="middle" fontSize="11" fill={CHALK_PALETTE.muted}>
                Skala 0,1 mm terlalu kasar · butuh alat 0,01 mm!
              </text>
            </svg>
          ) : (
            <svg
              viewBox="0 0 680 268"
              className="h-auto w-full"
              role="img"
              aria-label="Mikrometer Sekrup utuh untuk kenalan bagian lewat aksi Tragedi Kawat Penyok dan Ratchet Knob"
            >
              <text x="24" y="18" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.muted} className="font-hud">
                Mikrometer Sekrup Utuh · Uji Jepit Kawat Tembaga Tipis
              </text>

              <UnifiedMicrometerSvg
                openMm={2.5}
                filterUrl={filterUrl}
                specimen="wire"
                specimenState={
                  actionStage === 'dented'
                    ? 'dented'
                    : actionStage === 'ratchet_safe'
                      ? 'safe'
                      : 'normal'
                }
                showPartLabels={true}
                axisY={104}
              />

              {/* Banner status bawah */}
              <rect
                x="272"
                y="214"
                width="380"
                height="40"
                rx="10"
                fill={
                  actionStage === 'ratchet_safe'
                    ? '#12201b'
                    : actionStage === 'dented'
                      ? '#241416'
                      : '#131620'
                }
                stroke={
                  actionStage === 'ratchet_safe'
                    ? CHALK_PALETTE.green
                    : actionStage === 'dented'
                      ? CHALK_PALETTE.coral
                      : '#2a2e3a'
                }
                strokeWidth="1.6"
              />
              <text
                x="462"
                y="239"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={
                  actionStage === 'ratchet_safe'
                    ? CHALK_PALETTE.green
                    : actionStage === 'dented'
                      ? CHALK_PALETTE.coral
                      : CHALK_PALETTE.muted
                }
                className="font-hud"
              >
                {actionStage === 'ratchet_safe'
                  ? 'PAS! Klik aman · Pengunci aktif · Kawat utuh'
                  : actionStage === 'dented'
                    ? 'TERLALU KERAS! Coba pakai Ratchet Knob →'
                    : 'Coba dua tombol putar di bawah untuk lihat bedanya'}
              </text>
            </svg>
          )
        ) : (
          <svg
            viewBox="0 0 680 392"
            className="h-auto w-full"
            role="img"
            aria-label="Mikrometer Sekrup utuh menjepit kawat lengkap dengan Lensa Pembesar 3x skala utama 0,5 mm dan skala putar 0-50"
          >
            <text x="24" y="22" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.muted} className="font-hud">
              Mikrometer Sekrup Utuh (Rangka U Putih · Poros & Selubung Putar Biru)
            </text>
            <text
              x="656"
              y="22"
              textAnchor="end"
              fontSize="11.5"
              fontWeight="700"
              fill={isClamped ? CHALK_PALETTE.green : CHALK_PALETTE.muted}
              className="font-hud"
            >
              {isClamped ? 'Kawat Terjepit Pas!' : 'Putar Selubung untuk Menjepit'}
            </text>

            {/* 1 Bodi Utuh Mikrometer Sekrup Proporsional */}
            <UnifiedMicrometerSvg
              openMm={mm}
              filterUrl={filterUrl}
              specimen="wire"
              specimenState={isClamped ? 'clamped' : 'normal'}
              showPartLabels={false}
              highlightHalfTick={true}
              zoomTargetY={212}
              axisY={92}
            />

            {/* KOTAK LENSA PEMBESAR 3x DI BAWAH ALAT */}
            <rect
              x="36"
              y="212"
              width="608"
              height="152"
              rx="12"
              fill="#0e1118"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="1.6"
              filter={filterUrl}
            />
            <text x="52" y="232" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.amber} className="font-hud">
              Lensa Pembesar 3× · Skala Utama (atas 1 mm, bawah 0,5 mm) & Skala Putar (0–50)
            </text>

            {/* Badan Sleeve (Zoom 3x) */}
            <rect
              x="64"
              y="246"
              width="370"
              height="96"
              rx="5"
              fill="#141720"
              stroke={CHALK_PALETTE.white}
              strokeWidth="1.8"
            />
            <line
              x1="74"
              y1={loupeDatumY}
              x2={loupeThimbleX}
              y2={loupeDatumY}
              stroke={CHALK_PALETTE.white}
              strokeWidth="1.8"
            />

            {/* Garis Skala Utama Atas 0..5 mm */}
            {[0, 1, 2, 3, 4, 5].map((n) => {
              const x = mmToLoupeX(n)
              if (x > loupeThimbleX + 1) return null
              return (
                <g key={`lm-top-${n}`}>
                  <line
                    x1={x}
                    y1={loupeDatumY}
                    x2={x}
                    y2={loupeDatumY - 22}
                    stroke={CHALK_PALETTE.white}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <text
                    x={x}
                    y={loupeDatumY - 28}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill={CHALK_PALETTE.white}
                    className="font-hud tabular-nums"
                  >
                    {n}
                  </text>
                </g>
              )
            })}

            {/* Garis Setengah Milimeter Bawah (0.5 .. 4.5 mm) */}
            {[0.5, 1.5, 2.5, 3.5, 4.5].map((halfVal) => {
              const x = mmToLoupeX(halfVal)
              if (x > loupeThimbleX - 1) return null
              const isActiveHalf = hasHalfTick && Math.abs(halfVal - mainVisibleMm) < 0.01
              return (
                <g key={`lm-bot-${halfVal}`}>
                  {isActiveHalf ? (
                    <circle
                      cx={x}
                      cy={loupeDatumY + 14}
                      r="13"
                      fill={CHALK_PALETTE.coral}
                      opacity="0.22"
                    />
                  ) : null}
                  <line
                    x1={x}
                    y1={loupeDatumY}
                    x2={x}
                    y2={loupeDatumY + 19}
                    stroke={isActiveHalf ? CHALK_PALETTE.coral : CHALK_PALETTE.amber}
                    strokeWidth={isActiveHalf ? '2.8' : '1.6'}
                    strokeLinecap="round"
                  />
                  {isActiveHalf ? (
                    <text
                      x={Math.min(x - 10, loupeThimbleX - 24)}
                      y={loupeDatumY + 37}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill={CHALK_PALETTE.coral}
                      className="font-hud tabular-nums"
                    >
                      +0,5
                    </text>
                  ) : null}
                </g>
              )
            })}

            {/* Selubung Putar (Zoom 3x) */}
            <g>
              <path
                d={`M ${loupeThimbleX} 244 L ${loupeThimbleX + 18} 236 L 626 236 L 626 352 L ${loupeThimbleX + 18} 352 L ${loupeThimbleX} 344 Z`}
                fill="#182030"
                stroke={CHALK_PALETTE.blue}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <line
                x1={loupeThimbleX - 2}
                y1={loupeDatumY}
                x2={loupeThimbleX + 32}
                y2={loupeDatumY}
                stroke={CHALK_PALETTE.amber}
                strokeWidth="2.2"
              />

              {thimbleOffsets.map((offset) => {
                const tickVal = (thimbleScale + offset + 50) % 50
                const y = loupeDatumY - offset * 15
                if (y < 242 || y > 346) return null
                const isDatum = offset === 0
                const isFive = tickVal % 5 === 0
                const tickW = isDatum ? 28 : isFive ? 22 : 14
                return (
                  <g key={`lt-${offset}`}>
                    <line
                      x1={loupeThimbleX + 4}
                      y1={y}
                      x2={loupeThimbleX + 4 + tickW}
                      y2={y}
                      stroke={isDatum ? CHALK_PALETTE.amber : CHALK_PALETTE.white}
                      strokeWidth={isDatum ? '2.6' : isFive ? '1.8' : '1.2'}
                      strokeLinecap="round"
                    />
                    {isDatum || isFive ? (
                      <text
                        x={loupeThimbleX + 40}
                        y={y + 4}
                        fontSize={isDatum ? '12.5' : '10.5'}
                        fontWeight={isDatum ? '700' : '500'}
                        fill={isDatum ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                        className="font-hud tabular-nums"
                      >
                        {tickVal}
                      </text>
                    ) : null}
                  </g>
                )
              })}

              <text
                x={Math.min(568, loupeThimbleX + 132)}
                y="290"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill={CHALK_PALETTE.blue}
                className="font-hud"
              >
                Selubung
              </text>
              <text
                x={Math.min(568, loupeThimbleX + 132)}
                y="306"
                textAnchor="middle"
                fontSize="10"
                fill={CHALK_PALETTE.muted}
                className="font-hud tabular-nums"
              >
                50 skala
              </text>
            </g>

            {/* Baris bacaan langsung di bawah lensa */}
            <text
              x="40"
              y="383"
              fontSize="11.5"
              fontWeight="700"
              fill={hasHalfTick ? CHALK_PALETTE.coral : CHALK_PALETTE.white}
              className="font-hud tabular-nums"
            >
              Skala Utama: {mainVisibleMm.toFixed(1).replace('.', ',')} mm{' '}
              {hasHalfTick ? '(garis bawah 0,5 mm terlihat!)' : '(garis bawah belum lewat)'}
            </text>
            <text
              x="640"
              y="383"
              textAnchor="end"
              fontSize="11.5"
              fontWeight="700"
              fill={CHALK_PALETTE.amber}
              className="font-hud tabular-nums"
            >
              Skala Putar: {thimbleScale} (+{(thimbleScale * 0.01).toFixed(2).replace('.', ',')} mm)
            </text>
          </svg>
        )
      }
    </ChalkboardEngine>
  )
}
