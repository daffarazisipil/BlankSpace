import { ArrowRight, Compass, LayoutGrid } from 'lucide-react'
import { useId, type RefObject } from 'react'
import { Link } from 'react-router-dom'

export interface ArtCraftHeroProps {
  stageRef: RefObject<HTMLElement | null>
  pointerRef: RefObject<{ x: number; y: number }>
}

function buildStandingWavePath(
  cx: number,
  cy: number,
  baseRadius: number,
  amplitude: number,
  lobes: number,
  steps = 220
): string {
  const pts: string[] = []
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2
    const r = baseRadius + amplitude * Math.sin(lobes * theta)
    const x = cx + r * Math.cos(theta)
    const y = cy + r * Math.sin(theta)
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return `${pts.join(' ')} Z`
}

const PHYSICS_WAVE_PATH = buildStandingWavePath(600, 450, 175, 8, 12)

const RADIAL_TICKS = Array.from({ length: 48 }, (_, i) => {
  const deg = i * 7.5
  const rad = (deg * Math.PI) / 180
  const isMajor = i % 4 === 0
  const rInner = isMajor ? 290 : 302
  const rOuter = 315
  return {
    key: deg,
    x1: (600 + rInner * Math.cos(rad)).toFixed(1),
    y1: (450 + rInner * Math.sin(rad)).toFixed(1),
    x2: (600 + rOuter * Math.cos(rad)).toFixed(1),
    y2: (450 + rOuter * Math.sin(rad)).toFixed(1),
    isMajor,
  }
})

