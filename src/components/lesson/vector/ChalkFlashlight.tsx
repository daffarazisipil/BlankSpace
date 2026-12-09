import { useId } from 'react'
import { CHALK_PALETTE } from '../../../lib/chalkboard'

export interface ChalkFlashlightProps {
  orientation: 'top' | 'side'
  /** Koordinat titik tengah kaca lensa senter */
  x: number
  y: number
  isOn: boolean
  color: string
  /** Untuk top: koordinat Y lantai; untuk side: koordinat X dinding */
  beamEndCoord: number
  /** Rentang lebar ujung kerucut pada permukaan tujuan: [min, max] */
  beamSpanStart: number
  beamSpanEnd: number
  onToggle: () => void
  ariaLabel: string
  filterUrl?: string
}

const LENS_HALF_WIDTH = 15

export function ChalkFlashlight({
  orientation,
  x,
  y,
  isOn,
  color,
  beamEndCoord,
  beamSpanStart,
  beamSpanEnd,
  onToggle,
  ariaLabel,
  filterUrl,
}: ChalkFlashlightProps) {
  const uid = useId().replace(/:/g, '')
  const gradId = `bs-beam-grad-${uid}`

  const isTop = orientation === 'top'
  const rotationDeg = isTop ? 90 : 0

  // Titik poligon trapesium/kerucut cahaya dari kaca lensa melebar ke lantai/dinding
  const p1 = isTop ? { x: x - LENS_HALF_WIDTH, y: y + 1 } : { x: x + 1, y: y - LENS_HALF_WIDTH }
  const p2 = isTop ? { x: x + LENS_HALF_WIDTH, y: y + 1 } : { x: x + 1, y: y + LENS_HALF_WIDTH }
  const p3 = isTop
    ? { x: beamSpanEnd, y: beamEndCoord }
    : { x: beamEndCoord, y: beamSpanEnd }
  const p4 = isTop
    ? { x: beamSpanStart, y: beamEndCoord }
    : { x: beamEndCoord, y: beamSpanStart }

  const polygonPoints = `${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)} ${p4.x.toFixed(1)},${p4.y.toFixed(1)}`

  const bodyStroke = isOn ? CHALK_PALETTE.white : CHALK_PALETTE.guide
  const headStroke = isOn ? color : CHALK_PALETTE.guide
  const switchX = isOn ? -32 : -36

  return (
    <g>
      {/* Gradien Kerucut Cahaya Matte Halus (tanpa neon glow) */}
      <defs>
        <linearGradient
          id={gradId}
          gradientUnits="userSpaceOnUse"
          x1={x}
          y1={y}
          x2={isTop ? x : beamEndCoord}
          y2={isTop ? beamEndCoord : y}
        >
          <stop offset="0%" stopColor={color} stopOpacity="0.26" />
          <stop offset="45%" stopColor={color} stopOpacity="0.12" />
          <stop offset="85%" stopColor={color} stopOpacity="0.04" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>

      {/* Sorotan Cahaya Berbentuk Kerucut / Trapesium yang Memancar Keluar dari Lensa */}
      <g
        aria-hidden="true"
        className="pointer-events-none"
        style={{
          transformOrigin: `${x}px ${y}px`,
          transform: isOn
            ? 'scale(1, 1)'
            : isTop
              ? 'scale(0.86, 0.08)'
              : 'scale(0.08, 0.86)',
          opacity: isOn ? 1 : 0,
          transition:
            'transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out',
        }}
      >
        <polygon points={polygonPoints} fill={`url(#${gradId})`} />
        {/* 2 Garis Tepi Kerucut Putus-Putus Tipis Bergaya Sketsa Kapur */}
        <line
          x1={p1.x}
          y1={p1.y}
          x2={p4.x}
          y2={p4.y}
          stroke={color}
          strokeWidth="1.15"
          strokeDasharray="5 6"
          strokeLinecap="round"
          opacity="0.38"
        />
        <line
          x1={p2.x}
          y1={p2.y}
          x2={p3.x}
          y2={p3.y}
          stroke={color}
          strokeWidth="1.15"
          strokeDasharray="5 6"
          strokeLinecap="round"
          opacity="0.38"
        />
      </g>

      {/* Ilustrasi Senter Kapur Interaktif (Selalu Tampil di Kanvas & Bisa Diklik Langsung) */}
      <g
        role="button"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-pressed={isOn}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggle()
          }
        }}
        transform={`translate(${x}, ${y}) rotate(${rotationDeg})`}
        className="cursor-pointer focus:outline-none"
        style={{ opacity: isOn ? 1 : 0.78, transition: 'opacity 200ms ease' }}
      >
        {/* Area klik longgar ramah sentuh jari */}
        <rect x="-60" y="-22" width="68" height="44" fill="transparent" />

        <g filter={filterUrl}>
          {/* Gagang / Badan Silinder Senter */}
          <rect
            x="-52"
            y="-8.5"
            width="32"
            height="17"
            rx="4"
            fill="#13151b"
            stroke={bodyStroke}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Detail Garis Tutup Pangkal Gagang */}
          <line
            x1="-45"
            y1="-8"
            x2="-45"
            y2="8"
            stroke={bodyStroke}
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.6"
          />

          {/* Detail Saklar Kecil di Bodi Senter (Geser Saat ON) */}
          <rect
            x={switchX}
            y="-12"
            width="9"
            height="4"
            rx="1.5"
            fill={isOn ? color : '#1c1f29'}
            stroke={headStroke}
            strokeWidth="1.5"
            style={{ transition: 'x 180ms ease, fill 180ms ease' }}
          />

          {/* Kepala Corong Senter Melebar */}
          <path
            d="M -20 -8.5 L -2 -15.5 L -2 15.5 L -20 8.5 Z"
            fill="#151822"
            stroke={headStroke}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Permukaan Kaca Lensa di Ujung Corong */}
          <ellipse
            cx="-1"
            cy="0"
            rx="2.8"
            ry={LENS_HALF_WIDTH}
            fill={isOn ? color : '#1b1e28'}
            fillOpacity={isOn ? 0.72 : 1}
            stroke={headStroke}
            strokeWidth="2"
          />
        </g>
      </g>
    </g>
  )
}
