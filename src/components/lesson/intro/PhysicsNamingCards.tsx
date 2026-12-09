import { HelpCircle, Lock } from 'lucide-react'
import { useEffect, useId, useRef, type CSSProperties } from 'react'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkSvgFilterDefs } from '../../ui/ChalkboardSurface'

interface PhysicsNamingCardsProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function PhysicsNamingCards({ step, callbacks, isSolved }: PhysicsNamingCardsProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `bs-phy-name-${uid}`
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
      id: 'predict',
      intuition: 'Lintasan bola melengkung',
      official: 'Menebak Masa Depan Alam',
      accent: CHALK_PALETTE.coral,
      miniSvg: (
        <svg viewBox="0 0 96 60" className="h-12 w-20 shrink-0">
          <line x1="8" y1="22" x2="36" y2="22" stroke={CHALK_PALETTE.white} strokeWidth="2.4" strokeLinecap="round" filter={filterUrl} />
          <path d="M 36 16 Q 64 16 80 50" fill="none" stroke={CHALK_PALETTE.coral} strokeWidth="2.6" strokeLinecap="round" filter={filterUrl} />
          <circle cx="80" cy="50" r="4.5" fill={CHALK_PALETTE.coral} />
        </svg>
      ),
    },
    {
      id: 'cause',
      intuition: 'Tabung vakum & uji adil',
      official: 'Mencari Penyebab Asli',
      accent: CHALK_PALETTE.blue,
      miniSvg: (
        <svg viewBox="0 0 96 60" className="h-12 w-20 shrink-0">
          <rect x="20" y="8" width="56" height="44" rx="7" fill="none" stroke={CHALK_PALETTE.blue} strokeWidth="2" filter={filterUrl} />
          <circle cx="38" cy="36" r="5.5" fill="none" stroke={CHALK_PALETTE.white} strokeWidth="2" />
          <path d="M 54 38 Q 62 30 70 33" fill="none" stroke={CHALK_PALETTE.amber} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      id: 'measure',
      intuition: 'Penggaris & stopwatch',
      official: 'Mengubah Pola Jadi Angka',
      accent: CHALK_PALETTE.green,
      miniSvg: (
        <svg viewBox="0 0 96 60" className="h-12 w-20 shrink-0">
          <line x1="12" y1="42" x2="84" y2="42" stroke={CHALK_PALETTE.green} strokeWidth="2.4" strokeLinecap="round" filter={filterUrl} />
          {[12, 36, 60, 84].map((x) => (
            <line key={x} x1={x} y1="36" x2={x} y2="48" stroke={CHALK_PALETTE.green} strokeWidth="1.8" />
          ))}
          <circle cx="48" cy="20" r="10" fill="none" stroke={CHALK_PALETTE.amber} strokeWidth="2" />
          <line x1="48" y1="20" x2="53" y2="16" stroke={CHALK_PALETTE.amber} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <ChalkSvgFilterDefs id={filterId} />
      </svg>

      {/* 3 Kartu Ringkas Inti Fisika */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.id}
            className="flex items-center gap-3 rounded-2xl border border-[#242731] bg-[#0c0d10] p-4 md:flex-col md:items-start"
          >
            <div className="rounded-xl border border-[#1f222a] bg-[#12141a] p-1.5">
              {card.miniSvg}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#9ea2b0]">{card.intuition}</p>
              <p className="mt-1 text-sm font-bold tracking-tight sm:text-base" style={{ color: card.accent }}>
                {card.official}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Mini-Mindmap Wavy SVG dari Apa sih itu Fisika? -> Cara Alam Diukur -> ??? */}
      <div
        className="rounded-2xl border border-[#242731] bg-[#101115] p-4 sm:p-5"
        style={{
          backgroundImage: 'radial-gradient(rgba(244, 243, 239, 0.07) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9ea2b0]">
          Langkah Selanjutnya di Progressive Mindmap
        </p>

        <div className="mt-3 flex flex-col items-center">
          <div className="w-full max-w-[270px] rounded-xl border border-[#60a5fa] bg-[#151822] px-4 py-2.5 text-center">
            <p className="font-hud text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#60a5fa]">
              Fokus Saat Ini
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#f4f3ef]">Apa sih itu Fisika?</p>
          </div>

          <svg viewBox="0 0 120 46" className="h-10 w-28 overflow-visible" aria-hidden="true">
            <path
              d="M 60 2 C 74 16, 48 28, 60 40"
              fill="none"
              stroke="#d4d6de"
              strokeWidth="2.1"
              strokeLinecap="round"
              pathLength={1}
              className="bs-edge-flow"
              style={{ '--edge-dur': '620ms', '--edge-delay': '80ms' } as CSSProperties}
            />
            <path
              d="M 55 34 L 60 42 L 65 34"
              fill="none"
              stroke="#d4d6de"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="bs-arrowhead-pop"
              style={{ '--arrow-delay': '640ms' } as CSSProperties}
            />
          </svg>

          <div className="w-full max-w-[270px] rounded-xl border border-[#2a2e3a] bg-[#15171d] px-4 py-2.5">
            <div className="flex items-center justify-between">
              <span className="font-hud text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
                Langkah Berikutnya
              </span>
              <Lock className="h-3.5 w-3.5 text-[#6f7485]" aria-hidden="true" />
            </div>
            <p className="mt-0.5 text-sm font-bold text-[#f4f3ef]">
              Cara Alam Diukur &amp; Dibandingkan
            </p>
          </div>

          <svg viewBox="0 0 120 42" className="h-9 w-28 overflow-visible" aria-hidden="true">
            <defs>
              <mask id={`bs-intro-mini-mask-${uid}`}>
                <path
                  d="M 60 2 C 48 14, 72 24, 60 36"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="8"
                  pathLength={1}
                  className="bs-edge-flow"
                  style={{ '--edge-dur': '640ms', '--edge-delay': '320ms' } as CSSProperties}
                />
              </mask>
            </defs>
            <path
              d="M 60 2 C 48 14, 72 24, 60 36"
              fill="none"
              stroke="rgba(158, 162, 176, 0.5)"
              strokeWidth="1.8"
              strokeDasharray="5 5"
              strokeLinecap="round"
              mask={`url(#bs-intro-mini-mask-${uid})`}
            />
            <path
              d="M 55 30 L 60 38 L 65 30"
              fill="none"
              stroke="rgba(158, 162, 176, 0.5)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="bs-arrowhead-pop"
              style={{ '--arrow-delay': '880ms' } as CSSProperties}
            />
          </svg>

          <div className="w-full max-w-[270px] rounded-xl border border-dashed border-[#2a2e39] bg-[#13151b]/80 px-4 py-2.5">
            <div className="flex items-center justify-between">
              <span className="font-hud text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
                Terhubung Nanti
              </span>
              <HelpCircle className="h-3.5 w-3.5 text-[#9ea2b0]" aria-hidden="true" />
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="rounded border border-[#2b303d] bg-[#1a1d26] px-1.5 py-0.5 font-hud text-[11px] font-bold tracking-[0.14em] text-[#c7cbd6]">
                ???
              </span>
              <span
                aria-hidden="true"
                className="truncate text-xs text-[#9ea2b0] opacity-35 blur-[3.5px] select-none"
              >
                Kenapa 4 + 3 Tidak Selalu 7?
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
