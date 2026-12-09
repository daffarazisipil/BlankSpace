import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

export function UnitCancelAreaFallback() {
  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey="m1d-unit-cancel"
      insight="Bukan sulap! Satuan tinggi (m/s) dikali lebar (s) langsung saling mencoret detik hingga tersisa satuan jarak (m)."
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Persegi Panjang Satuan Tinggi x Lebar */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 300 200"
              className="h-auto w-full"
              role="img"
              aria-label="Persegi panjang bertinggi 4 meter per detik dan lebar 5 detik menghasilkan luas 20 meter"
            >
              <g filter={filterUrl}>
                <rect
                  x="86"
                  y="44"
                  width="164"
                  height="96"
                  rx="6"
                  fill="rgba(127, 209, 168, 0.14)"
                  stroke={CHALK_PALETTE.green}
                  strokeWidth="2.4"
                />
              </g>
              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="74" y="88" textAnchor="end" fill={CHALK_PALETTE.amber} fontSize="12" fontWeight="700">
                  Tinggi
                </text>
                <text x="74" y="106" textAnchor="end" fill={CHALK_PALETTE.amber} fontSize="11.5" fontWeight="700">
                  4 m/s
                </text>
                <text x="168" y="164" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="12" fontWeight="700">
                  Lebar = 5 s
                </text>
                <text x="168" y="96" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="14" fontWeight="700">
                  Luas = 20 m
                </text>
              </g>
            </svg>
          </div>

          {/* KANAN: Coret Satuan KaTeX ('=' Sejajar Vertikal) */}
          <div className="space-y-3 md:col-span-6">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              Bukti Dimensi Satuan (Nyambung ke Materi Sebelumnya)
            </p>
            <div className="rounded-xl border border-[#7fd1a8]/50 bg-[#7fd1a8]/[0.07] p-3.5">
              <div className="overflow-x-auto overflow-y-hidden py-1 text-sm text-[#f4f3ef]">
                <MathFormula
                  latex={`\\begin{aligned} \\text{Luas} &= \\text{Tinggi} \\times \\text{Lebar} \\\\[4pt] &= 4\\,\\frac{\\text{m}}{\\text{s}} \\times 5\\,\\text{s} \\\\[4pt] &= 20\\text{ m} \\end{aligned}`}
                  displayMode
                />
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#d8dae2]">
              Satuan <MathFormula latex="\text{s}" /> di bawah pecahan dan di kanan saling habis, menyisakan tepat satuan jarak{' '}
              <strong className="text-[#7fd1a8]">meter (m)</strong>!
            </p>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
