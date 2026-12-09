import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

export function TriangleHeightAtFallback() {
  const gx = (t: number) => 50 + (t / 4) * 184
  const gy = (v: number) => 176 - (v / 12) * 132

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BANTUAN VISUAL · ASAL TINGGI SEGITIGA (a × t)
        </p>
      }
      insight="Tinggi segitiga bukan seluruh kecepatan akhir, melainkan selisih kenaikan kecepatan dari v₀ ke vₜ — tepat 4 loncatan +2 m/s!"
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 326 206"
              className="h-auto w-full"
              role="img"
              aria-label="Sorotan sisi tegak segitiga dari 4 ke 12 meter per detik terdiri dari 4 loncatan plus 2 meter per detik sehingga tinggi segitiga sama dengan a kali t"
            >
              <polygon
                points={`${gx(0)},${gy(4)} ${gx(4)},${gy(4)} ${gx(4)},${gy(12)}`}
                fill="rgba(246, 216, 120, 0.18)"
              />
              <g filter={filterUrl}>
                <line x1="50" y1="176" x2="254" y2="176" stroke={CHALK_PALETTE.white} strokeWidth="1.7" />
                <line x1="50" y1="176" x2="50" y2="28" stroke={CHALK_PALETTE.white} strokeWidth="1.7" />
                <line x1={gx(0)} y1={gy(4)} x2={gx(4)} y2={gy(4)} stroke={CHALK_PALETTE.blue} strokeWidth="1.8" strokeDasharray="5 4" />
                <line x1={gx(0)} y1={gy(4)} x2={gx(4)} y2={gy(12)} stroke={CHALK_PALETTE.amber} strokeWidth="2.8" />
                {/* Sisi tegak segitiga disorot coral + 4 tangga +2 */}
                <line x1={gx(4)} y1={gy(4)} x2={gx(4)} y2={gy(12)} stroke={CHALK_PALETTE.coral} strokeWidth="3.4" />
                {[4, 6, 8, 10, 12].map((v) => (
                  <line
                    key={`step-${v}`}
                    x1={gx(4) - 5}
                    y1={gy(v)}
                    x2={gx(4) + 5}
                    y2={gy(v)}
                    stroke={CHALK_PALETTE.coral}
                    strokeWidth="1.8"
                  />
                ))}
              </g>
              <g>
                <text x="50" y="20" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10" fontWeight="700">
                  v (m/s)
                </text>
                <text x="260" y="179" textAnchor="start" fill={CHALK_PALETTE.white} fontSize="10" fontWeight="700">
                  t (s)
                </text>
                <text x="42" y={gy(12) + 4} textAnchor="end" fill={CHALK_PALETTE.amber} fontSize="10" fontWeight="700">
                  12
                </text>
                <text x="42" y={gy(4) + 4} textAnchor="end" fill={CHALK_PALETTE.blue} fontSize="10" fontWeight="700">
                  4
                </text>
                <text x={gx(4)} y="193" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="10" fontWeight="700">
                  4 s
                </text>
                {[5, 7, 9, 11].map((midV) => (
                  <text
                    key={`jmp-${midV}`}
                    x={gx(4) + 12}
                    y={gy(midV) + 3}
                    textAnchor="start"
                    fill={CHALK_PALETTE.coral}
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    +2 m/s
                  </text>
                ))}
              </g>
            </svg>
          </div>

          <div className="space-y-2.5 md:col-span-6">
            <div className="rounded-xl border border-[#f2726f]/45 bg-[#f2726f]/[0.07] p-3.5">
              <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#f2726f] uppercase">
                Tinggi Segitiga = Total Loncatan Kecepatan
              </p>
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                <MathFormula
                  latex={`\\begin{aligned} \\Delta v &= v_t - v_0 \\\\ &= a \\times t \\\\ &= 2 \\times 4 \\\\ &= 8\\text{ m/s} \\end{aligned}`}
                  displayMode
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                Karena tiap detik naik <MathFormula latex="2\text{ m/s}" />, dalam{' '}
                <MathFormula latex="4\text{ s}" /> sisi tegak segitiga tepat setinggi{' '}
                <MathFormula latex="8\text{ m/s}" />.
              </p>
            </div>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
