import { RotateCcw } from 'lucide-react'
import { useId, useState } from 'react'
import { ChalkSvgFilterDefs, ChalkboardSurface } from '../ui/ChalkboardSurface'
import { MathFormula } from '../ui/MathFormula'

export interface KinematicsGraphLabProps {
  isDark: boolean
}

type GraphLevel = 'glb' | 'glbb' | 'twin-trap' | 'sandbox'

const TABS: Array<{ id: GraphLevel; label: string }> = [
  { id: 'glb', label: '1. Grafik GLB (x–t & v–t)' },
  { id: 'glbb', label: '2. Grafik GLBB (v–t & a–t)' },
  { id: 'twin-trap', label: '3. Adu Grafik Kembar' },
  { id: 'sandbox', label: '4. Simulasi Bebas' },
]

interface MiniAxesProps {
  ox: number
  oy: number
  w: number
  h: number
  xLabel: string
  yLabel: string
  axisColor: string
  mutedColor: string
}

function CleanAxes({ ox, oy, w, h, xLabel, yLabel, axisColor, mutedColor }: MiniAxesProps) {
  return (
    <g>
      {/* Y axis */}
      <line x1={ox} y1={oy} x2={ox} y2={oy - h} stroke={axisColor} strokeWidth={1.3} />
      <polygon points={`${ox},${oy - h - 5} ${ox - 3.5},${oy - h + 3} ${ox + 3.5},${oy - h + 3}`} fill={axisColor} />
      <text x={ox - 6} y={oy - h - 8} textAnchor="middle" fontSize={11} fontWeight="700" fill={axisColor} style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>
        {yLabel}
      </text>

      {/* X axis */}
      <line x1={ox} y1={oy} x2={ox + w} y2={oy} stroke={axisColor} strokeWidth={1.3} />
      <polygon points={`${ox + w + 5},${oy} ${ox + w - 3},${oy - 3.5} ${ox + w - 3},${oy + 3.5}`} fill={axisColor} />
      <text x={ox + w + 12} y={oy + 4} fontSize={11} fontWeight="700" fill={axisColor} style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>
        {xLabel}
      </text>

      {/* Origin 0 */}
      <text x={ox - 9} y={oy + 12} fontSize={10} fill={mutedColor}>
        0
      </text>
    </g>
  )
}

