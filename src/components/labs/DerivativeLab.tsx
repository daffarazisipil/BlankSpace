import { RotateCcw, Sparkles } from 'lucide-react'
import { useState } from 'react'

export interface DerivativeLabProps {
  isDark: boolean
}

function f(x: number): number {
  return 0.5 * x * x
}

// Map math coordinates x in [0, 5.5], y in [0, 14] into SVG 420x260
function toSvgX(x: number): number {
  return 42 + (x / 5.5) * 356
}

function toSvgY(y: number): number {
  return 228 - (y / 14) * 200
}

const CURVE_PATH = (() => {
  const pts: string[] = []
  for (let i = 0; i <= 110; i++) {
    const x = (i / 110) * 5.2
    const y = f(x)
    pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`)
  }
  return pts.join(' ')
})()

export function DerivativeLab({ isDark }: DerivativeLabProps) {
  const [x0, setX0] = useState(2.0)
  const [dx, setDx] = useState(1.6)

  const x1 = x0 + dx
  const y0 = f(x0)
  const y1 = f(x1)
  const dy = y1 - y0
  const secantSlope = dy / dx
  const exactDerivative = x0 // since d/dx (0.5 x^2) = x
  const errorGap = Math.abs(secantSlope - exactDerivative)
  const isLimitReached = dx <= 0.08

  // Secant line endpoints extended across x in [0.1, 5.2]
  const secXStart = Math.max(0.1, x0 - 1.3)
  const secXEnd = Math.min(5.2, x1 + 0.9)
  const secYStart = y0 + secantSlope * (secXStart - x0)
  const secYEnd = y0 + secantSlope * (secXEnd - x0)

  // True tangent line endpoints around x0
  const tanXStart = Math.max(0.1, x0 - 1.4)
  const tanXEnd = Math.min(5.2, x0 + 1.6)
  const tanYStart = y0 + exactDerivative * (tanXStart - x0)
  const tanYEnd = y0 + exactDerivative * (tanXEnd - x0)

  const boxCls = isDark
    ? 'rounded-xl border border-white/12 bg-[#101116]'
    : 'rounded-xl border border-slate-200 bg-slate-50'
  const mutedCls = isDark ? 'text-white/60' : 'text-slate-600'
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'
  const axisColor = isDark ? 'rgba(255,255,255,0.35)' : 'rgba(15,23,42,0.35)'

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Live Interactive SVG Graph */}
        <div className={`${boxCls} p-3 sm:p-4 lg:col-span-7`}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-hud font-bold uppercase tracking-wider">
              Kurva: f(x) = 0,5x²
            </span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-amber-500" />
                <span className={mutedCls}>Garis Sekan</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-blue-500" />
                <span className={mutedCls}>Garis Singgung Sejati</span>
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 420 260"
            className="h-auto w-full"
            role="img"
            aria-label="Grafik interaktif garis sekan mendekati garis singgung pada kurva f(x) = 0.5 x kuadrat"
          >
            {/* Grid */}
            {[1, 2, 3, 4, 5].map((gx) => (
              <g key={`gx-${gx}`}>
                <line
                  x1={toSvgX(gx)}
                  y1={24}
                  x2={toSvgX(gx)}
                  y2={228}
                  stroke={gridColor}
                  strokeWidth="1"
                />
                <text
                  x={toSvgX(gx)}
                  y={244}
                  textAnchor="middle"
                  fontSize="10"
                  fill={axisColor}
                >
                  {gx}
                </text>
              </g>
            ))}
            {[2, 4, 6, 8, 10, 12].map((gy) => (
              <g key={`gy-${gy}`}>
                <line
                  x1={42}
                  y1={toSvgY(gy)}
                  x2={398}
                  y2={toSvgY(gy)}
                  stroke={gridColor}
                  strokeWidth="1"
                />
                <text
                  x={32}
                  y={toSvgY(gy) + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill={axisColor}
                >
                  {gy}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line x1={42} y1={228} x2={402} y2={228} stroke={axisColor} strokeWidth="1.4" />
            <line x1={42} y1={228} x2={42} y2={20} stroke={axisColor} strokeWidth="1.4" />
            <text x={406} y={231} fontSize="11" fontWeight="700" fill={axisColor}>
              x
            </text>
            <text x={36} y={16} fontSize="11" fontWeight="700" fill={axisColor}>
              y
            </text>

            {/* Δx & Δy Right Triangle */}
            <polygon
              points={`${toSvgX(x0)},${toSvgY(y0)} ${toSvgX(x1)},${toSvgY(y0)} ${toSvgX(x1)},${toSvgY(y1)}`}
              fill={isDark ? 'rgba(245, 158, 11, 0.16)' : 'rgba(245, 158, 11, 0.14)'}
              stroke="rgba(245, 158, 11, 0.7)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Parabola Curve */}
            <path
              d={CURVE_PATH}
              fill="none"
              stroke={isDark ? '#f2f1ee' : '#0f172a'}
              strokeWidth="2.4"
            />

            {/* True Tangent Line */}
            <line
              x1={toSvgX(tanXStart)}
              y1={toSvgY(tanYStart)}
              x2={toSvgX(tanXEnd)}
              y2={toSvgY(tanYEnd)}
              stroke="#3b82f6"
              strokeWidth="2"
              opacity={isLimitReached ? '1' : '0.45'}
            />

            {/* Secant Line */}
            <line
              x1={toSvgX(secXStart)}
              y1={toSvgY(secYStart)}
              x2={toSvgX(secXEnd)}
              y2={toSvgY(secYEnd)}
              stroke="#f59e0b"
              strokeWidth="2.2"
              strokeDasharray={isLimitReached ? 'none' : '6 3'}
            />

            {/* Point P(x0, y0) */}
            <circle
              cx={toSvgX(x0)}
              cy={toSvgY(y0)}
              r="5.5"
              fill="#3b82f6"
              stroke="#ffffff"
              strokeWidth="1.8"
            />
            <text
              x={toSvgX(x0) - 8}
              y={toSvgY(y0) - 10}
              textAnchor="end"
              fontSize="10"
              fontWeight="700"
              fill="#3b82f6"
            >
              P({x0.toFixed(1)}, {y0.toFixed(2)})
            </text>

            {/* Point Q(x0 + dx, y1) */}
            <circle
              cx={toSvgX(x1)}
              cy={toSvgY(y1)}
              r="5"
              fill="#f59e0b"
              stroke="#ffffff"
              strokeWidth="1.6"
            />
            {dx > 0.25 ? (
              <text
                x={toSvgX(x1) + 8}
                y={toSvgY(y1) - 8}
                fontSize="10"
                fontWeight="700"
                fill="#f59e0b"
              >
                Q(x₀+Δx)
              </text>
            ) : null}
          </svg>
        </div>

        {/* Interactive Scientist Controls & Real-Time Measurements */}
        <div className={`${boxCls} flex flex-col justify-between gap-4 p-4 lg:col-span-5`}>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor="slider-x0">1. Titik Pengamatan (x₀)</label>
                <span className="font-hud text-blue-500">x₀ = {x0.toFixed(2)}</span>
              </div>
              <input
                id="slider-x0"
                type="range"
                min="0.5"
                max="3.2"
                step="0.1"
                value={x0}
                onChange={(e) => setX0(parseFloat(e.target.value))}
                className="mt-2 w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor="slider-dx">2. Perkecil Jarak Δx → 0</label>
                <span className="font-hud text-amber-500">Δx = {dx.toFixed(2)}</span>
              </div>
              <input
                id="slider-dx"
                type="range"
                min="0.01"
                max="2.0"
                step="0.01"
                value={dx}
                onChange={(e) => setDx(parseFloat(e.target.value))}
                className="mt-2 w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDx(0.01)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  isDark
                    ? 'bg-white text-[#0b0b0c] hover:opacity-90'
                    : 'bg-slate-950 text-white hover:bg-slate-800'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dekatkan Δx → 0,01</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setX0(2.0)
                  setDx(1.6)
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  isDark
                    ? 'border-white/20 text-white/80 hover:bg-white/10'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Live Readout Box */}
          <div
            className={`rounded-lg border p-3.5 text-xs ${
              isLimitReached
                ? isDark
                  ? 'border-emerald-400/40 bg-emerald-400/10'
                  : 'border-emerald-300 bg-emerald-50'
                : isDark
                  ? 'border-white/12 bg-white/[0.03]'
                  : 'border-slate-200 bg-white'
            }`}
          >
            <p className="font-hud text-[10px] font-bold uppercase tracking-wider opacity-70">
              Catatan Pengukuran Ilmuwan
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 font-hud">
              <div>
                <p className="text-[10px] opacity-65">Kemiringan Sekan (Δy/Δx)</p>
                <p className="text-base font-bold text-amber-500">
                  {secantSlope.toFixed(3)}
                </p>
              </div>
              <div>
                <p className="text-[10px] opacity-65">Turunan Sejati f&apos;(x₀)</p>
                <p className="text-base font-bold text-blue-500">
                  {exactDerivative.toFixed(3)}
                </p>
              </div>
            </div>
            <p className={`mt-2 leading-relaxed ${mutedCls}`}>
              {isLimitReached
                ? `Terbukti! Saat Δx = ${dx.toFixed(2)}, garis sekan menyatu dengan garis singgung (selisih hanya ${errorGap.toFixed(3)}). Kamu baru saja menemukan makna turunan!`
                : `Selisih dengan garis singgung sejati masih ${errorGap.toFixed(3)}. Geser Δx lebih dekat ke nol untuk melihat limitnya!`}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
