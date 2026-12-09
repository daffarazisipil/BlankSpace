import { Flashlight } from 'lucide-react'
import { useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'
import { ChalkFlashlight } from './ChalkFlashlight'

const SUITCASE_X = 216
const SUITCASE_Y = 232
const HANDLE_LEN = 122

interface SuitcaseDisguiseChallengeProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function SuitcaseDisguiseChallenge({
  step,
  callbacks,
  isSolved,
}: SuitcaseDisguiseChallengeProps) {
  const [angleDeg, setAngleDeg] = useState<number>(isSolved ? 22 : 48)
  const [flashlightOn, setFlashlightOn] = useState<boolean>(isSolved)
  const [picked, setPicked] = useState<'low' | 'high' | null>(isSolved ? 'low' : null)

  const toggleFlashlight = () => {
    const next = !flashlightOn
    chalkSfx.switchClick(next)
    setFlashlightOn(next)
  }

  const handleChoose = (choice: 'low' | 'high') => {
    chalkSfx.unlockAudio()
    setPicked(choice)

    if (choice === 'low') {
      setAngleDeg(22)
      setFlashlightOn(true)
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    } else {
      setAngleDeg(72)
      chalkSfx.nudge()
      const fb = step.feedback?.incorrect.high
      if (fb) callbacks.onFeedback({ tone: 'hint', text: fb.text, audioUrl: fb.audioUrl })
    }
  }

  const rad = (angleDeg * Math.PI) / 180
  const handX = SUITCASE_X + HANDLE_LEN * Math.cos(rad)
  const handY = SUITCASE_Y - HANDLE_LEN * Math.sin(rad)

  const forwardPct = Math.round(Math.cos(rad) * 100)
  const liftPct = Math.round(Math.sin(rad) * 100)

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        picked === 'low'
          ? 'Gagang landai memaksimalkan porsi tarikan mendatar sehingga koper meluncur paling enteng.'
          : 'Geser slider kemiringan gagang atau klik gambar senter di atas (atau tombol "Nyalakan Senter") bila ragu.'
      }
      topSlot={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
            Tantangan 8A · Koper di Bandara
          </span>
          <button
            type="button"
            onClick={toggleFlashlight}
            aria-pressed={flashlightOn}
            className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
              flashlightOn
                ? 'border-[#6ca6ff] bg-[#131e31] text-[#f4f3ef]'
                : 'border-[#242731] bg-[#13151b] text-[#9ea2b0] hover:border-[#4b5163] hover:text-white'
            }`}
          >
            <Flashlight className="h-3.5 w-3.5 text-[#6ca6ff]" aria-hidden="true" />
            <span>{flashlightOn ? 'Matikan Senter' : 'Nyalakan Senter'}</span>
          </button>
        </div>
      }
      bottomSlot={
        <div className="space-y-3">
          {/* Slider Kemiringan Gagang Koper */}
          <div className="rounded-xl border border-[#242731] bg-[#13151b] px-4 py-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#9ea2b0]">Kemiringan Gagang Koper</span>
              <span className="font-hud font-bold text-[#f6d878] tabular-nums">
                {angleDeg}° ({angleDeg <= 35 ? 'Landai' : angleDeg >= 60 ? 'Hampir Tegak' : 'Sedang'})
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <span className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#9ea2b0]">
                Landai
              </span>
              <input
                type="range"
                min={15}
                max={75}
                step={1}
                value={angleDeg}
                aria-label="Atur kemiringan gagang koper"
                onChange={(e) => {
                  chalkSfx.tick()
                  setAngleDeg(Number(e.target.value))
                }}
                className="h-1.5 flex-1 accent-[#f6d878] cursor-pointer"
              />
              <span className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#9ea2b0]">
                Hampir Tegak
              </span>
            </div>
            {flashlightOn ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-[#242731] pt-2 text-xs">
                <span className="text-[#6ca6ff] font-hud tabular-nums">
                  Porsi Tarik Maju: <strong>{forwardPct}%</strong>
                </span>
                <span className="text-[#f4a668] font-hud tabular-nums">
                  Porsi Angkat ke Atas: <strong>{liftPct}%</strong>
                </span>
              </div>
            ) : null}
          </div>

          {/* 2 Tombol Pilihan Jawaban */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleChoose('low')}
              className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
                picked === 'low'
                  ? 'border-[#7fd1a8] bg-[#11211b] text-[#7fd1a8]'
                  : 'border-[#242731] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
              }`}
            >
              Agak rendah (landai)
            </button>
            <button
              type="button"
              onClick={() => handleChoose('high')}
              className={`min-h-12 rounded-xl border px-4 py-3 text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
                picked === 'high'
                  ? 'border-[#f6d878]/70 bg-[#1a1813] text-[#f6d878]'
                  : 'border-[#242731] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163]'
              }`}
            >
              Tinggi hampir tegak
            </button>
          </div>
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 296"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Ilustrasi kapur menarik koper beroda di lantai bandara"
        >
          {/* Senter Atas Kapur Interaktif + Kerucut Cahaya Halus */}
          <ChalkFlashlight
            orientation="top"
            x={280}
            y={60}
            isOn={flashlightOn}
            color={CHALK_PALETTE.blue}
            beamEndCoord={SUITCASE_Y}
            beamSpanStart={192}
            beamSpanEnd={368}
            onToggle={toggleFlashlight}
            ariaLabel={flashlightOn ? 'Matikan Senter Atas' : 'Nyalakan Senter Atas'}
            filterUrl={filterUrl}
          />

          {/* Lantai Bandara */}
          <line
            x1="44"
            y1="258"
            x2="596"
            y2="258"
            stroke={CHALK_PALETTE.white}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.5"
            filter={filterUrl}
          />
          <text x="588" y="278" textAnchor="end" fontSize="11" fill={CHALK_PALETTE.muted}>
            Arah meluncur maju -&gt;
          </text>

          {/* Proyeksi Bayangan Mendatar & Tegak (Saat Senter Menyala) */}
          {flashlightOn ? (
            <g>
              <line
                x1={handX}
                y1={handY}
                x2={handX}
                y2={SUITCASE_Y}
                stroke={CHALK_PALETTE.guide}
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
              {/* Bayangan Maju di Lantai */}
              <ChalkArrow
                x1={SUITCASE_X}
                y1={SUITCASE_Y}
                x2={handX}
                y2={SUITCASE_Y}
                color={CHALK_PALETTE.blue}
                strokeWidth={4}
                label="Tarik Maju"
                labelDx={0}
                labelDy={19}
                filterUrl={filterUrl}
              />
              {/* Bayangan Angkat ke Atas */}
              <ChalkArrow
                x1={handX}
                y1={SUITCASE_Y}
                x2={handX}
                y2={handY}
                color={CHALK_PALETTE.orange}
                strokeWidth={3.4}
                label="Angkat"
                labelDx={34}
                labelDy={4}
                filterUrl={filterUrl}
              />
            </g>
          ) : null}

          {/* Koper Kapur Beroda */}
          <g filter={filterUrl}>
            <rect
              x={SUITCASE_X - 66}
              y={SUITCASE_Y - 40}
              width="68"
              height="56"
              rx="6"
              fill="#15171d"
              stroke={CHALK_PALETTE.white}
              strokeWidth="2.4"
            />
            <line
              x1={SUITCASE_X - 42}
              y1={SUITCASE_Y - 40}
              x2={SUITCASE_X - 42}
              y2={SUITCASE_Y + 16}
              stroke={CHALK_PALETTE.guide}
              strokeWidth="1.3"
            />
            <line
              x1={SUITCASE_X - 20}
              y1={SUITCASE_Y - 40}
              x2={SUITCASE_X - 20}
              y2={SUITCASE_Y + 16}
              stroke={CHALK_PALETTE.guide}
              strokeWidth="1.3"
            />
            <circle
              cx={SUITCASE_X - 52}
              cy={251}
              r="7"
              fill="#101115"
              stroke={CHALK_PALETTE.white}
              strokeWidth="2"
            />
            <circle
              cx={SUITCASE_X - 12}
              cy={251}
              r="7"
              fill="#101115"
              stroke={CHALK_PALETTE.white}
              strokeWidth="2"
            />
          </g>

          {/* Panah Tarikan Gagang Koper */}
          <ChalkArrow
            x1={SUITCASE_X}
            y1={SUITCASE_Y}
            x2={handX}
            y2={handY}
            color={CHALK_PALETTE.amber}
            strokeWidth={3.8}
            showOriginDot={true}
            label="Tenaga Tarik"
            labelDx={-36}
            labelDy={-14}
            filterUrl={filterUrl}
          />

          {/* Siluet Sederhana Orang Penarik Koper */}
          <g transform={`translate(${handX + 34}, 124)`} filter={filterUrl} opacity="0.88">
            <circle cx="0" cy="0" r="14" fill="none" stroke={CHALK_PALETTE.white} strokeWidth="2.2" />
            <line x1="0" y1="14" x2="0" y2="74" stroke={CHALK_PALETTE.white} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="0" y1="30" x2="-34" y2={handY - 124} stroke={CHALK_PALETTE.white} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="0" y1="74" x2="-16" y2="132" stroke={CHALK_PALETTE.white} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="0" y1="74" x2="18" y2="132" stroke={CHALK_PALETTE.white} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </svg>
      )}
    </ChalkboardEngine>
  )
}
