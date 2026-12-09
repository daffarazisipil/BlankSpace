import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface SigFigAndJumpCommaSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type SectionTab = 'sigfig' | 'jump'
type JumpCase = 'small' | 'large'

export function SigFigAndJumpCommaSandbox({
  step,
  callbacks,
  isSolved,
}: SigFigAndJumpCommaSandboxProps) {
  const [activeTab, setActiveTab] = useState<SectionTab>('sigfig')
  const [sigFigDone, setSigFigDone] = useState<boolean>(isSolved)
  const [pickedArea, setPickedArea] = useState<string | null>(isSolved ? '26' : null)

  // Bagian B: Trik Lompat Koma
  const [jumpCase, setJumpCase] = useState<JumpCase>('small')
  const [smallShifts, setSmallShifts] = useState<number>(isSolved ? 3 : 0) // 0..3 (0,005 -> 5 × 10^-3)
  const [largeShifts, setLargeShifts] = useState<number>(isSolved ? 3 : 0) // 0..3 (4500, -> 4,5 × 10^3)

  const smallDone = smallShifts === 3
  const largeDone = largeShifts === 3
  const allJumpDone = smallDone && largeDone
  const allCompleted = sigFigDone && allJumpDone

  const notifySolvedIfAllDone = (nextSig: boolean, nextSmall: number, nextLarge: number) => {
    if (nextSig && nextSmall === 3 && nextLarge === 3) {
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }

  const handleSwitchSection = (tab: SectionTab) => {
    if (tab === activeTab) return
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(tab === 'jump')
    setActiveTab(tab)
  }

  const handleSwitchJumpCase = (nextCase: JumpCase) => {
    if (nextCase === jumpCase) return
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(nextCase === 'large')
    setJumpCase(nextCase)
  }

  const handlePickArea = (choice: '25.914' | '25.9' | '26') => {
    chalkSfx.unlockAudio()
    setPickedArea(choice)
    if (choice === '26') {
      chalkSfx.snap()
      setSigFigDone(true)
      notifySolvedIfAllDone(true, smallShifts, largeShifts)
      return
    }
    chalkSfx.nudge()
    const key = choice === '25.914' ? 'rawCalc' : 'tooManySigFig'
    const wrongFb = step.feedback?.incorrect[key]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const handleStepSmall = () => {
    if (smallShifts >= 3) return
    chalkSfx.unlockAudio()
    const next = smallShifts + 1
    setSmallShifts(next)
    if (next === 3) {
      chalkSfx.snap()
      notifySolvedIfAllDone(sigFigDone, next, largeShifts)
    } else {
      chalkSfx.tick()
    }
  }

  const handleStepLarge = () => {
    if (largeShifts >= 3) return
    chalkSfx.unlockAudio()
    const next = largeShifts + 1
    setLargeShifts(next)
    if (next === 3) {
      chalkSfx.snap()
      notifySolvedIfAllDone(sigFigDone, smallShifts, next)
    } else {
      chalkSfx.tick()
    }
  }

  // Digit slot X coordinates for Jump Comma board (viewBox 640 x 260)
  // 4 digits at x = 140, 210, 280, 350 -> boundaries (comma slots) at 175, 245, 315, 385
  const digitXs = [140, 210, 280, 350]
  const commaSlotXs = [175, 245, 315, 385]

  const smallDigits = ['0', '0', '0', '5']
  const smallCommaX = commaSlotXs[smallShifts]

  const largeDigits = ['4', '5', '0', '0']
  const largeCommaX = commaSlotXs[3 - largeShifts]

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#242731] bg-[#13151b] p-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSwitchSection('sigfig')}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'sigfig'
                  ? 'bg-[#f4f3ef] text-[#101115]'
                  : 'text-[#9ea2b0] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <span>Bagian A · Angka Penting</span>
              {sigFigDone ? (
                <span className="h-2 w-2 rounded-full bg-[#7fd1a8]" aria-label="Selesai" />
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => handleSwitchSection('jump')}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'jump'
                  ? 'bg-[#f4f3ef] text-[#101115]'
                  : 'text-[#9ea2b0] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <span>Bagian B · Trik Lompat Koma</span>
              {allJumpDone ? (
                <span className="h-2 w-2 rounded-full bg-[#7fd1a8]" aria-label="Selesai" />
              ) : null}
            </button>
          </div>
          <span className="px-2 font-hud text-[11px] font-semibold text-[#9ea2b0] tabular-nums">
            Tuntas: {(sigFigDone ? 1 : 0) + (smallDone ? 1 : 0) + (largeDone ? 1 : 0)}/3
          </span>
        </div>
      }
      insight={
        allCompleted
          ? 'Lengkap! Kamu sudah paham batas angka penting sekaligus Trik Lompat Koma untuk angka ekstrem.'
          : activeTab === 'sigfig'
            ? sigFigDone
              ? 'Bagian A beres! Sekarang klik tab "Bagian B · Trik Lompat Koma" di atas untuk mencoba angka kecil & besar.'
              : 'Pilih pembulatan luas kartu yang jujur sesuai alat ukur paling kasar (2,1 cm cuma 2 angka penting).'
            : 'Coba geser koma pada kedua kasus (Angka Kecil 0,005 dan Angka Besar 4500) sampai angka depan ada di rentang 1 sampai 9!'
      }
      bottomSlot={
        activeTab === 'sigfig' ? (
          <div className="space-y-2.5 rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
            <p className="text-xs font-medium text-[#9ea2b0]">
              Kalkulator menampilkan 12,34 × 2,1 = 25,914 cm². Pembulatan mana yang paling jujur?
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: '25.914' as const, label: '25,914 cm²', sub: '5 AP' },
                  { id: '25.9' as const, label: '25,9 cm²', sub: '3 AP' },
                  { id: '26' as const, label: '26 cm²', sub: '2 AP' },
                ] as const
              ).map((opt) => {
                const active = pickedArea === opt.id
                const win = active && opt.id === '26'
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePickArea(opt.id)}
                    className={`rounded-lg border px-3 py-2.5 text-center transition-transform active:scale-[0.98] cursor-pointer ${
                      win
                        ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                        : active
                          ? 'border-[#f6d878]/75 bg-[#1b1913] text-[#f6d878]'
                          : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163]'
                    }`}
                  >
                    <div className="font-hud text-sm font-bold tabular-nums">{opt.label}</div>
                    <div className="mt-0.5 text-[11px] text-[#9ea2b0]">{opt.sub}</div>
                  </button>
                )
              })}
            </div>
            {sigFigDone ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#242731] pt-2.5">
                <p className="text-xs leading-relaxed text-[#d8dae2]">
                  Aturan cepat: <strong className="text-[#7fd1a8]">Kali/Bagi</strong> ikut jumlah AP paling sedikit (2 AP); <strong className="text-[#6ca6ff]">Tambah/Kurang</strong> ikut posisi desimal paling kasar (12,34 + 2,1 = 14,4 cm).
                </p>
                {!allJumpDone ? (
                  <button
                    type="button"
                    onClick={() => handleSwitchSection('jump')}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#f6d878] px-3 text-xs font-bold text-[#101115] cursor-pointer"
                  >
                    <span>Lanjut ke Lompat Koma</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Switch Kasus Angka Kecil vs Besar + Tombol Geser */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#242731] bg-[#13151b] p-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSwitchJumpCase('small')}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 font-hud text-xs font-semibold cursor-pointer tabular-nums ${
                    jumpCase === 'small'
                      ? 'border-[#f6d878] bg-[#1e1b12] text-[#f6d878]'
                      : 'border-[#2a2e3a] bg-[#181b23] text-[#9ea2b0] hover:text-white'
                  }`}
                >
                  <span>Kasus 1: 0,005</span>
                  {smallDone ? <span className="h-1.5 w-1.5 rounded-full bg-[#7fd1a8]" /> : null}
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchJumpCase('large')}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 font-hud text-xs font-semibold cursor-pointer tabular-nums ${
                    jumpCase === 'large'
                      ? 'border-[#6ca6ff] bg-[#121926] text-[#6ca6ff]'
                      : 'border-[#2a2e3a] bg-[#181b23] text-[#9ea2b0] hover:text-white'
                  }`}
                >
                  <span>Kasus 2: 4500</span>
                  {largeDone ? <span className="h-1.5 w-1.5 rounded-full bg-[#7fd1a8]" /> : null}
                </button>
              </div>

              <div className="flex items-center gap-2">
                {jumpCase === 'small' ? (
                  <>
                    <button
                      type="button"
                      onClick={handleStepSmall}
                      disabled={smallDone}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#f6d878] px-3.5 text-xs font-bold text-[#101115] transition-transform active:scale-[0.98] disabled:opacity-45 cursor-pointer"
                    >
                      <span>{smallDone ? 'Mendarat di 5 × 10⁻³' : 'Geser Kanan'}</span>
                      {!smallDone ? <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        chalkSfx.tick()
                        setSmallShifts(0)
                      }}
                      disabled={smallShifts === 0}
                      aria-label="Reset kasus 0,005"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2a2e3a] bg-[#181b23] text-[#9ea2b0] hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleStepLarge}
                      disabled={largeDone}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#6ca6ff] px-3.5 text-xs font-bold text-[#101115] transition-transform active:scale-[0.98] disabled:opacity-45 cursor-pointer"
                    >
                      {!largeDone ? <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                      <span>{largeDone ? 'Mendarat di 4,5 × 10³' : 'Geser Kiri'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        chalkSfx.tick()
                        setLargeShifts(0)
                      }}
                      disabled={largeShifts === 0}
                      aria-label="Reset kasus 4500"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2a2e3a] bg-[#181b23] text-[#9ea2b0] hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Jangkar Pengingat Anti-Ketukar (muncul setelah kedua kasus tuntas) */}
            {allJumpDone ? (
              <div className="space-y-1.5 rounded-xl border border-[#2e4463] bg-[#121926] p-3.5 text-xs leading-relaxed text-[#e2e4ec] sm:text-[13px]">
                <p>
                  <strong className="text-[#f6d878]">Trik cepat:</strong> geser koma ke{' '}
                  <strong className="text-[#f4f3ef]">kanan</strong> → pangkat{' '}
                  <strong className="font-hud text-[#f2726f]">-1</strong> per langkah; geser ke{' '}
                  <strong className="text-[#f4f3ef]">kiri</strong> → pangkat{' '}
                  <strong className="font-hud text-[#7fd1a8]">+1</strong> per langkah, sampai angka depan ada di{' '}
                  <strong className="font-hud text-[#f4f3ef]">1–9</strong>.
                </p>
                <p className="text-[#c5c9d6]">
                  Biar nggak pernah ketukar, ingat prinsip adil: kalau angkanya kamu besarin (
                  <span className="font-hud tabular-nums">0,005 → 5</span>), pangkatnya harus ngecil (
                  <span className="font-hud tabular-nums">-3</span>). Kalau angkanya kamu kecilin (
                  <span className="font-hud tabular-nums">4500 → 4,5</span>), pangkatnya harus naik (
                  <span className="font-hud tabular-nums">+3</span>). Sebaliknya, nol di belakang koma seperti{' '}
                  <span className="font-hud text-[#f4f3ef] tabular-nums">4,50 cm</span> tetap penting karena menunjukkan batas ketelitian alat.
                </p>
              </div>
            ) : null}
          </div>
        )
      }
    >
      {({ filterUrl }) =>
        activeTab === 'sigfig' ? (
          <svg
            viewBox="0 0 640 232"
            className="h-auto w-full"
            role="img"
            aria-label="Kartu panjang 12,34 cm dan lebar 2,1 cm menghasilkan luas 25,914 cm kuadrat di kalkulator"
          >
            {/* Kartu di kiri */}
            <rect
              x="44"
              y="52"
              width="224"
              height="108"
              rx="10"
              fill="#151923"
              stroke={CHALK_PALETTE.white}
              strokeWidth="2.2"
              filter={filterUrl}
            />
            <text
              x="156"
              y="102"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={CHALK_PALETTE.white}
            >
              Kartu Nama
            </text>
            <text
              x="156"
              y="122"
              textAnchor="middle"
              fontSize="11"
              fill={CHALK_PALETTE.muted}
            >
              Luas = Panjang × Lebar
            </text>

            {/* Label Panjang (Jangka Sorong: 12,34 cm = 4 AP) */}
            <line x1="44" y1="36" x2="268" y2="36" stroke={CHALK_PALETTE.blue} strokeWidth="2" />
            <text
              x="156"
              y="26"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={CHALK_PALETTE.blue}
              className="font-hud tabular-nums"
            >
              12,34 cm (Jangka Sorong · 4 AP)
            </text>

            {/* Label Lebar (Penggaris Biasa: 2,1 cm = 2 AP) */}
            <line x1="286" y1="52" x2="286" y2="160" stroke={CHALK_PALETTE.amber} strokeWidth="2" />
            <text
              x="298"
              y="100"
              fontSize="12"
              fontWeight="700"
              fill={CHALK_PALETTE.amber}
              className="font-hud tabular-nums"
            >
              2,1 cm
            </text>
            <text x="298" y="118" fontSize="10.5" fill={CHALK_PALETTE.amber} className="font-hud">
              Penggaris
            </text>
            <text x="298" y="134" fontSize="10.5" fontWeight="700" fill={CHALK_PALETTE.coral} className="font-hud">
              (2 AP · Paling Kasar)
            </text>

            {/* Kotak Kalkulator di kanan */}
            <rect
              x="432"
              y="44"
              width="184"
              height="124"
              rx="10"
              fill="#12151e"
              stroke={sigFigDone ? CHALK_PALETTE.green : CHALK_PALETTE.guide}
              strokeWidth="2"
              filter={filterUrl}
            />
            <text x="524" y="68" textAnchor="middle" fontSize="10.5" fill={CHALK_PALETTE.muted} className="font-hud">
              Layar Kalkulator
            </text>
            <text
              x="524"
              y="102"
              textAnchor="middle"
              fontSize="20"
              fontWeight="700"
              fill={sigFigDone ? CHALK_PALETTE.guide : CHALK_PALETTE.white}
              textDecoration={sigFigDone ? 'line-through' : undefined}
              className="font-hud tabular-nums"
            >
              25,914
            </text>
            {sigFigDone ? (
              <text
                x="524"
                y="138"
                textAnchor="middle"
                fontSize="22"
                fontWeight="700"
                fill={CHALK_PALETTE.green}
                className="font-hud tabular-nums"
              >
                → 26 cm²
              </text>
            ) : (
              <text
                x="524"
                y="134"
                textAnchor="middle"
                fontSize="11"
                fill={CHALK_PALETTE.amber}
                className="font-hud"
              >
                Boleh ditulis mentah?
              </text>
            )}

            <text x="320" y="206" textAnchor="middle" fontSize="11.5" fill={CHALK_PALETTE.muted}>
              Hasil hitungan tidak boleh lebih teliti dari alat ukur paling kasar yang ikut dipakai.
            </text>
          </svg>
        ) : (
          <svg
            viewBox="0 0 640 242"
            className="h-auto w-full"
            role="img"
            aria-label={
              jumpCase === 'small'
                ? 'Animasi Trik Lompat Koma untuk angka kecil 0,005 menjadi 5 kali 10 pangkat minus 3'
                : 'Animasi Trik Lompat Koma untuk angka besar 4500 menjadi 4,5 kali 10 pangkat 3'
            }
          >
            {/* Header Kasus */}
            <text x="28" y="26" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.muted} className="font-hud">
              {jumpCase === 'small'
                ? 'Kasus 1 · Angka Kecil (0,005) · Geser Kanan -> Pangkat -1'
                : 'Kasus 2 · Angka Besar (4500) · Geser Kiri -> Pangkat +1'}
            </text>

            {/* Digit-digit besar di papan tulis */}
            {jumpCase === 'small'
              ? smallDigits.map((ch, idx) => {
                  // Leading zeros fade once passed by comma
                  const passedLeadingZero = idx < smallShifts && idx < 3
                  return (
                    <text
                      key={`sd-${idx}`}
                      x={digitXs[idx]}
                      y="116"
                      textAnchor="middle"
                      fontSize="50"
                      fontWeight="700"
                      fill={idx === 3 ? CHALK_PALETTE.white : CHALK_PALETTE.white}
                      opacity={passedLeadingZero ? 0.2 : 0.95}
                      className="font-hud tabular-nums transition-opacity duration-200"
                    >
                      {ch}
                    </text>
                  )
                })
              : largeDigits.map((ch, idx) => {
                  const isTrailingZero = idx >= 2 && largeDone
                  return (
                    <text
                      key={`ld-${idx}`}
                      x={digitXs[idx]}
                      y="116"
                      textAnchor="middle"
                      fontSize="50"
                      fontWeight="700"
                      fill={CHALK_PALETTE.white}
                      opacity={isTrailingZero ? 0.24 : 0.95}
                      className="font-hud tabular-nums transition-opacity duration-200"
                    >
                      {ch}
                    </text>
                  )
                })}

            {/* Penanda koma asli tipis di belakang 4500 saat langkah 0 */}
            {jumpCase === 'large' && largeShifts === 0 ? (
              <text
                x={commaSlotXs[3]}
                y="62"
                textAnchor="middle"
                fontSize="10.5"
                fill={CHALK_PALETTE.muted}
                className="font-hud"
              >
                koma asli di belakang
              </text>
            ) : null}

            {/* Koma kapur kuning aktif */}
            {!(jumpCase === 'small' && smallDone) ? (
              <g>
                <circle
                  cx={jumpCase === 'small' ? smallCommaX : largeCommaX}
                  cy="114"
                  r="6"
                  fill={CHALK_PALETTE.amber}
                />
                <text
                  x={jumpCase === 'small' ? smallCommaX : largeCommaX}
                  y="124"
                  textAnchor="middle"
                  fontSize="44"
                  fontWeight="700"
                  fill={CHALK_PALETTE.amber}
                  className="font-hud"
                >
                  ,
                </text>
              </g>
            ) : (
              <text
                x={smallCommaX}
                y="118"
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill={CHALK_PALETTE.green}
                className="font-hud"
              >
                pas!
              </text>
            )}

            {/* Lengkung lompatan kapur di bawah digit */}
            {jumpCase === 'small'
              ? Array.from({ length: smallShifts }, (_, i) => {
                  const x1 = commaSlotXs[i]
                  const x2 = commaSlotXs[i + 1]
                  const mid = (x1 + x2) / 2
                  return (
                    <g key={`arc-s-${i}`}>
                      <path
                        d={`M ${x1} 132 Q ${mid} 166 ${x2} 132`}
                        fill="none"
                        stroke={CHALK_PALETTE.amber}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        filter={filterUrl}
                      />
                      <text
                        x={mid}
                        y="174"
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="700"
                        fill={CHALK_PALETTE.coral}
                        className="font-hud tabular-nums"
                      >
                        -1
                      </text>
                    </g>
                  )
                })
              : Array.from({ length: largeShifts }, (_, i) => {
                  const fromSlot = 3 - i
                  const toSlot = 2 - i
                  const x1 = commaSlotXs[fromSlot]
                  const x2 = commaSlotXs[toSlot]
                  const mid = (x1 + x2) / 2
                  return (
                    <g key={`arc-l-${i}`}>
                      <path
                        d={`M ${x1} 132 Q ${mid} 166 ${x2} 132`}
                        fill="none"
                        stroke={CHALK_PALETTE.blue}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        filter={filterUrl}
                      />
                      <text
                        x={mid}
                        y="174"
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="700"
                        fill={CHALK_PALETTE.green}
                        className="font-hud tabular-nums"
                      >
                        +1
                      </text>
                    </g>
                  )
                })}

            {/* Counter pangkat × 10^n di sebelah kanan */}
            <g>
              <rect
                x="426"
                y="64"
                width="186"
                height="82"
                rx="12"
                fill="#141824"
                stroke={
                  (jumpCase === 'small' && smallDone) || (jumpCase === 'large' && largeDone)
                    ? CHALK_PALETTE.green
                    : '#2a2e3a'
                }
                strokeWidth="2"
                filter={filterUrl}
              />
              <text
                x="519"
                y="116"
                textAnchor="middle"
                fontSize="30"
                fontWeight="700"
                fill={CHALK_PALETTE.white}
                className="font-hud tabular-nums"
              >
                × 10
                <tspan
                  dy="-14"
                  fontSize="20"
                  fill={
                    jumpCase === 'small'
                      ? smallShifts > 0
                        ? CHALK_PALETTE.coral
                        : CHALK_PALETTE.muted
                      : largeShifts > 0
                        ? CHALK_PALETTE.green
                        : CHALK_PALETTE.muted
                  }
                >
                  {jumpCase === 'small'
                    ? smallShifts === 0
                      ? '0'
                      : `-${smallShifts}`
                    : largeShifts === 0
                      ? '0'
                      : `+${largeShifts}`}
                </tspan>
              </text>
            </g>

            {/* Ringkasan hasil mendarat di bawah papan */}
            <text
              x="320"
              y="214"
              textAnchor="middle"
              fontSize="12.5"
              fontWeight="700"
              fill={
                (jumpCase === 'small' && smallDone) || (jumpCase === 'large' && largeDone)
                  ? CHALK_PALETTE.green
                  : CHALK_PALETTE.muted
              }
              className="font-hud tabular-nums"
            >
              {jumpCase === 'small'
                ? smallDone
                  ? 'Mendarat di 5 × 10⁻³ · Nol di depan pudar karena cuma penunjuk posisi koma!'
                  : `Langkah ${smallShifts}/3 · Klik "Geser Kanan" sampai angka depan di rentang 1–9`
                : largeDone
                  ? 'Mendarat di 4,5 × 10³ · Berhenti tepat saat angka depan sudah 4 (di rentang 1–9)!'
                  : `Langkah ${largeShifts}/3 · Klik "Geser Kiri" sampai angka depan di rentang 1–9`}
            </text>
          </svg>
        )
      }
    </ChalkboardEngine>
  )
}
