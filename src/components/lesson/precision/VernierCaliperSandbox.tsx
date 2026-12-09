import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface VernierCaliperSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type CaliperPhase = 'parts' | 'read'
type CaliperPartId = 'outer' | 'inner' | 'depth'

interface TargetChallenge {
  id: 'coin' | 'nut' | 'cap'
  label: string
  prompt: string
  correctPart: CaliperPartId
  partName: string
  failMsg: Record<CaliperPartId, string>
  winMsg: string
}

const TARGET_CHALLENGES: TargetChallenge[] = [
  {
    id: 'coin',
    label: '1. Diameter Luar Koin',
    prompt: 'Pilih bagian jangka sorong untuk menjepit sisi luar koin logam ini:',
    correctPart: 'outer',
    partName: 'Rahang Luar',
    failMsg: {
      outer: '',
      inner: 'Rahang dalam menghadap keluar, nggak bisa menjepit sisi luar koin!',
      depth: 'Tangkai kedalaman cuma batang tipis, mentok dan nggak bisa menjepit koin!',
    },
    winMsg: 'Pas! Rahang Luar menjepit sisi luar koin rapat.',
  },
  {
    id: 'nut',
    label: '2. Lubang Dalam Mur',
    prompt: 'Sekarang ukur diameter lubang di dalam mur ini. Bagian mana yang bisa masuk?',
    correctPart: 'inner',
    partName: 'Rahang Dalam',
    failMsg: {
      outer: 'Rahang luar mentok di bibir mur, arah jepitnya terbalik untuk lubang dalam!',
      inner: '',
      depth: 'Tangkai kedalaman cuma menusuk lurus, nggak bisa melebarkan sisi lubang mur!',
    },
    winMsg: 'Tepat! Rahang Dalam masuk dan melebar menyentuh dinding lubang mur.',
  },
  {
    id: 'cap',
    label: '3. Kedalaman Tutup Spidol',
    prompt: 'Terakhir, ukur seberapa dalam tutup spidol sempit ini. Bagian mana yang sanggup?',
    correctPart: 'depth',
    partName: 'Tangkai Kedalaman',
    failMsg: {
      outer: 'Rahang luar mentok di mulut tutup spidol, terlalu lebar buat masuk ke dasar!',
      inner: 'Rahang dalam mentok dan terlalu pendek untuk menyentuh dasar tutup spidol!',
      depth: '',
    },
    winMsg: 'Mantap! Tangkai Kedalaman meluncur lurus menyentuh dasar tutup spidol.',
  },
]

// Target ring diameter = 23.4 mm (2.34 cm)
const TARGET_TENTHS = 234 // 23.4 mm
const MIN_TENTHS = 180 // 18.0 mm
const MAX_TENTHS = 280 // 28.0 mm

// Unified whole-tool scale: 3.6 px per 1 mm (36 px per 1 cm)
// Fixed jaw inner face at x = 96; 0 cm main scale at x = 140; beam ends at x = 516
const TOOL_JAW_X = 96
const TOOL_ZERO_X = 140
const TOOL_BEAM_END_X = 516
const TOOL_PX_PER_MM = 3.6

// 3x Magnifier Loupe scale: 15 mm .. 35 mm mapped across x = 64 .. 616 (27.6 px per 1 mm)
const LOUPE_START_MM = 15
const LOUPE_X0 = 64
const LOUPE_PX_PER_MM = 27.6
const mmToLoupeX = (mm: number) => LOUPE_X0 + (mm - LOUPE_START_MM) * LOUPE_PX_PER_MM

