import { HelpCircle } from 'lucide-react'
import { useEffect, useId, useRef, type CSSProperties } from 'react'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkSvgFilterDefs } from '../../ui/ChalkboardSurface'
import { ChalkArrow } from '../ChalkboardEngine'

interface OfficialNamingCardsProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function OfficialNamingCards({ step, callbacks, isSolved }: OfficialNamingCardsProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `bs-name-chalk-${uid}`
  const filterUrl = `url(#${filterId})`
  const solvedRef = useRef(isSolved)
  const callbacksRef = useRef(callbacks)

  useEffect(() => {
    callbacksRef.current = callbacks
  }, [callbacks])

  useEffect(() => {
    if (!solvedRef.current) {
      solvedRef.current = true
      const fb = step.feedback?.correct
      callbacksRef.current.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    }
  }, [step.feedback])

  const cards = [
    {
      id: 'skalar',
      intuition: 'Total capek 7 langkah (nilai saja)',
      official: 'Besaran Skalar',
      accent: CHALK_PALETTE.white,
      miniSvg: (
        <svg viewBox="0 0 110 64" className="h-14 w-24 shrink-0">
          <polyline
            points="16,46 66,46 66,18"
            fill="none"
            stroke={CHALK_PALETTE.white}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={filterUrl}
          />
          <text
            x="40"
            y="38"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={CHALK_PALETTE.amber}
            className="font-hud tabular-nums"
          >
            4 + 3 = 7
          </text>
        </svg>
      ),
    },
    {
      id: 'vektor',
      intuition: 'Panah dengan nilai & arah',
      official: 'Besaran Vektor',
      accent: CHALK_PALETTE.blue,
      miniSvg: (
        <svg viewBox="0 0 110 64" className="h-14 w-24 shrink-0">
          <ChalkArrow
            x1={16}
            y1={36}
            x2={92}
            y2={24}
            color={CHALK_PALETTE.blue}
            strokeWidth={3}
            showOriginDot={true}
            filterUrl={filterUrl}
          />
        </svg>
      ),
    },
    {
      id: 'resultan',
      intuition: 'Hasil gabungan beberapa panah',
      official: 'Resultan Vektor',
      accent: CHALK_PALETTE.coral,
      miniSvg: (
        <svg viewBox="0 0 110 64" className="h-14 w-24 shrink-0">
          <ChalkArrow
            x1={18}
            y1={48}
            x2={64}
            y2={48}
            color={CHALK_PALETTE.blue}
            strokeWidth={2.4}
            filterUrl={filterUrl}
          />
          <ChalkArrow
            x1={64}
            y1={48}
            x2={64}
            y2={18}
            color={CHALK_PALETTE.orange}
            strokeWidth={2.4}
            filterUrl={filterUrl}
          />
          <ChalkArrow
            x1={18}
            y1={48}
            x2={64}
            y2={18}
            color={CHALK_PALETTE.coral}
            strokeWidth={3}
            filterUrl={filterUrl}
          />
        </svg>
      ),
    },
    {
      id: 'komponen',
      intuition: 'Bayangan lantai & dinding senter',
      official: 'Komponen X & Y',
      accent: CHALK_PALETTE.amber,
      miniSvg: (
        <svg viewBox="0 0 110 64" className="h-14 w-24 shrink-0">
          <ChalkArrow
            x1={20}
            y1={48}
            x2={84}
            y2={16}
            color={CHALK_PALETTE.amber}
            strokeWidth={2.6}
            filterUrl={filterUrl}
          />
          <ChalkArrow
            x1={20}
            y1={48}
            x2={84}
            y2={48}
            color={CHALK_PALETTE.blue}
            strokeWidth={2.8}
            filterUrl={filterUrl}
          />
          <ChalkArrow
            x1={84}
            y1={48}
            x2={84}
            y2={16}
            color={CHALK_PALETTE.orange}
            strokeWidth={2.8}
            filterUrl={filterUrl}
          />
        </svg>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <ChalkSvgFilterDefs id={filterId} />
      </svg>

      {/* 4 Kartu Penamaan Resmi Bergaya Papan Tulis Gelap */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <div
            key={card.id}
            className="flex items-center gap-3 rounded-2xl border border-[#242731] bg-[#0c0d10] p-4"
          >
            <div className="rounded-xl border border-[#1f222a] bg-[#12141a] p-1">
              {card.miniSvg}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#9ea2b0]">{card.intuition}</p>
              <p
                className="mt-1 text-base font-bold tracking-tight"
                style={{ color: card.accent }}
              >
                {card.official}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Potongan Mini-Mindmap Bergaya Wavy SVG (Menyatu dengan /mindmap) */}
      <div
        className="rounded-2xl border border-[#242731] bg-[#101115] p-4 sm:p-5"
        style={{
          backgroundImage: 'radial-gradient(rgba(244, 243, 239, 0.07) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9ea2b0]">
          Jembatan di Progressive Mindmap
        </p>

        <div className="mt-3 flex flex-col items-center">
          {/* Node Aktif Saat Ini */}
          <div className="w-full max-w-[270px] rounded-xl border border-[#60a5fa] bg-[#151822] px-4 py-3 text-center">
            <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.14em] text-[#60a5fa]">
              Fokus Saat Ini
            </p>
            <p className="mt-1 text-sm font-bold text-[#f4f3ef]">
              Kenapa 4 + 3 Tidak Selalu 7?
            </p>
          </div>

          {/* Kurva Wavy SVG Putus-Putus Mengalir ke Dua Node Teaser */}
          <svg
            viewBox="0 0 440 74"
            className="h-16 w-full max-w-[440px] overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <mask id={`bs-mini-mask-l-${uid}`}>
                <path
                  d="M 220 2 C 220 34, 108 32, 108 66"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="8"
                  pathLength={1}
                  className="bs-edge-flow"
                  style={{ '--edge-dur': '720ms', '--edge-delay': '120ms' } as CSSProperties}
                />
              </mask>
              <mask id={`bs-mini-mask-r-${uid}`}>
                <path
                  d="M 220 2 C 220 34, 332 32, 332 66"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="8"
                  pathLength={1}
                  className="bs-edge-flow"
                  style={{ '--edge-dur': '720ms', '--edge-delay': '220ms' } as CSSProperties}
                />
              </mask>
            </defs>

            <path
              d="M 220 2 C 220 34, 108 32, 108 66"
              fill="none"
              stroke="rgba(158, 162, 176, 0.52)"
              strokeWidth="1.8"
              strokeDasharray="6 6"
              strokeLinecap="round"
              mask={`url(#bs-mini-mask-l-${uid})`}
            />
            <path
              d="M 220 2 C 220 34, 332 32, 332 66"
              fill="none"
              stroke="rgba(158, 162, 176, 0.52)"
              strokeWidth="1.8"
              strokeDasharray="6 6"
              strokeLinecap="round"
              mask={`url(#bs-mini-mask-r-${uid})`}
            />

            {/* Ujung Panah Terbuka */}
            <path
              d="M 103 59 L 108 68 L 113 59"
              fill="none"
              stroke="rgba(158, 162, 176, 0.55)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="bs-arrowhead-pop"
              style={{ '--arrow-delay': '760ms' } as CSSProperties}
            />
            <path
              d="M 327 59 L 332 68 L 337 59"
              fill="none"
              stroke="rgba(158, 162, 176, 0.55)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="bs-arrowhead-pop"
              style={{ '--arrow-delay': '860ms' } as CSSProperties}
            />
          </svg>

          {/* 2 Node Tersamar (TERHUBUNG NANTI) */}
          <div className="grid w-full max-w-[480px] grid-cols-2 gap-3">
            {[
              { id: 't1', hiddenTitle: 'Kenapa Benda Bisa Bergerak?' },
              { id: 't2', hiddenTitle: 'Kenapa Lemparan Melengkung?' },
            ].map((teaser) => (
              <div
                key={teaser.id}
                className="rounded-xl border border-dashed border-[#2a2e39] bg-[#13151b]/80 px-3.5 py-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-hud text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
                    Terhubung Nanti
                  </span>
                  <HelpCircle className="h-3.5 w-3.5 text-[#9ea2b0]" aria-hidden="true" />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="rounded border border-[#2b303d] bg-[#1a1d26] px-1.5 py-0.5 font-hud text-[11px] font-bold tracking-[0.14em] text-[#c7cbd6]">
                    ???
                  </span>
                  <span
                    aria-hidden="true"
                    className="truncate text-xs text-[#9ea2b0] opacity-35 blur-[3.5px] select-none"
                  >
                    {teaser.hiddenTitle}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
