import { useState } from 'react'
import { ChalkboardSurface } from '../ui/ChalkboardSurface'
import { MathFormula } from '../ui/MathFormula'

export interface KinematicsQuantitiesAnatomyBoardProps {
  isDark: boolean
}

type PairMode = 'pos-dist' | 'vel-speed'

export function KinematicsQuantitiesAnatomyBoard({
  isDark,
}: KinematicsQuantitiesAnatomyBoardProps) {
  const [mode, setMode] = useState<PairMode>('pos-dist')

  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const borderCls = isDark ? 'border-[#242731]' : 'border-[#e6e4dd]'
  const accentInk = isDark ? 'text-[#f2726f]' : 'text-[#b91c1c]'
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115]'

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih pasangan besaran gerak">
        {(
          [
            { id: 'pos-dist', label: '1. Perpindahan (Δx) vs Jarak (s)' },
            { id: 'vel-speed', label: '2. Kecepatan vs Kelajuan' },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-kq-anatomy={tab.id}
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
        {mode === 'pos-dist' ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-0">
            <div className="space-y-3 md:pr-7">
              <p className={`text-xs font-semibold ${accentInk}`}>Besaran Vektor (Punya Nilai &amp; Arah)</p>
              <h3 className="text-lg font-bold">Perpindahan</h3>
              <p className={`text-sm leading-relaxed ${mutedCls}`}>
                Perubahan posisi dari kedudukan awal ke kedudukan akhir. Arah gerak wajib
                diperhatikan (kanan/timur positif, kiri/barat negatif).
              </p>
              <div className="overflow-x-auto py-2">
                <MathFormula latex={'\\Delta x = x - x_0'} displayMode />
              </div>
              <p className={`text-xs ${mutedCls}`}>
                Bisa bernilai positif, negatif, atau nol jika benda kembali ke titik awal.
              </p>
            </div>

            <div className={`space-y-3 border-t pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-7 ${borderCls}`}>
              <p className={`text-xs font-semibold ${mutedCls}`}>Besaran Skalar (Hanya Nilai)</p>
              <h3 className="text-lg font-bold">Jarak Tempuh</h3>
              <p className={`text-sm leading-relaxed ${mutedCls}`}>
                Total panjang seluruh lintasan yang dilalui benda selama bergerak tanpa memedulikan
                arah belokan.
              </p>
              <div className="overflow-x-auto py-2">
                <MathFormula latex={'s = s_1 + s_2 + \\dots'} displayMode />
              </div>
              <p className={`text-xs ${mutedCls}`}>
                Selalu bertanda positif dan nilainya selalu lebih besar atau sama dengan besar
                perpindahan (<MathFormula latex={'s \\ge |\\Delta x|'} />).
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-0">
            <div className="space-y-3 md:pr-7">
              <p className={`text-xs font-semibold ${accentInk}`}>Besaran Vektor (Berpasangan dengan Perpindahan)</p>
              <h3 className="text-lg font-bold">Kecepatan</h3>
              <p className={`text-sm leading-relaxed ${mutedCls}`}>
                Kemampuan benda untuk berpindah pada selang waktu tertentu. Wajib menyertakan arah
                (contoh: 72 km/jam ke utara).
              </p>
              <div className="overflow-x-auto py-2">
                <MathFormula
                  latex={'\\vec{v} = \\frac{\\Delta x}{\\Delta t} = \\frac{x - x_0}{t - t_0}'}
                  displayMode
                />
              </div>
              <p className={`text-xs ${mutedCls}`}>Satuan SI: meter per sekon (m/s).</p>
            </div>

            <div className={`space-y-3 border-t pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-7 ${borderCls}`}>
              <p className={`text-xs font-semibold ${mutedCls}`}>Besaran Skalar (Berpasangan dengan Jarak)</p>
              <h3 className="text-lg font-bold">Kelajuan</h3>
              <p className={`text-sm leading-relaxed ${mutedCls}`}>
                Panjang lintasan (jarak tempuh) yang dilalui benda dibagi selang waktunya. Tidak
                memerlukan arah gerak.
              </p>
              <div className="overflow-x-auto py-2">
                <MathFormula latex={'v = \\frac{s}{\\Delta t}'} displayMode />
              </div>
              <p className={`text-xs ${mutedCls}`}>
                Satuan SI sama-sama m/s, tetapi konteksnya berbeda: kelajuan hanya membaca besarnya
                saja.
              </p>
            </div>
          </div>
        )}
      </ChalkboardSurface>
    </div>
  )
}
