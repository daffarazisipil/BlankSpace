import { useState } from 'react'
import { ChalkboardSurface } from '../ui/ChalkboardSurface'
import { MathFormula } from '../ui/MathFormula'

export interface KinematicsAnatomyBoardProps {
  isDark: boolean
}

type MotionMode = 'glb' | 'glbb'

const GLB_TABLE = [
  { t: '0 s', val: '0 m' },
  { t: '1 s', val: '2 m' },
  { t: '2 s', val: '4 m' },
  { t: '3 s', val: '6 m' },
  { t: '4 s', val: '8 m' },
]

const GLBB_TABLE = [
  { t: '0 s', val: '0 m/s' },
  { t: '1 s', val: '1,5 m/s' },
  { t: '2 s', val: '3 m/s' },
  { t: '3 s', val: '4,5 m/s' },
  { t: '4 s', val: '6 m/s' },
]

export function KinematicsAnatomyBoard({ isDark }: KinematicsAnatomyBoardProps) {
  const [mode, setMode] = useState<MotionMode>('glb')

  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const borderCls = isDark ? 'border-[#242731]' : 'border-[#e6e4dd]'
  const accentInk = isDark ? 'text-[#f2726f]' : 'text-[#b91c1c]'
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115]'

  const rows = mode === 'glb' ? GLB_TABLE : GLBB_TABLE

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih tabel gerak lurus">
        {(
          [
            { id: 'glb', label: '1. Tabel Data GLB (Kecepatan Tetap)' },
            { id: 'glbb', label: '2. Tabel Data GLBB (Percepatan Tetap)' },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-kinematics-anatomy={tab.id}
              onClick={() => setMode(tab.id)}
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

      <ChalkboardSurface isDark={isDark} className="p-6 sm:p-8">
        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
          {/* Left: Clean Data Table */}
          <div className="md:col-span-5">
            <p className={`text-xs font-semibold ${mutedCls}`}>
              {mode === 'glb' ? 'Data Posisi terhadap Waktu' : 'Data Kecepatan terhadap Waktu'}
            </p>
            <table className="mt-3 w-full text-left text-sm">
              <thead>
                <tr className={`border-b ${borderCls}`}>
                  <th className={`py-2 font-semibold ${mutedCls}`}>Waktu (t)</th>
                  <th className={`py-2 font-semibold ${mutedCls}`}>
                    {mode === 'glb' ? 'Posisi (x)' : 'Kecepatan (v)'}
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-[#1f222a]' : 'divide-[#e6e4dd]'}`}>
                {rows.map((r) => (
                  <tr key={r.t}>
                    <td className="py-2 font-medium tabular-nums">{r.t}</td>
                    <td className="py-2 font-semibold tabular-nums">{r.val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Right: Formula Proof */}
          <div className={`space-y-4 md:col-span-7 md:border-l md:pl-8 ${borderCls}`}>
            <p className={`text-xs font-semibold ${mutedCls}`}>
              {mode === 'glb'
                ? 'Membuktikan Kecepatan Konstan (v = tetap)'
                : 'Membuktikan Percepatan Konstan (a = tetap)'}
            </p>

            <p className="text-sm leading-relaxed">
              {mode === 'glb'
                ? 'Ambil dua pasangan data mana saja dari tabel, misalnya saat posisi 4 m (t = 2 s) dan posisi 8 m (t = 4 s):'
                : 'Ambil dua pasangan data mana saja dari tabel, misalnya saat kecepatan 1,5 m/s (t = 1 s) dan 4,5 m/s (t = 3 s):'}
            </p>

            <div className="overflow-x-auto py-1 text-center">
              <MathFormula
                latex={
                  mode === 'glb'
                    ? '\\begin{aligned} v &= \\frac{\\Delta x}{\\Delta t} = \\frac{8 - 4}{4 - 2} \\\\ &= \\frac{4}{2} \\\\ &= 2\\text{ m/s (konstan)} \\end{aligned}'
                    : '\\begin{aligned} a &= \\frac{\\Delta v}{\\Delta t} = \\frac{v - v_0}{t - t_0} \\\\ &= \\frac{4{,}5 - 1{,}5}{3 - 1} = \\frac{3}{2} \\\\ &= 1{,}5\\text{ m/s}^2\\text{ (konstan)} \\end{aligned}'
                }
                displayMode
                className="inline-block text-left"
              />
            </div>

            <p className={`text-xs leading-relaxed ${mutedCls}`}>
              {mode === 'glb' ? (
                <>
                  Tiap 1 detik, posisi benda selalu bertambah <span className={`font-bold ${accentInk}`}>+2 m</span>. Artinya kecepatan tetap <span className={`font-bold ${accentInk}`}>2 m/s</span> sepanjang waktu dan percepatannya nol (<MathFormula latex="a = 0" />).
                </>
              ) : (
                <>
                  Tiap 1 detik, kecepatan selalu naik teratur <span className={`font-bold ${accentInk}`}>+1,5 m/s</span> (detik ke-5 menjadi 7,5 m/s, detik ke-6 menjadi 9 m/s). Nilai kenaikan tetap inilah yang disebut percepatan.
                </>
              )}
            </p>
          </div>
        </div>
      </ChalkboardSurface>
    </div>
  )
}
