import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { MathFormula } from '../../ui/MathFormula'
import { ChalkboardEngine } from '../ChalkboardEngine'

interface FlatLineAxisSpotFlawProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

type CardChoice = 'honest' | 'flawed'

export function FlatLineAxisSpotFlaw({ step, callbacks, isSolved }: FlatLineAxisSpotFlawProps) {
  const [picked, setPicked] = useState<CardChoice | null>(isSolved ? 'flawed' : null)

  const handlePick = (choice: CardChoice) => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === 'flawed') {
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
      return
    }

    chalkSfx.nudge()
    const wrongFb = step.feedback?.incorrect.honest
    if (wrongFb) {
      callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
    }
  }

  return (
    <ChalkboardEngine
      mode="sandbox"
      triggerKey={`m1d-spot-${picked ?? 'idle'}`}
      insight={
        picked === 'flawed'
          ? 'Selalu cek label sumbu tegak dulu! Garis mendatar di grafik v-t artinya kecepatan konstan (bukan diam!).'
          : 'Lihat kotak sorotan pada label sumbu tegak di atas: ini grafik kecepatan v (m/s), bukan posisi x!'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handlePick('honest')}
            className={`min-h-12 rounded-xl border px-4 py-2.5 text-sm font-bold transition-transform active:scale-[0.98] cursor-pointer ${
              picked === 'honest'
                ? 'border-[#f6d878] bg-[#221f13] text-[#f6d878]'
                : 'border-[#2a2e3a] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
            }`}
          >
            Kartu Kiri Janggal
          </button>
          <button
            type="button"
            onClick={() => handlePick('flawed')}
            className={`min-h-12 rounded-xl border px-4 py-2.5 text-sm font-bold transition-transform active:scale-[0.98] cursor-pointer ${
              picked === 'flawed'
                ? 'border-[#7fd1a8] bg-[#12201b] text-[#7fd1a8]'
                : 'border-[#2a2e3a] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
            }`}
          >
            Kartu Kanan Janggal
          </button>
        </div>
      }
    >
      {({ filterUrl }) => (
        <div className="space-y-4">
          {/* Grafik v-t Utama dengan Sorotan Sumbu Tegak v (m/s) */}
          <div className="mx-auto max-w-md">
            <svg
              viewBox="0 0 380 156"
              className="h-auto w-full"
              role="img"
              aria-label="Grafik kecepatan v terhadap waktu t berupa garis lurus mendatar di angka 4 meter per detik dari 0 hingga 5 detik"
            >
              {/* Arsiran luas aktif saat sudah dipecahkan */}
              {picked === 'flawed' ? (
                <rect
                  x="76"
                  y="54"
                  width="225"
                  height="72"
                  fill="rgba(127, 209, 168, 0.14)"
                  stroke={CHALK_PALETTE.green}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
              ) : null}

              <g filter={filterUrl}>
                {/* Sorotan kotak pada label sumbu tegak v (m/s) */}
                <rect
                  x="26"
                  y="8"
                  width="92"
                  height="24"
                  rx="6"
                  fill="rgba(246, 216, 120, 0.12)"
                  stroke={CHALK_PALETTE.amber}
                  strokeWidth="1.6"
                />
                {/* Sumbu */}
                <line x1="76" y1="126" x2="328" y2="126" stroke={CHALK_PALETTE.white} strokeWidth="2" />
                <line x1="76" y1="126" x2="76" y2="36" stroke={CHALK_PALETTE.amber} strokeWidth="2.4" />
                {/* Garis mendatar di v = 4 m/s dari t = 0 s.d. 5 s */}
                <line
                  x1="76"
                  y1="54"
                  x2="301"
                  y2="54"
                  stroke={CHALK_PALETTE.blue}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <circle cx="301" cy="54" r="4" fill={CHALK_PALETTE.blue} />
                <line x1="301" y1="54" x2="301" y2="126" stroke={CHALK_PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 4" />
              </g>

              {/* LAYER TEKS TAJAM */}
              <g>
                <text x="72" y="24" textAnchor="middle" fill={CHALK_PALETTE.amber} fontSize="11.5" fontWeight="700">
                  v (m/s)
                </text>
                <text x="334" y="130" fill={CHALK_PALETTE.white} fontSize="11" fontWeight="700">
                  t (s)
                </text>
                <text x="66" y="58" textAnchor="end" fill={CHALK_PALETTE.blue} fontSize="12" fontWeight="700">
                  4
                </text>
                <text x="66" y="130" textAnchor="end" fill={CHALK_PALETTE.muted} fontSize="10.5">
                  0
                </text>
                <text x="301" y="143" textAnchor="middle" fill={CHALK_PALETTE.white} fontSize="11" fontWeight="700">
                  5
                </text>
                <text x="188" y="45" textAnchor="middle" fill={CHALK_PALETTE.blue} fontSize="11" fontWeight="700">
                  Garis mendatar di v = 4 m/s
                </text>
                {picked === 'flawed' ? (
                  <text x="188" y="95" textAnchor="middle" fill={CHALK_PALETTE.green} fontSize="12" fontWeight="700">
                    Luas = 20 m
                  </text>
                ) : null}
              </g>
            </svg>
          </div>

          {/* Dua Kartu Pilihan */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Kartu Kiri (Jujur) */}
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                picked === 'flawed'
                  ? 'border-[#7fd1a8]/70 bg-[#12141a]'
                  : 'border-[#2c3140] bg-[#12141a]'
              }`}
            >
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#f4f3ef] uppercase">
                Kartu Kiri
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                Sumbu tegaknya adalah kecepatan (<MathFormula latex="v" />). Garis mendatar di angka{' '}
                <strong>4</strong> artinya benda terus melaju stabil <strong>4 m/s</strong>, bukan diam—sehingga
                dalam 5 s perpindahannya:
              </p>
              <div className="mt-2 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-[#7fd1a8]">
                <MathFormula
                  latex={`\\begin{aligned} \\Delta x &= v \\times t \\\\ &= 4 \\times 5 \\\\ &= 20\\text{ m} \\end{aligned}`}
                  displayMode
                />
              </div>
            </div>

            {/* Kartu Kanan (Janggal) */}
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                picked === 'flawed'
                  ? 'border-[#f2726f] bg-[#f2726f]/[0.07]'
                  : 'border-[#2c3140] bg-[#12141a]'
              }`}
            >
              <p className="font-hud text-[11px] font-bold tracking-wide text-[#f4f3ef] uppercase">
                Kartu Kanan {picked === 'flawed' ? '· Janggal ✗' : ''}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#d8dae2]">
                &ldquo;Garisnya datar dan tidak naik sama sekali, berarti benda{' '}
                <strong>diam di tempat</strong> pada posisi 4 m dengan perpindahan:{' '}
                <MathFormula latex="\Delta x = 0\text{ m}" />.&rdquo;
              </p>
              {picked === 'flawed' ? (
                <p className="mt-2.5 text-xs font-semibold text-[#f2726f]">
                  Salah baca sumbu! Kesimpulan &ldquo;datar = diam&rdquo; cuma berlaku pada grafik posisi (
                  <MathFormula latex="x\text{-}t" />), bukan grafik kecepatan (<MathFormula latex="v\text{-}t" />).
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </ChalkboardEngine>
  )
}
