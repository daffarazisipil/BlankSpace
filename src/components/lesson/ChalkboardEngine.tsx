import { ArrowLeft, ArrowRight, Layers, RotateCcw } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { chalkSfx } from '../../lib/chalkSfx'
import { ChalkSvgFilterDefs, ChalkboardSurface } from '../ui/ChalkboardSurface'
import { MathText } from '../ui/MathRoot'

export interface ChalkArrowProps {
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
  strokeWidth?: number
  dashed?: boolean
  showOriginDot?: boolean
  label?: string
  labelDx?: number
  labelDy?: number
  filterUrl?: string
  animateDraw?: boolean
  delayMs?: number
  durationMs?: number
}

export function ChalkArrow({
  x1,
  y1,
  x2,
  y2,
  color,
  strokeWidth = 3.2,
  dashed = false,
  showOriginDot = false,
  label,
  labelDx = 0,
  labelDy = -12,
  filterUrl,
  animateDraw = false,
  delayMs = 0,
  durationMs = 680,
}: ChalkArrowProps) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  const angle = Math.atan2(dy, dx)
  const headSize = Math.min(11, Math.max(7, len * 0.28))
  const spread = Math.PI / 6.2
  const lx = x2 - headSize * Math.cos(angle - spread)
  const ly = y2 - headSize * Math.sin(angle - spread)
  const rx = x2 - headSize * Math.cos(angle + spread)
  const ry = y2 - headSize * Math.sin(angle + spread)
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2

  return (
    <g>
      {len > 1 ? (
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={dashed ? '6 5' : undefined}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={filterUrl}
          data-chalk-draw={animateDraw && !dashed ? 'true' : undefined}
          data-chalk-delay={animateDraw && !dashed ? delayMs : undefined}
          data-chalk-dur={animateDraw && !dashed ? durationMs : undefined}
          data-chalk-color={animateDraw && !dashed ? color : undefined}
        />
      ) : null}
      {!dashed && len > 6 ? (
        <path
          d={`M ${lx.toFixed(1)} ${ly.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${rx.toFixed(1)} ${ry.toFixed(1)}`}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={filterUrl}
          data-chalk-draw={animateDraw ? 'true' : undefined}
          data-chalk-tip={animateDraw ? 'false' : undefined}
          data-chalk-delay={animateDraw ? delayMs + Math.max(0, durationMs - 60) : undefined}
          data-chalk-dur={animateDraw ? 150 : undefined}
        />
      ) : null}
      {showOriginDot ? <circle cx={x1} cy={y1} r={3.6} fill={color} /> : null}
      {label ? (
        <text
          x={midX + labelDx}
          y={midY + labelDy}
          textAnchor="middle"
          fontSize={13}
          fontWeight="700"
          fill={color}
          className="select-none"
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          {label}
        </text>
      ) : null}
    </g>
  )
}

export interface SequentialControlsConfig {
  step: number
  totalSteps: number
  onPrev: () => void
  onNext: () => void
  onToggleAll: () => void
  onReplay: () => void
}

export interface ChalkboardEngineProps {
  mode: 'sequential' | 'sandbox'
  triggerKey?: string | number
  topSlot?: ReactNode
  bottomSlot?: ReactNode
  insight?: ReactNode
  sequential?: SequentialControlsConfig
  children: (helpers: { filterId: string; filterUrl: string }) => ReactNode
}

export function ChalkboardEngine({
  mode,
  triggerKey = 0,
  topSlot,
  bottomSlot,
  insight,
  sequential,
  children,
}: ChalkboardEngineProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `bs-chalk-${uid}`
  const filterUrl = `url(#${filterId})`

  const isAllOpen = sequential ? sequential.step >= sequential.totalSteps : false

  return (
    <div className="space-y-3">
      {topSlot ? <div>{topSlot}</div> : null}

      {/* Kanvas Papan Tulis Gelap Matte (DIKUNCI) */}
      <ChalkboardSurface
        isDark={true}
        triggerKey={triggerKey}
        className="rounded-2xl border border-[#242731] bg-[#0c0d10] p-3 sm:p-4"
      >
        {/* Definisi filter kapur bersama jika widget memerlukan referensi SVG terpisah */}
        <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
          <ChalkSvgFilterDefs id={filterId} />
        </svg>

        <div className={mode === 'sandbox' ? 'touch-none select-none' : 'select-none'}>
          {children({ filterId, filterUrl })}
        </div>
      </ChalkboardSurface>

      {/* Bar Kontrol Pemutar Seragam khusus Mode Diagram Sekuensial */}
      {mode === 'sequential' && sequential ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#242731] bg-[#13151b] px-3 py-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                chalkSfx.chalkStroke({ fromGesture: true })
                sequential.onPrev()
              }}
              disabled={sequential.step <= 1}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#2a2e3a] bg-[#181b23] px-3 text-xs font-semibold text-[#f4f3ef] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mundur</span>
            </button>

            <span className="px-2 font-hud text-xs font-semibold text-[#9ea2b0] tabular-nums">
              Langkah ({sequential.step}/{sequential.totalSteps})
            </span>

            <button
              type="button"
              onClick={() => {
                chalkSfx.chalkStroke({ fromGesture: true })
                sequential.onNext()
              }}
              disabled={sequential.step >= sequential.totalSteps}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#f4f3ef] px-3 text-xs font-bold text-[#101115] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <span>Lanjut</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                chalkSfx.chalkStroke({ fromGesture: true })
                sequential.onToggleAll()
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#2a2e3a] px-2.5 text-xs font-medium text-[#d8dae2] transition-colors hover:border-[#4b5163] hover:text-white cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAllOpen ? 'Tutup Semua' : 'Buka Semua'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                chalkSfx.chalkStroke({ fromGesture: true })
                sequential.onReplay()
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#2a2e3a] px-2.5 text-xs font-medium text-[#d8dae2] transition-colors hover:border-[#4b5163] hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Putar Ulang</span>
            </button>
          </div>
        </div>
      ) : null}

      {bottomSlot ? <div>{bottomSlot}</div> : null}

      {/* Maksimal 1 kalimat insight ringkas di bawah kanvas */}
      {insight ? (
        <p className="px-1 text-xs leading-relaxed text-[#9ea2b0] sm:text-sm">
          {typeof insight === 'string' ? <MathText text={insight} /> : insight}
        </p>
      ) : null}
    </div>
  )
}
