import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

export function NegativeDeltaYFallback() {
  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BANTUAN VISUAL · KENAPA Δy BERTANDA MINUS?
        </p>
      }
      insight="Karena gerak batu mengarah turun (berlawanan dengan sumbu +y ke atas), perpindahannya wajib negatif: −45 m."
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 300 206"
              className="h-auto w-full"
              role="img"
              aria-label="Garis ukur vertikal dari posisi awal 45 meter turun ke posisi akhir 0 meter menghasilkan perpindahan minus 45 meter"
            >
              <g filter={filterUrl}>
                <line x1="94" y1="24" x2="94" y2="184" stroke={CHALK_PALETTE.white} strokeWidth="2" />
                <circle cx="94" cy="40" r="5" fill={CHALK_PALETTE.amber} />
                <circle cx="94" cy="176" r="5" fill={CHALK_PALETTE.green} />
              </g>
              <ChalkArrow
                x1={140}
                y1={42}
                x2={140}
                y2={172}
                color={CHALK_PALETTE.coral}
                strokeWidth={3.2}
                filterUrl={filterUrl}
              />
              <g>
                <text x="94" y="16" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="10" fontWeight="700">
                  +y (Atas)
                </text>
                <text x="84" y="44" textAnchor="end" fill={CHALK_PALETTE.amber} fontSize="10" fontWeight="700">
                  y awal = 45 m
                </text>
                <text x="84" y="180" textAnchor="end" fill={CHALK_PALETTE.green} fontSize="10" fontWeight="700">
                  y akhir = 0 m
                </text>
                <text x="154" y="106" textAnchor="start" fill={CHALK_PALETTE.coral} fontSize="11" fontWeight="700">
                  Δy = −45 m
                </text>
                <text x="154" y="121" textAnchor="start" fill={CHALK_PALETTE.muted} fontSize="9.5">
                  (turun ke bawah)
                </text>
              </g>
            </svg>
          </div>

          <div className="md:col-span-6">
            <div className="rounded-xl border border-[#f2726f]/45 bg-[#f2726f]/[0.07] p-3.5">
              <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#f2726f] uppercase">
                Perpindahan = Akhir − Awal
              </p>
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                <MathFormula
                  latex={`\\begin{aligned} \\Delta y &= y_{\\text{akhir}} - y_{\\text{awal}} \\\\ &= 0 - 45 \\\\ &= -45\\text{ m} \\end{aligned}`}
                  displayMode
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                Tanda minus pada <MathFormula latex="\Delta y = -45\text{ m}" /> cocok dengan{' '}
                <MathFormula latex="a = -10\text{ m/s}^2" />, sehingga saat dibagi nanti tanda minusnya saling
                menghilangkan dan menghasilkan <MathFormula latex="t^2 = 9" /> (positif)!
              </p>
            </div>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
