import { Plane } from 'lucide-react'
import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

type HeadingId = 'nw' | 'north' | 'ne'

const HEADINGS: Array<{ id: HeadingId; label: string; rotateDeg: number }> = [
  { id: 'nw', label: 'Barat Laut (Miring Kiri)', rotateDeg: -42 },
  { id: 'north', label: 'Utara Lurus', rotateDeg: 0 },
  { id: 'ne', label: 'Timur Laut (Miring Kanan)', rotateDeg: 42 },
]

interface AirplaneRadarDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function AirplaneRadarDisguise({
  step,
  callbacks,
  isSolved,
}: AirplaneRadarDisguiseProps) {
  const [heading, setHeading] = useState<HeadingId>(isSolved ? 'nw' : 'north')
  const [launchedHeading, setLaunchedHeading] = useState<HeadingId | null>(isSolved ? 'nw' : null)
  const [flightRun, setFlightRun] = useState(0)

  const activeHeadingObj = HEADINGS.find((h) => h.id === heading) ?? HEADINGS[1]

  const handleLaunch = () => {
    chalkSfx.unlockAudio()
    setLaunchedHeading(heading)
    setFlightRun((prev) => prev + 1)

    if (heading === 'nw') {
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const wrongFb = step.feedback?.incorrect[heading]
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  const isSuccessFlight = launchedHeading === 'nw'
  const isDriftNorth = launchedHeading === 'north'
  const isDriftNE = launchedHeading === 'ne'

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`plane-${launchedHeading ?? 'idle'}-${flightRun}`}
      insight={
        isSuccessFlight
          ? 'Hidung pesawat dimiringkan ke Barat Laut sehingga tarikan ke kiri membatalkan angin Timur 300 km/jam.'
          : 'Pilih arah moncong pesawat terlebih dahulu, lalu tekan "Terbangkan" untuk melihat lintasan radarnya.'
      }
      topSlot={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
            Tantangan 8B · Radar Pesawat &amp; Angin Samping
          </span>
          <span className="font-hud text-[11px] text-[#6ca6ff] tabular-nums">
            Angin Timur: 300 km/jam · Mesin: 400 km/jam
          </span>
        </div>
      }
      bottomSlot={
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {HEADINGS.map((item) => {
              const isSelected = heading === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    chalkSfx.tick()
                    setHeading(item.id)
                  }}
                  aria-pressed={isSelected}
                  className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-semibold transition-transform active:scale-[0.98] cursor-pointer sm:text-sm ${
                    isSelected
                      ? 'border-[#f6d878] bg-[#1e1b12] text-[#f6d878]'
                      : 'border-[#242731] bg-[#13151b] text-[#d8dae2] hover:border-[#4b5163] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={handleLaunch}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#f4f3ef] px-4 text-sm font-bold text-[#101115] transition-transform active:scale-[0.98] hover:opacity-90 cursor-pointer"
          >
            <Plane className="h-4 w-4" aria-hidden="true" />
            <span>Terbangkan</span>
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 306"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Radar kapur pesawat menuju bandara Utara dengan angin samping ke Timur"
        >
          {/* Cincin Radar Tipis & Sumbu Mata Angin */}
          <g opacity="0.28">
            <circle cx="320" cy="156" r="122" fill="none" stroke={CHALK_PALETTE.guide} strokeWidth="1.2" strokeDasharray="4 5" />
            <circle cx="320" cy="156" r="72" fill="none" stroke={CHALK_PALETTE.guide} strokeWidth="1" strokeDasharray="3 5" />
            <line x1="320" y1="24" x2="320" y2="288" stroke={CHALK_PALETTE.guide} strokeWidth="1" />
            <line x1="150" y1="156" x2="490" y2="156" stroke={CHALK_PALETTE.guide} strokeWidth="1" />
          </g>

          {/* Label Mata Angin */}
          <text x="320" y="18" textAnchor="middle" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.muted} className="font-hud">
            UTARA
          </text>
          <text x="516" y="160" textAnchor="start" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.muted} className="font-hud">
            TIMUR
          </text>
          <text x="124" y="160" textAnchor="end" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.muted} className="font-hud">
            BARAT
          </text>

          {/* Panah Angin Kencang ke Timur (300 km/jam) */}
          {[104, 156, 208].map((y, idx) => (
            <ChalkArrow
              key={y}
              x1={84 + idx * 14}
              y1={y}
              x2={176 + idx * 14}
              y2={y}
              color={CHALK_PALETTE.blue}
              strokeWidth={2.2}
              filterUrl={filterUrl}
            />
          ))}
          <text x="90" y="88" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.blue}>
            Angin 300 km/jam ke Timur
          </text>

          {/* Bandara Tujuan di Utara */}
          <g transform="translate(320, 52)">
            <g filter={filterUrl}>
              <rect
                x="-34"
                y="-14"
                width="68"
                height="26"
                rx="4"
                fill="#121c18"
                stroke={CHALK_PALETTE.green}
                strokeWidth="2.1"
              />
            </g>
            <text
              x="0"
              y="3"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={CHALK_PALETTE.green}
              className="font-hud"
            >
              BANDARA
            </text>
          </g>

          {/* Garis Arah Moncong Pilihan (Putus-Putus Kuning Tipis) */}
          <ChalkArrow
            x1={320}
            y1={248}
            x2={
              heading === 'nw'
                ? 210
                : heading === 'ne'
                  ? 430
                  : 320
            }
            y2={150}
            color={CHALK_PALETTE.amber}
            strokeWidth={2.2}
            dashed={true}
            label="Arah Moncong"
            labelDx={heading === 'nw' ? -44 : heading === 'ne' ? 48 : -54}
            labelDy={0}
            filterUrl={filterUrl}
          />

          {/* Lintasan Hasil Penerbangan */}
          {isSuccessFlight ? (
            <g>
              <ChalkArrow
                x1={320}
                y1={246}
                x2={320}
                y2={70}
                color={CHALK_PALETTE.coral}
                strokeWidth={4}
                label="Tepat di Bandara!"
                labelDx={78}
                labelDy={-12}
                filterUrl={filterUrl}
                animateDraw={true}
                delayMs={30}
                durationMs={760}
              />
              {/* Pesawat Tiba di Bandara (Hidung Tetap Agak Miring ke Kiri Melawan Angin) */}
              <g transform="translate(320, 82) rotate(-38)" filter={filterUrl}>
                <path
                  d="M 0 -13 L 4 -3 L 15 3 L 15 7 L 4 4 L 3 11 L 7 14 L -7 14 L -3 11 L -4 4 L -15 7 L -15 3 L -4 -3 Z"
                  fill={CHALK_PALETTE.coral}
                />
              </g>
            </g>
          ) : null}

          {isDriftNorth ? (
            <g>
              <ChalkArrow
                x1={320}
                y1={246}
                x2={456}
                y2={68}
                color={CHALK_PALETTE.amber}
                strokeWidth={3.4}
                label="Kebawa angin ke Timur!"
                labelDx={64}
                labelDy={14}
                filterUrl={filterUrl}
                animateDraw={true}
                delayMs={30}
                durationMs={720}
              />
            </g>
          ) : null}

          {isDriftNE ? (
            <g>
              <ChalkArrow
                x1={320}
                y1={246}
                x2={534}
                y2={106}
                color={CHALK_PALETTE.amber}
                strokeWidth={3.4}
                label="Makin melenceng jauh!"
                labelDx={34}
                labelDy={22}
                filterUrl={filterUrl}
                animateDraw={true}
                delayMs={30}
                durationMs={720}
              />
            </g>
          ) : null}

          {/* Pesawat di Titik Berangkat Bawah (Berputar Mengikuti Pilihan Moncong) */}
          <g
            transform={`translate(320, 250) rotate(${activeHeadingObj.rotateDeg})`}
            style={{ transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            filter={filterUrl}
          >
            <path
              d="M 0 -16 L 5 -4 L 18 4 L 18 8 L 5 5 L 4 14 L 9 17 L -9 17 L -4 14 L -5 5 L -18 8 L -18 4 L -5 -4 Z"
              fill="#15171d"
              stroke={CHALK_PALETTE.white}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
          <text x="320" y="292" textAnchor="middle" fontSize="11.5" fontWeight="600" fill={CHALK_PALETTE.white}>
            Pesawatmu (mesin 400 km/jam)
          </text>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