export function VernierCaliperSandbox({
  step,
  callbacks,
  isSolved,
}: VernierCaliperSandboxProps) {
  const [phase, setPhase] = useState<CaliperPhase>(isSolved ? 'read' : 'parts')

  // Fase A: 3 tantangan kenalan bagian lewat aksi
  const [targetIdx, setTargetIdx] = useState<number>(isSolved ? 2 : 0)
  const [completedTargets, setCompletedTargets] = useState<Record<string, boolean>>(
    isSolved ? { coin: true, nut: true, cap: true } : {}
  )
  const [attemptedPart, setAttemptedPart] = useState<CaliperPartId | null>(
    isSolved ? 'depth' : null
  )
  const [attemptOutcome, setAttemptOutcome] = useState<'idle' | 'blocked' | 'fit'>(
    isSolved ? 'fit' : 'idle'
  )

  // Fase B: Trik nonius & baca diameter cincin 2,34 cm
  const [jawTenths, setJawTenths] = useState<number>(isSolved ? TARGET_TENTHS : 262)
  const [pickedChoice, setPickedChoice] = useState<string | null>(isSolved ? '2.34' : null)
  const [readingSolved, setReadingSolved] = useState<boolean>(isSolved)

  const partsDoneCount = TARGET_CHALLENGES.filter((t) => Boolean(completedTargets[t.id])).length
  const partsAllDone = partsDoneCount === TARGET_CHALLENGES.length
  const activeChallenge = TARGET_CHALLENGES[targetIdx] ?? TARGET_CHALLENGES[0]

  const jawMm = jawTenths / 10
  const mainMm = Math.floor(jawTenths / 10)
  const alignedNoniusIndex = jawTenths % 10
  const isClamped = jawTenths === TARGET_TENTHS
  const alignedMainMm = mainMm + alignedNoniusIndex
  const alignedLoupeX = mmToLoupeX(alignedMainMm)

  // Whole-tool carriage shift (physically synchronized with jaw opening & depth rod!)
  const toolShiftPx = jawMm * TOOL_PX_PER_MM
  const targetRingDiameterPx = (TARGET_TENTHS / 10) * TOOL_PX_PER_MM // 84.24 px

  // Fase A jaw opening adapts smoothly to active target challenge
  const partsOpeningMm =
    activeChallenge.id === 'coin'
      ? 18
      : activeChallenge.id === 'nut'
        ? 14
        : 22
  const partsShiftPx = partsOpeningMm * TOOL_PX_PER_MM

  const switchPhase = (next: CaliperPhase) => {
    if (next === phase) return
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(next === 'read')
    setPhase(next)
  }

  const handleTryPart = (part: CaliperPartId) => {
    chalkSfx.unlockAudio()
    setAttemptedPart(part)

    if (part === activeChallenge.correctPart) {
      chalkSfx.snap()
      setAttemptOutcome('fit')
      const nextCompleted = { ...completedTargets, [activeChallenge.id]: true }
      setCompletedTargets(nextCompleted)

      const allThreeNow = TARGET_CHALLENGES.every((t) => Boolean(nextCompleted[t.id]))
      if (allThreeNow && readingSolved) {
        const fb = step.feedback?.correct
        callbacks.onSolved(
          fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
        )
      }
      return
    }

    chalkSfx.nudge()
    setAttemptOutcome('blocked')
  }

  const handleNextTarget = () => {
    chalkSfx.unlockAudio()
    chalkSfx.tick()
    if (targetIdx < TARGET_CHALLENGES.length - 1) {
      setTargetIdx((i) => i + 1)
      setAttemptedPart(null)
      setAttemptOutcome('idle')
    } else {
      switchPhase('read')
    }
  }

  const updateJaw = (nextTenths: number) => {
    const clamped = Math.max(MIN_TENTHS, Math.min(MAX_TENTHS, nextTenths))
    if (clamped === jawTenths) return
    chalkSfx.unlockAudio()
    setJawTenths(clamped)
    if (clamped === TARGET_TENTHS) {
      chalkSfx.snap()
    } else {
      chalkSfx.tick()
    }
  }

  const handleAnswer = (choiceId: '2.30' | '2.34' | '2.43') => {
    chalkSfx.unlockAudio()
    setPickedChoice(choiceId)
    if (choiceId === '2.34') {
      setReadingSolved(true)
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }
    chalkSfx.nudge()
    const key = choiceId === '2.30' ? 'wrong230' : 'wrong243'
    const wrongFb = step.feedback?.incorrect[key]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const partStrokeColor = (part: CaliperPartId) => {
    if (phase !== 'parts') return CHALK_PALETTE.blue
    if (attemptedPart === part && attemptOutcome === 'fit') return CHALK_PALETTE.green
    if (attemptedPart === part && attemptOutcome === 'blocked') return CHALK_PALETTE.coral
    if (
      (part === 'outer' && completedTargets.coin) ||
      (part === 'inner' && completedTargets.nut) ||
      (part === 'depth' && completedTargets.cap)
    ) {
      return CHALK_PALETTE.amber
    }
    return CHALK_PALETTE.blue
  }

  /**
   * Renders the ONE unified mechanical Vernier Caliper:
   * - Fixed Body (chalk white): Upper Fixed Jaw + Lower Fixed Jaw + continuous Main Scale Beam
   * - Sliding Carriage (chalk blue): Upper Sliding Jaw + Lower Sliding Jaw + Vernier Window (0-10) + Depth Rod extending past beam end
   */
  const renderUnifiedCaliper = (
    shiftPx: number,
    filterUrl: string,
    options: { showPartCallouts: boolean }
  ) => {
    const outerColor = partStrokeColor('outer')
    const innerColor = partStrokeColor('inner')
    const depthColor = partStrokeColor('depth')
    const windowLeftX = TOOL_ZERO_X + shiftPx - 6
    const windowWidth = 48

    return (
      <g>
        {/* 1. TANGKAI KEDALAMAN (Depth Rod — menyambung di dalam alur batang dan keluar di kanan sejauh shiftPx) */}
        <g filter={filterUrl}>
          <rect
            x={TOOL_BEAM_END_X - 4}
            y="102"
            width={Math.max(14, shiftPx + 8)}
            height="6"
            rx="2"
            fill="#141a26"
            stroke={depthColor}
            strokeWidth={phase === 'parts' && attemptedPart === 'depth' ? '2.4' : '1.7'}
          />
          <line
            x1={TOOL_ZERO_X + shiftPx + 42}
            y1="105"
            x2={TOOL_BEAM_END_X}
            y2="105"
            stroke={depthColor}
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.45"
          />
        </g>

        {/* 2. BODI TETAP UTUH (Kapur Putih): Rahang Atas + Rahang Bawah + Batang Skala Utama menyatu tanpa putus */}
        <path
          d={[
            `M ${TOOL_JAW_X} 44`, // ujung tanduk rahang dalam tetap
            `L ${TOOL_JAW_X} 88`, // pangkal atas batang
            `L ${TOOL_BEAM_END_X} 88`, // tepi atas batang skala utama
            `L ${TOOL_BEAM_END_X} 122`, // ujung kanan batang skala utama
            `L ${TOOL_JAW_X} 122`, // tepi bawah batang skala utama
            `L ${TOOL_JAW_X} 192`, // ujung rahang luar tetap
            `L ${TOOL_JAW_X - 18} 192`, // ujung runcing bawah
            `L ${TOOL_JAW_X - 28} 166`, // lekuk rahang bawah
            `L ${TOOL_JAW_X - 28} 72`, // punggung kiri
            `L ${TOOL_JAW_X - 14} 58`, // bevel tanduk atas
            'Z',
          ].join(' ')}
          fill="#141720"
          stroke={CHALK_PALETTE.white}
          strokeWidth="2.1"
          strokeLinejoin="round"
          filter={filterUrl}
        />

        {/* Garis Skala Utama (0..10 cm) di sepanjang batang tetap */}
        {Array.from({ length: 101 }, (_, mm) => {
          const x = TOOL_ZERO_X + mm * TOOL_PX_PER_MM
          if (x > TOOL_BEAM_END_X - 8) return null
          const isCm = mm % 10 === 0
          const isHalf = mm % 5 === 0
          const tickH = isCm ? 13 : isHalf ? 9 : 5
          return (
            <g key={`utk-${mm}`}>
              <line
                x1={x}
                y1="122"
                x2={x}
                y2={122 - tickH}
                stroke={isCm ? CHALK_PALETTE.white : CHALK_PALETTE.guide}
                strokeWidth={isCm ? '1.4' : '0.9'}
              />
              {isCm && mm <= 90 ? (
                <text
                  x={x}
                  y="102"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill={CHALK_PALETTE.muted}
                  className="font-hud tabular-nums"
                >
                  {mm / 10}
                </text>
              ) : null}
            </g>
          )
        })}

        {/* 3. BODI PELUNCUR GESER UTUH (Kapur Biru Muda): Rahang Geser Atas + Rahang Geser Bawah + Rumah & Jendela Nonius */}
        <g transform={`translate(${shiftPx.toFixed(1)}, 0)`}>
          {/* Baut pengunci kecil di atas rumah peluncur */}
          <rect
            x={TOOL_ZERO_X + 12}
            y="72"
            width="14"
            height="10"
            rx="2"
            fill="#192132"
            stroke={CHALK_PALETTE.blue}
            strokeWidth="1.6"
          />

          {/* Rumah Peluncur Atas & Rahang Geser Atas */}
          <path
            d={[
              `M ${TOOL_JAW_X} 44`, // ujung tanduk rahang geser dalam
              `L ${TOOL_JAW_X + 14} 58`,
              `L ${TOOL_JAW_X + 26} 72`,
              `L ${TOOL_JAW_X + 26} 82`,
              `L ${TOOL_ZERO_X + 46} 82`, // rel atas rumah peluncur
              `L ${TOOL_ZERO_X + 46} 88`,
              `L ${TOOL_JAW_X} 88`,
              'Z',
            ].join(' ')}
            fill="#161f30"
            stroke={innerColor}
            strokeWidth={phase === 'parts' && attemptedPart === 'inner' ? '2.6' : '2'}
            strokeLinejoin="round"
            filter={filterUrl}
          />

          {/* Sisi kanan rumah peluncur yang mengikat atas & bawah mengelilingi batang */}
          <rect
            x={TOOL_ZERO_X + 38}
            y="82"
            width="8"
            height="62"
            rx="2"
            fill="#161f30"
            stroke={CHALK_PALETTE.blue}
            strokeWidth="1.8"
          />

          {/* Rahang Geser Bawah + Jendela Skala Nonius menempel rapat di y=122 */}
          <path
            d={[
              `M ${TOOL_JAW_X} 122`, // tepi dalam rahang geser bawah
              `L ${TOOL_ZERO_X + 46} 122`, // tepi atas nonius menempel rapat skala utama!
              `L ${TOOL_ZERO_X + 46} 144`, // dasar rumah nonius
              `L ${TOOL_JAW_X + 28} 144`,
              `L ${TOOL_JAW_X + 28} 166`,
              `L ${TOOL_JAW_X + 18} 192`, // ujung runcing bawah
              `L ${TOOL_JAW_X} 192`,
              'Z',
            ].join(' ')}
            fill="#161f30"
            stroke={outerColor}
            strokeWidth={phase === 'parts' && attemptedPart === 'outer' ? '2.6' : '2'}
            strokeLinejoin="round"
            filter={filterUrl}
          />

          {/* Garis Skala Nonius (0..10) menempel langsung di bawah skala utama */}
          {Array.from({ length: 11 }, (_, k) => {
            const nx = TOOL_ZERO_X + k * 0.9 * TOOL_PX_PER_MM
            const isAligned = phase === 'read' && k === alignedNoniusIndex
            return (
              <line
                key={`unon-${k}`}
                x1={nx}
                y1="122"
                x2={nx}
                y2={k === 0 || k === 5 || k === 10 ? 135 : 130}
                stroke={isAligned ? CHALK_PALETTE.amber : CHALK_PALETTE.blue}
                strokeWidth={isAligned ? '2' : '1.1'}
              />
            )
          })}

          {/* Sorotan bingkai kecil pada jendela nonius saat mode baca */}
          {phase === 'read' ? (
            <rect
              x={TOOL_ZERO_X - 6}
              y="112"
              width={windowWidth}
              height="34"
              rx="4"
              fill="none"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          ) : null}
        </g>

        {/* Label bagian hanya muncul bersih tanpa menumpuk saat Fase A */}
        {options.showPartCallouts ? (
          <g>
            <text
              x={TOOL_JAW_X + shiftPx / 2}
              y="32"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={innerColor}
              className="font-hud"
            >
              Rahang Dalam
            </text>
            <text
              x={TOOL_JAW_X + shiftPx / 2}
              y="214"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={outerColor}
              className="font-hud"
            >
              Rahang Luar
            </text>
            <text
              x={TOOL_BEAM_END_X + Math.max(24, shiftPx / 2)}
              y="84"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={depthColor}
              className="font-hud"
            >
              Tangkai Kedalaman
            </text>
          </g>
        ) : null}

        {/* Koordinat ujung jendela nonius diekspor implisit melalui windowLeftX */}
        {phase === 'read' ? (
          <g aria-hidden="true">
            {/* Garis sorot penghubung Jendela Nonius -> Lensa Pembesar 3x */}
            <line
              x1={windowLeftX}
              y1="146"
              x2="44"
              y2="216"
              stroke={CHALK_PALETTE.guide}
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <line
              x1={windowLeftX + windowWidth}
              y1="146"
              x2="636"
              y2="216"
              stroke={CHALK_PALETTE.guide}
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          </g>
        ) : null}
      </g>
    )
  }

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#242731] bg-[#13151b] p-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => switchPhase('parts')}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                phase === 'parts'
                  ? 'bg-[#f4f3ef] text-[#101115]'
                  : 'text-[#9ea2b0] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <span>Fase A · 3 Tantangan Bagian ({partsDoneCount}/3)</span>
              {partsAllDone ? <span className="h-2 w-2 rounded-full bg-[#7fd1a8]" /> : null}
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
              <span>Fase B · Trik Nonius & Baca</span>
              {readingSolved ? <span className="h-2 w-2 rounded-full bg-[#7fd1a8]" /> : null}
            </button>
          </div>
          <span className="px-2 font-hud text-[11px] font-semibold text-[#9ea2b0] tabular-nums">
            {phase === 'parts' ? `Target ${targetIdx + 1}/3` : 'Ketelitian 0,01 cm'}
          </span>
        </div>
      }
      insight={
        phase === 'parts'
          ? attemptOutcome === 'blocked' && attemptedPart
            ? activeChallenge.failMsg[attemptedPart]
            : attemptOutcome === 'fit'
              ? activeChallenge.winMsg
              : 'Coba langsung arahkan bagian jangka sorong ke target! Bagian yang salah bakal mentok di papan.'
          : isClamped
            ? 'Rahang sudah menjepit cincin rapat! Lihat Lensa Pembesar 3× di bawah: baca skala utama kiri nol nonius, lalu tambah garis kuning yang sejajar.'
            : 'Geser rahang sampai pas menjepit cincin besi (per 0,1 mm), dan amati garis kuning di Lensa Pembesar 3×!'
      }
      bottomSlot={
        phase === 'parts' ? (
          <div className="space-y-3 rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#d8dae2]">{activeChallenge.prompt}</p>
              <div className="flex items-center gap-1">
                {TARGET_CHALLENGES.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      chalkSfx.tick()
                      setTargetIdx(idx)
                      setAttemptedPart(completedTargets[item.id] ? item.correctPart : null)
                      setAttemptOutcome(completedTargets[item.id] ? 'fit' : 'idle')
                    }}
                    className={`h-7 rounded-md border px-2 font-hud text-[11px] font-semibold cursor-pointer ${
                      idx === targetIdx
                        ? 'border-[#60a5fa] bg-[#141c2c] text-[#93c5fd]'
                        : completedTargets[item.id]
                          ? 'border-[#2d4a3c] bg-[#12201b] text-[#7fd1a8]'
                          : 'border-[#242731] bg-[#181b23] text-[#9ea2b0]'
                    }`}
                  >
                    #{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: 'outer' as const, label: 'Rahang Luar', hint: 'Sepasang rahang besar bawah' },
                  { id: 'inner' as const, label: 'Rahang Dalam', hint: 'Sepasang tanduk runcing atas' },
                  { id: 'depth' as const, label: 'Tangkai Kedalaman', hint: 'Batang tipis di ujung kanan' },
                ] as const
              ).map((part) => {
                const isPicked = attemptedPart === part.id
                const isWin = isPicked && attemptOutcome === 'fit'
                const isFail = isPicked && attemptOutcome === 'blocked'
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => handleTryPart(part.id)}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-transform active:scale-[0.98] cursor-pointer ${
                      isWin
                        ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                        : isFail
                          ? 'border-[#f2726f] bg-[#241416] text-[#f2726f]'
                          : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163]'
                    }`}
                  >
                    <div className="text-xs font-bold">{part.label}</div>
                    <div className="mt-0.5 text-[11px] text-[#9ea2b0]">{part.hint}</div>
                  </button>
                )
              })}
            </div>

            {attemptOutcome === 'fit' ? (
              <div className="flex justify-end pt-0.5">
                <button
                  type="button"
                  onClick={handleNextTarget}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#f6d878] px-3.5 text-xs font-bold text-[#101115] transition-transform active:scale-[0.98] cursor-pointer"
                >
                  <span>
                    {targetIdx < TARGET_CHALLENGES.length - 1
                      ? `Target Berikutnya (#${targetIdx + 2})`
                      : 'Lanjut ke Fase B · Trik Nonius'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-hud text-xs font-semibold text-[#d8dae2] tabular-nums">
                  Bukaan Rahang: {(jawMm / 10).toFixed(2).replace('.', ',')} cm (
                  {jawMm.toFixed(1).replace('.', ',')} mm)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateJaw(jawTenths - 1)}
                    disabled={jawTenths <= TARGET_TENTHS}
                    className="h-8 rounded-lg border border-[#2a2e3a] bg-[#181b23] px-2.5 font-hud text-xs font-semibold text-[#f4f3ef] transition-transform active:scale-[0.97] disabled:opacity-40 cursor-pointer tabular-nums"
                  >
                    -0,1 mm
                  </button>
                  <button
                    type="button"
                    onClick={() => updateJaw(jawTenths + 1)}
                    disabled={jawTenths >= MAX_TENTHS}
                    className="h-8 rounded-lg border border-[#2a2e3a] bg-[#181b23] px-2.5 font-hud text-xs font-semibold text-[#f4f3ef] transition-transform active:scale-[0.97] disabled:opacity-40 cursor-pointer tabular-nums"
                  >
                    +0,1 mm
                  </button>
                  <button
                    type="button"
                    onClick={() => updateJaw(TARGET_TENTHS)}
                    disabled={isClamped}
                    className="h-8 rounded-lg bg-[#f6d878] px-3 text-xs font-bold text-[#101115] transition-transform active:scale-[0.97] disabled:opacity-45 cursor-pointer"
                  >
                    {isClamped ? 'Cincin Terjepit' : 'Jepit Rapat Cincin'}
                  </button>
                </div>
              </div>

              <input
                type="range"
                min={TARGET_TENTHS}
                max={MAX_TENTHS}
                step={1}
                value={jawTenths}
                onChange={(e) => updateJaw(Number(e.target.value))}
                aria-label="Geser rahang jangka sorong per 0,1 mm"
                className="mt-3 w-full accent-[#f6d878] cursor-pointer"
              />
            </div>

            <div className="rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
              <p className="text-xs font-medium text-[#9ea2b0]">
                {isClamped
                  ? 'Misi Mini: Berapa diameter cincin besi yang terbaca pada Lensa Pembesar 3×?'
                  : 'Jepit cincin besi sampai rapat dulu, lalu pilih hasil pengukurannya di sini:'}
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: '2.30' as const, label: '2,30 cm' },
                    { id: '2.34' as const, label: '2,34 cm' },
                    { id: '2.43' as const, label: '2,43 cm' },
                  ] as const
                ).map((opt) => {
                  const active = pickedChoice === opt.id
                  const win = active && opt.id === '2.34'
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!isClamped && !isSolved}
                      onClick={() => handleAnswer(opt.id)}
                      className={`min-h-10 rounded-lg border px-3 font-hud text-sm font-bold transition-transform active:scale-[0.98] tabular-nums ${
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
        phase === 'parts' ? (
          <svg
            viewBox="0 0 680 288"
            className="h-auto w-full"
            role="img"
            aria-label="Ilustrasi utuh Jangka Sorong untuk 3 tantangan aksi Rahang Luar, Rahang Dalam, dan Tangkai Kedalaman"
          >
            {/* Header Target Aktif di kanan atas */}
            <text
              x="656"
              y="24"
              textAnchor="end"
              fontSize="11.5"
              fontWeight="700"
              fill={CHALK_PALETTE.amber}
              className="font-hud"
            >
              Target: {activeChallenge.label}
            </text>

            {/* Jangka Sorong Utuh (1 Bodi Tetap Putih + 1 Peluncur Biru Muda + Tangkai Kedalaman) */}
            {renderUnifiedCaliper(partsShiftPx, filterUrl, { showPartCallouts: true })}

            {/* Benda Target langsung berinteraksi di posisi mekanik alat! */}
            {/* Target 1: Koin Logam tepat di antara Rahang Luar */}
            {activeChallenge.id === 'coin' ? (
              <g>
                <circle
                  cx={TOOL_JAW_X + partsShiftPx / 2}
                  cy="160"
                  r={partsShiftPx / 2 - 2}
                  fill="#182233"
                  stroke={attemptOutcome === 'fit' ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                  strokeWidth="2.4"
                  filter={filterUrl}
                />
                <text
                  x={TOOL_JAW_X + partsShiftPx / 2}
                  y="164"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={attemptOutcome === 'fit' ? CHALK_PALETTE.green : CHALK_PALETTE.white}
                >
                  Koin
                </text>
                {attemptOutcome === 'blocked' ? (
                  <g stroke={CHALK_PALETTE.coral} strokeWidth="2.8" strokeLinecap="round">
                    <line x1={TOOL_JAW_X + 18} y1="146" x2={TOOL_JAW_X + 46} y2="174" />
                    <line x1={TOOL_JAW_X + 46} y1="146" x2={TOOL_JAW_X + 18} y2="174" />
                  </g>
                ) : null}
              </g>
            ) : null}

            {/* Target 2: Mur Heksagonal tepat pada Rahang Dalam (atas) atau mentok di Rahang Luar (bawah) */}
            {activeChallenge.id === 'nut' ? (
              attemptOutcome === 'blocked' && attemptedPart === 'outer' ? (
                <g>
                  <polygon
                    points={`${TOOL_JAW_X + 25},142 ${TOOL_JAW_X + 52},154 ${TOOL_JAW_X + 52},182 ${TOOL_JAW_X + 25},194 ${TOOL_JAW_X - 2},182 ${TOOL_JAW_X - 2},154`}
                    fill="#261418"
                    stroke={CHALK_PALETTE.coral}
                    strokeWidth="2.2"
                  />
                  <circle cx={TOOL_JAW_X + 25} cy="168" r="11" fill="#0c0d10" stroke={CHALK_PALETTE.coral} strokeWidth="1.8" />
                  <text
                    x={TOOL_JAW_X + 115}
                    y="172"
                    fontSize="11"
                    fontWeight="700"
                    fill={CHALK_PALETTE.coral}
                    className="font-hud"
                  >
                    MENTOK di bibir mur!
                  </text>
                </g>
              ) : (
                <g>
                  {/* Mur ditempatkan di tanduk atas (Rahang Dalam) */}
                  <polygon
                    points={`${TOOL_JAW_X + partsShiftPx / 2},34 ${TOOL_JAW_X + partsShiftPx / 2 + 34},49 ${TOOL_JAW_X + partsShiftPx / 2 + 34},75 ${TOOL_JAW_X + partsShiftPx / 2},90 ${TOOL_JAW_X + partsShiftPx / 2 - 34},75 ${TOOL_JAW_X + partsShiftPx / 2 - 34},49`}
                    fill="none"
                    stroke={attemptOutcome === 'fit' ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                    strokeWidth="2.2"
                    strokeDasharray={attemptOutcome === 'fit' ? undefined : '4 3'}
                    filter={filterUrl}
                  />
                  <text
                    x={TOOL_JAW_X + partsShiftPx / 2 + 78}
                    y="66"
                    fontSize="11"
                    fontWeight="700"
                    fill={attemptOutcome === 'fit' ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                    className="font-hud"
                  >
                    Lubang Mur
                  </text>
                </g>
              )
            ) : null}

            {/* Target 3: Tutup Spidol tepat di ujung kanan Tangkai Kedalaman */}
            {activeChallenge.id === 'cap' ? (
              <g>
                <path
                  d={`M ${TOOL_BEAM_END_X} 88 L ${TOOL_BEAM_END_X + partsShiftPx + 6} 88 L ${TOOL_BEAM_END_X + partsShiftPx + 6} 122 L ${TOOL_BEAM_END_X} 122`}
                  fill="#151924"
                  stroke={
                    attemptOutcome === 'fit'
                      ? CHALK_PALETTE.green
                      : attemptOutcome === 'blocked'
                        ? CHALK_PALETTE.coral
                        : CHALK_PALETTE.amber
                  }
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  filter={filterUrl}
                />
                <text
                  x={TOOL_BEAM_END_X + partsShiftPx / 2 + 4}
                  y="144"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={attemptOutcome === 'fit' ? CHALK_PALETTE.green : CHALK_PALETTE.amber}
                  className="font-hud"
                >
                  Tutup Spidol
                </text>
              </g>
            ) : null}

            {/* Banner status bawah papan */}
            <rect
              x="160"
              y="234"
              width="360"
              height="38"
              rx="10"
              fill={
                attemptOutcome === 'fit'
                  ? '#12201b'
                  : attemptOutcome === 'blocked'
                    ? '#241416'
                    : '#131620'
              }
              stroke={
                attemptOutcome === 'fit'
                  ? CHALK_PALETTE.green
                  : attemptOutcome === 'blocked'
                    ? CHALK_PALETTE.coral
                    : '#2a2e3a'
              }
              strokeWidth="1.6"
            />
            <text
              x="340"
              y="258"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill={
                attemptOutcome === 'fit'
                  ? CHALK_PALETTE.green
                  : attemptOutcome === 'blocked'
                    ? CHALK_PALETTE.coral
                    : CHALK_PALETTE.muted
              }
              className="font-hud"
            >
              {attemptOutcome === 'fit'
                ? `PAS! Pakai ${activeChallenge.partName} langsung tepat sasaran`
                : attemptOutcome === 'blocked'
                  ? 'MENTOK! Bagian itu nggak cocok — coba bagian lain'
                  : 'Pilih bagian jangka sorong di bawah untuk menguji target'}
            </text>
          </svg>
        ) : (
          <svg
            viewBox="0 0 680 390"
            className="h-auto w-full"
            role="img"
            aria-label="Jangka Sorong utuh menjepit cincin besi lengkap dengan Lensa Pembesar 3x skala utama dan skala nonius"
          >
            {/* Header alat utuh */}
            <text x="24" y="22" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.muted} className="font-hud">
              Jangka Sorong Utuh (Bodi Tetap Putih · Peluncur Biru)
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
              {isClamped ? 'Cincin Terjepit Pas!' : 'Masih Longgar · Geser Rahang'}
            </text>

            {/* Cincin besi tepat di antara Rahang Tetap Bawah (x=96) & Rahang Geser Bawah (x=96+toolShiftPx) */}
            <g>
              <g filter={filterUrl}>
                <circle
                  cx={TOOL_JAW_X + targetRingDiameterPx / 2}
                  cy="158"
                  r={targetRingDiameterPx / 2 - 4}
                  fill="none"
                  stroke={isClamped ? CHALK_PALETTE.green : CHALK_PALETTE.blue}
                  strokeWidth="9"
                />
                <circle
                  cx={TOOL_JAW_X + targetRingDiameterPx / 2}
                  cy="158"
                  r={targetRingDiameterPx / 2 - 9}
                  fill="none"
                  stroke={CHALK_PALETTE.guide}
                  strokeWidth="1.1"
                  strokeDasharray="3 3"
                />
              </g>
              <text
                x={TOOL_JAW_X + targetRingDiameterPx / 2}
                y="162"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill={isClamped ? CHALK_PALETTE.green : CHALK_PALETTE.blue}
              >
                Cincin
              </text>
            </g>

            {/* Render 1 Bodi Mekanik Utuh Jangka Sorong */}
            {renderUnifiedCaliper(toolShiftPx, filterUrl, { showPartCallouts: false })}

            {/* KOTAK LENSA PEMBESAR 3x DI BAWAH ALAT */}
            <rect
              x="36"
              y="216"
              width="608"
              height="146"
              rx="12"
              fill="#0e1118"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="1.6"
              filter={filterUrl}
            />
            <text x="52" y="236" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.amber} className="font-hud">
              Lensa Pembesar 3× · Pertemuan Skala Utama (1 mm) & Nonius (0,9 mm)
            </text>

            {/* Sorotan vertikal kapur kuning tepat di garis sejajar */}
            <rect
              x={alignedLoupeX - 10}
              y="246"
              width="20"
              height="104"
              rx="4"
              fill={CHALK_PALETTE.amber}
              opacity="0.16"
            />
            <line
              x1={alignedLoupeX}
              y1="244"
              x2={alignedLoupeX}
              y2="352"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />

            {/* Skala Utama (Zoom 3x) menempel langsung dengan Nonius di y=296 */}
            <rect
              x="52"
              y="248"
              width="576"
              height="48"
              rx="4"
              fill="#141720"
              stroke={CHALK_PALETTE.white}
              strokeWidth="1.6"
            />
            {Array.from({ length: 21 }, (_, idx) => {
              const mm = LOUPE_START_MM + idx
              const x = mmToLoupeX(mm)
              const isCm = mm % 10 === 0
              const isHalfCm = mm % 5 === 0
              const isAligned = mm === alignedMainMm
              const tickLen = isCm ? 22 : isHalfCm ? 17 : 12
              return (
                <g key={`lm-${mm}`}>
                  <line
                    x1={x}
                    y1="296"
                    x2={x}
                    y2={296 - tickLen}
                    stroke={isAligned ? CHALK_PALETTE.amber : CHALK_PALETTE.white}
                    strokeWidth={isAligned ? '2.6' : isCm ? '2' : '1.3'}
                    strokeLinecap="round"
                  />
                  {isCm ? (
                    <text
                      x={x}
                      y="266"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill={CHALK_PALETTE.white}
                      className="font-hud tabular-nums"
                    >
                      {mm / 10} cm
                    </text>
                  ) : null}
                </g>
              )
            })}

            {/* Titik referensi 0 nonius */}
            <circle cx={mmToLoupeX(jawMm)} cy="296" r="3.5" fill={CHALK_PALETTE.blue} />

            {/* Skala Nonius (Zoom 3x) menempel rapat di y=296 tanpa celah */}
            <rect
              x={mmToLoupeX(jawMm) - 16}
              y="296"
              width={9 * LOUPE_PX_PER_MM + 32}
              height="48"
              rx="4"
              fill="#182030"
              stroke={CHALK_PALETTE.blue}
              strokeWidth="1.8"
            />
            {Array.from({ length: 11 }, (_, k) => {
              const x = mmToLoupeX(jawMm + k * 0.9)
              const isAligned = k === alignedNoniusIndex
              const isLabeled = k === 0 || k === 5 || k === 10 || isAligned
              const tickLen = k === 0 || k === 5 || k === 10 ? 19 : 13
              return (
                <g key={`ln-${k}`}>
                  <line
                    x1={x}
                    y1="296"
                    x2={x}
                    y2={296 + tickLen}
                    stroke={
                      isAligned
                        ? CHALK_PALETTE.amber
                        : k === 0
                          ? CHALK_PALETTE.blue
                          : CHALK_PALETTE.white
                    }
                    strokeWidth={isAligned ? '2.6' : k === 0 ? '2.2' : '1.3'}
                    strokeLinecap="round"
                  />
                  {isLabeled ? (
                    <text
                      x={x}
                      y="334"
                      textAnchor="middle"
                      fontSize={isAligned ? '12' : '10.5'}
                      fontWeight={isAligned || k === 0 ? '700' : '500'}
                      fill={
                        isAligned
                          ? CHALK_PALETTE.amber
                          : k === 0
                            ? CHALK_PALETTE.blue
                            : CHALK_PALETTE.muted
                      }
                      className="font-hud tabular-nums"
                    >
                      {k}
                    </text>
                  ) : null}
                </g>
              )
            })}

            {/* Baris bacaan langsung di bawah lensa */}
            <text
              x="40"
              y="381"
              fontSize="11.5"
              fontWeight="600"
              fill={CHALK_PALETTE.blue}
              className="font-hud tabular-nums"
            >
              Skala Utama (kiri 0): {(mainMm / 10).toFixed(1).replace('.', ',')} cm
            </text>
            <text
              x="640"
              y="381"
              textAnchor="end"
              fontSize="11.5"
              fontWeight="700"
              fill={CHALK_PALETTE.amber}
              className="font-hud tabular-nums"
            >
              Nonius Sejajar: garis ke-{alignedNoniusIndex} (+0,0{alignedNoniusIndex} cm)
            </text>
          </svg>
        )
      }
    </ChalkboardEngine>
  )
}
