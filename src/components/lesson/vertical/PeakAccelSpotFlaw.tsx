import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

interface PeakAccelSpotFlawProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type CardPick = 'honest' | 'flawed'

export function PeakAccelSpotFlaw({ step, callbacks, isSolved }: PeakAccelSpotFlawProps) {
  const [picked, setPicked] = useState<CardPick | null>(isSolved ? 'flawed' : null)
  const showSolved = isSolved || picked === 'flawed'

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

  return (
    <ChalkboardEngine
      mode="sandbox"
      topSlot={
        <p className="font-hud text-[11px] font-bold tracking-wider text-[#9ea2b0] uppercase">
          BABAK 5 · CARI YANG JANGGAL — JEBAKAN TITIK TERTINGGI
        </p>
      }
      insight={
        showSolved
          ? 'Di puncak, v memang sesaat 0, tetapi gravitasi tetap menarik ke bawah (a = −10 m/s²).'
          : 'Bola dibekukan tepat di puncak lemparan. Analisis kartu mana yang mengandung jebakan logika?'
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
          {/* Foto Freeze Bola di Titik Tertinggi */}
          <div className="mx-auto max-w-md">
            <svg
              viewBox="0 0 340 126"
              className="h-auto w-full"
              role="img"
              aria-label="Foto beku bola di titik tertinggi dengan kecepatan nol tetapi panah percepatan gravitasi tetap menunjuk ke bawah"
            >
              <g filter={filterUrl}>
                {/* Garis puncak */}
                <line x1="48" y1="42" x2="292" y2="42" stroke={CHALK_PALETTE.amber} strokeWidth="1.4" strokeDasharray="5 4" opacity="0.7" />
                {/* Jejak lintasan naik-turun */}
                <path d="M 110 116 Q 170 2 230 116" fill="none" stroke={CHALK_PALETTE.muted} strokeWidth="1.6" strokeDasharray="4 4" />
                {/* Bola tepat di puncak */}
                <circle cx="170" cy="42" r="12" fill="#151822" stroke={CHALK_PALETTE.amber} strokeWidth="2.6" />
              </g>

              {/* Panah gravitasi tetap ke bawah */}
              <ChalkArrow
                x1={170}
                y1={56}
                x2={170}
                y2={106}
                color={CHALK_PALETTE.coral}
                strokeWidth={3.2}
                filterUrl={filterUrl}
              />

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="170" y="20" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="10.5" fontWeight="700">
                  FOTO FREEZE · TITIK TERTINGGI (v = 0)
                </text>
                <text x="184" y="86" textAnchor="start" fill={CHALK_PALETTE.coral} fontSize="10.5" fontWeight="700">
                  {showSolved ? 'a = −10 m/s² (TETAP AKTIF!)' : 'a = ?'}
                </text>
              </g>
            </svg>
          </div>

          {/* Dua Kartu Pilihan */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Kartu Kiri (Jujur) */}
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                showSolved ? 'border-[#7fd1a8]/70 bg-[#12141a]' : 'border-[#2c3140] bg-[#12141a]'
              }`}
            >
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#f4f3ef] uppercase">
                Kartu Kiri
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                Di titik tertinggi, bola berhenti sesaat untuk berbalik arah sehingga{' '}
                <MathFormula latex="v = 0" />. Namun gravitasi Bumi tidak pernah cuti: percepatannya tetap{' '}
                <MathFormula latex="a = -10\text{ m/s}^2" /> ke bawah, itulah yang langsung menarik bola jatuh
                di detik berikutnya.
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
                &ldquo;Karena di titik tertinggi bola berhenti diam sesaat, maka kecepatannya nol (
                <MathFormula latex="v = 0" />) dan percepatannya juga ikut menjadi nol (
                <MathFormula latex="a = 0" />).&rdquo;
              </p>
              {showSolved ? (
                <p className="mt-2.5 text-xs font-semibold text-[#f6d878]">
                  Catatan Mentor: Kalau di puncak <MathFormula latex="v = 0" /> sekaligus{' '}
                  <MathFormula latex="a = 0" />, bola itu bakal melayang diam selamanya di udara kayak di luar
                  angkasa!
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
