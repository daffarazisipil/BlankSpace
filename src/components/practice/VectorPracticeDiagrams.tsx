import type { PracticeVisualDiagramId } from '../../types/domain'
import { SvgRadical } from '../ui/SvgRadical'

interface VectorPracticeDiagramProps {
  id: PracticeVisualDiagramId
  isDark: boolean
}

interface ArrowProps {
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
  strokeWidth?: number
  dashed?: boolean
}

function StealthArrow({ x1, y1, x2, y2, color, strokeWidth = 1.6, dashed = false }: ArrowProps) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const head = 8.5
  const wing = Math.PI / 7.5
  const lx = x2 - head * Math.cos(angle - wing)
  const ly = y2 - head * Math.sin(angle - wing)
  const rx = x2 - head * Math.cos(angle + wing)
  const ry = y2 - head * Math.sin(angle + wing)
  const notchX = x2 - head * 0.65 * Math.cos(angle)
  const notchY = y2 - head * 0.65 * Math.sin(angle)

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={dashed ? x2 : notchX}
        y2={dashed ? y2 : notchY}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? '4.5 3.5' : undefined}
        strokeLinecap="round"
      />
      {!dashed ? (
        <polygon
          points={`${x2.toFixed(1)},${y2.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)} ${notchX.toFixed(1)},${notchY.toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}`}
          fill={color}
        />
      ) : null}
    </g>
  )
}

