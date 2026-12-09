import { Compass, Ruler, Target } from 'lucide-react'
import { useState } from 'react'

export interface VectorAnatomyBoardProps {
  isDark: boolean
}

type AnatomyPart = 'origin' | 'length' | 'head'
type SpeedPreset = '10-right' | '15-right' | '10-left'

const CELL = 32

function renderArrowHead(
  x2: number,
  y2: number,
  angleRad: number,
  size: number,
  color: string
) {
  const spread = Math.PI / 6.5
  const lx = x2 - size * Math.cos(angleRad - spread)
  const ly = y2 - size * Math.sin(angleRad - spread)
  const rx = x2 - size * Math.cos(angleRad + spread)
  const ry = y2 - size * Math.sin(angleRad + spread)
  return (
    <path
      d={`M ${lx.toFixed(1)} ${ly.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${rx.toFixed(1)} ${ry.toFixed(1)}`}
      fill="none"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

export function VectorAnatomyBoard({ isDark }: VectorAnatomyBoardProps) {
  const [activePart, setActivePart] = useState<AnatomyPart>('origin')
  const [preset, setPreset] = useState<SpeedPreset>('10-right')

  const boardBg = isDark ? '#101218' : '#faf6ec'
  const gridStroke = isDark ? 'rgba(255,255,255,0.08)' : '#e6decb'
  const axisStroke = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(30,41,59,0.28)'
  const inkColor = isDark ? '#f4f4f0' : '#18181b'
  const redInk = isDark ? '#f87171' : '#dc2626'
  const blueInk = isDark ? '#60a5fa' : '#1d4ed8'
  const yellowBg = isDark ? 'rgba(250, 204, 21, 0.24)' : '#fef08a'
  const yellowText = isDark ? '#fef08a' : '#18181b'

  // Grid origin at (6, 4) -> x = 192, y = 128 in 448x224 viewBox (14x7 cells)
  const originX = 6 * CELL
  const originY = 4 * CELL

  const vectorSpec =
    preset === '10-right'
      ? { cells: 2, dir: 1, label: 'v = +10 m/s (kanan)', unitsText: '2 kotak ke kanan' }
      : preset === '15-right'
        ? { cells: 3, dir: 1, label: 'v = +15 m/s (kanan)', unitsText: '3 kotak ke kanan' }
        : { cells: 2, dir: -1, label: 'v = -10 m/s (kiri)', unitsText: '2 kotak ke kiri' }

  const tipX = originX + vectorSpec.dir * vectorSpec.cells * CELL
  const tipY = originY
  const angleRad = vectorSpec.dir > 0 ? 0 : Math.PI
  const midX = (originX + tipX) / 2

  const subtleBoxCls = isDark
    ? 'rounded-xl border border-white/12 bg-white/[0.03]'
    : 'rounded-xl border border-slate-200 bg-slate-50'
  const mutedCls = isDark ? 'text-white/65' : 'text-slate-600'

  const partDescriptions: Record<
    AnatomyPart,
    { title: string; badge: string; text: string }
  > = {
    origin: {
      title: 'Titik Pangkal (Awal Vektor)',
      badge: 'Posisi Start',
      text: 'Titik tebal di pangkal panah menandai dari mana besaran itu mulai bekerja atau bergerak. Saat menggambar dua vektor, posisi titik pangkal inilah yang menentukan apakah kita sedang memakai metode Poligon atau Jajar Genjang.',
    },
    length: {
      title: 'Panjang Garis = Besar / Nilai',
      badge: 'Skala Proporsional',
      text: 'Semakin besar nilainya, semakin panjang garis panahnya. Di papan kotak ini, 10 m/s digambar 2 kotak dan 15 m/s digambar 3 kotak. Saat ujian kamu tidak harus mengukur sampai milimeter, cukup gambar lebih panjang secara proporsional.',
    },
    head: {
      title: 'Ujung Panah = Arah & Tanda (+ / −)',
      badge: 'Acuan Kartesius',
      text: 'Ujung anak panah menentukan ke mana arah vektor bekerja. Mengikuti sumbu Kartesius, arah ke kanan/atas biasanya diberi tanda positif (+), sedangkan ke kiri/bawah bertanda negatif (−).',
    },
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Interactive Grid Paper Board */}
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
              Anatomi Anak Panah Vektor
            </span>
            <span
              className="rounded px-2 py-0.5 font-semibold"
              style={{ backgroundColor: yellowBg, color: yellowText }}
            >
              {vectorSpec.label}
            </span>
          </div>

          <svg
            viewBox="0 0 448 224"
            className="h-auto w-full rounded-lg"
            style={{ backgroundColor: boardBg }}
            role="img"
            aria-label="Papan kotak interaktif anatomi vektor: titik pangkal, panjang garis, dan ujung panah pada sumbu Kartesius"
          >
            {/* Square Grid */}
            {Array.from({ length: 15 }).map((_, i) => (
              <line
                key={`vx-${i}`}
                x1={i * CELL}
                y1={0}
                x2={i * CELL}
                y2={224}
                stroke={gridStroke}
                strokeWidth={1}
              />
            ))}
            {Array.from({ length: 8 }).map((_, j) => (
              <line
                key={`hy-${j}`}
                x1={0}
                y1={j * CELL}
                x2={448}
                y2={j * CELL}
                stroke={gridStroke}
                strokeWidth={1}
              />
            ))}

            {/* Subtle Cartesian reference axes */}
            <line
              x1={16}
              y1={originY}
              x2={432}
              y2={originY}
              stroke={axisStroke}
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />
            <line
              x1={originX}
              y1={16}
              x2={originX}
              y2={208}
              stroke={axisStroke}
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />
            <text x={422} y={originY - 8} fontSize={10} fill={axisStroke} textAnchor="end">
              +x (kanan)
            </text>
            <text x={22} y={originY - 8} fontSize={10} fill={axisStroke} textAnchor="start">
              −x (kiri)
            </text>
            <text x={originX + 8} y={26} fontSize={10} fill={axisStroke}>
              +y (atas)
            </text>
            <text x={originX + 8} y={208} fontSize={10} fill={axisStroke}>
              −y (bawah)
            </text>

            {/* Vector shaft (black ink) */}
            <line
              x1={originX}
              y1={originY}
              x2={tipX}
              y2={tipY}
              stroke={activePart === 'length' ? redInk : inkColor}
              strokeWidth={activePart === 'length' ? 3.4 : 2.6}
              strokeLinecap="round"
            />

            {/* Arrowhead */}
            {renderArrowHead(
              tipX,
              tipY,
              angleRad,
              11,
              activePart === 'head' ? redInk : inkColor
            )}

            {/* Origin dot */}
            <circle
              cx={originX}
              cy={originY}
              r={activePart === 'origin' ? 6.5 : 4.5}
              fill={activePart === 'origin' ? redInk : inkColor}
            />

            {/* Vector symbol label above with crisp SVG over-arrow */}
            <g>
              <line
                x1={midX - 6}
                y1={originY - 30}
                x2={midX + 6}
                y2={originY - 30}
                stroke={inkColor}
                strokeWidth={1.5}
              />
              <path
                d={`M ${(midX + 3).toFixed(1)} ${originY - 33} L ${(midX + 7).toFixed(1)} ${originY - 30} L ${(midX + 3).toFixed(1)} ${originY - 27}`}
                fill="none"
                stroke={inkColor}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text
                x={midX}
                y={originY - 14}
                textAnchor="middle"
                fontSize={14}
                fontWeight="700"
                fill={inkColor}
              >
                v
              </text>
            </g>

            {/* Red Pedagogical Callout based on activePart */}
            {activePart === 'origin' ? (
              <g>
                <circle
                  cx={originX}
                  cy={originY}
                  r={12}
                  fill="none"
                  stroke={redInk}
                  strokeWidth={1.6}
                  strokeDasharray="3 3"
                />
                <path
                  d={`M ${originX} ${originY + 14} L ${originX} ${originY + 44}`}
                  stroke={redInk}
                  strokeWidth={1.6}
                />
                <text
                  x={originX}
                  y={originY + 60}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight="700"
                  fill={redInk}
                >
                  titik pangkal (start)
                </text>
              </g>
            ) : null}

            {activePart === 'length' ? (
              <g>
                <path
                  d={`M ${Math.min(originX, tipX)} ${originY + 20} L ${Math.max(originX, tipX)} ${originY + 20}`}
                  stroke={redInk}
                  strokeWidth={1.6}
                  strokeDasharray="4 3"
                />
                <line
                  x1={originX}
                  y1={originY + 14}
                  x2={originX}
                  y2={originY + 26}
                  stroke={redInk}
                  strokeWidth={1.6}
                />
                <line
                  x1={tipX}
                  y1={originY + 14}
                  x2={tipX}
                  y2={originY + 26}
                  stroke={redInk}
                  strokeWidth={1.6}
                />
                <text
                  x={midX}
                  y={originY + 42}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight="700"
                  fill={redInk}
                >
                  panjang = nilai ({vectorSpec.unitsText})
                </text>
              </g>
            ) : null}

            {activePart === 'head' ? (
              <g>
                <circle
                  cx={tipX}
                  cy={tipY}
                  r={13}
                  fill="none"
                  stroke={redInk}
                  strokeWidth={1.6}
                  strokeDasharray="3 3"
                />
                <path
                  d={`M ${tipX} ${tipY + 15} L ${tipX} ${tipY + 42}`}
                  stroke={redInk}
                  strokeWidth={1.6}
                />
                <text
                  x={tipX}
                  y={tipY + 58}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight="700"
                  fill={redInk}
                >
                  arah panah ({vectorSpec.dir > 0 ? 'positif / kanan' : 'negatif / kiri'})
                </text>
              </g>
            ) : null}
          </svg>

          {/* Scale Preset Switcher */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className={`mr-1 text-[11px] font-semibold ${mutedCls}`}>
              Coba ubah nilai &amp; arah:
            </span>
            {(
              [
                { id: '10-right', label: '10 m/s ke kanan (2 kotak)' },
                { id: '15-right', label: '15 m/s ke kanan (3 kotak)' },
                { id: '10-left', label: '10 m/s ke kiri (−2 kotak)' },
              ] as const
            ).map((item) => {
              const active = preset === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreset(item.id)}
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
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Interactive Part Inspector */}
        <div className="flex min-w-0 flex-col justify-between gap-3 xl:col-span-5">
          <div className="space-y-2">
            <p className={`font-hud text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>
              Klik bagian panah untuk membedahnya:
            </p>
            {(
              [
                {
                  id: 'origin',
                  label: '1. Titik Pangkal',
                  sub: 'Awal mulanya vektor',
                  icon: <Target className="h-4 w-4" aria-hidden="true" />,
                },
                {
                  id: 'length',
                  label: '2. Panjang Garis',
                  sub: 'Mewakili besar / nilai',
                  icon: <Ruler className="h-4 w-4" aria-hidden="true" />,
                },
                {
                  id: 'head',
                  label: '3. Ujung Panah',
                  sub: 'Menunjukkan arah (+ / −)',
                  icon: <Compass className="h-4 w-4" aria-hidden="true" />,
                },
              ] as const
            ).map((part) => {
              const active = activePart === part.id
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setActivePart(part.id)}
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
                    {part.icon}
                  </span>
                  <div>
                    <p className="text-xs font-bold">{part.label}</p>
                    <p className={`text-[11px] ${mutedCls}`}>{part.sub}</p>
                  </div>
                </button>
              )
            })}
          </div>

          <div className={`${subtleBoxCls} p-4`}>
            <span className="inline-block rounded bg-red-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-500">
              {partDescriptions[activePart].badge}
            </span>
            <h4 className="mt-2 text-sm font-bold">{partDescriptions[activePart].title}</h4>
            <p className={`mt-1 text-xs leading-relaxed ${mutedCls}`}>
              {partDescriptions[activePart].text}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
