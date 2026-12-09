import { AlertCircle, Ruler, Sparkles } from 'lucide-react'
import { useState } from 'react'

export interface UnitsFoundingFathersBoardProps {
  isDark: boolean
}

interface BaseQuantitySpec {
  id: string
  name: string
  englishOrigin: string
  symbol: string
  unitName: string
  unitSymbol: string
  note: string
  isTrap?: boolean
}

const BASE_QUANTITIES: BaseQuantitySpec[] = [
  {
    id: 'massa',
    name: 'Massa',
    englishOrigin: 'Mass',
    symbol: 'm',
    unitName: 'kilogram',
    unitSymbol: 'kg',
    note: 'Huruf depan "Mass" = m (huruf kecil). Hati-hati, satuan SI-nya kilogram (kg), bukan gram (g)!',
  },
  {
    id: 'panjang',
    name: 'Panjang',
    englishOrigin: 'Length',
    symbol: 'l',
    unitName: 'meter',
    unitSymbol: 'm',
    note: 'Huruf depan "Length" = l (kecil). Di soal gerak sering ditulis x, s, atau d sesuai konteks perpindahan.',
  },
  {
    id: 'waktu',
    name: 'Waktu',
    englishOrigin: 'Time',
    symbol: 't',
    unitName: 'sekon (detik)',
    unitSymbol: 's',
    note: 'Huruf depan "Time" = t (kecil) supaya tidak tertukar dengan T besar untuk suhu atau periode.',
  },
  {
    id: 'suhu',
    name: 'Suhu',
    englishOrigin: 'Temperature',
    symbol: 'T',
    unitName: 'Kelvin',
    unitSymbol: 'K',
    note: 'AWAS JEBAKAN! Satuan SI suhu adalah Kelvin (K), BUKAN Celcius (°C). Di bab Termodinamika wajib diubah ke Kelvin!',
    isTrap: true,
  },
  {
    id: 'arus',
    name: 'Kuat Arus Listrik',
    englishOrigin: 'Intensity (current)',
    symbol: 'i / I',
    unitName: 'ampere',
    unitSymbol: 'A',
    note: 'Bukan "strong flow", melainkan dari kata "Intensity"! Biasanya ditulis i kecil (atau I besar di bab listrik, tetap sah sesuai konteks).',
  },
  {
    id: 'zat',
    name: 'Jumlah Zat',
    englishOrigin: 'Number of moles (standar n)',
    symbol: 'n',
    unitName: 'mol',
    unitSymbol: 'mol',
    note: 'Mengikuti kebiasaan internasional yang menyatakan jumlah cacah dengan huruf n.',
  },
  {
    id: 'cahaya',
    name: 'Intensitas Cahaya',
    englishOrigin: 'Intensity (luminous)',
    symbol: 'I',
    unitName: 'candela',
    unitSymbol: 'cd',
    note: 'Memakai I besar untuk membedakannya dari kuat arus (i kecil). Satuannya candela (cd).',
  },
]

