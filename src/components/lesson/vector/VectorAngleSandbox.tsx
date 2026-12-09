import { Check } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE, clientToSvgPoint } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

const CX = 270
const CY = 186
const SCALE = 27
const MAG_A = 4
const MAG_B = 3
const SNAP_ANGLES = [0, 90, 180, 270]
const SNAP_TOLERANCE_DEG = 7

type MissionId = 'm-max' | 'm-min' | 'm-right'

const MISSIONS: Array<{ id: MissionId; target: number; label: string }> = [
  { id: 'm-max', target: 7, label: 'Buat hasil = 7' },
  { id: 'm-min', target: 1, label: 'Buat hasil = 1' },
  { id: 'm-right', target: 5, label: 'Buat hasil = 5' },
]

function normalizeDeg(deg: number): number {
  const mod = ((deg % 360) + 360) % 360
  return mod === 360 ? 0 : mod
}

function applyMagneticSnap(rawDeg: number): { deg: number; snappedTo: number | null } {
  const normalized = normalizeDeg(rawDeg)
  for (const anchor of SNAP_ANGLES) {
    const diff = Math.abs(normalized - anchor)
    const wrappedDiff = Math.min(diff, 360 - diff)
    if (wrappedDiff <= SNAP_TOLERANCE_DEG) {
      return { deg: anchor, snappedTo: anchor }
    }
  }
  return { deg: Math.round(normalized), snappedTo: null }
}