export function KinematicsGraphLab({ isDark }: KinematicsGraphLabProps) {
  const filterId = useId().replace(/:/g, '')
  const [level, setLevel] = useState<GraphLevel>('glb')
  const [replayCount, setReplayCount] = useState<number>(1)

  // Sandbox state
  const [v0, setV0] = useState<number>(2)
  const [acc, setAcc] = useState<number>(2)
  const [timeSec, setTimeSec] = useState<number>(4)

  const inkColor = isDark ? '#f4f3ef' : '#101115'
  const mutedInk = isDark ? '#9ea2b0' : '#52555f'
  const guideInk = isDark ? '#6f7485' : '#94a3b8'
  const redInk = isDark ? '#f2726f' : '#b91c1c'
  const dividerStroke = isDark ? '#242731' : '#e6e4dd'
  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const chalkFilterUrl = isDark ? `url(#kin-${filterId})` : undefined
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115]'

  const switchLevel = (next: GraphLevel) => {
    setLevel(next)
    setReplayCount((c) => c + 1)
  }

  const finalV = v0 + acc * timeSec
  const animKey = `${level}-${replayCount}`

  const mentorSentence = (() => {
    if (level === 'glb') {
      return 'Pada GLB, grafik posisi (x–t) miring lurus naik beraturan, sedangkan grafik kecepatan (v–t) lurus mendatar di angka 2 m/s karena kecepatannya selalu konstan.'
    }
    if (level === 'glbb') {
      return 'Pada GLBB, grafik kecepatan (v–t) miring lurus naik beraturan (+1,5 m/s tiap detik), sedangkan grafik percepatan (a–t) lurus mendatar di 1,5 m/s².'
    }
    if (level === 'twin-trap') {
      return 'Bentuk garisnya sama-sama lurus miring, tetapi maknanya berbeda total! Selalu baca label sumbu vertikal dulu: x terhadap t berarti GLB, sedangkan v terhadap t berarti GLBB.'
    }
    return acc === 0
      ? `Saat percepatan a = 0 m/s², kecepatan tetap konstan di ${v0} m/s (benda sedang mengalami GLB).`
      : `Mulai dari v₀ = ${v0} m/s dengan percepatan a = ${acc} m/s², tiap detik kecepatan naik +${acc} m/s sehingga pada t = ${timeSec} s mencapai v = ${finalV} m/s (GLBB).`
  })()

  // Sandbox SVG coordinates (max v shown = 20 m/s, max t = 5 s)
  const sbOx = 52
  const sbOy = 176
  const sbW = 290
  const sbH = 128
  const clampV = (val: number) => Math.min(20, Math.max(0, val))
  const sbY0 = sbOy - (clampV(v0) / 20) * sbH
  const sbXEnd = sbOx + (timeSec / 5) * sbW
  const sbYEnd = sbOy - (clampV(finalV) / 20) * sbH

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Pilih grafik gerak lurus">
        {TABS.map((tab) => {
          const active = level === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-kinematics-tab={tab.id}
              onClick={() => switchLevel(tab.id)}
              className={`min-h-10 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer sm:text-[13px] ${focusRing} ${
                active
                  ? isDark
                    ? 'border-[#f4f3ef] bg-[#f4f3ef] font-bold text-[#101115]'
                    : 'border-[#101115] bg-[#101115] font-bold text-white'
                  : isDark
                    ? 'border-[#262933] bg-transparent text-[#a8acb9] hover:border-[#3c4150] hover:text-[#f4f3ef]'
                    : 'border-[#e6e4dd] bg-transparent text-[#52555f] hover:border-slate-400 hover:text-[#101115]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <ChalkboardSurface
        isDark={isDark}
        triggerKey={animKey}
        className="p-5 sm:p-7"
      >
        <div key={animKey}>
          {level === 'glb' ? (
            <svg
              viewBox="0 0 520 226"
              className="h-auto w-full"
              role="img"
              aria-label="Perbandingan grafik posisi x-t miring lurus dan grafik kecepatan v-t mendatar pada GLB"
            >
              <ChalkSvgFilterDefs id={`kin-${filterId}`} />
              <line x1={260} y1={18} x2={260} y2={208} stroke={dividerStroke} strokeWidth={1} />

              {/* Left: GLB x-t */}
              <text x={130} y={24} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={inkColor}>
                Grafik Posisi (x – t)
              </text>
              <text x={130} y={40} textAnchor="middle" fontSize={10.5} fill={mutedInk}>
                Naik teratur +2 m tiap detik
              </text>
              <CleanAxes ox={42} oy={188} w={172} h={118} xLabel="t (s)" yLabel="x (m)" axisColor={mutedInk} mutedColor={guideInk} />

              {/* Tick marks & dashed projection for (4, 8) */}
              {[1, 2, 3, 4].map((t) => {
                const px = 42 + t * 38
                const py = 188 - t * 25
                return (
                  <g key={`glb-pt-${t}`}>
                    <line x1={px} y1={188} x2={px} y2={192} stroke={guideInk} strokeWidth={1} />
                    <text x={px} y={203} textAnchor="middle" fontSize={9.5} fill={guideInk}>
                      {t}
                    </text>
                    <line x1={38} y1={py} x2={42} y2={py} stroke={guideInk} strokeWidth={1} />
                    <text x={33} y={py + 3} textAnchor="end" fontSize={9.5} fill={guideInk}>
                      {t * 2}
                    </text>
                    <line x1={px} y1={188} x2={px} y2={py} stroke={guideInk} strokeWidth={0.7} strokeDasharray="3 3" opacity={0.45} />
                    <line x1={42} y1={py} x2={px} y2={py} stroke={guideInk} strokeWidth={0.7} strokeDasharray="3 3" opacity={0.45} />
                    <circle cx={px} cy={py} r={2.6} fill={inkColor} />
                  </g>
                )
              })}

              {/* Pixel-locked chalk line x(t) = 2t */}
              <line
                x1={42}
                y1={188}
                x2={194}
                y2={88}
                stroke={inkColor}
                strokeWidth={3.2}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="180"
                data-chalk-dur="1100"
                data-chalk-color={inkColor}
              />

              {/* Right: GLB v-t */}
              <text x={392} y={24} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={inkColor}>
                Grafik Kecepatan (v – t)
              </text>
              <text x={392} y={40} textAnchor="middle" fontSize={10.5} fill={mutedInk}>
                Lurus mendatar: v = 2 m/s tetap
              </text>
              <CleanAxes ox={306} oy={188} w={172} h={118} xLabel="t (s)" yLabel="v (m/s)" axisColor={mutedInk} mutedColor={guideInk} />

              {[1, 2, 3, 4].map((t) => {
                const px = 306 + t * 38
                return (
                  <g key={`glbv-${t}`}>
                    <line x1={px} y1={188} x2={px} y2={192} stroke={guideInk} strokeWidth={1} />
                    <text x={px} y={203} textAnchor="middle" fontSize={9.5} fill={guideInk}>
                      {t}
                    </text>
                  </g>
                )
              })}
              <line x1={302} y1={126} x2={306} y2={126} stroke={redInk} strokeWidth={1.2} />
              <text x={297} y={130} textAnchor="end" fontSize={10.5} fontWeight="700" fill={redInk}>
                2
              </text>

              {/* Pixel-locked coral chalk horizontal line v = 2 */}
              <line
                x1={306}
                y1={126}
                x2={458}
                y2={126}
                stroke={redInk}
                strokeWidth={3.4}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="1400"
                data-chalk-dur="1050"
                data-chalk-color={redInk}
              />
              <text x={386} y={114} textAnchor="middle" fontSize={11.5} fontWeight="700" fill={redInk}>
                v = 2 m/s (konstan)
              </text>
            </svg>
          ) : null}

          {level === 'glbb' ? (
            <svg
              viewBox="0 0 520 226"
              className="h-auto w-full"
              role="img"
              aria-label="Perbandingan grafik kecepatan v-t miring lurus dan percepatan a-t mendatar pada GLBB"
            >
              <ChalkSvgFilterDefs id={`kin-${filterId}`} />
              <line x1={260} y1={18} x2={260} y2={208} stroke={dividerStroke} strokeWidth={1} />

              {/* Left: GLBB v-t */}
              <text x={130} y={24} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={inkColor}>
                Grafik Kecepatan (v – t)
              </text>
              <text x={130} y={40} textAnchor="middle" fontSize={10.5} fill={mutedInk}>
                Naik teratur +1,5 m/s tiap detik
              </text>
              <CleanAxes ox={46} oy={188} w={172} h={118} xLabel="t (s)" yLabel="v (m/s)" axisColor={mutedInk} mutedColor={guideInk} />

              {[1, 2, 3, 4].map((t) => {
                const px = 46 + t * 38
                const py = 188 - t * 25
                const vLabel = (t * 1.5).toString().replace('.', ',')
                return (
                  <g key={`glbb-pt-${t}`}>
                    <line x1={px} y1={188} x2={px} y2={192} stroke={guideInk} strokeWidth={1} />
                    <text x={px} y={203} textAnchor="middle" fontSize={9.5} fill={guideInk}>
                      {t}
                    </text>
                    <line x1={42} y1={py} x2={46} y2={py} stroke={guideInk} strokeWidth={1} />
                    <text x={38} y={py + 3} textAnchor="end" fontSize={9.5} fill={guideInk}>
                      {vLabel}
                    </text>
                    <line x1={px} y1={188} x2={px} y2={py} stroke={guideInk} strokeWidth={0.7} strokeDasharray="3 3" opacity={0.45} />
                    <line x1={46} y1={py} x2={px} y2={py} stroke={guideInk} strokeWidth={0.7} strokeDasharray="3 3" opacity={0.45} />
                    <circle cx={px} cy={py} r={2.6} fill={inkColor} />
                  </g>
                )
              })}

              <line
                x1={46}
                y1={188}
                x2={198}
                y2={88}
                stroke={inkColor}
                strokeWidth={3.2}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="180"
                data-chalk-dur="1100"
                data-chalk-color={inkColor}
              />

              {/* Right: GLBB a-t */}
              <text x={392} y={24} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={inkColor}>
                Grafik Percepatan (a – t)
              </text>
              <text x={392} y={40} textAnchor="middle" fontSize={10.5} fill={mutedInk}>
                Lurus mendatar: a = 1,5 m/s² tetap
              </text>
              <CleanAxes ox={310} oy={188} w={168} h={118} xLabel="t (s)" yLabel="a (m/s²)" axisColor={mutedInk} mutedColor={guideInk} />

              {[1, 2, 3, 4].map((t) => {
                const px = 310 + t * 37
                return (
                  <g key={`glbba-${t}`}>
                    <line x1={px} y1={188} x2={px} y2={192} stroke={guideInk} strokeWidth={1} />
                    <text x={px} y={203} textAnchor="middle" fontSize={9.5} fill={guideInk}>
                      {t}
                    </text>
                  </g>
                )
              })}
              <line x1={306} y1={126} x2={310} y2={126} stroke={redInk} strokeWidth={1.2} />
              <text x={301} y={130} textAnchor="end" fontSize={10} fontWeight="700" fill={redInk}>
                1,5
              </text>

              <line
                x1={310}
                y1={126}
                x2={458}
                y2={126}
                stroke={redInk}
                strokeWidth={3.4}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="1400"
                data-chalk-dur="1050"
                data-chalk-color={redInk}
              />
              <text x={388} y={114} textAnchor="middle" fontSize={11.5} fontWeight="700" fill={redInk}>
                a = 1,5 m/s² (konstan)
              </text>
            </svg>
          ) : null}

          {level === 'twin-trap' ? (
            <svg
              viewBox="0 0 520 226"
              className="h-auto w-full"
              role="img"
              aria-label="Perbandingan dua grafik miring lurus yang bentuknya sama tetapi sumbu Y berbeda: x-t adalah GLB dan v-t adalah GLBB"
            >
              <ChalkSvgFilterDefs id={`kin-${filterId}`} />
              <line x1={260} y1={18} x2={260} y2={208} stroke={dividerStroke} strokeWidth={1} />

              {/* Left: x-t => GLB */}
              <text x={130} y={24} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={inkColor}>
                Sumbu Y = Posisi (x)
              </text>
              <text x={130} y={40} textAnchor="middle" fontSize={11} fontWeight="700" fill={redInk}>
                Artinya: GLB (v tetap)
              </text>
              <CleanAxes ox={46} oy={188} w={172} h={114} xLabel="t" yLabel="x" axisColor={mutedInk} mutedColor={guideInk} />
              <circle cx={46} cy={70} r={14} fill="none" stroke={redInk} strokeWidth={1.6} strokeDasharray="3 2" />
              <line
                x1={46}
                y1={188}
                x2={198}
                y2={94}
                stroke={inkColor}
                strokeWidth={3.2}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="160"
                data-chalk-dur="950"
                data-chalk-color={inkColor}
              />

              {/* Right: v-t => GLBB */}
              <text x={390} y={24} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={inkColor}>
                Sumbu Y = Kecepatan (v)
              </text>
              <text x={390} y={40} textAnchor="middle" fontSize={11} fontWeight="700" fill={redInk}>
                Artinya: GLBB (a tetap)
              </text>
              <CleanAxes ox={306} oy={188} w={172} h={114} xLabel="t" yLabel="v" axisColor={mutedInk} mutedColor={guideInk} />
              <circle cx={306} cy={70} r={14} fill="none" stroke={redInk} strokeWidth={1.6} strokeDasharray="3 2" />
              <line
                x1={306}
                y1={188}
                x2={458}
                y2={94}
                stroke={redInk}
                strokeWidth={3.2}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="1250"
                data-chalk-dur="950"
                data-chalk-color={redInk}
              />
            </svg>
          ) : null}

          {level === 'sandbox' ? (
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
              <div className="md:col-span-7">
                <svg
                  viewBox="0 0 380 210"
                  className="h-auto w-full"
                  role="img"
                  aria-label="Simulasi grafik kecepatan terhadap waktu v-t interaktif"
                >
                  <ChalkSvgFilterDefs id={`kin-${filterId}`} />
                  <CleanAxes ox={sbOx} oy={sbOy} w={sbW} h={sbH} xLabel="t (s)" yLabel="v (m/s)" axisColor={mutedInk} mutedColor={guideInk} />
                  {[0, 5, 10, 15, 20].map((vTick) => {
                    const y = sbOy - (vTick / 20) * sbH
                    return (
                      <g key={`vy-${vTick}`}>
                        <line x1={sbOx - 4} y1={y} x2={sbOx} y2={y} stroke={guideInk} strokeWidth={1} />
                        <text x={sbOx - 8} y={y + 3} textAnchor="end" fontSize={9.5} fill={guideInk}>
                          {vTick}
                        </text>
                      </g>
                    )
                  })}
                  {[1, 2, 3, 4, 5].map((tTick) => {
                    const x = sbOx + (tTick / 5) * sbW
                    return (
                      <g key={`tx-${tTick}`}>
                        <line x1={x} y1={sbOy} x2={x} y2={sbOy + 4} stroke={guideInk} strokeWidth={1} />
                        <text x={x} y={sbOy + 16} textAnchor="middle" fontSize={9.5} fill={guideInk}>
                          {tTick}
                        </text>
                      </g>
                    )
                  })}
                  <line x1={sbXEnd} y1={sbOy} x2={sbXEnd} y2={sbYEnd} stroke={guideInk} strokeWidth={0.9} strokeDasharray="4 3" />
                  <line x1={sbOx} y1={sbYEnd} x2={sbXEnd} y2={sbYEnd} stroke={guideInk} strokeWidth={0.9} strokeDasharray="4 3" />
                  <line
                    x1={sbOx}
                    y1={sbY0}
                    x2={sbXEnd}
                    y2={sbYEnd}
                    stroke={acc === 0 ? inkColor : redInk}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                    filter={chalkFilterUrl}
                  />
                  <circle cx={sbOx} cy={sbY0} r={3.5} fill={inkColor} />
                  <circle cx={sbXEnd} cy={sbYEnd} r={3.8} fill={acc === 0 ? inkColor : redInk} />
                </svg>
              </div>

              <div className="space-y-4 text-xs md:col-span-5">
                <label className="block">
                  <span className="flex justify-between font-semibold">
                    <span>Kecepatan awal (v₀)</span>
                    <span>{v0} m/s</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={8}
                    step={1}
                    value={v0}
                    onChange={(e) => setV0(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#f4f3ef] cursor-pointer"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between font-semibold">
                    <span>Percepatan (a)</span>
                    <span>{acc} m/s²</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={3}
                    step={0.5}
                    value={acc}
                    onChange={(e) => setAcc(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#f2726f] cursor-pointer"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between font-semibold">
                    <span>Selang waktu (t)</span>
                    <span>{timeSec} s</span>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={timeSec}
                    onChange={(e) => setTimeSec(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#f4f3ef] cursor-pointer"
                  />
                </label>

                <div className="pt-1 text-sm font-bold">
                  <MathFormula latex={`v_t = ${v0} + (${acc})(${timeSec}) = ${finalV}\\text{ m/s}`} />
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {level !== 'sandbox' ? (
          <div
            className={`mt-4 flex items-center justify-end border-t pt-3 ${
              isDark ? 'border-[#242731]' : 'border-[#e6e4dd]'
            }`}
          >
            <button
              type="button"
              onClick={() => setReplayCount((c) => c + 1)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${focusRing} hover:opacity-80`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tulis ulang</span>
            </button>
          </div>
        ) : null}
      </ChalkboardSurface>

      <p className={`text-sm leading-relaxed ${mutedCls}`}>{mentorSentence}</p>
    </div>
  )
}
