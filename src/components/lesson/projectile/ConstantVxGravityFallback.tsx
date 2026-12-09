import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

export function ConstantVxGravityFallback() {
  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BANTUAN VISUAL · KENAPA vₓ TIDAK IKUT MELAMBAT?
        </p>
      }
      insight="Gravitasi hanya menarik lurus ke bawah (Sumbu Y). Tidak ada tarikan kiri/kanan pada Sumbu X, jadi vₓ tetap awet konstan!"
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 310 190"
              className="h-auto w-full"
              role="img"
              aria-label="Bola di udara memiliki percepatan gravitasi lurus ke bawah pada sumbu Y dan percepatan nol pada sumbu X sehingga kecepatan mendatar v x selalu konstan"
            >
              <g filter={filterUrl}>
                {/* Garis bantu sumbu X dan Y di sekitar bola */}
                <line x1="60" y1="84" x2="250" y2="84" stroke={CHALK_PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 4" />
                <circle cx="150" cy="84" r="13" fill="#151822" stroke={CHALK_PALETTE.blue} strokeWidth="2.4" />
              </g>

              {/* Panah vx ke kanan (konstan) */}
              <ChalkArrow x1={166} y1={84} x2={244} y2={84} color={CHALK_PALETTE.amber} strokeWidth={3} filterUrl={filterUrl} />
              {/* Panah gravitasi lurus ke bawah */}
              <ChalkArrow x1={150} y1={100} x2={150} y2={162} color={CHALK_PALETTE.coral} strokeWidth={3.2} filterUrl={filterUrl} />

              <g>
                <text x="206" y="72" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="10.2" fontWeight="700">
                  vₓ = 15 m/s (tetap)
                </text>
                <text x="150" y="34" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="10" fontWeight="700">
                  Sumbu X: aₓ = 0 (tidak ada tarikan!)
                </text>
                <text x="164" y="136" textAnchor="start" fill={CHALK_PALETTE.coral} fontSize="10.2" fontWeight="700">
                  aᵧ = −10 m/s²
                </text>
                <text x="164" y="151" textAnchor="start" fill={CHALK_PALETTE.muted} fontSize="9.2">
                  (lurus ke bawah saja)
                </text>
              </g>
            </svg>
          </div>

          <div className="md:col-span-6">
            <div className="rounded-xl border border-[#f6d878]/45 bg-[#f6d878]/[0.06] p-3.5">
              <p className="mb-1.5 font-hud text-[11px] font-bold tracking-wide text-[#f6d878] uppercase">
                Percepatan di Kedua Sumbu
              </p>
              <div className="overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#f4f3ef] sm:text-sm">
                <MathFormula
                  latex={`\\begin{aligned} a_x &= 0\\text{ m/s}^2 \\\\ v_x &= v_{0x} \\text{ (selalu konstan)} \\\\[4pt] a_y &= -10\\text{ m/s}^2 \\\\ v_y &= v_{0y} - g t \\end{aligned}`}
                  displayMode
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                Karena tarikan gravitasi tegak lurus dengan arah mendatar, gravitasi sama sekali tidak bisa
                memperlambat maupun mempercepat laju ke samping (jika hambatan udara diabaikan).
              </p>
            </div>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