interface VectorAngleSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function VectorAngleSandbox({ step, callbacks, isSolved }: VectorAngleSandboxProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [angleDeg, setAngleDeg] = useState<number>(45)
  const [isDragging, setIsDragging] = useState(false)
  const [completedMissions, setCompletedMissions] = useState<Record<MissionId, boolean>>({
    'm-max': false,
    'm-min': false,
    'm-right': false,
  })

  const lastSnapRef = useRef<number | null>(null)
  const lastDegRef = useRef<number>(45)
  const solvedTriggeredRef = useRef(isSolved)
  const callbacksRef = useRef(callbacks)
  useEffect(() => {
    callbacksRef.current = callbacks
  }, [callbacks])

  // Trigger onSolved aman di dalam useEffect (tidak pernah memicu setState saat render)
  useEffect(() => {
    const allDone = MISSIONS.every((m) => completedMissions[m.id])
    if (allDone && !solvedTriggeredRef.current) {
      solvedTriggeredRef.current = true
      const correctFb = step.feedback?.correct
      callbacksRef.current.onSolved(
        correctFb
          ? { tone: 'correct', text: correctFb.text, audioUrl: correctFb.audioUrl }
          : undefined
      )
    }
  }, [completedMissions, step.feedback])

  const checkMissions = (nextDeg: number) => {
    const rad = (nextDeg * Math.PI) / 180
    const resultant = Math.sqrt(MAG_A * MAG_A + MAG_B * MAG_B + 2 * MAG_A * MAG_B * Math.cos(rad))

    setCompletedMissions((prev) => {
      let changed = false
      const next = { ...prev }

      for (const mission of MISSIONS) {
        if (!next[mission.id] && Math.abs(resultant - mission.target) < 0.08) {
          next[mission.id] = true
          changed = true
          chalkSfx.correct()
        }
      }

      return changed ? next : prev
    })
  }

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const svgEl = svgRef.current
    if (!svgEl) return
    const pt = clientToSvgPoint(svgEl, clientX, clientY)
    // Koordinat SVG Y positif ke bawah, jadi balik tanda dy untuk sudut matematika standar (CCW)
    const rawRad = Math.atan2(-(pt.y - CY), pt.x - CX)
    const rawDeg = (rawRad * 180) / Math.PI
    const { deg, snappedTo } = applyMagneticSnap(rawDeg)

    if (snappedTo !== null && lastSnapRef.current !== snappedTo) {
      chalkSfx.snap()
    } else if (snappedTo === null && Math.abs(deg - lastDegRef.current) >= 4) {
      chalkSfx.tick()
    }
    lastSnapRef.current = snappedTo
    lastDegRef.current = deg

    setAngleDeg(deg)
    checkMissions(deg)
  }

  const handlePointerDown = (event: ReactPointerEvent<SVGGElement>) => {
    event.stopPropagation()
    chalkSfx.unlockAudio()
    setIsDragging(true)
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Ignore synthetic capture edge cases
    }
    updateAngleFromPointer(event.clientX, event.clientY)
  }

  const handlePointerMove = (event: ReactPointerEvent<SVGGElement>) => {
    if (!isDragging) return
    event.stopPropagation()
    updateAngleFromPointer(event.clientX, event.clientY)
  }

  const handlePointerUp = (event: ReactPointerEvent<SVGGElement>) => {
    if (!isDragging) return
    event.stopPropagation()
    setIsDragging(false)
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    } catch {
      // Ignore release capture errors
    }
  }

  const rad = (angleDeg * Math.PI) / 180
  const ax = CX + MAG_A * SCALE
  const ay = CY
  const bx = CX + MAG_B * SCALE * Math.cos(rad)
  const by = CY - MAG_B * SCALE * Math.sin(rad)

  const rx = CX + (MAG_A + MAG_B * Math.cos(rad)) * SCALE
  const ry = CY - MAG_B * Math.sin(rad) * SCALE
  const resultant = Math.sqrt(MAG_A * MAG_A + MAG_B * MAG_B + 2 * MAG_A * MAG_B * Math.cos(rad))
  const displayResultant =
    Math.abs(resultant - Math.round(resultant)) < 0.04
      ? String(Math.round(resultant))
      : resultant.toFixed(1).replace('.', ',')

  const isRightAngle = angleDeg === 90 || angleDeg === 270
  const isParallel = angleDeg === 0 || angleDeg === 180

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        isSolved
          ? 'Ketiga misi tuntas: searah = 7, berlawanan = 1, dan tegak lurus membentuk segitiga siku-siku = 5.'
          : 'Putar ujung panah oranye (Dorongan B = 3) mengelilingi peti sampai ketiga lencana misi menyala.'
      }
      topSlot={
        <div className="flex flex-wrap items-center gap-2">
          {MISSIONS.map((mission) => {
            const done = completedMissions[mission.id]
            return (
              <span
                key={mission.id}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-hud text-xs font-semibold tabular-nums transition-colors ${
                  done
                    ? 'border-[#325949] bg-[#11211b] text-[#7fd1a8]'
                    : 'border-[#242731] bg-[#13151b] text-[#9ea2b0]'
                }`}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#52555f]" />
                )}
                <span>{mission.label}</span>
              </span>
            )
          })}
        </div>
      }
      bottomSlot={
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#242731] bg-[#13151b] px-4 py-3 text-center sm:text-left">
          <div>
            <p className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#9ea2b0]">
              Total Tenaga Kasar
            </p>
            <p className="mt-0.5 font-hud text-lg font-bold text-[#d8dae2] tabular-nums">7</p>
          </div>
          <div>
            <p className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#f2726f]">
              Hasil Nyata
            </p>
            <p className="mt-0.5 font-hud text-lg font-bold text-[#f2726f] tabular-nums">
              {displayResultant}
            </p>
          </div>
          <div>
            <p className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#f4a668]">
              Sudut Dorongan B
            </p>
            <p className="mt-0.5 font-hud text-lg font-bold text-[#f4a668] tabular-nums">
              {angleDeg}°
            </p>
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          ref={svgRef}
          viewBox="0 0 640 356"
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label="Simulasi memutar arah dorongan B terhadap dorongan A pada peti"
        >
          {/* Lingkaran Lintasan Putar Halus untuk Ujung Panah B */}
          <circle
            cx={CX}
            cy={CY}
            r={MAG_B * SCALE}
            fill="none"
            stroke={CHALK_PALETTE.guide}
            strokeWidth="1.2"
            strokeDasharray="4 6"
            opacity="0.55"
          />

          {/* Titik Magnetik Kunci (0°, 90°, 180°, 270°) */}
          {SNAP_ANGLES.map((snapDeg) => {
            const sRad = (snapDeg * Math.PI) / 180
            const sx = CX + MAG_B * SCALE * Math.cos(sRad)
            const sy = CY - MAG_B * SCALE * Math.sin(sRad)
            const isAtSnap = angleDeg === snapDeg
            return (
              <circle
                key={snapDeg}
                cx={sx}
                cy={sy}
                r={isAtSnap ? 4.5 : 3}
                fill={isAtSnap ? CHALK_PALETTE.amber : CHALK_PALETTE.guide}
                opacity={isAtSnap ? 1 : 0.65}
              />
            )
          })}

          {/* Garis Bantu Jajar Genjang Putus-Putus Abu-Abu */}
          {!isParallel ? (
            <g opacity="0.65">
              <line
                x1={ax}
                y1={ay}
                x2={rx}
                y2={ry}
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.4"
                strokeDasharray="5 5"
              />
              <line
                x1={bx}
                y1={by}
                x2={rx}
                y2={ry}
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.4"
                strokeDasharray="5 5"
              />
            </g>
          ) : null}

          {/* Penanda Sudut Siku-Siku saat 90° atau 270° */}
          {isRightAngle ? (
            <path
              d={
                angleDeg === 90
                  ? `M ${CX + 14} ${CY} L ${CX + 14} ${CY - 14} L ${CX} ${CY - 14}`
                  : `M ${CX + 14} ${CY} L ${CX + 14} ${CY + 14} L ${CX} ${CY + 14}`
              }
              fill="none"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="1.6"
            />
          ) : null}

          {/* Peti Kapur di Pusat */}
          <g filter={filterUrl}>
            <rect
              x={CX - 18}
              y={CY - 18}
              width="36"
              height="36"
              rx="4"
              fill="#15171d"
              stroke={CHALK_PALETTE.white}
              strokeWidth="2.2"
            />
            <line
              x1={CX - 16}
              y1={CY - 16}
              x2={CX + 16}
              y2={CY + 16}
              stroke={CHALK_PALETTE.guide}
              strokeWidth="1.2"
              opacity="0.7"
            />
          </g>

          {/* Panah A = 4 (Biru Kapur, Tetap ke Kanan) */}
          <ChalkArrow
            x1={CX}
            y1={CY}
            x2={ax}
            y2={ay}
            color={CHALK_PALETTE.blue}
            strokeWidth={3.6}
            label="A = 4"
            labelDx={0}
            labelDy={22}
            filterUrl={filterUrl}
          />

          {/* Panah Hasil Nyata (Merah Koral Kapur) */}
          <ChalkArrow
            x1={CX}
            y1={CY}
            x2={rx}
            y2={ry}
            color={CHALK_PALETTE.coral}
            strokeWidth={4}
            label={`Hasil = ${displayResultant}`}
            labelDx={angleDeg === 180 ? 22 : 12}
            labelDy={angleDeg === 0 ? -18 : angleDeg === 180 ? -32 : -14}
            filterUrl={filterUrl}
          />

          {/* Panah B = 3 (Oranye Kapur, Dapat Diputar) */}
          <ChalkArrow
            x1={CX}
            y1={CY}
            x2={bx}
            y2={by}
            color={CHALK_PALETTE.orange}
            strokeWidth={3.6}
            filterUrl={filterUrl}
          />

          <text
            x={bx + Math.cos(rad) * 26}
            y={by - Math.sin(rad) * 24 + 4}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="700"
            fill={CHALK_PALETTE.orange}
          >
            B = 3
          </text>

          {/* Handle Putar Ramah Sentuh di Ujung Panah B */}
          <g
            role="slider"
            tabIndex={0}
            aria-label="Putar arah dorongan B"
            aria-valuemin={0}
            aria-valuemax={360}
            aria-valuenow={angleDeg}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault()
                const next = normalizeDeg(angleDeg + 15)
                setAngleDeg(next)
                if (SNAP_ANGLES.includes(next)) chalkSfx.snap()
                else chalkSfx.tick()
                checkMissions(next)
              } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault()
                const next = normalizeDeg(angleDeg - 15)
                setAngleDeg(next)
                if (SNAP_ANGLES.includes(next)) chalkSfx.snap()
                else chalkSfx.tick()
                checkMissions(next)
              }
            }}
            className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}
          >
            <circle cx={bx} cy={by} r="28" fill="transparent" />
            <circle
              cx={bx}
              cy={by}
              r={isDragging ? 13 : 11}
              fill="#101115"
              stroke={CHALK_PALETTE.orange}
              strokeWidth="2.8"
            />
            <circle cx={bx} cy={by} r="3.5" fill={CHALK_PALETTE.orange} />
          </g>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
