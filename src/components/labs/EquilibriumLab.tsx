import { Flame, Gauge, Plus, RotateCcw } from 'lucide-react'
import { useState } from 'react'

export interface EquilibriumLabProps {
  isDark: boolean
}

export function EquilibriumLab({ isDark }: EquilibriumLabProps) {
  const [pressureLevel, setPressureLevel] = useState(50) // 10..100 (higher = smaller volume -> shifts right to 2NH3)
  const [temperatureLevel, setTemperatureLevel] = useState(50) // 10..100 (higher = exothermic shifts left)
  const [reactantBoost, setReactantBoost] = useState(0) // -20..+30 (higher = shifts right)

  // Compute equilibrium product percentage (NH3) cleanly in [15%, 88%]
  const rawProductPct =
    50 +
    (pressureLevel - 50) * 0.42 -
    (temperatureLevel - 50) * 0.48 +
    reactantBoost * 0.65
  const productPct = Math.max(15, Math.min(88, Math.round(rawProductPct)))
  const reactantPct = 100 - productPct

  const shiftDirection: 'kanan' | 'kiri' | 'setimbang' =
    productPct >= 56 ? 'kanan' : productPct <= 44 ? 'kiri' : 'setimbang'

  // Piston top Y inside 380x210 reactor SVG: higher pressure -> piston moves lower
  const pistonY = 30 + ((pressureLevel - 10) / 90) * 68

  // Deterministic molecule coordinates scaled inside chamber [pistonY + 18 .. 190]
  const totalParticles = 14
  const nh3Count = Math.max(2, Math.min(12, Math.round((productPct / 100) * totalParticles)))
  const reactantCount = totalParticles - nh3Count

  const chamberTop = pistonY + 20
  const chamberHeight = Math.max(55, 192 - chamberTop)

  const particles = Array.from({ length: totalParticles }, (_, idx) => {
    const isProduct = idx < nh3Count
    const col = idx % 5
    const row = Math.floor(idx / 5)
    const cx = 62 + col * 64 + ((idx * 17) % 18) - 9
    const cy = chamberTop + ((row + 0.5) / 3) * chamberHeight + ((idx * 11) % 10) - 5
    return {
      id: idx,
      isProduct,
      cx,
      cy: Math.min(186, Math.max(chamberTop + 10, cy)),
    }
  })

  const boxCls = isDark
    ? 'rounded-xl border border-white/12 bg-[#101116]'
    : 'rounded-xl border border-slate-200 bg-slate-50'
  const mutedCls = isDark ? 'text-white/60' : 'text-slate-600'

  const getObservationText = () => {
    if (shiftDirection === 'kanan') {
      return `Kesetimbangan bergeser ke KANAN (Produk NH₃ meningkat menjadi ${productPct}%). Sistem mengurangi gangguan dengan bergerak ke arah pembentukan 2 mol gas amonia.`
    }
    if (shiftDirection === 'kiri') {
      return `Kesetimbangan bergeser ke KIRI (Reaktan N₂/H₂ mendominasi ${reactantPct}%). Suhu tinggi atau tekanan rendah mendorong amonia terurai kembali menjadi 4 mol gas pereaksi.`
    }
    return 'Sistem berada pada kondisi setimbang netral. Laju reaksi maju sama dengan laju reaksi balik.'
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Live Interactive Chemical Reactor */}
        <div className={`${boxCls} p-4 lg:col-span-7`}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-hud font-bold">N₂(g) + 3H₂(g) ⇌ 2NH₃(g) + Kalor</span>
            <span
              className={`rounded px-2 py-0.5 font-hud text-[10px] font-bold uppercase ${
                shiftDirection === 'kanan'
                  ? 'bg-emerald-500/20 text-emerald-500'
                  : shiftDirection === 'kiri'
                    ? 'bg-amber-500/20 text-amber-500'
                    : isDark
                      ? 'bg-white/10 text-white/75'
                      : 'bg-slate-200 text-slate-700'
              }`}
            >
              Arah: {shiftDirection === 'kanan' ? 'Geser Kanan →' : shiftDirection === 'kiri' ? '← Geser Kiri' : 'Setimbang ⇌'}
            </span>
          </div>

          <svg
            viewBox="0 0 380 215"
            className="h-auto w-full"
            role="img"
            aria-label="Simulasi reaktor kesetimbangan kimia dengan piston tekanan dan molekul gas"
          >
            {/* Heat glow under reactor */}
            <rect
              x="36"
              y="196"
              width="308"
              height="12"
              rx="6"
              fill={temperatureLevel > 60 ? '#ef4444' : temperatureLevel < 40 ? '#38bdf8' : '#64748b'}
              opacity={0.25 + (temperatureLevel / 100) * 0.55}
            />

            {/* Cylinder Walls */}
            <rect
              x="34"
              y="26"
              width="312"
              height="172"
              rx="8"
              fill={isDark ? '#181a22' : '#ffffff'}
              stroke={isDark ? 'rgba(255,255,255,0.28)' : '#94a3b8'}
              strokeWidth="2"
            />

            {/* Piston Handle & Plate */}
            <rect
              x="181"
              y="4"
              width="18"
              height={pistonY}
              fill={isDark ? '#64748b' : '#475569'}
            />
            <rect
              x="36"
              y={pistonY}
              width="308"
              height="14"
              rx="3"
              fill={isDark ? '#94a3b8' : '#334155'}
            />

            {/* Gas Molecules */}
            {particles.map((p) => (
              <g key={p.id}>
                <circle
                  cx={p.cx}
                  cy={p.cy}
                  r={p.isProduct ? 10 : 7.5}
                  fill={p.isProduct ? '#10b981' : '#3b82f6'}
                  opacity="0.9"
                />
                <text
                  x={p.cx}
                  y={p.cy + 3}
                  textAnchor="middle"
                  fontSize="7.5"
                  fontWeight="700"
                  fill="#ffffff"
                >
                  {p.isProduct ? 'NH₃' : 'N₂'}
                </text>
              </g>
            ))}
          </svg>

          {/* Ratio Bar */}
          <div className="mt-3">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-blue-500">Reaktan N₂/H₂ ({reactantCount} partikel · {reactantPct}%)</span>
              <span className="text-emerald-500">Produk NH₃ ({nh3Count} partikel · {productPct}%)</span>
            </div>
            <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div
                className="bg-blue-500 transition-all duration-300"
                style={{ width: `${reactantPct}%` }}
              />
              <div
                className="bg-emerald-500 transition-all duration-300"
                style={{ width: `${productPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Scientist Controls */}
        <div className={`${boxCls} flex flex-col justify-between gap-4 p-4 lg:col-span-5`}>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor="slider-pressure" className="inline-flex items-center gap-1.5">
                  <Gauge className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />
                  <span>Tekanan Piston (Perkecil Volume)</span>
                </label>
                <span className="font-hud">{pressureLevel} atm</span>
              </div>
              <input
                id="slider-pressure"
                type="range"
                min="10"
                max="100"
                value={pressureLevel}
                onChange={(e) => setPressureLevel(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor="slider-temp" className="inline-flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                  <span>Suhu Reaktor (Eksoterm)</span>
                </label>
                <span className="font-hud">{200 + temperatureLevel * 4}°C</span>
              </div>
              <input
                id="slider-temp"
                type="range"
                min="10"
                max="100"
                value={temperatureLevel}
                onChange={(e) => setTemperatureLevel(Number(e.target.value))}
                className="mt-2 w-full accent-rose-500 cursor-pointer"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setReactantBoost((v) => Math.min(30, v + 15))}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  isDark
                    ? 'bg-white text-[#0b0b0c] hover:opacity-90'
                    : 'bg-slate-950 text-white hover:bg-slate-800'
                }`}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Suntik Pereaksi N₂</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPressureLevel(50)
                  setTemperatureLevel(50)
                  setReactantBoost(0)
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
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

          <div
            className={`rounded-lg border p-3.5 text-xs leading-relaxed ${
              isDark
                ? 'border-white/12 bg-white/[0.03]'
                : 'border-slate-200 bg-white'
            }`}
          >
            <p className="font-hud text-[10px] font-bold uppercase tracking-wider opacity-65">
              Observasi Asas Le Chatelier
            </p>
            <p className={`mt-1.5 ${mutedCls}`}>{getObservationText()}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
