import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathRoot } from '../../ui/MathRoot'
import { SvgFraction } from '../../ui/SvgFraction'
import { SvgRadical } from '../../ui/SvgRadical'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface PendulumDimensionDisguiseProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type PendulumChoice = 'L_over_g' | 'g_over_L'

export function PendulumDimensionDisguise({
  step,
  callbacks,
  isSolved,
}: PendulumDimensionDisguiseProps) {
  const [picked, setPicked] = useState<PendulumChoice | null>(isSolved ? 'L_over_g' : null)

  const handlePick = (choice: PendulumChoice) => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setPicked(choice)

    if (choice === 'L_over_g') {
      window.setTimeout(() => chalkSfx.correct(), 180)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    window.setTimeout(() => chalkSfx.nudge(), 180)
    const wrongFb = step.feedback?.incorrect.inverted
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`pendulum-dim-${picked ?? 'idle'}`}
      insight={
        picked === 'L_over_g' ? (
          <>
            Tanpa menghafal, analisis dimensi memastikan hanya <MathRoot>L/g</MathRoot> yang
            menghasilkan dimensi waktu [T]!
          </>
        ) : (
          'Ingat: 2π hanya angka biasa (tanpa dimensi). Cek pecahan di dalam akar mana yang menyisakan [T]!'
        )
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handlePick('L_over_g')}
            aria-label="T sama dengan 2 pi akar L per g"
            className={`inline-flex min-h-14 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-center font-hud text-base font-bold transition-transform active:scale-[0.98] cursor-pointer ${
              picked === 'L_over_g'
                ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                : 'border-[#2a2e3a] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
            }`}
          >
            <span>T = 2π</span>
            <MathRoot numerator="L" denominator="g" />
          </button>
          <button
            type="button"
            onClick={() => handlePick('g_over_L')}
            aria-label="T sama dengan 2 pi akar g per L"
            className={`inline-flex min-h-14 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-center font-hud text-base font-bold transition-transform active:scale-[0.98] cursor-pointer ${
              picked === 'g_over_L'
                ? 'border-[#f2726f] bg-[#241416] text-[#f2726f]'
                : 'border-[#2a2e3a] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
            }`}
          >
            <span>T = 2π</span>
            <MathRoot numerator="g" denominator="L" />
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 242"
          className="h-auto w-full"
          role="img"
          aria-label="Eksperimen bandul dan uji dimensi antara akar L per g dan akar g per L"
        >
          {/* Bandul di sisi kiri */}
          <g>
            <g filter={filterUrl}>
              <line x1="56" y1="36" x2="156" y2="36" stroke={CHALK_PALETTE.white} strokeWidth="2.6" />
              <line x1="106" y1="36" x2="146" y2="158" stroke={CHALK_PALETTE.blue} strokeWidth="2.4" />
              <circle cx="146" cy="164" r="14" fill="#1c2233" stroke={CHALK_PALETTE.white} strokeWidth="2.4" />
            </g>
            {/* Garis vertikal acuan */}
            <line
              x1="106"
              y1="36"
              x2="106"
              y2="184"
              stroke={CHALK_PALETTE.guide}
              strokeWidth="1.3"
              strokeDasharray="4 4"
            />
            {/* Lintasan ayunan */}
            <path
              d="M 62 164 Q 106 196 150 164"
              fill="none"
              stroke={CHALK_PALETTE.amber}
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
            <text x="142" y="96" fontSize="13" fontWeight="700" fill={CHALK_PALETTE.blue} className="font-hud">
              L
            </text>
            <text x="106" y="208" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.amber} className="font-hud">
              1 ayunan = T
            </text>
            {/* Panah gravitasi g */}
            <line x1="60" y1="74" x2="60" y2="122" stroke={CHALK_PALETTE.coral} strokeWidth="2" />
            <path d="M 55 114 L 60 124 L 65 114" fill="none" stroke={CHALK_PALETTE.coral} strokeWidth="2" />
            <text x="44" y="102" fontSize="12" fontWeight="700" fill={CHALK_PALETTE.coral} className="font-hud">
              g
            </text>
          </g>

          {/* Pemisah */}
          <line x1="192" y1="24" x2="192" y2="218" stroke="#242731" strokeWidth="1" strokeDasharray="4 4" />

          {/* Area Uji Dimensi di sisi kanan */}
          <text x="416" y="30" textAnchor="middle" fontSize="11.5" fill={CHALK_PALETTE.muted} className="font-hud">
            Target sisi kiri: T = [T]  ·  Diketahui: L = [L], g = [L]/[T]²
          </text>

          {!picked ? (
            <g>
              <rect
                x="222"
                y="64"
                width="388"
                height="122"
                rx="12"
                fill="#12151e"
                stroke="#2a2e3a"
                strokeWidth="1.6"
                strokeDasharray="6 5"
              />
              <text x="416" y="118" textAnchor="middle" fontSize="15" fontWeight="700" fill={CHALK_PALETTE.white}>
                Cek Mana yang Menghasilkan [T]
              </text>
              <text x="416" y="144" textAnchor="middle" fontSize="12" fill={CHALK_PALETTE.muted}>
                Pilih salah satu rumus di bawah untuk membedah dimensinya
              </text>
            </g>
          ) : picked === 'L_over_g' ? (
            <g>
              {/* Akar penuh bertopi menaungi pecahan [L] / ([L] / [T]²) tanpa tanda kurung */}
              <SvgRadical
                x={226}
                topY={66}
                bottomY={144}
                roofWidth={108}
                color={CHALK_PALETTE.white}
                strokeWidth={2.3}
                filterUrl={filterUrl}
              >
                <text x="302" y="96" textAnchor="middle" fontSize="20" fontWeight="700" fill={CHALK_PALETTE.blue} className="font-hud">
                  [L]
                </text>
                <line x1="258" y1="108" x2="346" y2="108" stroke={CHALK_PALETTE.white} strokeWidth="2.2" filter={filterUrl} />
                <text x="302" y="136" textAnchor="middle" fontSize="19" fontWeight="700" className="font-hud">
                  <tspan fill={CHALK_PALETTE.blue}>[L]</tspan>
                  <tspan fill={CHALK_PALETTE.white}> / </tspan>
                  <tspan fill={CHALK_PALETTE.amber}>[T]²</tspan>
                </text>

                {/* Coretan kapur [L] atas dan bawah di bawah atap akar */}
                <line
                  x1="284"
                  y1="100"
                  x2="320"
                  y2="78"
                  stroke={CHALK_PALETTE.coral}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  filter={filterUrl}
                  data-chalk-draw="true"
                  data-chalk-dur="320"
                />
                <line
                  x1="264"
                  y1="140"
                  x2="296"
                  y2="118"
                  stroke={CHALK_PALETTE.coral}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  filter={filterUrl}
                  data-chalk-draw="true"
                  data-chalk-delay="160"
                  data-chalk-dur="320"
                />
              </SvgRadical>

              {/* Hasil penyederhanaan: = √([T]²) bertopi penuh = [T] */}
              <text x="384" y="116" textAnchor="middle" fontSize="20" fill={CHALK_PALETTE.green} className="font-hud">
                =
              </text>

              <SvgRadical
                x={404}
                topY={88}
                bottomY={122}
                roofWidth={56}
                color={CHALK_PALETTE.amber}
                strokeWidth={2.2}
                filterUrl={filterUrl}
              >
                <text x="444" y="116" textAnchor="middle" fontSize="20" fontWeight="700" fill={CHALK_PALETTE.amber} className="font-hud">
                  [T]²
                </text>
              </SvgRadical>

              <text x="506" y="116" textAnchor="middle" fontSize="20" fill={CHALK_PALETTE.green} className="font-hud">
                =
              </text>
              <text x="556" y="116" textAnchor="middle" fontSize="24" fontWeight="700" fill={CHALK_PALETTE.green} className="font-hud">
                [T]
              </text>

              <rect x="206" y="168" width="416" height="42" rx="10" fill="#12201b" stroke={CHALK_PALETTE.green} strokeWidth="1.8" />
              <text x="414" y="193" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.green} className="font-hud">
                SAH! Kiri [T] = Kanan [T] · Rumus bandul terbukti benar!
              </text>
            </g>
          ) : (
            <g>
              {/* Akar penuh bertopi menaungi pecahan salah ([L] / [T]²) / [L] tanpa tanda kurung */}
              <SvgRadical
                x={224}
                topY={66}
                bottomY={144}
                roofWidth={110}
                color={CHALK_PALETTE.white}
                strokeWidth={2.3}
                filterUrl={filterUrl}
              >
                <text x="302" y="96" textAnchor="middle" fontSize="19" fontWeight="700" className="font-hud">
                  <tspan fill={CHALK_PALETTE.blue}>[L]</tspan>
                  <tspan fill={CHALK_PALETTE.white}> / </tspan>
                  <tspan fill={CHALK_PALETTE.amber}>[T]²</tspan>
                </text>
                <line x1="256" y1="108" x2="346" y2="108" stroke={CHALK_PALETTE.white} strokeWidth="2.2" filter={filterUrl} />
                <text x="302" y="136" textAnchor="middle" fontSize="20" fontWeight="700" fill={CHALK_PALETTE.blue} className="font-hud">
                  [L]
                </text>

                {/* Coretan kapur [L] */}
                <line
                  x1="262"
                  y1="100"
                  x2="294"
                  y2="78"
                  stroke={CHALK_PALETTE.coral}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  filter={filterUrl}
                  data-chalk-draw="true"
                  data-chalk-dur="320"
                />
                <line
                  x1="284"
                  y1="140"
                  x2="320"
                  y2="118"
                  stroke={CHALK_PALETTE.coral}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  filter={filterUrl}
                  data-chalk-draw="true"
                  data-chalk-delay="160"
                  data-chalk-dur="320"
                />
              </SvgRadical>

              <text x="386" y="116" textAnchor="middle" fontSize="20" fill={CHALK_PALETTE.coral} className="font-hud">
                =
              </text>
              <SvgFraction
                x={464}
                y={116}
                numerator="1"
                denominator="[T]"
                color={CHALK_PALETTE.coral}
                fontSize={17}
                barWidth={36}
                strokeWidth={2}
                filterUrl={filterUrl}
              />
              <text x="552" y="116" textAnchor="middle" fontSize="20" fontWeight="700" fill={CHALK_PALETTE.coral} className="font-hud">
                ≠ [T]
              </text>

              <rect x="206" y="168" width="416" height="42" rx="10" fill="#241416" stroke={CHALK_PALETTE.coral} strokeWidth="1.8" />
              <text x="414" y="193" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={CHALK_PALETTE.coral} className="font-hud">
                DITOLAK · Hasilnya 1/[T] (frekuensi), bukan waktu [T]!
              </text>
            </g>
          )}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
