import { RotateCcw } from 'lucide-react'
import { useId, useState } from 'react'
import { ChalkSvgFilterDefs, ChalkboardSurface } from '../ui/ChalkboardSurface'
import { MathFormula } from '../ui/MathFormula'
import { MathText } from '../ui/MathRoot'
import { SvgRadical } from '../ui/SvgRadical'

export interface KinematicsQuantitiesLabProps {
  isDark: boolean
}

type TrackTab = 'bakso' | 'semut' | 'compare'

const TABS: Array<{ id: TrackTab; label: string }> = [
  { id: 'bakso', label: '1. Tukang Bakso (80 m -> 60 m)' },
  { id: 'semut', label: '2. Semut Berbelok (12 m -> 5 m)' },
  { id: 'compare', label: '3. Uji Kecepatan vs Kelajuan' },
]

export function KinematicsQuantitiesLab({ isDark }: KinematicsQuantitiesLabProps) {
  const filterId = useId().replace(/:/g, '')
  const [tab, setTab] = useState<TrackTab>('bakso')
  const [replayCount, setReplayCount] = useState<number>(1)

  // Interactive sandbox for tab 3
  const [eastMeters, setEastMeters] = useState<number>(80)
  const [westMeters, setWestMeters] = useState<number>(60)
  const [deltaTime, setDeltaTime] = useState<number>(10)

  const inkColor = isDark ? '#f4f3ef' : '#101115'
  const mutedInk = isDark ? '#9ea2b0' : '#52555f'
  const guideInk = isDark ? '#6f7485' : '#94a3b8'
  const redInk = isDark ? '#f2726f' : '#b91c1c'
  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const chalkFilterUrl = isDark ? `url(#kq-${filterId})` : undefined
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115]'

  const switchTab = (next: TrackTab) => {
    setTab(next)
    setReplayCount((c) => c + 1)
  }

  const totalDistance = eastMeters + westMeters
  const displacement = eastMeters - westMeters
  const speed = totalDistance / deltaTime
  const velocity = displacement / deltaTime
  const velocityDir =
    displacement > 0 ? 'ke timur (+)' : displacement < 0 ? 'ke barat (−)' : '(kembali ke awal)'

  const animKey = `${tab}-${replayCount}`

  const mentorSentence = (() => {
    if (tab === 'bakso') {
      return 'Tukang bakso maju 80 m ke timur (+80) lalu balik 60 m ke barat (−60): jarak tempuhnya 80 + 60 = 140 m, tetapi perpindahannya cukup 80 − 60 = 20 m ke timur.'
    }
    if (tab === 'semut') {
      return 'Semut naik 12 m ke utara lalu belok 5 m ke timur membentuk segitiga siku-siku: jarak tempuhnya 12 + 5 = 17 m, sedangkan perpindahannya garis miring √(12² + 5²) = 13 m.'
    }
    return displacement === 0
      ? `Karena balik sejauh jarak berangkat (${eastMeters} m), perpindahan Δx = 0 m sehingga kecepatan rata-rata 0 m/s, padahal kelajuannya tetap ${speed.toFixed(1)} m/s!`
      : `Jarak (${totalDistance} m) selalu lebih besar atau sama dengan |perpindahan| (${Math.abs(displacement)} m), sehingga kelajuan (${speed.toFixed(1)} m/s) selalu >= |kecepatan| (${Math.abs(velocity).toFixed(1)} m/s).`
  })()

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Pilih contoh lintasan gerak">
        {TABS.map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-kq-tab={item.id}
              onClick={() => switchTab(item.id)}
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
              {item.label}
            </button>
          )
        })}
      </div>

      <ChalkboardSurface isDark={isDark} triggerKey={animKey} className="p-5 sm:p-7">
        <div key={animKey}>
          {tab === 'bakso' ? (
            <svg
              viewBox="0 0 520 215"
              className="h-auto w-full"
              role="img"
              aria-label="Lintasan tukang bakso 80 m ke timur lalu balik 60 m ke barat"
            >
              <ChalkSvgFilterDefs id={`kq-${filterId}`} />

              {/* X-axis line */}
              <line x1={48} y1={164} x2={474} y2={164} stroke={guideInk} strokeWidth={1.2} />
              <polygon points="480,164 472,160 472,168" fill={guideInk} />
              <text x={488} y={168} fontSize={11} fontWeight="700" fill={mutedInk} style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>
                x
              </text>

              {/* Ticks: 0, 20, 80 */}
              {[
                { x: 76, lbl: '0 m' },
                { x: 166, lbl: '20 m' },
                { x: 436, lbl: '80 m' },
              ].map((tk) => (
                <g key={tk.lbl}>
                  <line x1={tk.x} y1={159} x2={tk.x} y2={169} stroke={guideInk} strokeWidth={1.2} />
                  <text x={tk.x} y={184} textAnchor="middle" fontSize={10.5} fill={mutedInk}>
                    {tk.lbl}
                  </text>
                </g>
              ))}

              {/* Vertical dashed guides */}
              <line x1={76} y1={52} x2={76} y2={164} stroke={guideInk} strokeWidth={0.85} strokeDasharray="4 3" />
              <line x1={166} y1={86} x2={166} y2={164} stroke={guideInk} strokeWidth={0.85} strokeDasharray="4 3" />
              <line x1={436} y1={52} x2={436} y2={164} stroke={guideInk} strokeWidth={0.85} strokeDasharray="4 3" />

              {/* Stroke 1: +80 m East */}
              <line
                x1={76}
                y1={56}
                x2={434}
                y2={56}
                stroke={inkColor}
                strokeWidth={3.2}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="140"
                data-chalk-dur="1000"
                data-chalk-color={inkColor}
              />
              <path
                d="M 424 50 L 436 56 L 424 62"
                fill="none"
                stroke={inkColor}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-tip="false"
                data-chalk-delay="1080"
                data-chalk-dur="160"
              />
              <text x={256} y={42} textAnchor="middle" fontSize={12} fontWeight="700" fill={inkColor}>
                1) Maju ke timur: +80 m
              </text>

              {/* Stroke 2: -60 m West */}
              <line
                x1={436}
                y1={96}
                x2={168}
                y2={96}
                stroke={inkColor}
                strokeWidth={3.2}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="1280"
                data-chalk-dur="900"
                data-chalk-color={inkColor}
              />
              <path
                d="M 178 90 L 166 96 L 178 102"
                fill="none"
                stroke={inkColor}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-tip="false"
                data-chalk-delay="2120"
                data-chalk-dur="160"
              />
              <text x={302} y={84} textAnchor="middle" fontSize={12} fontWeight="700" fill={mutedInk}>
                2) Balik ke barat: −60 m
              </text>

              {/* Stroke 3: Resultant Displacement +20 m (Coral Accent) */}
              <line
                x1={76}
                y1={134}
                x2={164}
                y2={134}
                stroke={redInk}
                strokeWidth={3.6}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="2320"
                data-chalk-dur="850"
                data-chalk-color={redInk}
              />
              <path
                d="M 154 128 L 166 134 L 154 140"
                fill="none"
                stroke={redInk}
                strokeWidth={3.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-tip="false"
                data-chalk-delay="3110"
                data-chalk-dur="160"
              />
              <text x={182} y={138} fontSize={11.5} fontWeight="700" fill={redInk}>
                Perpindahan Δx = 20 m (Timur) · Jarak s = 140 m
              </text>
            </svg>
          ) : null}

          {tab === 'semut' ? (
            <svg
              viewBox="0 0 520 220"
              className="h-auto w-full"
              role="img"
              aria-label="Lintasan semut 12 m ke utara lalu 5 m ke timur membentuk segitiga siku-siku dengan perpindahan 13 m"
            >
              <ChalkSvgFilterDefs id={`kq-${filterId}`} />

              {/* Stroke 1: 12 m North */}
              <line
                x1={150}
                y1={184}
                x2={150}
                y2={42}
                stroke={inkColor}
                strokeWidth={3.2}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="140"
                data-chalk-dur="950"
                data-chalk-color={inkColor}
              />
              <path
                d="M 144 52 L 150 40 L 156 52"
                fill="none"
                stroke={inkColor}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-tip="false"
                data-chalk-delay="1030"
                data-chalk-dur="160"
              />
              <text x={134} y={116} textAnchor="end" fontSize={12.5} fontWeight="700" fill={inkColor}>
                12 m (Utara)
              </text>

              {/* Stroke 2: 5 m East */}
              <line
                x1={150}
                y1={42}
                x2={212}
                y2={42}
                stroke={inkColor}
                strokeWidth={3.2}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="1240"
                data-chalk-dur="720"
                data-chalk-color={inkColor}
              />
              <path
                d="M 202 36 L 214 42 L 202 48"
                fill="none"
                stroke={inkColor}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-tip="false"
                data-chalk-delay="1900"
                data-chalk-dur="160"
              />
              <text x={182} y={28} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={inkColor}>
                5 m (Timur)
              </text>

              {/* Right-angle square */}
              <polyline points="150,53 161,53 161,42" fill="none" stroke={guideInk} strokeWidth={1.2} />

              {/* Stroke 3: Resultant 13 m */}
              <line
                x1={150}
                y1={184}
                x2={212}
                y2={44}
                stroke={redInk}
                strokeWidth={3.6}
                strokeLinecap="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-delay="2100"
                data-chalk-dur="1050"
                data-chalk-color={redInk}
              />
              <path
                d="M 202 51 L 213 43 L 214 56"
                fill="none"
                stroke={redInk}
                strokeWidth={3.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={chalkFilterUrl}
                data-chalk-draw="true"
                data-chalk-tip="false"
                data-chalk-delay="3090"
                data-chalk-dur="160"
              />
              <circle cx={150} cy={184} r={3.5} fill={inkColor} />
              <text x={136} y={196} textAnchor="end" fontSize={10.5} fill={mutedInk}>
                Posisi awal
              </text>

              {/* Right-side summary formulas */}
              <text x={262} y={84} fontSize={12.5} fontWeight="700" fill={inkColor}>
                Jarak tempuh (skalar):
              </text>
              <text x={262} y={104} fontSize={12.5} fill={mutedInk}>
                s = 12 + 5 = 17 m
              </text>
              <text x={262} y={142} fontSize={12.5} fontWeight="700" fill={redInk}>
                Perpindahan (Pythagoras):
              </text>
              <text x={262} y={162} fontSize={12} fontWeight="700" fill={redInk}>
                Δr =
              </text>
              <SvgRadical x={294} topY={147} bottomY={164} roofWidth={66} color={redInk} strokeWidth={1.6}>
                <text x={338} y={162} textAnchor="middle" fontSize={12} fontWeight="700" fill={redInk}>
                  12² + 5²
                </text>
              </SvgRadical>
              <text x={380} y={162} textAnchor="middle" fontSize={12} fontWeight="700" fill={redInk}>
                =
              </text>
              <SvgRadical x={388} topY={147} bottomY={164} roofWidth={30} color={redInk} strokeWidth={1.6}>
                <text x={414} y={162} textAnchor="middle" fontSize={12} fontWeight="700" fill={redInk}>
                  169
                </text>
              </SvgRadical>
              <text x={435} y={162} fontSize={12} fontWeight="700" fill={redInk}>
                = 13 m
              </text>
            </svg>
          ) : null}

          {tab === 'compare' ? (
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
              <div className="space-y-4 text-xs md:col-span-6">
                <label className="block">
                  <span className="flex justify-between font-semibold">
                    <span>Maju ke timur (+)</span>
                    <span>{eastMeters} m</span>
                  </span>
                  <input
                    type="range"
                    min={20}
                    max={120}
                    step={10}
                    value={eastMeters}
                    onChange={(e) => setEastMeters(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#f4f3ef] cursor-pointer"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between font-semibold">
                    <span>Balik ke barat (−)</span>
                    <span>{westMeters} m</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={120}
                    step={10}
                    value={westMeters}
                    onChange={(e) => setWestMeters(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#f4f3ef] cursor-pointer"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between font-semibold">
                    <span>Selang waktu (Δt)</span>
                    <span>{deltaTime} s</span>
                  </span>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    step={5}
                    value={deltaTime}
                    onChange={(e) => setDeltaTime(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#f2726f] cursor-pointer"
                  />
                </label>
              </div>

              <div className="space-y-4 md:col-span-6 md:border-l md:border-[#242731] md:pl-6">
                <div>
                  <p className={`text-xs font-semibold ${mutedCls}`}>Kelajuan (Skalar = Jarak / Waktu)</p>
                  <div className="mt-1 text-base font-bold">
                    <MathFormula
                      latex={`v = \\frac{${eastMeters} + ${westMeters}}{${deltaTime}} = \\frac{${totalDistance}}{${deltaTime}} = ${speed.toFixed(1)}\\text{ m/s}`}
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold" style={{ color: redInk }}>
                    Kecepatan (Vektor = Perpindahan / Waktu)
                  </p>
                  <div className="mt-1 text-base font-bold" style={{ color: redInk }}>
                    <MathFormula
                      latex={`\\vec{v} = \\frac{${eastMeters} - ${westMeters}}{${deltaTime}} = \\frac{${displacement}}{${deltaTime}} = ${velocity.toFixed(1)}\\text{ m/s}`}
                    />
                  </div>
                  <p className={`mt-1 text-xs ${mutedCls}`}>Arah gerak: {velocityDir}</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {tab !== 'compare' ? (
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

      <p className={`text-sm leading-relaxed ${mutedCls}`}>
        <MathText text={mentorSentence} />
      </p>
    </div>
  )
}
