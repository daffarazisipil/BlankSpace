export const CANNON_PIVOT_OFFSET_Y = -10
export const CANNON_BARREL_LENGTH = 26

export interface CannonMuzzlePoint {
  pivotX: number
  pivotY: number
  muzzleX: number
  muzzleY: number
}

/**
 * Menghitung koordinat presisi poros laras & ujung mulut laras (muzzle tip) secara trigonometri
 * dari posisi kontak roda `(x, y)`, sudut elevasi `angleDeg`, dan `scale` prop.
 */
export function getCannonMuzzlePoint(
  x: number,
  y: number,
  angleDeg: number,
  scale = 1
): CannonMuzzlePoint {
  const pivotX = x
  const pivotY = y + CANNON_PIVOT_OFFSET_Y * scale
  const barrelLength = CANNON_BARREL_LENGTH * scale
  const rad = (angleDeg * Math.PI) / 180
  return {
    pivotX,
    pivotY,
    muzzleX: pivotX + barrelLength * Math.cos(rad),
    muzzleY: pivotY - barrelLength * Math.sin(rad),
  }
}