export function UnitsFoundingFathersBoard({ isDark }: UnitsFoundingFathersBoardProps) {
  const [selectedId, setSelectedId] = useState<string>('suhu')
  const [showUnitCompare, setShowUnitCompare] = useState<boolean>(false)

  const selected = BASE_QUANTITIES.find((q) => q.id === selectedId) ?? BASE_QUANTITIES[0]

  const boardBorder = isDark ? 'border-white/15 bg-[#101218]' : 'border-[#dfd5be] bg-[#faf6ec]'
  const subtleBoxCls = isDark
    ? 'rounded-xl border border-white/12 bg-white/[0.03]'
    : 'rounded-xl border border-slate-200 bg-slate-50'
  const blueInk = isDark ? '#60a5fa' : '#1d4ed8'
  const redInk = isDark ? '#f87171' : '#dc2626'
  const yellowBg = isDark ? 'rgba(250, 204, 21, 0.24)' : '#fef08a'
  const yellowText = isDark ? '#fef08a' : '#18181b'
  const mutedCls = isDark ? 'text-white/65' : 'text-slate-600'

  return (
    <div className="min-w-0 space-y-4">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: 7 Founding Fathers Interactive SI Table on Grid Paper */}
        <div className={`min-w-0 rounded-2xl border p-4 sm:p-5 xl:col-span-7 ${boardBorder}`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className="font-bold underline decoration-2 underline-offset-4"
              style={{ color: blueInk }}
            >
              7 Besaran Pokok SI (&ldquo;Founding Fathers&rdquo;)
            </span>
            <span
              className="rounded px-2 py-0.5 text-[11px] font-bold"
              style={{ backgroundColor: yellowBg, color: yellowText }}
            >
              Trik: Ambil Huruf Depan Bahasa Inggris!
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {BASE_QUANTITIES.map((q, idx) => {
              const active = q.id === selected.id
              return (
                <button
                  key={q.id}
                  type="button"
                  data-base-quantity={q.id}
                  onClick={() => setSelectedId(q.id)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? isDark
                        ? 'border-white bg-white text-[#0b0b0c]'
                        : 'border-slate-950 bg-slate-950 text-white'
                      : isDark
                        ? 'border-white/12 bg-white/[0.04] text-white/85 hover:bg-white/10'
                        : 'border-[#dfd5be] bg-white/90 text-slate-900 hover:bg-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-hud text-[10px] font-bold opacity-60">0{idx + 1}</span>
                      <span className="truncate text-xs font-bold">{q.name}</span>
                      {q.isTrap ? (
                        <span
                          className="rounded px-1 py-0.5 text-[9px] font-bold uppercase"
                          style={{
                            backgroundColor: active ? '#ef4444' : 'rgba(239,68,68,0.16)',
                            color: active ? '#ffffff' : redInk,
                          }}
                        >
                          Jebakan
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-[10px] opacity-70">{q.englishOrigin}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold">
                    <span
                      className="rounded px-1.5 py-0.5"
                      style={
                        active
                          ? { backgroundColor: '#fef08a', color: '#18181b' }
                          : { backgroundColor: yellowBg, color: yellowText }
                      }
                    >
                      {q.symbol}
                    </span>
                    <span className="opacity-75">→ {q.unitSymbol}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right: Selected Base Quantity Inspector + Unit Identity Demo */}
        <div className="flex min-w-0 flex-col justify-between gap-4 xl:col-span-5">
          <div className={`${subtleBoxCls} space-y-3 p-4`}>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-blue-500/15 px-2 py-0.5 font-hud text-[10px] font-bold uppercase tracking-wider text-blue-500">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Bedah Besaran Pokok
              </span>
              {selected.isTrap ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-500">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Sering Keliru!
                </span>
              ) : null}
            </div>

            <div>
              <h4 className="text-base font-bold">{selected.name}</h4>
              <p className={`mt-0.5 text-xs ${mutedCls}`}>
                Asal istilah: <strong>{selected.englishOrigin}</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div
                className={`rounded-lg border p-2.5 text-center ${
                  isDark ? 'border-white/10 bg-[#14151a]' : 'border-slate-200 bg-white'
                }`}
              >
                <p className={`text-[10px] font-semibold uppercase ${mutedCls}`}>Simbol</p>
                <p className="mt-1 font-mono text-lg font-extrabold">{selected.symbol}</p>
              </div>
              <div
                className={`rounded-lg border p-2.5 text-center ${
                  isDark ? 'border-white/10 bg-[#14151a]' : 'border-slate-200 bg-white'
                }`}
              >
                <p className={`text-[10px] font-semibold uppercase ${mutedCls}`}>Satuan SI</p>
                <p className="mt-1 font-mono text-sm font-extrabold text-red-500">
                  {selected.unitName} ({selected.unitSymbol})
                </p>
              </div>
            </div>

            <p className={`text-xs leading-relaxed ${mutedCls}`}>{selected.note}</p>
          </div>

          {/* Interactive Why Units Matter: 10 vs 100 */}
          <div className={`${subtleBoxCls} p-4`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Ruler className="h-4 w-4 text-blue-500" aria-hidden="true" />
                <p className="text-xs font-bold">Uji Identitas: 10 vs 100 — Mana Lebih Panjang?</p>
              </div>
              <button
                type="button"
                onClick={() => setShowUnitCompare((v) => !v)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  isDark
                    ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                    : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-100'
                }`}
              >
                {showUnitCompare ? 'Sembunyikan Satuan' : 'Buka Satuannya!'}
              </button>
            </div>

            {!showUnitCompare ? (
              <p className={`mt-2 text-xs leading-relaxed ${mutedCls}`}>
                Kalau hanya ditulis angka <strong>10</strong> dan <strong>100</strong> tanpa satuan,
                kita <strong>tidak bisa menentukan</strong> mana kayu yang lebih panjang! Klik{' '}
                <em>&ldquo;Buka Satuannya!&rdquo;</em> untuk melihat buktinya.
              </p>
            ) : (
              <div className="mt-2.5 space-y-2 text-xs">
                <div>
                  <div className="flex justify-between font-bold">
                    <span>Kayu A: 10 meter (= 1.000 cm)</span>
                    <span className="text-red-500">10× lebih panjang!</span>
                  </div>
                  <div className="mt-1 h-2.5 w-full rounded-full bg-red-500" />
                </div>
                <div>
                  <div className="flex justify-between font-semibold opacity-80">
                    <span>Kayu B: 100 cm (= 1 meter)</span>
                    <span>lebih pendek</span>
                  </div>
                  <div className="mt-1 h-2.5 w-[10%] rounded-full bg-blue-500" />
                </div>
                <p className={`pt-1 text-[11px] ${mutedCls}`}>
                  Itulah kenapa satuan adalah <strong>pembanding / identitas</strong> sebuah besaran!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
