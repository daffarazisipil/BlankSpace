import { CheckCircle2, XCircle } from 'lucide-react'
import type { CommonPitfallItem } from '../../types/domain'

export interface VectorPitfallDiagramsProps {
  isDark: boolean
  pitfalls: CommonPitfallItem[]
}

export function VectorPitfallDiagrams({ isDark, pitfalls }: VectorPitfallDiagramsProps) {
  const boardBg = isDark ? '#101218' : '#faf6ec'
  const gridStroke = isDark ? 'rgba(255,255,255,0.08)' : '#e6decb'
  const inkColor = isDark ? '#f4f4f0' : '#18181b'
  const redInk = isDark ? '#f87171' : '#dc2626'
  const greenInk = isDark ? '#34d399' : '#059669'
  const mutedCls = isDark ? 'text-white/65' : 'text-slate-600'

  const renderMiniGrid = () => (
    <g>
      {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216].map((x) => (
        <line key={`x-${x}`} x1={x} y1={0} x2={x} y2={120} stroke={gridStroke} strokeWidth={1} />
      ))}
      {[0, 24, 48, 72, 96, 120].map((y) => (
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
            {/* WRONG side */}
            <div
              className={`rounded-xl border p-3.5 ${
                isDark
                  ? 'border-rose-400/35 bg-rose-500/10'
                  : 'border-rose-200 bg-rose-50/70'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-500">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Yang Sering Keliru</span>
              </div>

              {idx === 0 ? (
                <svg
                  viewBox="0 0 216 120"
                  className="mt-2.5 h-auto w-full rounded-md"
                  style={{ backgroundColor: boardBg }}
                  role="img"
                  aria-label="Contoh keliru metode jajar genjang dengan ujung ketemu pangkal"
                >
                  {renderMiniGrid()}
                  {/* Wrong: tail-to-tip instead of tail-to-tail when claiming parallelogram */}
                  <line x1={24} y1={96} x2={96} y2={96} stroke={inkColor} strokeWidth={2.2} />
                  <path d="M 88 91 L 96 96 L 88 101" fill="none" stroke={inkColor} strokeWidth={2.2} />
                  <line x1={96} y1={96} x2={96} y2={24} stroke={inkColor} strokeWidth={2.2} />
                  <path d="M 91 32 L 96 24 L 101 32" fill="none" stroke={inkColor} strokeWidth={2.2} />
                  <circle cx={96} cy={96} r={9} fill="none" stroke={redInk} strokeWidth={1.8} strokeDasharray="3 2" />
                  <text x={58} y={112} fontSize={10.5} fontWeight="700" fill={inkColor}>a</text>
                  <text x={106} y={60} fontSize={10.5} fontWeight="700" fill={inkColor}>b</text>
                  <text x={110} y={100} fontSize={9.5} fontWeight="700" fill={redInk}>ujung–pangkal!</text>
                </svg>
              ) : (
                <svg
                  viewBox="0 0 216 120"
                  className="mt-2.5 h-auto w-full rounded-md"
                  style={{ backgroundColor: boardBg }}
                  role="img"
                  aria-label="Contoh keliru tanda minus lupa dibalik arah"
                >
                  {renderMiniGrid()}
                  <line x1={24} y1={72} x2={96} y2={72} stroke={inkColor} strokeWidth={2.2} />
                  <path d="M 88 67 L 96 72 L 88 77" fill="none" stroke={inkColor} strokeWidth={2.2} />
                  {/* Wrong: -b still drawn UP */}
                  <line x1={96} y1={72} x2={96} y2={24} stroke={redInk} strokeWidth={2.2} />
                  <path d="M 91 32 L 96 24 L 101 32" fill="none" stroke={redInk} strokeWidth={2.2} />
                  <text x={56} y={88} fontSize={10.5} fontWeight="700" fill={inkColor}>a</text>
                  <text x={105} y={48} fontSize={9.5} fontWeight="700" fill={redInk}>−b masih ke atas?</text>
                </svg>
              )}

              <p className={`mt-2 text-xs leading-relaxed ${mutedCls}`}>{item.wrongSummary}</p>
            </div>

            {/* RIGHT side */}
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

              {idx === 0 ? (
                <svg
                  viewBox="0 0 216 120"
                  className="mt-2.5 h-auto w-full rounded-md"
                  style={{ backgroundColor: boardBg }}
                  role="img"
                  aria-label="Contoh tepat metode jajar genjang dengan pangkal ketemu pangkal"
                >
                  {renderMiniGrid()}
                  {/* Right: tail-to-tail at (48,96) with equal 3x3 grid */}
                  <line x1={48} y1={96} x2={120} y2={96} stroke={inkColor} strokeWidth={2.2} />
                  <path d="M 112 91 L 120 96 L 112 101" fill="none" stroke={inkColor} strokeWidth={2.2} />
                  <line x1={48} y1={96} x2={48} y2={24} stroke={inkColor} strokeWidth={2.2} />
                  <path d="M 43 32 L 48 24 L 53 32" fill="none" stroke={inkColor} strokeWidth={2.2} />
                  {/* Dotted helpers */}
                  <line x1={120} y1={96} x2={120} y2={24} stroke={redInk} strokeWidth={1.6} strokeDasharray="4 3" />
                  <line x1={48} y1={24} x2={120} y2={24} stroke={redInk} strokeWidth={1.6} strokeDasharray="4 3" />
                  {/* Resultant */}
                  <line x1={48} y1={96} x2={120} y2={24} stroke={redInk} strokeWidth={2.4} />
                  <path d="M 111 26 L 120 24 L 118 33" fill="none" stroke={redInk} strokeWidth={2.4} />
                  <circle cx={48} cy={96} r={5} fill={greenInk} />
                  <text x={82} y={112} fontSize={10.5} fontWeight="700" fill={inkColor}>a</text>
                  <text x={32} y={62} fontSize={10.5} fontWeight="700" fill={inkColor}>b</text>
                  <text x={128} y={62} fontSize={9.5} fontWeight="700" fill={greenInk}>pangkal–pangkal</text>
                </svg>
              ) : (
                <svg
                  viewBox="0 0 216 120"
                  className="mt-2.5 h-auto w-full rounded-md"
                  style={{ backgroundColor: boardBg }}
                  role="img"
                  aria-label="Contoh tepat tanda minus membalik arah b ke bawah"
                >
                  {renderMiniGrid()}
                  <line x1={24} y1={48} x2={96} y2={48} stroke={inkColor} strokeWidth={2.2} />
                  <path d="M 88 43 L 96 48 L 88 53" fill="none" stroke={inkColor} strokeWidth={2.2} />
                  {/* Right: -b flipped DOWN */}
                  <line x1={96} y1={48} x2={96} y2={96} stroke={inkColor} strokeWidth={2.2} />
                  <path d="M 91 88 L 96 96 L 101 88" fill="none" stroke={inkColor} strokeWidth={2.2} />
                  {/* Resultant */}
                  <line x1={24} y1={48} x2={96} y2={96} stroke={redInk} strokeWidth={2.4} />
                  <path d="M 87 95 L 96 96 L 93 87" fill="none" stroke={redInk} strokeWidth={2.4} />
                  <text x={56} y={38} fontSize={10.5} fontWeight="700" fill={inkColor}>a</text>
                  <text x={105} y={76} fontSize={9.5} fontWeight="700" fill={greenInk}>−b ke bawah ✓</text>
                </svg>
              )}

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
