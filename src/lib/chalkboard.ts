/**
 * Palet Kapur Matte Fleksibel (DIKUNCI untuk papan tulis gelap blankspace).
 * Bebas warna neon menyala tajam dan bebas gradasi glossy.
 */
export const CHALK_PALETTE = {
  white: '#f4f3ef',
  amber: '#f6d878',
  coral: '#f2726f',
  blue: '#6ca6ff',
  green: '#7fd1a8',
  lavender: '#c5a3f5',
  orange: '#f4a668',
  guide: '#6f7485',
  muted: '#9ea2b0',
} as const

export function clientToSvgPoint(
  svgEl: SVGSVGElement,
  clientX: number,
  clientY: number
): { x: number; y: number } {
  const ctm = svgEl.getScreenCTM()
  if (!ctm) return { x: 0, y: 0 }
  const pt = svgEl.createSVGPoint()
  pt.x = clientX
  pt.y = clientY
  const transformed = pt.matrixTransform(ctm.inverse())
  return { x: transformed.x, y: transformed.y }
}
