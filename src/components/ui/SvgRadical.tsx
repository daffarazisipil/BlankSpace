import type { ReactNode } from 'react'
import { CHALK_PALETTE } from '../../lib/chalkboard'

export interface SvgRadicalProps {
  /** Koordinat X ujung kiri kait tanda akar */
  x: number
  /** Koordinat Y garis atap horizontal (vinculum) */
  topY: number
  /** Koordinat Y dasar kait bawah akar (sesuaikan dengan tinggi isi 1 baris atau pecahan bertingkat) */
  bottomY: number
  /** Lebar garis atap horizontal yang menaungi seluruh isi di dalamnya */
  roofWidth: number
  /** Warna garis akar (default putih kapur) */
  color?: string
  /** Ketebalan garis akar */
  strokeWidth?: number
  /** Filter tekstur kapur opsional — HANYA dipasang pada <path> akar, TIDAK pada <text> children */
  filterUrl?: string
  /** Animasi menggambar sekuensial opsional */
  animateDraw?: boolean
  delayMs?: number
  durationMs?: number
  /** Isi di bawah atap akar (dirender di layer <g> terpisah TANPA filter agar 100% tajam) */
  children?: ReactNode
}

/**
 * Helper papan tulis SVG yang menggambar satu <path> tanda akar utuh (kait kiri naik
 * lalu garis atap horizontal penuh / vinculum selebar isi di dalamnya).
 * Menjamin seluruh <text>/<tspan> children berada di layer polos tanpa filter kapur.
 */
export function SvgRadical({
  x,
  topY,
  bottomY,
  roofWidth,
  color = CHALK_PALETTE.white,
  strokeWidth = 2.2,
  filterUrl,
  animateDraw = false,
  delayMs = 0,
  durationMs = 480,
  children,
}: SvgRadicalProps) {
  const height = Math.max(16, bottomY - topY)
  const hookW = Math.max(11, Math.min(22, height * 0.34))

  const x0 = x
  const y0 = topY + height * 0.62
  const x1 = x + hookW * 0.24
  const y1 = topY + height * 0.54
  const x2 = x + hookW * 0.56
  const y2 = bottomY
  const x3 = x + hookW
  const y3 = topY
  const x4 = x3 + roofWidth

  const d = [
    `M ${x0.toFixed(1)} ${y0.toFixed(1)}`,
    `L ${x1.toFixed(1)} ${y1.toFixed(1)}`,
    `L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    `L ${x3.toFixed(1)} ${y3.toFixed(1)}`,
    `L ${x4.toFixed(1)} ${y3.toFixed(1)}`,
  ].join(' ')

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={filterUrl}
        data-chalk-draw={animateDraw ? 'true' : undefined}
        data-chalk-delay={animateDraw ? delayMs : undefined}
        data-chalk-dur={animateDraw ? durationMs : undefined}
        data-chalk-color={animateDraw ? color : undefined}
      />
      {children ? <g>{children}</g> : null}
    </g>
  )
}
