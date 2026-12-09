import { CheckCircle2, XCircle } from 'lucide-react'
import type { CommonPitfallItem } from '../../types/domain'

export interface UnitsPitfallDiagramsProps {
  isDark: boolean
  pitfalls: CommonPitfallItem[]
}

export function UnitsPitfallDiagrams({ isDark, pitfalls }: UnitsPitfallDiagramsProps) {
  const boardBg = isDark ? '#101218' : '#faf6ec'
  const gridStroke = isDark ? 'rgba(255,255,255,0.08)' : '#e6decb'
  const inkColor = isDark ? '#f4f4f0' : '#18181b'
  const redInk = isDark ? '#f87171' : '#dc2626'
  const greenInk = isDark ? '#34d399' : '#059669'
  const mutedCls = isDark ? 'text-white/65' : 'text-slate-600'

  const renderGrid = () => (
    <g>
      {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216].map((x) => (
        <line key={`x-${x}`} x1={x} y1={0} x2={x} y2={104} stroke={gridStroke} strokeWidth={1} />
      ))}
      {[0, 24, 48, 72, 96].map((y) => (
        <line key={`y-${y}`} x1={0} y1={y} x2={216} y2={y} stroke={gridStroke} strokeWidth={1} />
      ))}
    </g>
  )

  return (
    <div className="space-y-4">
      {pitfalls.map((item, idx) => (
        <div
          key={item.id}
          className={`rounded-xl border p-4 ${
            isDark ? 'border-white/12 bg-white/[0.02]' : 'border-slate-200 bg-slate-50/70'
          }`}
        >
          <p className="font-hud text-[10px] font-bold uppercase tracking-wider text-rose-500">
            Jebakan Umum #{idx + 1}
          </p>
          <h4 className="mt-1 text-sm font-bold">{item.title}</h4>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {/* WRONG */}
            <div
              className={`rounded-xl border p-3.5 ${
                isDark ? 'border-rose-400/35 bg-rose-500/10' : 'border-rose-200 bg-rose-50/70'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-500">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Yang Sering Keliru</span>
              </div>

              <svg
                viewBox="0 0 216 104"
                className="mt-2.5 h-auto w-full rounded-md"
                style={{ backgroundColor: boardBg }}
                role="img"
                aria-label={item.wrongSummary}
              >
                {renderGrid()}
                {idx === 0 ? (
                  <g>
                    <text x={108} y={32} textAnchor="middle" fontSize={10.5} fontWeight="700" fill={inkColor}>
                      Suhu ruang T = 27 °C
                    </text>
                    <text x={108} y={56} textAnchor="middle" fontSize={11} fontWeight="700" fill={redInk}>
                      Langsung pakai T = 27 ✗
                    </text>
                    <text x={108} y={80} textAnchor="middle" fontSize={9.5} fontWeight="700" fill={redInk}>
                      °C bukan satuan SI!
                    </text>
                  </g>
                ) : (
                  <g>
                    <text x={108} y={32} textAnchor="middle" fontSize={10.5} fontWeight="700" fill={inkColor}>
                      Menyamakan huruf besar &amp; kecil:
                    </text>
                    <text x={108} y={56} textAnchor="middle" fontSize={10.5} fontWeight="700" fill={redInk}>
                      v = V  |  t = T  |  ρ = d  ✗
                    </text>
                    <text x={108} y={80} textAnchor="middle" fontSize={9.5} fontWeight="700" fill={redInk}>
                      Kecepatan ketukar Volume!
                    </text>
                  </g>
                )}
              </svg>

              <p className={`mt-2 text-xs leading-relaxed ${mutedCls}`}>{item.wrongSummary}</p>
            </div>

            {/* RIGHT */}
            <div
              className={`rounded-xl border p-3.5 ${
                isDark
                  ? 'border-emerald-400/35 bg-emerald-500/10'
                  : 'border-emerald-200 bg-emerald-50/70'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Cara yang Tepat</span>
              </div>

              <svg
                viewBox="0 0 216 104"
                className="mt-2.5 h-auto w-full rounded-md"
                style={{ backgroundColor: boardBg }}
                role="img"
                aria-label={item.rightSummary}
              >
                {renderGrid()}
                {idx === 0 ? (
                  <g>
                    <text x={108} y={32} textAnchor="middle" fontSize={10.5} fontWeight="700" fill={inkColor}>
                      Ubah dulu ke Kelvin (SI):
                    </text>
                    <text x={108} y={56} textAnchor="middle" fontSize={11} fontWeight="700" fill={greenInk}>
                      T = 27 + 273 = 300 K ✓
                    </text>
                    <text x={108} y={80} textAnchor="middle" fontSize={9.5} fontWeight="700" fill={greenInk}>
                      Aman untuk Termodinamika!
                    </text>
                  </g>
                ) : (
                  <g>
                    <text x={108} y={30} textAnchor="middle" fontSize={10} fontWeight="700" fill={greenInk}>
                      v (velocity) ≠ V (Volume) ✓
                    </text>
                    <text x={108} y={54} textAnchor="middle" fontSize={10} fontWeight="700" fill={greenInk}>
                      t (time) ≠ T (Temperature) ✓
                    </text>
                    <text x={108} y={78} textAnchor="middle" fontSize={10} fontWeight="700" fill={greenInk}>
                      Massa jenis = ρ (rho) ✓
                    </text>
                  </g>
                )}
              </svg>

              <p className={`mt-2 text-xs leading-relaxed ${mutedCls}`}>{item.rightSummary}</p>
            </div>
          </div>

          <p className={`mt-3 text-xs font-medium ${mutedCls}`}>
            <strong>Tips Mentor:</strong> {item.mentorTip}
          </p>
        </div>
      ))}
    </div>
  )
}
