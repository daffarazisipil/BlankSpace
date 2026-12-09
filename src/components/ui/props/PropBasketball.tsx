import { useId } from 'react'

export interface PropBasketballProps {
  /** Titik tengah X bola */
  x: number
  /** Titik tengah Y bola */
  y: number
  /** Radius bola dalam pixel (default 12) */
  r?: number
  /** Sudut rotasi bola dalam derajat agar tampak berputar ringan saat melayang */
  spinDeg?: number
}

/**
 * Prop bola basket matte oranye gelap berpola alur hitam simetris (0 filter kapur).
 * Tetap tajam saat kamera SVG melakukan Peak Freeze Zoom-In ekstrem.
 */
export function PropBasketball({ x, y, r = 12, spinDeg = 0 }: PropBasketballProps) {
  const uid = useId().replace(/:/g, '')
  const ballGradId = `bball-${uid}`
  const scale = r / 12

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={ballGradId} cx="34%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="52%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#9a3412" />
        </radialGradient>
      </defs>

      {/* Lingkaran bola basket */}
      <circle cx="0" cy="0" r="12" fill={`url(#${ballGradId})`} stroke="#fed7aa" strokeOpacity="0.7" strokeWidth="1" />

      {/* Alur garis hitam simetris berputar di pusat (0, 0) */}
      <g transform={`rotate(${spinDeg.toFixed(1)} 0 0)`} stroke="#181210" strokeWidth="1.25" fill="none" strokeLinecap="round">
        {/* Garis ekuator & meridian tengah */}
        <line x1="-11.6" y1="0" x2="11.6" y2="0" />
        <line x1="0" y1="-11.6" x2="0" y2="11.6" />
        {/* Dua alur lengkung kiri & kanan */}
        <path d="M -6.5 -9.8 C -2.8 -4.5, -2.8 4.5, -6.5 9.8" />
        <path d="M 6.5 -9.8 C 2.8 -4.5, 2.8 4.5, 6.5 9.8" />
      </g>

      {/* Kilau cahaya lembut statis di kuadran kiri atas */}
      <ellipse cx="-4" cy="-4.5" rx="3" ry="1.8" transform="rotate(-32 -4 -4.5)" fill="#fff7ed" opacity="0.34" />
    </g>
  )
}
