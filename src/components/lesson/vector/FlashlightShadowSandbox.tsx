import { Flashlight } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE, clientToSvgPoint } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'
import { ChalkFlashlight } from './ChalkFlashlight'

const OX = 166
const OY = 266
const WALL_X = 528
const LEN_PX = 166
const MAG = 10

interface FlashlightShadowSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function FlashlightShadowSandbox({
  step,
  callbacks,
  isSolved,
}: FlashlightShadowSandboxProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [angleDeg, setAngleDeg] = useState<number>(35)
  const [topLightOn, setTopLightOn] = useState<boolean>(false)
  const [sideLightOn, setSideLightOn] = useState<boolean>(false)
  const [hasMovedAngle, setHasMovedAngle] = useState<boolean>(false)
  const [isDragging, setIsDragging] = useState<boolean>(false)

  const solvedRef = useRef(isSolved)
  const callbacksRef = useRef(callbacks)
  useEffect(() => {
    callbacksRef.current = callbacks
  }, [callbacks])

  useEffect(() => {
    if (topLightOn && sideLightOn && hasMovedAngle && !solvedRef.current) {
      solvedRef.current = true
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacksRef.current.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }, [topLightOn, sideLightOn, hasMovedAngle, step.feedback])

  const toggleTopLight = () => {
    const next = !topLightOn
    chalkSfx.switchClick(next)
    setTopLightOn(next)
  }

  const toggleSideLight = () => {
    const next = !sideLightOn
    chalkSfx.switchClick(next)
    setSideLightOn(next)
  }

  const updateAngleFromDeg = (nextDeg: number) => {
    const clamped = Math.max(0, Math.min(90, Math.round(nextDeg)))
    if (Math.abs(clamped - 35) >= 12) {
      setHasMovedAngle(true)
    }
    if (clamped !== angleDeg) {
      if (clamped === 0 || clamped === 45 || clamped === 90) {
        chalkSfx.snap()
      } else {
        chalkSfx.tick()
      }
    }
    setAngleDeg(clamped)
  }

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const svgEl = svgRef.current
    if (!svgEl) return
    const pt = clientToSvgPoint(svgEl, clientX, clientY)
    const rawRad = Math.atan2(-(pt.y - OY), Math.max(1, pt.x - OX))
    const rawDeg = (rawRad * 180) / Math.PI
    updateAngleFromDeg(rawDeg)
  }

  const handlePointerDown = (event: ReactPointerEvent<SVGGElement>) => {
    event.stopPropagation()
    chalkSfx.unlockAudio()
    setIsDragging(true)
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Ignore synthetic capture errors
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
      // Ignore release errors
    }
  }

  const rad = (angleDeg * Math.PI) / 180
  const tipX = OX + LEN_PX * Math.cos(rad)
  const tipY = OY - LEN_PX * Math.sin(rad)

  const floorVal = MAG * Math.cos(rad)
  const wallVal = MAG * Math.sin(rad)
  const fmt = (v: number) => v.toFixed(1).replace('.', ',')

  const dynamicInsight = (() => {
    if (!topLightOn || !sideLightOn) {
      return 'Klik gambar senter di papan (atau tombol di atas) untuk menyalakan keduanya, lalu geser sudut talinya.'
    }
    if (angleDeg <= 28) {
      return 'Tali makin landai: bayangan lantai panjang (tenaga maju besar), bayangan dinding pendek (tenaga angkat kecil).'
    }
    if (angleDeg >= 62) {
      return 'Tali makin tegak: bayangan lantai makin pendek (tenaga maju kecil), hampir semua tenaga habis untuk mengangkat.'
    }
    return 'Sudut menengah: tarikan miring terbagi cukup seimbang antara geser ke depan dan angkat ke atas.'
  })()

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={dynamicInsight}
      topSlot={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleTopLight}
            aria-pressed={topLightOn}
            className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-transform active:scale-[0.98] cursor-pointer sm:text-sm ${
              topLightOn
                ? 'border-[#6ca6ff] bg-[#131e31] text-[#f4f3ef]'
                : 'border-[#242731] bg-[#13151b] text-[#9ea2b0] hover:border-[#4b5163] hover:text-white'
            }`}
          >
            <Flashlight className="h-4 w-4 text-[#6ca6ff]" aria-hidden="true" />
            <span>Senter Atas</span>
          </button>

          <button
            type="button"
            onClick={toggleSideLight}
            aria-pressed={sideLightOn}
            className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-transform active:scale-[0.98] cursor-pointer sm:text-sm ${
              sideLightOn
                ? 'border-[#f4a668] bg-[#221912] text-[#f4f3ef]'
                : 'border-[#242731] bg-[#13151b] text-[#9ea2b0] hover:border-[#4b5163] hover:text-white'
            }`}
          >
            <Flashlight className="h-4 w-4 text-[#f4a668]" aria-hidden="true" />
            <span>Senter Samping</span>
          </button>
        </div>
      }
      bottomSlot={
        <div className="space-y-2.5 rounded-xl border border-[#242731] bg-[#13151b] px-4 py-3">
          <div className="grid grid-cols-3 gap-2 text-center sm:text-left">
            <div>
              <p className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#6ca6ff]">
                Bayangan Lantai (Maju)
              </p>
              <p className="mt-0.5 font-hud text-lg font-bold text-[#6ca6ff] tabular-nums">
                {topLightOn ? fmt(floorVal) : '-'}
              </p>
            </div>
            <div>
              <p className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#f4a668]">
                Bayangan Dinding (Angkat)
              </p>
              <p className="mt-0.5 font-hud text-lg font-bold text-[#f4a668] tabular-nums">
                {sideLightOn ? fmt(wallVal) : '-'}
              </p>
            </div>
            <div>
              <p className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#9ea2b0]">
                Sudut Tali (10)
              </p>
              <p className="mt-0.5 font-hud text-lg font-bold text-[#f4f3ef] tabular-nums">
                {angleDeg}°
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-t border-[#242731] pt-2.5">
            <span className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#9ea2b0]">
              Landai (0°)
            </span>
            <input
              type="range"
              min={0}
              max={90}
              step={1}
              value={angleDeg}
              aria-label="Atur sudut tarikan tali"
              onChange={(e) => {
                chalkSfx.unlockAudio()
                updateAngleFromDeg(Number(e.target.value))
              }}
              className="h-1.5 flex-1 accent-[#f6d878] cursor-pointer"
            />
            <span className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#9ea2b0]">
              Tegak (90°)
            </span>
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          ref={svgRef}
          viewBox="0 0 640 326"
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label="Simulasi bayangan senter atas dan samping untuk memecah panah miring"
        >
          {/* Ilustrasi Senter Atas & Sorotan Cahaya Kerucut ke Lantai */}
          <ChalkFlashlight
            orientation="top"
            x={252}
            y={64}
            isOn={topLightOn}
            color={CHALK_PALETTE.blue}
            beamEndCoord={OY}
            beamSpanStart={132}
            beamSpanEnd={372}
            onToggle={toggleTopLight}
            ariaLabel={topLightOn ? 'Matikan Senter Atas' : 'Nyalakan Senter Atas'}
            filterUrl={filterUrl}
          />

          {/* Ilustrasi Senter Samping & Sorotan Cahaya Kerucut ke Dinding */}
          <ChalkFlashlight
            orientation="side"
            x={76}
            y={182}
            isOn={sideLightOn}
            color={CHALK_PALETTE.orange}
            beamEndCoord={WALL_X}
            beamSpanStart={78}
            beamSpanEnd={OY}
            onToggle={toggleSideLight}
            ariaLabel={sideLightOn ? 'Matikan Senter Samping' : 'Nyalakan Senter Samping'}
            filterUrl={filterUrl}
          />

          {/* Lantai & Dinding Kanan Kapur */}
          <line
            x1="124"
            y1={OY}
            x2={WALL_X}
            y2={OY}
            stroke={CHALK_PALETTE.white}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.48"
            filter={filterUrl}
          />
          <line
            x1={WALL_X}
            y1="62"
            x2={WALL_X}
            y2={OY}
            stroke={CHALK_PALETTE.white}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.48"
            filter={filterUrl}
          />

          <text x="132" y={OY + 24} fontSize="11" fill={CHALK_PALETTE.muted}>
            Lantai (Tenaga Geser ke Depan)
          </text>
          <text
            x={WALL_X + 16}
            y="164"
            fontSize="11"
            fill={CHALK_PALETTE.muted}
            transform={`rotate(-90 ${WALL_X + 16} 164)`}
            textAnchor="middle"
          >
            Dinding (Tenaga Angkat)
          </text>

          {/* Proyeksi Tegak Lurus & Bayangan Tegas di Lantai (Saat Senter Atas ON) */}
          {topLightOn ? (
            <g>
              <line
                x1={tipX}
                y1={tipY}
                x2={tipX}
                y2={OY}
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
              <ChalkArrow
                x1={OX}
                y1={OY}
                x2={tipX}
                y2={OY}
                color={CHALK_PALETTE.blue}
                strokeWidth={4.4}
                label={floorVal > 0.6 ? `Lantai: ${fmt(floorVal)}` : undefined}
                labelDx={0}
                labelDy={42}
                filterUrl={filterUrl}
              />
            </g>
          ) : null}

          {/* Proyeksi Tegak Lurus & Bayangan Tegas di Dinding (Saat Senter Samping ON) */}
          {sideLightOn ? (
            <g>
              <line
                x1={tipX}
                y1={tipY}
                x2={WALL_X}
                y2={tipY}
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
              <ChalkArrow
                x1={WALL_X}
                y1={OY}
                x2={WALL_X}
                y2={tipY}
                color={CHALK_PALETTE.orange}
                strokeWidth={4.4}
                label={wallVal > 0.6 ? `Dinding: ${fmt(wallVal)}` : undefined}
                labelDx={-52}
                labelDy={4}
                filterUrl={filterUrl}
              />
            </g>
          ) : null}

          {/* Busur Sudut Tali */}
          {angleDeg > 4 ? (
            <path
              d={`M ${OX + 34} ${OY} A 34 34 0 0 0 ${(OX + 34 * Math.cos(rad)).toFixed(1)} ${(OY - 34 * Math.sin(rad)).toFixed(1)}`}
              fill="none"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="1.5"
            />
          ) : null}

          {/* Panah Miring Utama (Tarikan Tali = 10) */}
          <ChalkArrow
            x1={OX}
            y1={OY}
            x2={tipX}
            y2={tipY}
            color={CHALK_PALETTE.amber}
            strokeWidth={3.8}
            showOriginDot={true}
            label="Tarikan = 10"
            labelDx={-36}
            labelDy={-12}
            filterUrl={filterUrl}
          />

          {/* Handle Seret Ujung Panah */}
          <g
            role="slider"
            tabIndex={0}
            aria-label="Seret sudut panah miring"
            aria-valuemin={0}
            aria-valuemax={90}
            aria-valuenow={angleDeg}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault()
                updateAngleFromDeg(angleDeg + 5)
              } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault()
                updateAngleFromDeg(angleDeg - 5)
              }
            }}
            className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}
          >
            <circle cx={tipX} cy={tipY} r="28" fill="transparent" />
            <circle
              cx={tipX}
              cy={tipY}
              r={isDragging ? 13 : 11}
              fill="#101115"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="2.8"
            />
            <circle cx={tipX} cy={tipY} r="3.5" fill={CHALK_PALETTE.amber} />
          </g>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
