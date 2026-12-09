import { useEffect, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { PropCar } from '../../ui/props'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface NegativeAccelSpotFlawProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type CardPick = 'honest' | 'flawed'

export function NegativeAccelSpotFlaw({
  step,
  callbacks,
  isSolved,
}: NegativeAccelSpotFlawProps) {
  const [picked, setPicked] = useState<CardPick | null>(isSolved ? 'flawed' : null)
  const [cycleProgress, setCycleProgress] = useState(0)

  // Animasi halus mobil dipercepat ke kiri 60fps agar roda terlihat bergulir maju ke kiri (CCW)
  useEffect(() => {
    let rafId = 0
    let t0: number | null = null
    const cycleMs = 2600
    const pauseMs = 600
    const totalMs = cycleMs + pauseMs

    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const mod = (now - t0) % totalMs
      const f = Math.min(1, mod / cycleMs)
      setCycleProgress(f)
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  // Percepatan ke kiri: posisi x mengecil makin cepat (0.45*f + 0.55*f²)
  const accelFrac = 0.45 * cycleProgress + 0.55 * cycleProgress * cycleProgress
  const carX = 304 - accelFrac * 184

  const handlePick = (card: CardPick) => {
    chalkSfx.unlockAudio()
    setPicked(card)
    if (card === 'flawed') {
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }
    chalkSfx.nudge()
    const fb = step.feedback?.incorrect.honest
    if (fb) {
      callbacks.onFeedback({ tone: 'hint', text: fb.text, audioUrl: fb.audioUrl })
    }
  }

  const showSolved = isSolved || picked === 'flawed'

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 5 · CARI YANG JANGGAL
        </p>
      }
      insight={
        showSolved
          ? 'Tanda minus hanya berarti arah ke kiri! Karena v dan a searah, mobil justru makin cepat ke kiri.'
          : 'Lihat arah panah kecepatan (v) dan panah percepatan (a) di papan tulis. Kartu mana yang keliru?'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handlePick('honest')}
            className={`rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
              picked === 'honest'
                ? 'border-[#f2726f] bg-[#f2726f]/12 text-[#f2726f]'
                : 'border-[#2c3140] bg-[#151822] text-[#f4f3ef] hover:border-[#6ca6ff]/60'
            }`}
          >
            Kartu Kiri Janggal
          </button>
          <button
            type="button"
            onClick={() => handlePick('flawed')}
            className={`rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
              showSolved
                ? 'border-[#7fd1a8] bg-[#7fd1a8]/15 text-[#7fd1a8]'
                : 'border-[#2c3140] bg-[#151822] text-[#f4f3ef] hover:border-[#6ca6ff]/60'
            }`}
          >
            Kartu Kanan Janggal
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="space-y-4">
          {/* Papan Tulis Visual Mobil + Panah v dan a Searah ke Kiri */}
          <div className="mx-auto max-w-xl">
            <svg
              viewBox="0 0 380 124"
              className="h-auto w-full"
              role="img"
              aria-label="Lintasan lurus dengan arah kiri minus dan kanan plus, mobil melaju ke kiri dengan panah kecepatan minus 4 meter per detik dan percepatan minus 2 meter per detik kuadrat searah ke kiri"
            >
              <g filter={filterUrl}>
                {/* Garis jalan */}
                <line x1="28" y1="84" x2="352" y2="84" stroke={CHALK_PALETTE.muted} strokeWidth="2.2" />
              </g>

              {/* Mobil tajam menghadap & dipercepat ke kiri (roda otomatis bergulir berlawanan jarum jam / maju ke kiri, 0 filter kapur) */}
              <PropCar
                x={carX}
                y={84}
                color={CHALK_PALETTE.blue}
                direction="left"
                scale={0.94}
                headlightsOn
              />

              {/* Panah v0 dan a sama-sama menunjuk ke KIRI */}
              <ChalkArrow
                x1={Math.max(92, carX - 28)}
                y1={64}
                x2={Math.max(30, carX - 88 - cycleProgress * 26)}
                y2={64}
                color={CHALK_PALETTE.blue}
                strokeWidth={3.2}
                filterUrl={filterUrl}
              />
              <ChalkArrow
                x1={Math.max(92, carX - 28)}
                y1={36}
                x2={Math.max(40, carX - 82)}
                y2={36}
                color={CHALK_PALETTE.coral}
                strokeWidth={3}
                filterUrl={filterUrl}
              />

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="34" y="102" textAnchor="start" fill={CHALK_PALETTE.coral} fontSize="10.5" fontWeight="700">
                  ← Kiri (−)
                </text>
                <text x="346" y="102" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10.5" fontWeight="700">
                  Kanan (+) →
                </text>
                <text x="167" y="57" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="10.5" fontWeight="700">
                  v₀ = −4 m/s
                </text>
                <text x="181" y="26" textAnchor="middle" fill={CHALK_PALETTE.coral} fontSize="10.5" fontWeight="700">
                  a = −2 m/s²
                </text>
                {showSolved ? (
                  <text x="190" y="117" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="10.5" fontWeight="700">
                    Tiap detik ke kiri: −4 → −6 → −8 → −10 m/s (Makin Kencang!)
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* Dua Kartu Analisis */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Kartu Kiri (Jujur) */}
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                showSolved
                  ? 'border-[#7fd1a8]/70 bg-[#12141a]'
                  : 'border-[#2c3140] bg-[#12141a]'
              }`}
            >
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#f4f3ef] uppercase">
                Kartu Kiri
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                Arah gerak (<MathFormula latex="v_0 = -4\text{ m/s}" />) dan arah percepatan (
                <MathFormula latex="a = -2\text{ m/s}^2" />) <strong>sama-sama ke kiri</strong>. Dorongan
                percepatan searah dengan geraknya, sehingga tiap detik kecepatannya menjadi{' '}
                <MathFormula latex="-6, -8, -10\text{ m/s}" /> — mobil justru{' '}
                <strong className="text-[#7fd1a8]">makin cepat (dipercepat)</strong> ke kiri! Melambat hanya
                terjadi jika tanda <MathFormula latex="v" /> dan <MathFormula latex="a" /> berlawanan.
              </p>
            </div>

            {/* Kartu Kanan (Janggal) */}
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                showSolved
                  ? 'border-[#f2726f] bg-[#f2726f]/[0.07]'
                  : 'border-[#2c3140] bg-[#12141a]'
              }`}
            >
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#f4f3ef] uppercase">
                Kartu Kanan {showSolved ? '· Janggal ✗' : ''}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                &ldquo;Karena percepatannya negatif (<MathFormula latex="a = -2\text{ m/s}^2" />), artinya
                mobil pasti sedang mengerem dan akan berhenti total dalam 2 detik.&rdquo;
              </p>
              {showSolved ? (
                <p className="mt-2.5 text-xs font-semibold text-[#f2726f]">
                  Keliru! Tanda negatif pada percepatan cuma menunjukkan arah ke kiri — bukan jaminan
                  pengereman!
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