export function ArtCraftHero({ stageRef, pointerRef }: ArtCraftHeroProps) {
  const uid = useId().replace(/:/g, '')

  const gradGreenId = `ac-arc-green-${uid}`
  const gradOrangeId = `ac-arc-orange-${uid}`
  const gradVioletId = `ac-arc-violet-${uid}`
  const gradBlueId = `ac-arc-blue-${uid}`
  const glowFilterId = `ac-arc-glow-${uid}`

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    pointerRef.current = {
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((event.clientY - rect.top) / rect.height) * 2 - 1,
    }
  }

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 }
  }

  return (
    <section
      id="hero-top"
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Hero blankspace"
      className="relative flex min-h-[calc(100vh-3rem)] w-full items-center justify-center overflow-hidden bg-[#121316] text-[#f2f1ee]"
    >
      {/* Layer A & B: Subtle Complex Physics Center Diagram + Giant Concentric Glowing Orbital Arcs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 1200 900"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full min-w-[960px] object-cover"
        >
          <defs>
            <linearGradient id={gradGreenId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0" />
              <stop offset="55%" stopColor="#4ade80" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#86efac" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={gradOrangeId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0" />
              <stop offset="50%" stopColor="#f97316" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={gradVioletId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#a855f7" stopOpacity="0" />
              <stop offset="50%" stopColor="#c084fc" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={gradBlueId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0" />
              <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
            </linearGradient>
            <filter id={glowFilterId} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle Complex Central Physics Diagram */}
          <g opacity="0.22">
            <g className="rb-spin-ccw-34" style={{ transformOrigin: '600px 450px' }}>
              <path
                d={PHYSICS_WAVE_PATH}
                fill="none"
                stroke="#60a5fa"
                strokeWidth="1.2"
              />
              <circle
                cx="600"
                cy="450"
                r="198"
                fill="none"
                stroke="#f2f1ee"
                strokeWidth="0.7"
                strokeDasharray="3 7"
                opacity="0.45"
              />
            </g>

            <g className="rb-spin-cw-56" style={{ transformOrigin: '600px 450px' }}>
              <ellipse
                cx="600"
                cy="450"
                rx="235"
                ry="88"
                fill="none"
                stroke="#93c5fd"
                strokeWidth="1"
              />
              <ellipse
                cx="600"
                cy="450"
                rx="235"
                ry="88"
                transform="rotate(60 600 450)"
                fill="none"
                stroke="#93c5fd"
                strokeWidth="1"
              />
              <ellipse
                cx="600"
                cy="450"
                rx="235"
                ry="88"
                transform="rotate(120 600 450)"
                fill="none"
                stroke="#93c5fd"
                strokeWidth="1"
              />
              <line x1="600" y1="210" x2="600" y2="690" stroke="#f2f1ee" strokeWidth="0.6" opacity="0.3" />
              <line x1="360" y1="450" x2="840" y2="450" stroke="#f2f1ee" strokeWidth="0.6" opacity="0.3" />
            </g>
          </g>

          {/* Giant Concentric Orbital Tracks & Faint Radial Ticks */}
          <g>
            <circle cx="600" cy="450" r="300" fill="none" stroke="rgba(242,241,238,0.08)" strokeWidth="1" />
            <circle cx="600" cy="450" r="415" fill="none" stroke="rgba(242,241,238,0.07)" strokeWidth="1" />
            <circle cx="600" cy="450" r="535" fill="none" stroke="rgba(242,241,238,0.06)" strokeWidth="1" />
          </g>

          <g className="rb-spin-cw-72" style={{ transformOrigin: '600px 450px' }}>
            {RADIAL_TICKS.map((tick) => (
              <line
                key={tick.key}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.isMajor ? 'rgba(242,241,238,0.22)' : 'rgba(242,241,238,0.09)'}
                strokeWidth={tick.isMajor ? '1.1' : '0.8'}
              />
            ))}
          </g>

          {/* Luminous Colored Orbital Arcs */}
          <g
            className="rb-spin-ccw-48"
            style={{ transformOrigin: '600px 450px' }}
            filter={`url(#${glowFilterId})`}
          >
            <path
              d="M 218 285 A 415 415 0 0 1 560 37"
              fill="none"
              stroke={`url(#${gradGreenId})`}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M 615 151 A 300 300 0 0 1 855 292"
              fill="none"
              stroke={`url(#${gradOrangeId})`}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>

          <g
            className="rb-spin-ccw-64"
            style={{ transformOrigin: '600px 450px' }}
            filter={`url(#${glowFilterId})`}
          >
            <path
              d="M 978 278 A 415 415 0 0 1 865 768"
              fill="none"
              stroke={`url(#${gradVioletId})`}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M 110 665 A 535 535 0 0 0 515 978"
              fill="none"
              stroke={`url(#${gradBlueId})`}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      {/* Radial Vignette Behind Centered Copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse 46% 52% at 50% 50%, rgba(18, 19, 22, 0.88) 0%, rgba(18, 19, 22, 0.58) 55%, rgba(18, 19, 22, 0) 100%)',
        }}
      />

      {/* Centered ArtCraft Editorial Wordmark, Copy & Sharp Rectangular CTAs */}
      <div className="pointer-events-none relative z-20 mx-auto flex max-w-3xl flex-col items-center px-5 py-16 text-center sm:px-8">
        <div
          className="inline-flex items-baseline gap-0.5 sm:gap-1"
          aria-label="blankspace"
        >
          <span className="ac-wordmark text-[30px] font-extrabold uppercase leading-none tracking-[0.04em] text-white sm:text-5xl lg:text-[66px]">
            BLANKSPACE
          </span>
        </div>

        <h1 className="ac-subheading mt-5 text-2xl font-semibold leading-[1.12] tracking-[-0.025em] text-white sm:text-3xl lg:text-[36px]">
          Bangun logika sains &amp; matematika dari nol.
        </h1>

        <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#f2f1ee]/65 sm:text-base lg:text-lg">
          blankspace adalah kanvas bersih untuk memahami cara kerja konsep lewat teks mikro
          interaktif, simulasi visual 2D, dan peta konsep progresif tanpa hafalan rumus.
        </p>

        <div className="pointer-events-auto mt-7 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center">
          <Link
            to="/lesson/phy-01-intro"
            className="inline-flex h-12 items-center justify-center gap-2.5 bg-white px-6 font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-[#0b0b0c] transition-opacity hover:opacity-85"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Mulai dari Nol</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <Link
            to="/mindmap"
            className="inline-flex h-12 items-center justify-center gap-2.5 border border-[#f2f1ee]/40 bg-[#121316]/90 px-6 font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-[#f2f1ee] transition-colors hover:border-white hover:bg-white hover:text-[#0b0b0c]"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span>Buka Peta Belajar</span>
          </Link>
        </div>

        <p className="mt-5 font-hud text-[11px] font-medium uppercase tracking-[0.16em] text-[#f2f1ee]/45">
          Gratis · Langsung Coba Tanpa Daftar atau Login
        </p>

        <p className="mt-6 font-hud text-[10px] font-medium uppercase tracking-[0.16em] text-[#f2f1ee]/40 sm:text-[11px]">
          Teks Mikro Interaktif · Simulasi 2D SVG · Progressive Mindmap · Tanpa Video
        </p>
      </div>
    </section>
  )
}