export function VectorPracticeDiagram({ id, isDark }: VectorPracticeDiagramProps) {
  // Disciplined 2-color technical palette from 03-aturan-diagram.md:
  // Charcoal/white base + Steel Blue (known/given) + Brick Red/Coral (target resultant)
  const baseInk = isDark ? '#d8dae2' : '#1a1a1a'
  const mutedInk = isDark ? '#9ea2b0' : '#52555f'
  const blueInk = isDark ? '#7ba4ff' : '#005A9C'
  const redInk = isDark ? '#f2726f' : '#C83E1D'
  const dividerInk = isDark ? '#262a34' : '#e2dfd7'

  const labelFont = { fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' as const }
  const uprightFont = { fontFamily: 'Georgia, "Times New Roman", serif' }

  if (id === 'vec-minus-b') {
    return (
      <svg
        viewBox="0 0 540 185"
        className="h-auto w-full max-w-[540px]"
        role="img"
        aria-label="Visualisasi dua tahap vektor a dikurangi vektor b"
      >
        {/* Panel (a): Balik b -> -b */}
        <line x1={264} y1={18} x2={264} y2={166} stroke={dividerInk} strokeWidth={1} />
        <StealthArrow x1={48} y1={96} x2={138} y2={96} color={blueInk} strokeWidth={1.8} />
        <text x={93} y={86} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={blueInk} style={labelFont}>
          a (4)
        </text>
        <StealthArrow x1={184} y1={96} x2={184} y2={38} color={mutedInk} strokeWidth={1.2} dashed />
        <text x={202} y={54} fontSize={11.5} fill={mutedInk} style={labelFont}>
          b (3)
        </text>
        <StealthArrow x1={184} y1={96} x2={184} y2={150} color={blueInk} strokeWidth={1.8} />
        <text x={202} y={136} fontSize={12.5} fontWeight="700" fill={blueInk} style={labelFont}>
          −b (3)
        </text>
        <text x={132} y={176} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
          (a) Balik arah b menjadi −b ke selatan
        </text>

        {/* Panel (b): Poligon a - b */}
        <StealthArrow x1={314} y1={52} x2={434} y2={52} color={blueInk} strokeWidth={1.8} />
        <text x={374} y={42} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={blueInk} style={labelFont}>
          a = 4
        </text>
        <StealthArrow x1={434} y1={52} x2={434} y2={142} color={blueInk} strokeWidth={1.8} />
        <text x={450} y={100} fontSize={12.5} fontWeight="700" fill={blueInk} style={labelFont}>
          −b = 3
        </text>
        {/* Right-angle square */}
        <polyline points="424,52 424,62 434,62" fill="none" stroke={baseInk} strokeWidth={0.9} />
        {/* Resultant a - b */}
        <StealthArrow x1={314} y1={52} x2={434} y2={142} color={redInk} strokeWidth={2.2} />
        <text x={356} y={114} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={redInk} style={labelFont}>
          R = 5
        </text>
        <text x={402} y={176} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
          (b) Resultan a − b ke tenggara
        </text>
      </svg>
    )
  }

  if (id === 'vec-jarak-perpindahan') {
    return (
      <svg
        viewBox="0 0 420 185"
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label="Segitiga siku-siku jarak tempuh 6 m timur dan 8 m utara serta perpindahan 10 m"
      >
        <StealthArrow x1={84} y1={148} x2={252} y2={148} color={blueInk} strokeWidth={1.9} />
        <text x={168} y={168} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={blueInk} style={uprightFont}>
          6 m (Timur)
        </text>
        <StealthArrow x1={252} y1={148} x2={252} y2={34} color={blueInk} strokeWidth={1.9} />
        <text x={264} y={96} fontSize={12.5} fontWeight="700" fill={blueInk} style={uprightFont}>
          8 m (Utara)
        </text>
        <polyline points="242,148 242,138 252,138" fill="none" stroke={baseInk} strokeWidth={0.9} />
        <StealthArrow x1={84} y1={148} x2={252} y2={34} color={redInk} strokeWidth={2.2} />
        <text x={144} y={80} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={redInk} style={uprightFont}>
          Perpindahan = 10 m
        </text>
        <circle cx={84} cy={148} r={2.8} fill={baseInk} />
        <text x={66} y={152} fontSize={11} fill={mutedInk} style={uprightFont}>
          Awal
        </text>
        <text x={264} y={32} fontSize={11} fill={mutedInk} style={uprightFont}>
          Akhir
        </text>
      </svg>
    )
  }

  if (id === 'vec-poligon-3') {
    return (
      <svg
        viewBox="0 0 540 185"
        className="h-auto w-full max-w-[540px]"
        role="img"
        aria-label="Dua panel lintasan poligon tiga vektor dan segitiga bantu 3-4-5"
      >
        <line x1={270} y1={16} x2={270} y2={166} stroke={dividerInk} strokeWidth={1} />
        {/* Panel (a): Poligon 5 timur -> 4 utara -> 2 barat */}
        <StealthArrow x1={52} y1={142} x2={212} y2={142} color={blueInk} strokeWidth={1.8} />
        <text x={132} y={158} textAnchor="middle" fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
          5 km
        </text>
        <StealthArrow x1={212} y1={142} x2={212} y2={42} color={blueInk} strokeWidth={1.8} />
        <text x={224} y={96} fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
          4 km
        </text>
        <StealthArrow x1={212} y1={42} x2={148} y2={42} color={blueInk} strokeWidth={1.8} />
        <text x={180} y={32} textAnchor="middle" fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
          2 km
        </text>
        <StealthArrow x1={52} y1={142} x2={148} y2={42} color={redInk} strokeWidth={2.2} />
        <text x={86} y={84} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={redInk} style={labelFont}>
          R
        </text>
        <text x={135} y={176} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
          (a) Lintasan Poligon (5, 4, 2 km)
        </text>

        {/* Panel (b): Segitiga Bantu 3-4-5 */}
        <StealthArrow x1={336} y1={142} x2={432} y2={142} color={blueInk} strokeWidth={1.8} />
        <text x={384} y={158} textAnchor="middle" fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
          Δx = 5 − 2 = 3 km
        </text>
        <line x1={432} y1={142} x2={432} y2={42} stroke={blueInk} strokeWidth={1.3} strokeDasharray="4.5 3.5" />
        <text x={442} y={96} fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
          Δy = 4 km
        </text>
        <polyline points="422,142 422,132 432,132" fill="none" stroke={baseInk} strokeWidth={0.9} />
        <StealthArrow x1={336} y1={142} x2={432} y2={42} color={redInk} strokeWidth={2.2} />
        <text x={368} y={82} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={redInk} style={uprightFont}>
          R = 5 km
        </text>
        <text x={406} y={176} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
          (b) Segitiga bantu 3–4–5
        </text>
      </svg>
    )
  }

  if (id === 'vec-poligon-tertutup') {
    return (
      <svg
        viewBox="0 0 420 175"
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label="Poligon vektor berantai a, b, c dengan resultan d dari pangkal a ke ujung c"
      >
        <StealthArrow x1={62} y1={132} x2={156} y2={132} color={blueInk} strokeWidth={1.9} />
        <text x={109} y={150} textAnchor="middle" fontSize={13} fontWeight="700" fill={blueInk} style={labelFont}>
          a
        </text>
        <StealthArrow x1={156} y1={132} x2={252} y2={98} color={blueInk} strokeWidth={1.9} />
        <text x={216} y={128} textAnchor="middle" fontSize={13} fontWeight="700" fill={blueInk} style={labelFont}>
          b
        </text>
        <StealthArrow x1={252} y1={98} x2={318} y2={38} color={blueInk} strokeWidth={1.9} />
        <text x={298} y={78} textAnchor="middle" fontSize={13} fontWeight="700" fill={blueInk} style={labelFont}>
          c
        </text>
        <StealthArrow x1={62} y1={132} x2={318} y2={38} color={redInk} strokeWidth={2.3} />
        <text x={176} y={72} textAnchor="middle" fontSize={13} fontWeight="700" fill={redInk} style={labelFont}>
          d = a + b + c
        </text>
        <circle cx={62} cy={132} r={2.8} fill={baseInk} />
        <text x={52} y={150} fontSize={10.5} fill={mutedInk} style={uprightFont}>
          Pangkal awal
        </text>
      </svg>
    )
  }

  if (id === 'vec-resultan-60' || id === 'vec-sudut-60') {
    const isSudut = id === 'vec-sudut-60'
    return (
      <svg
        viewBox="0 0 420 185"
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label="Jajar genjang dua vektor dengan sudut apit 60 derajat"
      >
        <StealthArrow x1={76} y1={144} x2={244} y2={144} color={blueInk} strokeWidth={1.9} />
        <text x={160} y={164} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={blueInk} style={uprightFont}>
          {isSudut ? 'F₁ = 6 N' : 'F₁ = 5 N'}
        </text>
        <StealthArrow x1={76} y1={144} x2={136} y2={42} color={blueInk} strokeWidth={1.9} />
        <text x={82} y={84} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={blueInk} style={uprightFont}>
          {isSudut ? 'F₂ = 6 N' : 'F₂ = 3 N'}
        </text>
        {/* Dashed parallelogram guides */}
        <line x1={136} y1={42} x2={304} y2={42} stroke={mutedInk} strokeWidth={0.95} strokeDasharray="4.5 3.5" />
        <line x1={244} y1={144} x2={304} y2={42} stroke={mutedInk} strokeWidth={0.95} strokeDasharray="4.5 3.5" />
        {/* Single thin angle arc */}
        <path d="M 108 144 A 32 32 0 0 0 92 116" fill="none" stroke={baseInk} strokeWidth={0.9} />
        <text x={118} y={128} fontSize={11.5} fontWeight="600" fill={baseInk} style={uprightFont}>
          {isSudut ? 'θ = ?' : '60°'}
        </text>
        {/* Diagonal resultant */}
        <StealthArrow x1={76} y1={144} x2={304} y2={42} color={redInk} strokeWidth={2.2} />
        {isSudut ? (
          <g>
            <text x={200} y={82} textAnchor="end" fontSize={12.5} fontWeight="700" fill={redInk} style={uprightFont}>
              R = 6
            </text>
            <SvgRadical x={202} topY={68} bottomY={84} roofWidth={15} color={redInk} strokeWidth={1.55}>
              <text x={220.5} y={82} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={redInk} style={uprightFont}>
                3
              </text>
            </SvgRadical>
            <text x={232} y={82} fontSize={12.5} fontWeight="700" fill={redInk} style={uprightFont}>
              N
            </text>
          </g>
        ) : (
          <text x={208} y={82} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={redInk} style={uprightFont}>
            R = 7 N
          </text>
        )}
      </svg>
    )
  }

  if (id === 'vec-resultan-120') {
    return (
      <svg
        viewBox="0 0 420 185"
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label="Jajar genjang dua vektor sama besar 10 N dengan sudut tumpul 120 derajat"
      >
        <StealthArrow x1={170} y1={146} x2={310} y2={146} color={blueInk} strokeWidth={1.9} />
        <text x={242} y={166} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={blueInk} style={uprightFont}>
          F₁ = 10 N
        </text>
        <StealthArrow x1={170} y1={146} x2={100} y2={38} color={blueInk} strokeWidth={1.9} />
        <text x={102} y={102} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={blueInk} style={uprightFont}>
          F₂ = 10 N
        </text>
        {/* Dashed parallelogram */}
        <line x1={100} y1={38} x2={240} y2={38} stroke={mutedInk} strokeWidth={0.95} strokeDasharray="4.5 3.5" />
        <line x1={310} y1={146} x2={240} y2={38} stroke={mutedInk} strokeWidth={0.95} strokeDasharray="4.5 3.5" />
        {/* Single obtuse arc 120° */}
        <path d="M 200 146 A 30 30 0 0 0 154 120" fill="none" stroke={baseInk} strokeWidth={0.9} />
        <text x={182} y={114} textAnchor="middle" fontSize={11.5} fontWeight="600" fill={baseInk} style={uprightFont}>
          120°
        </text>
        {/* Resultant R = 10 N */}
        <StealthArrow x1={170} y1={146} x2={240} y2={38} color={redInk} strokeWidth={2.2} />
        <text x={236} y={90} fontSize={12.5} fontWeight="700" fill={redInk} style={uprightFont}>
          R = 10 N
        </text>
      </svg>
    )
  }

  if (id === 'vec-maks-min-90') {
    return (
      <svg
        viewBox="0 0 420 180"
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label="Dua gaya 8 N dan 6 N saling tegak lurus menghasilkan resultan 10 N"
      >
        <StealthArrow x1={96} y1={142} x2={276} y2={142} color={blueInk} strokeWidth={1.9} />
        <text x={186} y={162} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={blueInk} style={uprightFont}>
          F₁ = 8 N
        </text>
        <StealthArrow x1={96} y1={142} x2={96} y2={34} color={blueInk} strokeWidth={1.9} />
        <text x={66} y={92} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={blueInk} style={uprightFont}>
          F₂ = 6 N
        </text>
        <line x1={96} y1={34} x2={276} y2={34} stroke={mutedInk} strokeWidth={0.95} strokeDasharray="4.5 3.5" />
        <line x1={276} y1={142} x2={276} y2={34} stroke={mutedInk} strokeWidth={0.95} strokeDasharray="4.5 3.5" />
        <polyline points="96,130 108,130 108,142" fill="none" stroke={baseInk} strokeWidth={0.9} />
        <StealthArrow x1={96} y1={142} x2={276} y2={34} color={redInk} strokeWidth={2.2} />
        <text x={208} y={82} textAnchor="middle" fontSize={12.5} fontWeight="700" fill={redInk} style={uprightFont}>
          R = 10 N
        </text>
      </svg>
    )
  }

  if (id === 'kin-glb-xt') {
    return (
      <svg
        viewBox="0 0 420 185"
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label="Grafik posisi terhadap waktu GLB melewati titik (2, 6) dan (6, 18)"
      >
        {/* Clean Axes without grid */}
        <StealthArrow x1={58} y1={152} x2={58} y2={24} color={baseInk} strokeWidth={1.2} />
        <StealthArrow x1={58} y1={152} x2={346} y2={152} color={baseInk} strokeWidth={1.2} />
        <text x={44} y={24} fontSize={11.5} fontWeight="700" fill={baseInk} style={labelFont}>
          x (m)
        </text>
        <text x={356} y={156} fontSize={11.5} fontWeight="700" fill={baseInk} style={labelFont}>
          t (s)
        </text>
        {/* Projections for (2, 6) and (6, 18) */}
        <line x1={142} y1={152} x2={142} y2={114} stroke={mutedInk} strokeWidth={0.85} strokeDasharray="4 3" />
        <line x1={58} y1={114} x2={142} y2={114} stroke={mutedInk} strokeWidth={0.85} strokeDasharray="4 3" />
        <line x1={310} y1={152} x2={310} y2={38} stroke={mutedInk} strokeWidth={0.85} strokeDasharray="4 3" />
        <line x1={58} y1={38} x2={310} y2={38} stroke={mutedInk} strokeWidth={0.85} strokeDasharray="4 3" />
        {/* Main GLB line */}
        <line x1={58} y1={152} x2={310} y2={38} stroke={blueInk} strokeWidth={2} />
        {/* Delta triangle highlight */}
        <line x1={142} y1={114} x2={310} y2={114} stroke={redInk} strokeWidth={1.4} strokeDasharray="4 3" />
        <line x1={310} y1={114} x2={310} y2={38} stroke={redInk} strokeWidth={1.4} strokeDasharray="4 3" />
        <circle cx={142} cy={114} r={3.2} fill={blueInk} />
        <circle cx={310} cy={38} r={3.2} fill={redInk} />
        <text x={142} y={168} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
          2
        </text>
        <text x={310} y={168} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
          6
        </text>
        <text x={48} y={118} textAnchor="end" fontSize={11} fill={mutedInk} style={uprightFont}>
          6
        </text>
        <text x={48} y={42} textAnchor="end" fontSize={11} fill={mutedInk} style={uprightFont}>
          18
        </text>
        <text x={226} y={129} textAnchor="middle" fontSize={11} fontWeight="700" fill={redInk} style={uprightFont}>
          Δt = 4 s
        </text>
        <text x={320} y={80} fontSize={11} fontWeight="700" fill={redInk} style={uprightFont}>
          Δx = 12 m
        </text>
      </svg>
    )
  }

  if (id === 'kin-glbb-vt') {
    return (
      <svg
        viewBox="0 0 420 185"
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label="Grafik kecepatan terhadap waktu GLBB dari 2 m/s ke 10 m/s dalam 4 sekon"
      >
        <StealthArrow x1={62} y1={152} x2={62} y2={24} color={baseInk} strokeWidth={1.2} />
        <StealthArrow x1={62} y1={152} x2={346} y2={152} color={baseInk} strokeWidth={1.2} />
        <text x={62} y={14} textAnchor="middle" fontSize={11.5} fontWeight="700" fill={baseInk} style={labelFont}>
          v (m/s)
        </text>
        <text x={356} y={156} fontSize={11.5} fontWeight="700" fill={baseInk} style={labelFont}>
          t (s)
        </text>
        <line x1={296} y1={152} x2={296} y2={42} stroke={mutedInk} strokeWidth={0.85} strokeDasharray="4 3" />
        <line x1={62} y1={42} x2={296} y2={42} stroke={mutedInk} strokeWidth={0.85} strokeDasharray="4 3" />
        <line x1={62} y1={130} x2={296} y2={130} stroke={redInk} strokeWidth={1.3} strokeDasharray="4 3" />
        <line x1={62} y1={130} x2={296} y2={42} stroke={blueInk} strokeWidth={2.1} />
        <circle cx={62} cy={130} r={3.2} fill={blueInk} />
        <circle cx={296} cy={42} r={3.4} fill={redInk} />
        <text x={52} y={134} textAnchor="end" fontSize={11} fontWeight="700" fill={blueInk} style={uprightFont}>
          2
        </text>
        <text x={52} y={46} textAnchor="end" fontSize={11} fontWeight="700" fill={redInk} style={uprightFont}>
          10
        </text>
        <text x={296} y={168} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
          4
        </text>
        <text x={180} y={145} textAnchor="middle" fontSize={11} fontWeight="700" fill={redInk} style={uprightFont}>
          Δt = 4 s
        </text>
        <text x={306} y={90} fontSize={11} fontWeight="700" fill={redInk} style={uprightFont}>
          Δv = 8 m/s
        </text>
      </svg>
    )
  }

  if (id === 'kin-glbb-predict') {
    return (
      <svg
        viewBox="0 0 540 185"
        className="h-auto w-full max-w-[540px]"
        role="img"
        aria-label="Dua panel grafik v-t naik ke 9 m/s pada detik ke-6 dan grafik a-t mendatar di 1,5 m/s kuadrat"
      >
        <line x1={270} y1={16} x2={270} y2={166} stroke={dividerInk} strokeWidth={1} />
        {/* Panel (a): v-t */}
        <StealthArrow x1={46} y1={146} x2={46} y2={26} color={baseInk} strokeWidth={1.1} />
        <StealthArrow x1={46} y1={146} x2={236} y2={146} color={baseInk} strokeWidth={1.1} />
        <text x={36} y={24} fontSize={11} fontWeight="700" fill={baseInk} style={labelFont}>
          v
        </text>
        <text x={242} y={150} fontSize={11} fontWeight="700" fill={baseInk} style={labelFont}>
          t
        </text>
        <line x1={46} y1={146} x2={216} y2={44} stroke={blueInk} strokeWidth={2} />
        <line x1={216} y1={146} x2={216} y2={44} stroke={redInk} strokeWidth={0.95} strokeDasharray="4 3" />
        <line x1={46} y1={44} x2={216} y2={44} stroke={redInk} strokeWidth={0.95} strokeDasharray="4 3" />
        <circle cx={74} cy={129} r={2.6} fill={blueInk} />
        <circle cx={131} cy={95} r={2.6} fill={blueInk} />
        <circle cx={216} cy={44} r={3.4} fill={redInk} />
        <text x={38} y={48} textAnchor="end" fontSize={10.5} fontWeight="700" fill={redInk} style={uprightFont}>
          9
        </text>
        <text x={216} y={160} textAnchor="middle" fontSize={10.5} fontWeight="700" fill={redInk} style={uprightFont}>
          6
        </text>
        <text x={135} y={176} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
          (a) Grafik v–t (pada t = 6 s, v = 9 m/s)
        </text>

        {/* Panel (b): a-t */}
        <StealthArrow x1={322} y1={146} x2={322} y2={26} color={baseInk} strokeWidth={1.1} />
        <StealthArrow x1={322} y1={146} x2={504} y2={146} color={baseInk} strokeWidth={1.1} />
        <text x={312} y={24} fontSize={11} fontWeight="700" fill={baseInk} style={labelFont}>
          a
        </text>
        <text x={510} y={150} fontSize={11} fontWeight="700" fill={baseInk} style={labelFont}>
          t
        </text>
        <line x1={322} y1={92} x2={486} y2={92} stroke={redInk} strokeWidth={2.2} />
        <text x={314} y={96} textAnchor="end" fontSize={10.5} fontWeight="700" fill={redInk} style={uprightFont}>
          1,5
        </text>
        <text x={406} y={80} textAnchor="middle" fontSize={11} fontWeight="700" fill={redInk} style={uprightFont}>
          a = 1,5 m/s² (konstan)
        </text>
        <text x={410} y={176} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
          (b) Percepatan tetap setiap detik
        </text>
      </svg>
    )
  }

  if (id === 'kin-glbb-two-points') {
    return (
      <svg
        viewBox="0 0 420 185"
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label="Grafik v-t melewati (2, 8) dan (6, 20) dengan perpotongan sumbu Y di v0 = 2 m/s"
      >
        <StealthArrow x1={62} y1={152} x2={62} y2={22} color={baseInk} strokeWidth={1.2} />
        <StealthArrow x1={62} y1={152} x2={346} y2={152} color={baseInk} strokeWidth={1.2} />
        <text x={62} y={14} textAnchor="middle" fontSize={11.5} fontWeight="700" fill={baseInk} style={labelFont}>
          v (m/s)
        </text>
        <text x={356} y={156} fontSize={11.5} fontWeight="700" fill={baseInk} style={labelFont}>
          t (s)
        </text>
        <line x1={142} y1={152} x2={142} y2={106} stroke={mutedInk} strokeWidth={0.85} strokeDasharray="4 3" />
        <line x1={62} y1={106} x2={142} y2={106} stroke={mutedInk} strokeWidth={0.85} strokeDasharray="4 3" />
        <line x1={302} y1={152} x2={302} y2={38} stroke={mutedInk} strokeWidth={0.85} strokeDasharray="4 3" />
        <line x1={62} y1={38} x2={302} y2={38} stroke={mutedInk} strokeWidth={0.85} strokeDasharray="4 3" />
        <line x1={62} y1={140} x2={302} y2={38} stroke={blueInk} strokeWidth={2.1} />
        <circle cx={62} cy={140} r={3.4} fill={redInk} />
        <circle cx={142} cy={106} r={3} fill={blueInk} />
        <circle cx={302} cy={38} r={3} fill={blueInk} />
        <text x={52} y={144} textAnchor="end" fontSize={11} fontWeight="700" fill={redInk} style={uprightFont}>
          v₀=2
        </text>
        <text x={52} y={110} textAnchor="end" fontSize={10.5} fill={mutedInk} style={uprightFont}>
          8
        </text>
        <text x={52} y={42} textAnchor="end" fontSize={10.5} fill={mutedInk} style={uprightFont}>
          20
        </text>
        <text x={142} y={168} textAnchor="middle" fontSize={10.5} fill={mutedInk} style={uprightFont}>
          2
        </text>
        <text x={302} y={168} textAnchor="middle" fontSize={10.5} fill={mutedInk} style={uprightFont}>
          6
        </text>
        <text x={224} y={96} fontSize={11} fontWeight="700" fill={redInk} style={uprightFont}>
          a = 3 m/s²
        </text>
      </svg>
    )
  }

  if (id === 'kq-bakso-1d' || id === 'kq-speed-velocity' || id === 'kq-two-segments') {
    const config =
      id === 'kq-bakso-1d'
        ? { rightLbl: '+80 m (Timur)', leftLbl: '−60 m (Barat)', resLbl: 'Δx = 20 m', endTick: '80 m', stopTick: '20 m', stopX: 130 }
        : id === 'kq-speed-velocity'
          ? { rightLbl: '+90 m (Timur)', leftLbl: '−30 m (Barat)', resLbl: 'Δx = 60 m', endTick: '90 m', stopTick: '60 m', stopX: 254 }
          : { rightLbl: 'x₁ = 110 m (Timur)', leftLbl: 'x₂ = 70 m (Barat)', resLbl: 'Δx = 40 m', endTick: '110 m', stopTick: '40 m', stopX: 162 }

    return (
      <svg
        viewBox="0 0 420 175"
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label={`Diagram lintasan satu dimensi ${config.rightLbl} lalu ${config.leftLbl}`}
      >
        {/* Clean X-axis */}
        <StealthArrow x1={42} y1={142} x2={382} y2={142} color={baseInk} strokeWidth={1.1} />
        <text x={392} y={146} fontSize={11} fontWeight="700" fill={baseInk} style={labelFont}>
          x
        </text>
        {/* Ticks & dashed guides */}
        <line x1={64} y1={40} x2={64} y2={142} stroke={mutedInk} strokeWidth={0.8} strokeDasharray="4 3" />
        <line x1={config.stopX} y1={76} x2={config.stopX} y2={142} stroke={mutedInk} strokeWidth={0.8} strokeDasharray="4 3" />
        <line x1={350} y1={40} x2={350} y2={142} stroke={mutedInk} strokeWidth={0.8} strokeDasharray="4 3" />
        <text x={64} y={158} textAnchor="middle" fontSize={10.5} fill={mutedInk} style={uprightFont}>
          0
        </text>
        <text x={config.stopX} y={158} textAnchor="middle" fontSize={10.5} fontWeight="700" fill={redInk} style={uprightFont}>
          {config.stopTick}
        </text>
        <text x={350} y={158} textAnchor="middle" fontSize={10.5} fill={mutedInk} style={uprightFont}>
          {config.endTick}
        </text>
        {/* Forward & return arrows */}
        <StealthArrow x1={64} y1={46} x2={350} y2={46} color={blueInk} strokeWidth={1.9} />
        <text x={207} y={36} textAnchor="middle" fontSize={11.5} fontWeight="700" fill={blueInk} style={uprightFont}>
          {config.rightLbl}
        </text>
        <StealthArrow x1={350} y1={80} x2={config.stopX} y2={80} color={blueInk} strokeWidth={1.9} />
        <text x={(350 + config.stopX) / 2} y={70} textAnchor="middle" fontSize={11.5} fontWeight="700" fill={blueInk} style={uprightFont}>
          {config.leftLbl}
        </text>
        {/* Resultant displacement */}
        <StealthArrow x1={64} y1={116} x2={config.stopX} y2={116} color={redInk} strokeWidth={2.2} />
        <text x={config.stopX + 12} y={120} fontSize={11.5} fontWeight="700" fill={redInk} style={uprightFont}>
          {config.resLbl}
        </text>
      </svg>
    )
  }

  if (id === 'kq-semut-pythagoras') {
    return (
      <svg
        viewBox="0 0 420 185"
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label="Segitiga siku-siku lintasan semut 12 m utara, 5 m timur, dan perpindahan 13 m"
      >
        <StealthArrow x1={164} y1={154} x2={164} y2={34} color={blueInk} strokeWidth={1.9} />
        <text x={150} y={98} textAnchor="end" fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
          12 m (Utara)
        </text>
        <StealthArrow x1={164} y1={34} x2={224} y2={34} color={blueInk} strokeWidth={1.9} />
        <text x={194} y={24} textAnchor="middle" fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
          5 m (Timur)
        </text>
        <polyline points="164,44 174,44 174,34" fill="none" stroke={baseInk} strokeWidth={0.9} />
        <StealthArrow x1={164} y1={154} x2={224} y2={34} color={redInk} strokeWidth={2.2} />
        <text x={222} y={108} fontSize={12} fontWeight="700" fill={redInk} style={uprightFont}>
          Perpindahan = 13 m
        </text>
        <circle cx={164} cy={154} r={2.8} fill={baseInk} />
        <text x={152} y={166} textAnchor="end" fontSize={10.5} fill={mutedInk} style={uprightFont}>
          Awal
        </text>
      </svg>
    )
  }

  // vec-selisih-60
  return (
    <svg
      viewBox="0 0 540 185"
      className="h-auto w-full max-w-[540px]"
      role="img"
      aria-label="Dua panel selisih vektor F1 dan F2 dengan sudut apit 60 derajat"
    >
      <line x1={264} y1={16} x2={264} y2={166} stroke={dividerInk} strokeWidth={1} />
      {/* Panel (a): F1 dan F2 mengapit 60° */}
      <StealthArrow x1={58} y1={134} x2={208} y2={134} color={blueInk} strokeWidth={1.8} />
      <text x={134} y={152} textAnchor="middle" fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
        F₁ = 8 N
      </text>
      <StealthArrow x1={58} y1={134} x2={112} y2={44} color={blueInk} strokeWidth={1.8} />
      <text x={66} y={76} textAnchor="middle" fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
        F₂ = 5 N
      </text>
      <path d="M 88 134 A 30 30 0 0 0 74 108" fill="none" stroke={baseInk} strokeWidth={0.9} />
      <text x={96} y={120} fontSize={11} fontWeight="600" fill={baseInk} style={uprightFont}>
        60°
      </text>
      <text x={132} y={176} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
        (a) Posisi awal F₁ dan F₂ (60°)
      </text>

      {/* Panel (b): F1 + (-F2) */}
      <StealthArrow x1={356} y1={74} x2={492} y2={74} color={blueInk} strokeWidth={1.8} />
      <text x={426} y={62} textAnchor="middle" fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
        F₁ = 8 N
      </text>
      <StealthArrow x1={356} y1={74} x2={308} y2={148} color={blueInk} strokeWidth={1.8} />
      <text x={302} y={114} textAnchor="middle" fontSize={12} fontWeight="700" fill={blueInk} style={uprightFont}>
        −F₂
      </text>
      <line x1={308} y1={148} x2={444} y2={148} stroke={mutedInk} strokeWidth={0.95} strokeDasharray="4.5 3.5" />
      <line x1={492} y1={74} x2={444} y2={148} stroke={mutedInk} strokeWidth={0.95} strokeDasharray="4.5 3.5" />
      <StealthArrow x1={356} y1={74} x2={444} y2={148} color={redInk} strokeWidth={2.2} />
      <text x={422} y={128} textAnchor="middle" fontSize={12} fontWeight="700" fill={redInk} style={uprightFont}>
        |F₁ − F₂| = 7 N
      </text>
      <text x={402} y={176} textAnchor="middle" fontSize={11} fill={mutedInk} style={uprightFont}>
        (b) Balik F₂ → sudut 120° (tanda −)
      </text>
    </svg>
  )
}
