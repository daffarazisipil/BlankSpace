import { Compass, Ruler, Triangle } from 'lucide-react'
import { useState } from 'react'

export interface VectorTriangleAnatomyBoardProps {
  isDark: boolean
}

type TrianglePart = 'angle' | 'adjacent' | 'opposite'

const CELL = 28

function drawArrowHead(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  strokeWidth = 2.4
) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const size = 9
  const spread = Math.PI / 6.5
  const lx = x2 - size * Math.cos(angle - spread)
  const ly = y2 - size * Math.sin(angle - spread)
  const rx = x2 - size * Math.cos(angle + spread)
  const ry = y2 - size * Math.sin(angle + spread)
  return (
    <path
      d={`M ${lx.toFixed(1)} ${ly.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${rx.toFixed(1)} ${ry.toFixed(1)}`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

export function VectorTriangleAnatomyBoard({ isDark }: VectorTriangleAnatomyBoardProps) {
  const [activePart, setActivePart] = useState<TrianglePart>('angle')
  const [thetaDeg, setThetaDeg] = useState<number>(60)

  const boardBg = isDark ? '#101218' : '#faf6ec'
  const gridStroke = isDark ? 'rgba(255,255,255,0.08)' : '#e6decb'
  const inkColor = isDark ? '#f4f4f0' : '#18181b'
  const blueInk = isDark ? '#60a5fa' : '#1d4ed8'
  const redInk = isDark ? '#f87171' : '#dc2626'
  const emeraldInk = isDark ? '#34d399' : '#059669'
  const yellowBg = isDark ? 'rgba(250, 204, 21, 0.24)' : '#fef08a'
  const yellowText = isDark ? '#fef08a' : '#18181b'
  const subtleBoxCls = isDark
    ? 'rounded-xl border border-white/12 bg-white/[0.03]'
    : 'rounded-xl border border-slate-200 bg-slate-50'
  const mutedCls = isDark ? 'text-white/65' : 'text-slate-600'

  // Geometry inside 448x252 SVG (16x9 cells)
  const rad = (thetaDeg * Math.PI) / 180
  const Ox = 2 * CELL
  const Oy = 7 * CELL
  const lenA = 5 * CELL
  const lenB = 4 * CELL

  const Ax = Ox + lenA
  const Ay = Oy
  const bTopX = Ox + lenB * Math.cos(rad)
  const bTopY = Oy - lenB * Math.sin(rad)
  const Bx = Ax + lenB * Math.cos(rad)
  const By = Ay - lenB * Math.sin(rad)
  const Cx = Bx
  const Cy = Ay

  const arcR = 26
  const arcOEndX = Ox + arcR * Math.cos(rad)
  const arcOEndY = Oy - arcR * Math.sin(rad)
  const arcAEndX = Ax + arcR * Math.cos(rad)
  const arcAEndY = Ay - arcR * Math.sin(rad)

  const cosVal = Math.cos(rad)
  const sinVal = Math.sin(rad)

  const partCopy: Record<
    TrianglePart,
    { badge: string; title: string; formula: string; explanation: string }
  > = {
    angle: {
      badge: 'Kunci Geometri',
      title: 'Sudut Sehadap θ di Titik A',
      formula: '∠BOA = ∠BAC = θ',
      explanation:
        'Karena sisi AB ditarik sejajar dengan vektor b, sudut yang terbentuk di luar jajar genjang (di titik A) sama persis (sehadap) dengan sudut apit θ di pangkal O! Inilah jembatan yang memungkinkan kita memakai sin θ dan cos θ pada segitiga siku-siku kecil △ACB.',
    },
    adjacent: {
      badge: 'Modal 1 · Sisi Samping',
      title: 'Tambahan Alas AC = AB · cos θ',
      formula: 'cos θ = Sa / Mi = AC / AB  ⇒  AC = b · cos θ',
      explanation:
        'Untuk memakai Pythagoras di segitiga besar △OCB, kita butuh panjang alas penuh OC = OA + AC. Potongan tambahan AC adalah sisi samping segitiga kecil △ACB, sehingga AC = AB cos θ = b cos θ.',
    },
    opposite: {
      badge: 'Modal 2 · Sisi Depan',
      title: 'Tinggi Segitiga BC = AB · sin θ',
      formula: 'sin θ = De / Mi = BC / AB  ⇒  BC = b · sin θ',
      explanation:
        'Tinggi tegak lurus segitiga besar △OCB adalah garis putus-putus BC. Pada segitiga siku-siku kecil △ACB, BC tepat berada di depan sudut θ, sehingga BC = AB sin θ = b sin θ.',
    },
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Square Grid Board */}
        <div
          className={`min-w-0 rounded-2xl border p-4 sm:p-5 xl:col-span-7 ${
            isDark ? 'border-white/15 bg-[#101218]' : 'border-[#dfd5be] bg-[#faf6ec]'
          }`}
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span
              className="font-bold underline decoration-2 underline-offset-4"
              style={{ color: blueInk }}
            >
              Bedah Segitiga Bantu O–A–B–C
            </span>
            <span
              className="rounded px-2 py-0.5 font-semibold"
              style={{ backgroundColor: yellowBg, color: yellowText }}
            >
              θ = {thetaDeg}° · cos θ = {cosVal.toFixed(2)} · sin θ = {sinVal.toFixed(2)}
            </span>
          </div>

          <svg
            viewBox="0 0 448 252"
            className="h-auto w-full rounded-lg"
            style={{ backgroundColor: boardBg }}
            role="img"
            aria-label="Diagram bedah segitiga siku-siku bantu O A B C pada jajar genjang vektor"
          >
            {/* Grid */}
            {Array.from({ length: 17 }).map((_, i) => (
              <line
                key={`gx-${i}`}
                x1={i * CELL}
                y1={0}
                x2={i * CELL}
                y2={252}
                stroke={gridStroke}
                strokeWidth={1}
              />
            ))}
            {Array.from({ length: 10 }).map((_, j) => (
              <line
                key={`gy-${j}`}
                x1={0}
                y1={j * CELL}
                x2={448}
                y2={j * CELL}
                stroke={gridStroke}
                strokeWidth={1}
              />
            ))}

            {/* Highlight fill for small right triangle △ACB */}
            <polygon
              points={`${Ax},${Ay} ${Cx},${Cy} ${Bx},${By}`}
              fill={isDark ? 'rgba(96, 165, 250, 0.12)' : 'rgba(37, 99, 235, 0.08)'}
            />

            {/* Right-angle marker at C */}
            <path
              d={`M ${(Cx - 12).toFixed(1)} ${Cy} L ${(Cx - 12).toFixed(1)} ${(Cy - 12).toFixed(1)} L ${Cx.toFixed(1)} ${(Cy - 12).toFixed(1)}`}
              fill="none"
              stroke={inkColor}
              strokeWidth={1.5}
              opacity={0.7}
            />

            {/* Top parallel side of parallelogram (dashed blue) */}
            <line
              x1={bTopX}
              y1={bTopY}
              x2={Bx}
              y2={By}
              stroke={blueInk}
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
            {/* Right parallel side AB (= b) */}
            <line
              x1={Ax}
              y1={Ay}
              x2={Bx}
              y2={By}
              stroke={blueInk}
              strokeWidth={2}
              strokeDasharray="5 4"
            />

            {/* Input vectors OA = a and Ob = b */}
            <line x1={Ox} y1={Oy} x2={Ax} y2={Ay} stroke={inkColor} strokeWidth={2.5} />
            {drawArrowHead(Ox, Oy, Ax, Ay, inkColor)}
            <line x1={Ox} y1={Oy} x2={bTopX} y2={bTopY} stroke={inkColor} strokeWidth={2.5} />
            {drawArrowHead(Ox, Oy, bTopX, bTopY, inkColor)}

            {/* Resultant R = OB (red) */}
            <line x1={Ox} y1={Oy} x2={Bx} y2={By} stroke={redInk} strokeWidth={2.6} />
            {drawArrowHead(Ox, Oy, Bx, By, redInk, 2.6)}

            {/* Extension AC (adjacent) */}
            <line
              x1={Ax}
              y1={Ay}
              x2={Cx}
              y2={Cy}
              stroke={activePart === 'adjacent' ? redInk : inkColor}
              strokeWidth={activePart === 'adjacent' ? 3.4 : 1.7}
              strokeDasharray={activePart === 'adjacent' ? undefined : '4 3'}
            />

            {/* Height BC (opposite) */}
            <line
              x1={Cx}
              y1={Cy}
              x2={Bx}
              y2={By}
              stroke={activePart === 'opposite' ? redInk : inkColor}
              strokeWidth={activePart === 'opposite' ? 3.4 : 1.7}
              strokeDasharray={activePart === 'opposite' ? undefined : '4 3'}
            />

            {/* Angle arcs at O and A */}
            <path
              d={`M ${(Ox + arcR).toFixed(1)} ${Oy} A ${arcR} ${arcR} 0 0 0 ${arcOEndX.toFixed(1)} ${arcOEndY.toFixed(1)}`}
              fill="none"
              stroke={activePart === 'angle' ? emeraldInk : inkColor}
              strokeWidth={activePart === 'angle' ? 2.6 : 1.5}
            />
            <path
              d={`M ${(Ax + arcR).toFixed(1)} ${Ay} A ${arcR} ${arcR} 0 0 0 ${arcAEndX.toFixed(1)} ${arcAEndY.toFixed(1)}`}
              fill="none"
              stroke={activePart === 'angle' ? emeraldInk : inkColor}
              strokeWidth={activePart === 'angle' ? 2.6 : 1.5}
            />

            {/* Angle θ labels */}
            <text
              x={(Ox + (arcR + 12) * Math.cos(rad * 0.7)).toFixed(1)}
              y={(Oy - (arcR + 12) * Math.sin(rad * 0.7) + 4).toFixed(1)}
              fontSize={11.5}
              fontWeight="700"
              fill={activePart === 'angle' ? emeraldInk : inkColor}
            >
              θ
            </text>
            <text
              x={(Ax + (arcR + 11) * Math.cos(rad * 0.5)).toFixed(1)}
              y={(Ay - (arcR + 11) * Math.sin(rad * 0.5) + 4).toFixed(1)}
              fontSize={11.5}
              fontWeight="700"
              fill={activePart === 'angle' ? emeraldInk : inkColor}
            >
              θ
            </text>

            {/* Vertex Dots & Labels O, A, B, C */}
            <circle cx={Ox} cy={Oy} r={3.8} fill={inkColor} />
            <text x={Ox - 12} y={Oy + 14} fontSize={12} fontWeight="700" fill={inkColor}>
              O
            </text>
            <circle cx={Ax} cy={Ay} r={3.5} fill={inkColor} />
            <text x={Ax - 4} y={Ay + 18} fontSize={12} fontWeight="700" fill={inkColor}>
              A
            </text>
            <circle cx={Bx} cy={By} r={3.5} fill={redInk} />
            <text x={Bx + 8} y={By - 6} fontSize={12} fontWeight="700" fill={redInk}>
              B
            </text>
            <circle cx={Cx} cy={Cy} r={3.5} fill={inkColor} />
            <text x={Cx + 8} y={Cy + 16} fontSize={12} fontWeight="700" fill={inkColor}>
              C
            </text>

            {/* Vector & side annotations */}
            <text x={(Ox + Ax) / 2} y={Oy + 18} textAnchor="middle" fontSize={12} fontWeight="700" fill={inkColor}>
              a (OA)
            </text>
            <text
              x={(Ox + bTopX) / 2 - 14}
              y={(Oy + bTopY) / 2 - 4}
              textAnchor="end"
              fontSize={12}
              fontWeight="700"
              fill={inkColor}
            >
              b
            </text>
            <text
              x={(Ox + Bx) / 2 - 6}
              y={(Oy + By) / 2 - 12}
              textAnchor="middle"
              fontSize={12.5}
              fontWeight="700"
              fill={redInk}
            >
              R (OB)
            </text>
            <text
              x={(Ax + Bx) / 2 - 12}
              y={(Ay + By) / 2 - 6}
              textAnchor="end"
              fontSize={10.5}
              fontWeight="700"
              fill={blueInk}
            >
              AB = b
            </text>

            {/* Highlighted callouts for AC and BC */}
            <text
              x={(Ax + Cx) / 2}
              y={Cy + 18}
              textAnchor="middle"
              fontSize={11}
              fontWeight="700"
              fill={activePart === 'adjacent' ? redInk : inkColor}
            >
              b cos θ
            </text>
            <text
              x={Cx + 8}
              y={(Cy + By) / 2 + 4}
              textAnchor="start"
              fontSize={11}
              fontWeight="700"
              fill={activePart === 'opposite' ? redInk : inkColor}
            >
              b sin θ
            </text>
          </svg>

          {/* Angle Preset Switcher */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className={`mr-1 text-[11px] font-semibold ${mutedCls}`}>
              Ubah sudut θ untuk melihat segitiga △ACB berubah:
            </span>
            {[30, 45, 60].map((deg) => {
              const active = thetaDeg === deg
              return (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setThetaDeg(deg)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? isDark
                        ? 'border-white bg-white text-[#0b0b0c]'
                        : 'border-slate-950 bg-slate-950 text-white'
                      : isDark
                        ? 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  θ = {deg}°
                </button>
              )
            })}
          </div>
        </div>

        {/* Right Column: Clickable Parts */}
        <div className="flex min-w-0 flex-col justify-between gap-3 xl:col-span-5">
          <div className="space-y-2">
            <p className={`font-hud text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>
              Klik 3 modal sebelum masuk ke Pythagoras:
            </p>
            {(
              [
                {
                  id: 'angle',
                  label: '1. Sudut Sehadap θ di Titik A',
                  sub: 'Kenapa sudut di A sama dengan di O',
                  icon: <Compass className="h-4 w-4" aria-hidden="true" />,
                },
                {
                  id: 'adjacent',
                  label: '2. Tambahan Alas AC = b cos θ',
                  sub: 'Dari cos θ = samping / miring',
                  icon: <Ruler className="h-4 w-4" aria-hidden="true" />,
                },
                {
                  id: 'opposite',
                  label: '3. Tinggi Tegak BC = b sin θ',
                  sub: 'Dari sin θ = depan / miring',
                  icon: <Triangle className="h-4 w-4" aria-hidden="true" />,
                },
              ] as const
            ).map((item) => {
              const active = activePart === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePart(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    active
                      ? isDark
                        ? 'border-red-400/50 bg-red-500/10 text-white'
                        : 'border-red-400 bg-red-50 text-slate-950'
                      : isDark
                        ? 'border-white/12 bg-white/[0.02] text-white/75 hover:bg-white/10'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? 'bg-red-500/15 text-red-500'
                        : isDark
                          ? 'bg-white/10 text-white/70'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <div>
                    <p className="text-xs font-bold">{item.label}</p>
                    <p className={`text-[11px] ${mutedCls}`}>{item.sub}</p>
                  </div>
                </button>
              )
            })}
          </div>

          <div className={`${subtleBoxCls} p-4`}>
            <span className="inline-block rounded bg-red-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-500">
              {partCopy[activePart].badge}
            </span>
            <h4 className="mt-2 text-sm font-bold">{partCopy[activePart].title}</h4>
            <p className="mt-1.5 rounded-md border border-current/10 bg-current/[0.04] px-2.5 py-1.5 font-mono text-xs font-bold">
              {partCopy[activePart].formula}
            </p>
            <p className={`mt-2 text-xs leading-relaxed ${mutedCls}`}>
              {partCopy[activePart].explanation}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
