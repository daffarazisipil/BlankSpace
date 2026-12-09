import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

export function ExtremeAngleShadowFallback() {
  const [angle, setAngle] = useState<0 | 90>(0)

  const handleSet = (next: 0 | 90) => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(next === 90)
    window.setTimeout(() => chalkSfx.snap(), 80)
    setAngle(next)
  }

  const isZero = angle === 0

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`vmath-fallback-${angle}`}
      insight={
        isZero
          ? 'Di 0° panah tidur rata di lantai: 100% panjangnya jadi bayangan lantai (cos 0° = 1) dan 0% di tembok (sin 0° = 0).'
          : 'Di 90° panah berdiri tegak sejajar tembok: bayangan lantai habis 0% (cos 90° = 0) dan 100% jatuh di tembok (sin 90° = 1).'
      }
      bottomSlot={
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleSet(0)}
            className={`min-h-12 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
              isZero
                ? 'border-[#f6e27f] bg-[#221f13] text-[#f6e27f]'
                : 'border-[#2a2e3a] bg-[#13151b] text-[#c7cad4] hover:border-[#4b5163]'
            }`}
          >
            Putar ke 0° (Tidur Rata)
          </button>
          <button
            type="button"
            onClick={() => handleSet(90)}
            className={`min-h-12 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
              !isZero
                ? 'border-[#f2726f] bg-[#241416] text-[#f2726f]'
                : 'border-[#2a2e3a] bg-[#13151b] text-[#c7cad4] hover:border-[#4b5163]'
            }`}
          >
            Putar ke 90° (Tegak Lurus)
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          {/* KIRI: Ilustrasi SVG Posisi Ekstrem 0° / 90° */}
          <div className="md:col-span-6">
            <svg
              viewBox="0 0 306 228"
              className="h-auto w-full"
              role="img"
              aria-label="Perbandingan bayangan lantai dan tembok pada sudut ekstrem 0 derajat dan 90 derajat"
            >
              <g filter={filterUrl}>
                <line x1="90" y1="184" x2="286" y2="184" stroke={CHALK_PALETTE.muted} strokeWidth="2" />
                <line x1="90" y1="184" x2="90" y2="38" stroke={CHALK_PALETTE.muted} strokeWidth="2" />
              </g>

              <ChalkArrow
                x1={90}
                y1={184}
                x2={isZero ? 250 : 90}
                y2={isZero ? 184 : 52}
                color={CHALK_PALETTE.blue}
                strokeWidth={4}
                showOriginDot
                filterUrl={filterUrl}
              />

              <g filter={filterUrl}>
                {isZero ? (
                  <line
                    x1="90"
                    y1="194"
                    x2="250"
                    y2="194"
                    stroke={CHALK_PALETTE.amber}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                ) : (
                  <line
                    x1="78"
                    y1="184"
                    x2="78"
                    y2="52"
                    stroke={CHALK_PALETTE.coral}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                )}
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="170" y="214" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="11.5" fontWeight="700">
                  Lantai (X): {isZero ? '100% (10 N)' : '0% (0 N)'}
                </text>
                <text x="70" y="122" textAnchor="end" fill={CHALK_PALETTE.coral} fontSize="11.5" fontWeight="700">
                  {isZero ? '0%' : '100%'}
                </text>
                <text x="70" y="137" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10">
                  Dinding (Y)
                </text>
              </g>
            </svg>
          </div>

          {/* KANAN: Hitungan KaTeX ('=' Sejajar Vertikal) */}
          <div className="space-y-3 md:col-span-6">
            <p className="font-hud text-[11px] font-bold tracking-wide text-[#9ea2b0] uppercase">
              {isZero ? 'Posisi 0° · Tidur Rata di Lantai' : 'Posisi 90° · Berdiri Tegak'}
            </p>

            <div className="rounded-xl border border-[#f6d878]/50 bg-[#f6d878]/[0.07] p-3.5">
              <p className="mb-1 text-xs font-bold text-[#f6d878]">
                Bayangan Lantai = {isZero ? '100%' : '0%'} (<MathFormula latex={`\\cos ${angle}^\\circ = ${isZero ? 1 : 0}`} />)
              </p>
              <div className="overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                <MathFormula
                  latex={`\\begin{aligned} F_x &= 10 \\times \\cos ${angle}^\\circ \\\\ &= 10 \\times ${isZero ? 1 : 0} \\\\ &= ${isZero ? 10 : 0}\\text{ N} \\end{aligned}`}
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#f2726f]/50 bg-[#f2726f]/[0.07] p-3.5">
              <p className="mb-1 text-xs font-bold text-[#f2726f]">
                Bayangan Tembok = {isZero ? '0%' : '100%'} (<MathFormula latex={`\\sin ${angle}^\\circ = ${isZero ? 0 : 1}`} />)
              </p>
              <div className="overflow-x-auto overflow-y-hidden py-1 text-xs text-[#f4f3ef] sm:text-sm">
                <MathFormula
                  latex={`\\begin{aligned} F_y &= 10 \\times \\sin ${angle}^\\circ \\\\ &= 10 \\times ${isZero ? 0 : 1} \\\\ &= ${isZero ? 0 : 10}\\text{ N} \\end{aligned}`}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
