import { useId } from 'react'

export interface PropSoccerBallProps {
  x: number
  y: number
  /** Radius bola dalam pixel (default 11) */
  r?: number
  /** Sudut rotasi dalam derajat agar bola berputar halus selama melayang */
  spinDeg?: number
}

/**
 * Prop bola sepak berpola pentagon matte kontras tajam (0 filter kapur).
 * Dirancang tetap tajam saat kamera melakukan Peak Freeze Zoom-In ekstrem.
 */
export function PropSoccerBall({ x, y, r = 11, spinDeg = 0 }: PropSoccerBallProps) {
  const uid = useId().replace(/:/g, '')
  const ballGradId = `sball-${uid}`
  const scale = r / 11

  // 5 sudut pentagon tengah (radius 4.1)
  const pentPoints = [0, 72, 144, 216, 288]
    .map((deg) => {
      const rad = ((deg - 90) * Math.PI) / 180
      return `${(Math.cos(rad) * 4.1).toFixed(2)},${(Math.sin(rad) * 4.1).toFixed(2)}`
    })
    .join(' ')

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={ballGradId} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#f4f3ef" />
          <stop offset="62%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </radialGradient>
      </defs>

      {/* Badan bola matte terang */}
      <circle cx="0" cy="0" r="11" fill={`url(#${ballGradId})`} stroke="#94a3b8" strokeWidth="1" />

      {/* Pola pentagon & jahitan berputar tepat di pusat (0, 0) */}
      <g transform={`rotate(${spinDeg.toFixed(1)} 0 0)`}>
        {/* Jahitan radial dari 5 sudut pentagon ke tepi */}
        {[0, 72, 144, 216, 288].map((deg) => {
          const rad = ((deg - 90) * Math.PI) / 180
          const x1 = Math.cos(rad) * 4.0
          const y1 = Math.sin(rad) * 4.0
          const x2 = Math.cos(rad) * 9.8
          const y2 = Math.sin(rad) * 9.8
          return (
            <g key={`sb-${deg}`}>
              <line x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} stroke="#334155" strokeWidth="1" />
              {/* Potongan panel gelap di tepi luar */}
              <circle cx={(Math.cos(rad) * 9.6).toFixed(2)} cy={(Math.sin(rad) * 9.6).toFixed(2)} r="2.1" fill="#1e2430" />
            </g>
          )
        })}

        {/* Pentagon hitam matte di tengah */}
        <polygon points={pentPoints} fill="#181c26" stroke="#334155" strokeWidth="0.75" />
      </g>

      {/* Ring bingkai tipis luar agar potongan panel tepi rapi */}
      <circle cx="0" cy="0" r="11" fill="none" stroke="#94a3b8" strokeWidth="1.05" />
    </g>
  )
}
