import { CHALK_PALETTE } from '../../lib/chalkboard'

export interface SvgFractionProps {
  /** Koordinat X titik tengah pecahan */
  x: number
  /** Koordinat Y baseline teks sejajar (garis bagi disejajarkan tepat dengan tengah vertikal tanda '=') */
  y: number
  /** Teks pembilang (atas) */
  numerator: string
  /** Teks penyebut (bawah) */
  denominator: string
  /** Warna teks dan garis bagi */
  color?: string
  /** Warna opsional khusus pembilang */
  numeratorColor?: string
  /** Warna opsional khusus penyebut */
  denominatorColor?: string
  /** Ukuran font pembilang & penyebut */
  fontSize?: number
  /** Lebar garis bagi opsional (otomatis menyesuaikan teks terpanjang jika tidak diisi) */
  barWidth?: number
  /** Ketebalan garis bagi */
  strokeWidth?: number
  /** Filter tekstur kapur opsional — HANYA dipasang pada <line>, TIDAK pada <text> */
  filterUrl?: string
}

/**
 * Helper papan tulis SVG untuk merender pecahan 2 tingkat (pembilang di atas garis,
 * penyebut di bawah garis) dengan seluruh <text> berada di layer tajam tanpa filter kapur.
 */
export function SvgFraction({
  x,
  y,
  numerator,
  denominator,
  color = CHALK_PALETTE.white,
  numeratorColor,
  denominatorColor,
  fontSize = 12,
  barWidth,
  strokeWidth = 1.5,
  filterUrl,
}: SvgFractionProps) {
  const maxLen = Math.max(numerator.length, denominator.length)
  const width = barWidth ?? Math.max(24, maxLen * fontSize * 0.62 + 10)
  const barY = y - fontSize * 0.34
  const numY = barY - fontSize * 0.42
  const denY = barY + fontSize * 1.05

  return (
    <g>
      <line
        x1={x - width / 2}
        y1={barY}
        x2={x + width / 2}
        y2={barY}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        filter={filterUrl}
      />
      {/* Layer teks tajam tanpa filter */}
      <g>
        <text
          x={x}
          y={numY}
          textAnchor="middle"
          fill={numeratorColor ?? color}
          fontSize={fontSize}
          fontWeight="700"
        >
          {numerator}
        </text>
        <text
          x={x}
          y={denY}
          textAnchor="middle"
          fill={denominatorColor ?? color}
          fontSize={fontSize}
          fontWeight="700"
        >
          {denominator}
        </text>
      </g>
    </g>
  )
}
