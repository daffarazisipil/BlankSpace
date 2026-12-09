import { Lock } from 'lucide-react'
import { useEffect, useId, useRef, type CSSProperties } from 'react'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkSvgFilterDefs } from '../../ui/ChalkboardSurface'

interface MeasurementNamingCardsProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
  isSolved: boolean
}

export function MeasurementNamingCards({
  step,
  callbacks,
  isSolved,
}: MeasurementNamingCardsProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `bs-meas-name-${uid}`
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
      id: 'baku',
      intuition: 'Jengkal beda-beda -> meter & detik',
      official: 'Satuan Baku',
      sub: 'Kesepakatan bersama biar adil',
      accent: CHALK_PALETTE.blue,
      miniSvg: (
        <svg viewBox="0 0 96 58" className="h-12 w-20 shrink-0">
          <line x1="12" y1="36" x2="84" y2="36" stroke={CHALK_PALETTE.blue} strokeWidth="2.4" strokeLinecap="round" filter={filterUrl} />
          {[12, 30, 48, 66, 84].map((x) => (
            <line key={x} x1={x} y1="28" x2={x} y2="42" stroke={CHALK_PALETTE.blue} strokeWidth="1.8" />
          ))}
          <text x="48" y="20" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={CHALK_PALETTE.white} className="font-hud">
            m · dtk · kg
          </text>
        </svg>
      ),
    },
    {
      id: 'pokok-turunan',
      intuition: 'Panjang & waktu -> kecepatan (m/detik)',
      official: 'Besaran Pokok & Turunan',
      sub: 'Bahan dasar vs rakitan gabungan',
      accent: CHALK_PALETTE.amber,
      miniSvg: (
        <svg viewBox="0 0 96 58" className="h-12 w-20 shrink-0">
          <rect x="10" y="16" width="26" height="24" rx="5" fill="#181c27" stroke={CHALK_PALETTE.blue} strokeWidth="1.8" filter={filterUrl} />
          <text x="23" y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill={CHALK_PALETTE.blue} className="font-hud">m</text>
          <text x="46" y="33" textAnchor="middle" fontSize="13" fontWeight="700" fill={CHALK_PALETTE.muted}>/</text>
          <rect x="56" y="16" width="30" height="24" rx="5" fill="#221a12" stroke={CHALK_PALETTE.amber} strokeWidth="1.8" filter={filterUrl} />
          <text x="71" y="32" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={CHALK_PALETTE.amber} className="font-hud">dtk</text>
        </svg>
      ),
    },
    {
      id: 'selisih',
      intuition: 'Penggaris patah mulai dari 2',
      official: 'Ketelitian & Selisih Ukur',
      sub: 'Panjang = ujung akhir - titik awal',
      accent: CHALK_PALETTE.green,
      miniSvg: (
        <svg viewBox="0 0 96 58" className="h-12 w-20 shrink-0">
          <line x1="22" y1="30" x2="78" y2="30" stroke={CHALK_PALETTE.green} strokeWidth="2.8" strokeLinecap="round" filter={filterUrl} />
          <line x1="22" y1="22" x2="22" y2="38" stroke={CHALK_PALETTE.green} strokeWidth="2" />
          <line x1="78" y1="22" x2="78" y2="38" stroke={CHALK_PALETTE.green} strokeWidth="2" />
          <text x="50" y="20" textAnchor="middle" fontSize="10" fontWeight="700" fill={CHALK_PALETTE.green} className="font-hud">
            6,5 - 2
          </text>
        </svg>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <ChalkSvgFilterDefs id={filterId} />
      </svg>

      {/* 3 Kartu Peta Pengukuran */}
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
              <p className="text-[11px] text-[#9ea2b0]">{card.intuition}</p>
              <p className="mt-1 text-sm font-bold tracking-tight sm:text-base" style={{ color: card.accent }}>
                {card.official}
              </p>
              <p className="mt-0.5 text-xs text-[#9ea2b0]">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Potongan Mini-Mindmap Wavy SVG ke Node 3 (Vektor) */}
      <div
        className="rounded-2xl border border-[#242731] bg-[#101115] p-4 sm:p-5"
        style={{
          backgroundImage: 'radial-gradient(rgba(244, 243, 239, 0.07) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9ea2b0]">
          Jembatan Berikutnya di Progressive Mindmap
        </p>

        <div className="mt-3 flex flex-col items-center">
          <div className="w-full max-w-[290px] rounded-xl border border-[#60a5fa] bg-[#151822] px-4 py-2.5 text-center">
            <p className="font-hud text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#60a5fa]">
              Fokus Saat Ini
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#f4f3ef]">
              Cara Alam Diukur &amp; Dibandingkan
            </p>
          </div>

          <svg viewBox="0 0 120 52" className="h-12 w-28 overflow-visible" aria-hidden="true">
            <path
              d="M 60 2 C 44 18, 76 30, 60 44"
              fill="none"
              stroke="#d4d6de"
              strokeWidth="2.2"
              strokeLinecap="round"
              pathLength={1}
              className="bs-edge-flow"
              style={{ '--edge-dur': '640ms', '--edge-delay': '100ms' } as CSSProperties}
            />
            <path
              d="M 55 38 L 60 46 L 65 38"
              fill="none"
              stroke="#d4d6de"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="bs-arrowhead-pop"
              style={{ '--arrow-delay': '680ms' } as CSSProperties}
            />
          </svg>

          <div className="w-full max-w-[290px] rounded-xl border border-[#2a2e3a] bg-[#15171d] px-4 py-2.5">
            <div className="flex items-center justify-between">
              <span className="font-hud text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
                Langkah Berikutnya
              </span>
              <Lock className="h-3.5 w-3.5 text-[#6f7485]" aria-hidden="true" />
            </div>
            <p className="mt-0.5 text-sm font-bold text-[#f4f3ef]">
              Kenapa 4 + 3 Tidak Selalu 7?
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
