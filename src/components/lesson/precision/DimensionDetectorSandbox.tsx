import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { SvgFraction } from '../../ui/SvgFraction'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface DimensionDetectorSandboxProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type FormulaId = 's-vt' | 's-vdivt' | 'f-ma' | 'f-mv'

export function DimensionDetectorSandbox({
  step,
  callbacks,
  isSolved,
}: DimensionDetectorSandboxProps) {
  const [round, setRound] = useState<1 | 2>(isSolved ? 2 : 1)
  const [testedFormula, setTestedFormula] = useState<FormulaId | null>(isSolved ? 'f-ma' : null)
  const [round1Passed, setRound1Passed] = useState<boolean>(isSolved)

  const handleTest = (formula: FormulaId) => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setTestedFormula(formula)

    if (formula === 's-vt') {
      window.setTimeout(() => chalkSfx.snap(), 180)
      setRound1Passed(true)
      return
    }

    if (formula === 's-vdivt') {
      window.setTimeout(() => chalkSfx.nudge(), 180)
      const wrongFb = step.feedback?.incorrect.wrongDist
      if (wrongFb) {
        callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
      }
      return
    }

    if (formula === 'f-ma') {
      window.setTimeout(() => chalkSfx.correct(), 200)
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    if (formula === 'f-mv') {
      window.setTimeout(() => chalkSfx.nudge(), 180)
      const wrongFb = step.feedback?.incorrect.wrongForce
      if (wrongFb) {
        callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
      }
    }
  }

  const isValidResult = testedFormula === 's-vt' || testedFormula === 'f-ma'
  const isInvalidResult = testedFormula === 's-vdivt' || testedFormula === 'f-mv'

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`dim-${round}-${testedFormula ?? 'idle'}`}
      topSlot={
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#242731] bg-[#13151b] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#f2726f]/40 bg-[#f2726f]/10 px-2 py-1 font-hud font-bold text-[#f2726f]">
              [M] Massa
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#6ca6ff]/40 bg-[#6ca6ff]/10 px-2 py-1 font-hud font-bold text-[#6ca6ff]">
              [L] Panjang
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#f6d878]/40 bg-[#f6d878]/10 px-2 py-1 font-hud font-bold text-[#f6d878]">
              [T] Waktu
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                chalkSfx.switchClick(false)
                setRound(1)
                setTestedFormula(null)
              }}
              className={`h-8 rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                round === 1
                  ? 'bg-[#f4f3ef] text-[#101115]'
                  : 'text-[#9ea2b0] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              Uji 1: Jarak (s)
            </button>
            <button
              type="button"
              onClick={() => {
                chalkSfx.switchClick(true)
                setRound(2)
                setTestedFormula(null)
              }}
              className={`h-8 rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                round === 2
                  ? 'bg-[#f4f3ef] text-[#101115]'
                  : 'text-[#9ea2b0] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              Uji 2: Gaya (F)
            </button>
          </div>
        </div>
      }
      insight={
        isSolved
          ? 'Dimensi kiri dan kanan wajib identik! Kalau satu pangkat saja meleset, rumus itu langsung gugur secara fisika.'
          : round === 1
            ? round1Passed
              ? 's = v · t terbukti sah karena [T] atas-bawah saling coret! Sekarang lanjut ke "Uji 2: Gaya (F)".'
              : 'Klik kedua calon rumus jarak di bawah untuk melihat [T] mana yang saling menyederhanakan.'
            : 'Sekarang uji rumus gaya F (dimensi [M][L][T]⁻²): bandingkan F = m · a dengan F = m · v!'
      }
      bottomSlot={
        <div className="space-y-2.5 rounded-xl border border-[#242731] bg-[#13151b] p-3.5">
          {round === 1 ? (
            <>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleTest('s-vt')}
                  className={`min-h-11 rounded-lg border px-4 font-hud text-sm font-bold transition-transform active:scale-[0.98] cursor-pointer ${
                    testedFormula === 's-vt'
                      ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                      : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163]'
                  }`}
                >
                  Uji Rumus: s = v · t
                </button>
                <button
                  type="button"
                  onClick={() => handleTest('s-vdivt')}
                  className={`min-h-11 rounded-lg border px-4 font-hud text-sm font-bold transition-transform active:scale-[0.98] cursor-pointer ${
                    testedFormula === 's-vdivt'
                      ? 'border-[#f2726f] bg-[#241416] text-[#f2726f]'
                      : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                Uji Rumus: <MathFormula latex="s = \frac{v}{t}" />
              </span>
                </button>
              </div>
              {round1Passed ? (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      chalkSfx.switchClick(true)
                      setRound(2)
                      setTestedFormula(null)
                    }}
                    className="h-9 rounded-lg bg-[#f6d878] px-3.5 text-xs font-bold text-[#101115] cursor-pointer"
                  >
                    Lanjut ke Uji 2: F = m · a →
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleTest('f-ma')}
                className={`min-h-11 rounded-lg border px-4 font-hud text-sm font-bold transition-transform active:scale-[0.98] cursor-pointer ${
                  testedFormula === 'f-ma'
                    ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                    : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163]'
                }`}
              >
                Uji Rumus: F = m · a
              </button>
              <button
                type="button"
                onClick={() => handleTest('f-mv')}
                className={`min-h-11 rounded-lg border px-4 font-hud text-sm font-bold transition-transform active:scale-[0.98] cursor-pointer ${
                  testedFormula === 'f-mv'
                    ? 'border-[#f2726f] bg-[#241416] text-[#f2726f]'
                    : 'border-[#2a2e3a] bg-[#181b23] text-[#f4f3ef] hover:border-[#4b5163]'
                }`}
              >
                Uji Rumus: F = m · v
              </button>
            </div>
          )}
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 242"
          className="h-auto w-full"
          role="img"
          aria-label="Papan tulis detektor kebohongan rumus menggunakan dimensi M, L, dan T"
        >
          {/* Kamus mini dimensi di baris atas papan */}
          <text x="320" y="24" textAnchor="middle" fontSize="11.5" fill={CHALK_PALETTE.muted} className="font-hud">
            {round === 1
              ? 'Bekal: jarak s = [L]  ·  kecepatan v = [L] / [T]  ·  waktu t = [T]'
              : 'Bekal: gaya F = [M][L][T]⁻²  ·  massa m = [M]  ·  percepatan a = [L][T]⁻²'}
          </text>

          {/* Status Idle */}
          {!testedFormula ? (
            <g>
              <rect
                x="110"
                y="68"
                width="420"
                height="110"
                rx="12"
                fill="#12151e"
                stroke="#2a2e3a"
                strokeWidth="1.8"
                strokeDasharray="6 5"
              />
              <text
                x="320"
                y="116"
                textAnchor="middle"
                fontSize="16"
                fontWeight="700"
                fill={CHALK_PALETTE.white}
              >
                {round === 1 ? 'Pilih s = v · t atau s = v / t' : 'Pilih F = m · a atau F = m · v'}
              </text>
              <text x="320" y="144" textAnchor="middle" fontSize="12" fill={CHALK_PALETTE.muted}>
                Klik tombol di bawah untuk memecah rumusnya jadi [M], [L], dan [T]
              </text>
            </g>
          ) : null}

          {/* Kasus 1A: s = v · t (SAH, [T] atas-bawah dicoret!) */}
          {testedFormula === 's-vt' ? (
            <g>
              <text x="118" y="120" textAnchor="middle" fontSize="26" fontWeight="700" fill={CHALK_PALETTE.blue} className="font-hud">
                [L]
              </text>
              <text x="192" y="120" textAnchor="middle" fontSize="24" fontWeight="700" fill={CHALK_PALETTE.white} className="font-hud">
                =
              </text>

              {/* Pecahan [L] / [T] */}
              <SvgFraction
                x={274}
                y={120}
                numerator="[L]"
                denominator="[T]"
                numeratorColor={CHALK_PALETTE.blue}
                denominatorColor={CHALK_PALETTE.amber}
                color={CHALK_PALETTE.white}
                fontSize={22}
                barWidth={60}
                strokeWidth={2.4}
                filterUrl={filterUrl}
              />

              {/* Tanda kali & [T] atas */}
              <text x="334" y="120" textAnchor="middle" fontSize="24" fontWeight="700" fill={CHALK_PALETTE.white} className="font-hud">
                ·
              </text>
              <text x="382" y="120" textAnchor="middle" fontSize="24" fontWeight="700" fill={CHALK_PALETTE.amber} className="font-hud">
                [T]
              </text>

              {/* Coretan kapur menyederhanakan [T] atas & bawah */}
              <line
                x1="252"
                y1="146"
                x2="296"
                y2="118"
                stroke={CHALK_PALETTE.coral}
                strokeWidth="3.2"
                strokeLinecap="round"
                filter={filterUrl}
                data-chalk-draw="true"
                data-chalk-dur="360"
              />
              <line
                x1="360"
                y1="126"
                x2="404"
                y2="96"
                stroke={CHALK_PALETTE.coral}
                strokeWidth="3.2"
                strokeLinecap="round"
                filter={filterUrl}
                data-chalk-draw="true"
                data-chalk-delay="180"
                data-chalk-dur="360"
              />

              {/* Panah hasil */}
              <text x="456" y="120" textAnchor="middle" fontSize="22" fill={CHALK_PALETTE.green} className="font-hud">
                →
              </text>
              <text x="536" y="120" textAnchor="middle" fontSize="24" fontWeight="700" fill={CHALK_PALETTE.green} className="font-hud">
                [L] = [L]
              </text>
            </g>
          ) : null}

          {/* Kasus 1B: s = v / t (MUSTAHIL) */}
          {testedFormula === 's-vdivt' ? (
            <g>
              <text x="112" y="120" textAnchor="middle" fontSize="26" fontWeight="700" fill={CHALK_PALETTE.blue} className="font-hud">
                [L]
              </text>
              <text x="182" y="120" textAnchor="middle" fontSize="24" fontWeight="700" fill={CHALK_PALETTE.coral} className="font-hud">
                ≠
              </text>
              <SvgFraction
                x={272}
                y={120}
                numerator="[L]"
                denominator="[T] · [T]"
                numeratorColor={CHALK_PALETTE.blue}
                denominatorColor={CHALK_PALETTE.amber}
                color={CHALK_PALETTE.white}
                fontSize={21}
                barWidth={92}
                strokeWidth={2.4}
                filterUrl={filterUrl}
              />
              <text x="366" y="120" textAnchor="middle" fontSize="22" fill={CHALK_PALETTE.coral} className="font-hud">
                →
              </text>
              <text x="456" y="120" textAnchor="middle" fontSize="22" fontWeight="700" fill={CHALK_PALETTE.coral} className="font-hud">
                [L] ≠
              </text>
              <SvgFraction
                x={518}
                y={120}
                numerator="[L]"
                denominator="[T]²"
                color={CHALK_PALETTE.coral}
                fontSize={20}
                barWidth={46}
                strokeWidth={2.2}
                filterUrl={filterUrl}
              />
            </g>
          ) : null}

          {/* Kasus 2A: F = m · a (SAH) */}
          {testedFormula === 'f-ma' ? (
            <g>
              <text x="150" y="120" textAnchor="middle" fontSize="22" fontWeight="700" fill={CHALK_PALETTE.white} className="font-hud">
                <tspan fill={CHALK_PALETTE.coral}>[M]</tspan>
                <tspan fill={CHALK_PALETTE.blue}>[L]</tspan>
                <tspan fill={CHALK_PALETTE.amber}>[T]⁻²</tspan>
              </text>
              <text x="268" y="120" textAnchor="middle" fontSize="24" fontWeight="700" fill={CHALK_PALETTE.green} className="font-hud">
                =
              </text>
              <text x="424" y="120" textAnchor="middle" fontSize="22" fontWeight="700" className="font-hud">
                <tspan fill={CHALK_PALETTE.coral}>[M]</tspan>
                <tspan fill={CHALK_PALETTE.white}> · (</tspan>
                <tspan fill={CHALK_PALETTE.blue}>[L]</tspan>
                <tspan fill={CHALK_PALETTE.amber}>[T]⁻²</tspan>
                <tspan fill={CHALK_PALETTE.white}>)</tspan>
              </text>
            </g>
          ) : null}

          {/* Kasus 2B: F = m · v (MUSTAHIL) */}
          {testedFormula === 'f-mv' ? (
            <g>
              <text x="150" y="120" textAnchor="middle" fontSize="22" fontWeight="700" className="font-hud">
                <tspan fill={CHALK_PALETTE.coral}>[M]</tspan>
                <tspan fill={CHALK_PALETTE.blue}>[L]</tspan>
                <tspan fill={CHALK_PALETTE.amber}>[T]⁻²</tspan>
              </text>
              <text x="268" y="120" textAnchor="middle" fontSize="24" fontWeight="700" fill={CHALK_PALETTE.coral} className="font-hud">
                ≠
              </text>
              <text x="424" y="120" textAnchor="middle" fontSize="22" fontWeight="700" className="font-hud">
                <tspan fill={CHALK_PALETTE.coral}>[M]</tspan>
                <tspan fill={CHALK_PALETTE.white}> · (</tspan>
                <tspan fill={CHALK_PALETTE.blue}>[L]</tspan>
                <tspan fill={CHALK_PALETTE.amber}>[T]⁻¹</tspan>
                <tspan fill={CHALK_PALETTE.white}>)</tspan>
              </text>
            </g>
          ) : null}

          {/* Badge verdict di bawah papan */}
          {testedFormula ? (
            <g>
              <rect
                x="44"
                y="174"
                width="552"
                height="42"
                rx="10"
                fill={isValidResult ? '#12201b' : '#241416'}
                stroke={isValidResult ? CHALK_PALETTE.green : CHALK_PALETTE.coral}
                strokeWidth="1.8"
              />
              <text
                x="320"
                y="200"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={isValidResult ? CHALK_PALETTE.green : isInvalidResult ? CHALK_PALETTE.coral : CHALK_PALETTE.white}
                className="font-hud"
              >
                {testedFormula === 's-vt'
                  ? 'LOLOS · [T] saling coret, kiri & kanan sama-sama [L]!'
                  : testedFormula === 's-vdivt'
                    ? 'DITOLAK · [T] malah bertumpuk di bawah, mustahil jadi [L]!'
                    : testedFormula === 'f-ma'
                      ? 'LOLOS · Dimensi F = m · a cocok persis [M][L][T]⁻²!'
                      : 'DITOLAK · Pangkat [T] beda (-2 vs -1), mustahil secara fisika!'}
              </text>
            </g>
          ) : null}
        </svg>
      )}
    </ChalkboardEngine>
  )
}
