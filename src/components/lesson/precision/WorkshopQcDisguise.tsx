import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkboardEngine } from '../ChalkboardEngine'
import { UnifiedMicrometerSvg } from './UnifiedMicrometerSvg'

interface WorkshopQcDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type ToolChoice = 'ruler' | 'caliper' | 'micrometer'
type ReportChoice = '2.36-005' | '2.86-005' | '2.8600-05'

export function WorkshopQcDisguise({ step, callbacks, isSolved }: WorkshopQcDisguiseProps) {
  const [selectedTool, setSelectedTool] = useState<ToolChoice | null>(
    isSolved ? 'micrometer' : null
  )
  const [pickedReport, setPickedReport] = useState<ReportChoice | null>(
    isSolved ? '2.86-005' : null
  )

  const toolUnlocked = selectedTool === 'micrometer'

  const handleSelectTool = (tool: ToolChoice) => {
    chalkSfx.unlockAudio()
    setSelectedTool(tool)
    if (tool === 'micrometer') {
      chalkSfx.snap()
      return
    }
    chalkSfx.nudge()
    const wrongFb = step.feedback?.incorrect.wrongTool
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const handlePickReport = (choice: ReportChoice) => {
    chalkSfx.unlockAudio()
    setPickedReport(choice)

    if (choice === '2.86-005') {
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const key = choice === '2.36-005' ? 'missedHalf' : 'wrongFormat'
    const wrongFb = step.feedback?.incorrect[key]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  // 3x Magnifier Loupe showing 2.5 mm + 0.36 mm = 2.86 mm
  const loupeX0 = 110
  const loupePxPerMm = 74
  const loupeDatumY = 278
  const loupeThimbleX = loupeX0 + 2.86 * loupePxPerMm // ~321.6

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        isSolved
          ? 'Tepat! Mikrometer sekrup menangkap toleransi 0,01 mm dengan laporan jujur 2,86 ± 0,005 mm.'
          : toolUnlocked
            ? 'Alat pas! Sekarang baca Lensa Pembesar 3× pada mikrometer di atas dan pilih laporan yang paling jujur.'
            : 'Langkah 1: Pilih alat ukur yang sanggup membaca toleransi hingga 0,01 mm.'
      }
      bottomSlot={
        <div className="space-y-3">
          <div className="rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
            <p className="text-xs font-medium text-[#9ea2b0]">
              Langkah 1 · Pilih alat ukur untuk toleransi ring baja 0,01 mm:
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: 'ruler' as const, name: 'Penggaris Baja', nst: 'NST 1 mm' },
                  { id: 'caliper' as const, name: 'Jangka Sorong', nst: 'NST 0,1 mm' },
                  { id: 'micrometer' as const, name: 'Mikrometer Sekrup', nst: 'NST 0,01 mm' },
                ] as const
              ).map((tool) => {
                const active = selectedTool === tool.id
                const win = active && tool.id === 'micrometer'
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => handleSelectTool(tool.id)}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-transform active:scale-[0.98] cursor-pointer ${
                      win
                        ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                        : active
                          ? 'border-[#f6d878]/75 bg-[#1b1913] text-[#f6d878]'
                          : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163]'
                    }`}
                  >
                    <div className="text-xs font-bold">{tool.name}</div>
                    <div className="mt-0.5 font-hud text-[11px] text-[#9ea2b0] tabular-nums">
                      {tool.nst}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {toolUnlocked ? (
            <div className="rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
              <p className="text-xs font-medium text-[#9ea2b0]">
                Langkah 2 · Pilih laporan ketebalan ring baja yang paling jujur:
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    { id: '2.36-005' as const, label: '2,36 ± 0,005 mm' },
                    { id: '2.86-005' as const, label: '2,86 ± 0,005 mm' },
                    { id: '2.8600-05' as const, label: '2,8600 ± 0,05 mm' },
                  ] as const
                ).map((opt) => {
                  const active = pickedReport === opt.id
                  const win = active && opt.id === '2.86-005'
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePickReport(opt.id)}
                      className={`min-h-10 rounded-lg border px-3 font-hud text-xs font-bold transition-transform active:scale-[0.98] cursor-pointer tabular-nums sm:text-sm ${
                        win
                          ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                          : active
                            ? 'border-[#f6d878]/75 bg-[#1b1913] text-[#f6d878]'
                            : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}
        </div>
      }
    >
      {({ filterUrl }) =>
        !toolUnlocked ? (
          <svg
            viewBox="0 0 640 216"
            className="h-auto w-full"
            role="img"
            aria-label="Inspeksi bengkel presisi untuk mengukur tebal ring baja hingga ketelitian 0,01 mm"
          >
            <text x="24" y="24" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.muted} className="font-hud">
              Inspeksi QC Bengkel · Ring Baja Mesin (Toleransi 0,01 mm)
            </text>

            <g filter={filterUrl}>
              <circle cx="88" cy="118" r="40" fill="none" stroke={CHALK_PALETTE.blue} strokeWidth="13" />
              <circle
                cx="88"
                cy="118"
                r="32"
                fill="none"
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
            </g>
            <text x="88" y="182" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.blue}>
              Ring Baja
            </text>

            <rect
              x="170"
              y="56"
              width="444"
              height="126"
              rx="12"
              fill="#12151e"
              stroke="#2a2e3a"
              strokeWidth="1.8"
              strokeDasharray="6 5"
            />
            <text x="392" y="112" textAnchor="middle" fontSize="15" fontWeight="700" fill={CHALK_PALETTE.white}>
              Menunggu Alat Ukur yang Tepat
            </text>
            <text x="392" y="138" textAnchor="middle" fontSize="12" fill={CHALK_PALETTE.muted}>
              Pilih alat di bawah yang ketelitiannya mencapai 0,01 mm
            </text>
          </svg>
        ) : (
          <svg
            viewBox="0 0 680 356"
            className="h-auto w-full"
            role="img"
            aria-label="Mikrometer Sekrup utuh mengukur ring baja mesin lengkap dengan Lensa Pembesar 3x menunjukkan 2,5 mm ditambah 0,36 mm"
          >
            <text x="24" y="20" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.muted} className="font-hud">
              Inspeksi QC Bengkel · Mikrometer Sekrup Menjepit Ring Baja (NST = 0,01 mm)
            </text>

            <UnifiedMicrometerSvg
              openMm={2.86}
              filterUrl={filterUrl}
              specimen="ring"
              specimenState="safe"
              showPartLabels={false}
              highlightHalfTick={true}
              zoomTargetY={196}
              axisY={86}
            />

            {/* KOTAK LENSA PEMBESAR 3x */}
            <rect
              x="36"
              y="196"
              width="608"
              height="148"
              rx="12"
              fill="#0e1118"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="1.6"
              filter={filterUrl}
            />
            <text x="52" y="216" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.amber} className="font-hud">
              Lensa Pembesar 3× · Skala Utama & Skala Putar Ring Baja
            </text>

            {/* Sleeve (Zoom 3x) */}
            <rect
              x="76"
              y="230"
              width="264"
              height="96"
              rx="5"
              fill="#141720"
              stroke={CHALK_PALETTE.white}
              strokeWidth="1.8"
            />
            <line x1="88" y1={loupeDatumY} x2={loupeThimbleX} y2={loupeDatumY} stroke={CHALK_PALETTE.white} strokeWidth="1.8" />

            {[0, 1, 2].map((n) => {
              const x = loupeX0 + n * loupePxPerMm
              return (
                <g key={`qcl-top-${n}`}>
                  <line x1={x} y1={loupeDatumY} x2={x} y2={loupeDatumY - 22} stroke={CHALK_PALETTE.white} strokeWidth="2" />
                  <text
                    x={x}
                    y={loupeDatumY - 28}
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    fill={CHALK_PALETTE.white}
                    className="font-hud tabular-nums"
                  >
                    {n}
                  </text>
                </g>
              )
            })}

            {[0.5, 1.5, 2.5].map((h) => {
              const x = loupeX0 + h * loupePxPerMm
              const isLast = h === 2.5
              return (
                <g key={`qcl-bot-${h}`}>
                  {isLast ? <circle cx={x} cy={loupeDatumY + 14} r="13" fill={CHALK_PALETTE.amber} opacity="0.22" /> : null}
                  <line
                    x1={x}
                    y1={loupeDatumY}
                    x2={x}
                    y2={loupeDatumY + 20}
                    stroke={isLast ? CHALK_PALETTE.amber : CHALK_PALETTE.guide}
                    strokeWidth={isLast ? '2.6' : '1.6'}
                  />
                  {isLast ? (
                    <text
                      x={x - 6}
                      y={loupeDatumY + 37}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill={CHALK_PALETTE.amber}
                      className="font-hud tabular-nums"
                    >
                      2,5
                    </text>
                  ) : null}
                </g>
              )
            })}

            {/* Thimble (Zoom 3x) di posisi 36 */}
            <path
              d={`M ${loupeThimbleX} 228 L ${loupeThimbleX + 18} 220 L 620 220 L 620 334 L ${loupeThimbleX + 18} 334 L ${loupeThimbleX} 326 Z`}
              fill="#182030"
              stroke={CHALK_PALETTE.blue}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line x1={loupeThimbleX - 2} y1={loupeDatumY} x2={loupeThimbleX + 36} y2={loupeDatumY} stroke={CHALK_PALETTE.amber} strokeWidth="2.2" />

            {[39, 38, 37, 36, 35, 34, 33].map((val, idx) => {
              const y = loupeDatumY + (idx - 3) * 16
              const isDatum = val === 36
              const isFive = val % 5 === 0
              return (
                <g key={`qcl-th-${val}`}>
                  <line
                    x1={loupeThimbleX + 4}
                    y1={y}
                    x2={loupeThimbleX + (isDatum ? 32 : isFive ? 24 : 16)}
                    y2={y}
                    stroke={isDatum ? CHALK_PALETTE.amber : CHALK_PALETTE.white}
                    strokeWidth={isDatum ? '2.6' : isFive ? '1.8' : '1.3'}
                  />
                  {isDatum || isFive ? (
                    <text
                      x={loupeThimbleX + 44}
                      y={y + 4}
                      fontSize={isDatum ? '13' : '11'}
                      fontWeight={isDatum ? '700' : '500'}
                      fill={isDatum ? CHALK_PALETTE.amber : CHALK_PALETTE.muted}
                      className="font-hud tabular-nums"
                    >
                      {val}
                    </text>
                  ) : null}
                </g>
              )
            })}

            <text x="530" y="274" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.white} className="font-hud">
              Mikrometer
            </text>
            <text x="530" y="292" textAnchor="middle" fontSize="10.5" fill={CHALK_PALETTE.muted} className="font-hud">
              NST = 0,01 mm
            </text>
          </svg>
        )
      }
    </ChalkboardEngine>
  )
}
