import { CheckCircle2, XCircle } from 'lucide-react'
import type { CommonPitfallItem } from '../../types/domain'
import { MathText } from '../ui/MathRoot'
import { SvgRadical } from '../ui/SvgRadical'

export interface VectorResultantPitfallsProps {
  isDark: boolean
  pitfalls: CommonPitfallItem[]
}

export function VectorResultantPitfalls({ isDark, pitfalls }: VectorResultantPitfallsProps) {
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
                    <text x={108} y={34} textAnchor="middle" fontSize={11} fontWeight="700" fill={inkColor}>
                      (OA + AC)²
                    </text>
                    <text x={108} y={56} textAnchor="middle" fontSize={11.5} fontWeight="700" fill={redInk}>
                      = OA² + AC²   ✗
                    </text>
                    <text x={108} y={80} textAnchor="middle" fontSize={9.5} fontWeight="700" fill={redInk}>
                      Suku 2·OA·AC hilang!
                    </text>
                  </g>
                ) : (
                  <g>
                    <text x={108} y={32} textAnchor="middle" fontSize={10.5} fontWeight="700" fill={inkColor}>
                      Resultan a + b (sudut apit θ):
                    </text>
                    <text x={12} y={58} fontSize={10.5} fontWeight="700" fill={redInk}>
                      R =
                    </text>
                    <SvgRadical x={33} topY={44} bottomY={60} roofWidth={142} color={redInk} strokeWidth={1.45}>
                      <text x={115} y={58} textAnchor="middle" fontSize={10.5} fontWeight="700" fill={redInk}>
                        a² + b² − 2ab cos θ
                      </text>
                    </SvgRadical>
                    <text x={193} y={58} fontSize={10.5} fontWeight="700" fill={redInk}>
                      ✗
                    </text>
                    <text x={108} y={80} textAnchor="middle" fontSize={9.5} fontWeight="700" fill={redInk}>
                      Tertukar tanda minus aturan kosinus!
                    </text>
                  </g>
                )}
              </svg>

              <p className={`mt-2 text-xs leading-relaxed ${mutedCls}`}>
                <MathText text={item.wrongSummary} />
              </p>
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
                    <text x={108} y={32} textAnchor="middle" fontSize={11} fontWeight="700" fill={inkColor}>
                      (OA + AC)²
                    </text>
                    <text x={108} y={55} textAnchor="middle" fontSize={11} fontWeight="700" fill={greenInk}>
                      = OA² + 2·OA·AC + AC² ✓
                    </text>
                    <text x={108} y={80} textAnchor="middle" fontSize={9.5} fontWeight="700" fill={greenInk}>
                      Melahirkan suku +2ab cos θ!
                    </text>
                  </g>
                ) : (
                  <g>
                    <text x={108} y={32} textAnchor="middle" fontSize={10.5} fontWeight="700" fill={inkColor}>
                      Penjumlahan (pangkal–pangkal θ):
                    </text>
                    <text x={12} y={58} fontSize={10.5} fontWeight="700" fill={greenInk}>
                      R =
                    </text>
                    <SvgRadical x={33} topY={44} bottomY={60} roofWidth={142} color={greenInk} strokeWidth={1.45}>
                      <text x={115} y={58} textAnchor="middle" fontSize={10.5} fontWeight="700" fill={greenInk}>
                        a² + b² + 2ab cos θ
                      </text>
                    </SvgRadical>
                    <text x={193} y={58} fontSize={10.5} fontWeight="700" fill={greenInk}>
                      ✓
                    </text>
                    <text x={14} y={82} fontSize={9.5} fontWeight="700" fill={greenInk}>
                      Di 90°: cos 90° = 0 ⇒
                    </text>
                    <SvgRadical x={135} topY={69} bottomY={84} roofWidth={54} color={greenInk} strokeWidth={1.35}>
                      <text x={173} y={82} textAnchor="middle" fontSize={9.5} fontWeight="700" fill={greenInk}>
                        a² + b²
                      </text>
                    </SvgRadical>
                  </g>
                )}
              </svg>

              <p className={`mt-2 text-xs leading-relaxed ${mutedCls}`}>
                <MathText text={item.rightSummary} />
              </p>
            </div>
          </div>

          <p className={`mt-3 text-xs font-medium ${mutedCls}`}>
            <strong>Tips Mentor:</strong> <MathText text={item.mentorTip} />
          </p>
        </div>
      ))}
    </div>
  )
}
