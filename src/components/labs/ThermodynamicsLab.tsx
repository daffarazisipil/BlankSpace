import { Flame } from 'lucide-react'
import { useState } from 'react'

export interface ThermodynamicsLabProps {
  isDark: boolean
}

type ThermoProcess = 'isobarik' | 'isotermal' | 'isokhorik'

export function ThermodynamicsLab({ isDark }: ThermodynamicsLabProps) {
  const [process, setProcess] = useState<ThermoProcess>('isobarik')
  const [heatQ, setHeatQ] = useState(500) // Joules (0..800)

  // Compute ΔU and W strictly satisfying Q = ΔU + W
  let deltaU: number
  let workW: number
  if (process === 'isotermal') {
    deltaU = 0
    workW = heatQ
  } else if (process === 'isokhorik') {
    deltaU = heatQ
    workW = 0
  } else {
    // Monoatomic gas isobaric: W = (2/5) Q, ΔU = (3/5) Q
    workW = Math.round(heatQ * 0.4)
    deltaU = heatQ - workW
  }

  // Piston elevation visual (moves higher when W > 0)
  const expansionRatio = workW / 800
  const pistonY = 108 - expansionRatio * 58

  const boxCls = isDark
    ? 'rounded-xl border border-white/12 bg-[#101116]'
    : 'rounded-xl border border-slate-200 bg-slate-50'
  const mutedCls = isDark ? 'text-white/60' : 'text-slate-600'

  const processNote =
    process === 'isokhorik'
      ? 'Piston dikunci (ΔV = 0). Tidak ada usaha luar (W = 0 J), sehingga 100% kalor menaikkan energi dalam & suhu gas (ΔU = Q).'
      : process === 'isotermal'
        ? 'Suhu dijaga konstan (ΔT = 0 → ΔU = 0 J). Seluruh energi kalor langsung mendorong piston menjadi usaha luar (W = Q).'
        : 'Tekanan tetap (Isobarik). Sebagian kalor menaikkan energi dalam gas (60%) dan sisanya mendorong piston mengembang (40%).'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih proses termodinamika">
        {(
          [
            { id: 'isobarik', label: 'Isobarik (P Tetap)' },
            { id: 'isotermal', label: 'Isotermal (T Tetap)' },
            { id: 'isokhorik', label: 'Isokhorik (V Dikunci)' },
          ] as const
        ).map((item) => {
          const active = process === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setProcess(item.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? isDark
                    ? 'border-white bg-white text-[#0b0b0c]'
                    : 'border-slate-950 bg-slate-950 text-white'
                  : isDark
                    ? 'border-white/15 bg-[#14151a] text-white/75 hover:bg-white/10'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Cylinder + Energy Bars */}
        <div className={`${boxCls} p-4 lg:col-span-6`}>
          <p className="mb-2 font-hud text-[11px] font-bold uppercase tracking-wider">
            Silinder Gas Ideal ({process})
          </p>
          <svg
            viewBox="0 0 320 205"
            className="h-auto w-full"
            role="img"
            aria-label="Simulasi silinder piston Hukum I Termodinamika"
          >
            {/* Cylinder Body */}
            <rect
              x="80"
              y="32"
              width="160"
              height="136"
              rx="6"
              fill={isDark ? '#181a22' : '#ffffff'}
              stroke={isDark ? 'rgba(255,255,255,0.3)' : '#64748b'}
              strokeWidth="2.2"
            />
            {/* Heated Gas Volume */}
            <rect
              x="82"
              y={pistonY + 12}
              width="156"
              height={Math.max(10, 166 - (pistonY + 12))}
              fill={deltaU > 250 ? '#f97316' : '#3b82f6'}
              opacity={0.18 + (heatQ / 800) * 0.32}
            />
            {/* Piston & Rod */}
            <rect x="152" y="8" width="16" height={pistonY} fill={isDark ? '#94a3b8' : '#475569'} />
            <rect
              x="82"
              y={pistonY}
              width="156"
              height="12"
              rx="2"
              fill={isDark ? '#e2e8f0' : '#1e293b'}
            />
            {/* Lock pins when isochoric */}
            {process === 'isokhorik' ? (
              <>
                <rect x="64" y={pistonY + 2} width="18" height="8" rx="2" fill="#ef4444" />
                <rect x="238" y={pistonY + 2} width="18" height="8" rx="2" fill="#ef4444" />
              </>
            ) : null}

            {/* Flame burner */}
            <ellipse
              cx="160"
              cy="184"
              rx={16 + (heatQ / 800) * 34}
              ry={6 + (heatQ / 800) * 6}
              fill="#f97316"
              opacity={heatQ === 0 ? 0.1 : 0.75}
            />
            <text
              x="160"
              y="200"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={isDark ? '#f2f1ee' : '#334155'}
            >
              Kalor Masuk Q = {heatQ} J
            </text>
          </svg>
        </div>

        {/* Heat Control & Live Conservation Ledger */}
        <div className={`${boxCls} flex flex-col justify-between gap-4 p-4 lg:col-span-6`}>
          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <label htmlFor="slider-heat-q" className="inline-flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                <span>Suntikkan Kalor (Q)</span>
              </label>
              <span className="font-hud font-bold text-orange-500">{heatQ} Joule</span>
            </div>
            <input
              id="slider-heat-q"
              type="range"
              min="0"
              max="800"
              step="50"
              value={heatQ}
              onChange={(e) => setHeatQ(Number(e.target.value))}
              className="mt-2 w-full accent-orange-500 cursor-pointer"
            />

            {/* Energy Balance Bars */}
            <div className="mt-5 space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold">
                  <span>Perubahan Energi Dalam (ΔU)</span>
                  <span className="font-hud text-amber-500">{deltaU} J</span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full bg-amber-500 transition-all duration-200"
                    style={{ width: `${(deltaU / 800) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold">
                  <span>Usaha Luar Piston (W)</span>
                  <span className="font-hud text-blue-500">{workW} J</span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full bg-blue-500 transition-all duration-200"
                    style={{ width: `${(workW / 800) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            className={`rounded-lg border p-3.5 text-xs ${
              isDark ? 'border-white/12 bg-white/[0.03]' : 'border-slate-200 bg-white'
            }`}
          >
            <p className="font-hud text-xs font-bold">
              Hukum Kekekalan: {heatQ} J (Q) = {deltaU} J (ΔU) + {workW} J (W)
            </p>
            <p className={`mt-1.5 leading-relaxed ${mutedCls}`}>{processNote}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
