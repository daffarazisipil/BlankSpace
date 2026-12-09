export interface CameraBox {
  x: number
  y: number
  w: number
  h: number
}

export type CameraEasing = 'linear' | 'easeInOutCubic' | 'easeOutCubic' | 'easeInCubic'

export interface CameraKeyframe {
  /** Waktu keyframe dalam milidetik sejak awal animasi */
  atMs: number
  /** Kotak viewBox target { x, y, w, h } */
  box: CameraBox
  /** Kurva easing menuju keyframe ini (default: 'easeInOutCubic') */
  easing?: CameraEasing
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t)
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t)
  return 1 - Math.pow(1 - c, 3)
}

export function easeInCubic(t: number): number {
  const c = clamp01(t)
  return c * c * c
}

export function applyCameraEasing(t: number, easing: CameraEasing = 'easeInOutCubic'): number {
  switch (easing) {
    case 'linear':
      return clamp01(t)
    case 'easeOutCubic':
      return easeOutCubic(t)
    case 'easeInCubic':
      return easeInCubic(t)
    default:
      return easeInOutCubic(t)
  }
}

export function lerpCameraBox(from: CameraBox, to: CameraBox, t: number): CameraBox {
  return {
    x: lerp(from.x, to.x, t),
    y: lerp(from.y, to.y, t),
    w: lerp(from.w, to.w, t),
    h: lerp(from.h, to.h, t),
  }
}

/**
 * Mengevaluasi kotak kamera viewBox pada waktu `elapsedMs` dari daftar keyframe terurut.
 * Mendukung pola sinematik seperti Close-Up -> Pan -> Zoom-Out atau Wide -> Peak Freeze Zoom-In.
 */
export function evaluateCameraTimeline(
  keyframes: readonly CameraKeyframe[],
  elapsedMs: number
): CameraBox {
  if (keyframes.length === 0) {
    return { x: 0, y: 0, w: 460, h: 300 }
  }
  if (elapsedMs <= keyframes[0].atMs || keyframes.length === 1) {
    return keyframes[0].box
  }
  const last = keyframes[keyframes.length - 1]
  if (elapsedMs >= last.atMs) {
    return last.box
  }

  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const cur = keyframes[i]
    const next = keyframes[i + 1]
    if (elapsedMs >= cur.atMs && elapsedMs <= next.atMs) {
      const span = Math.max(1, next.atMs - cur.atMs)
      const rawT = clamp01((elapsedMs - cur.atMs) / span)
      const easedT = applyCameraEasing(rawT, next.easing ?? 'easeInOutCubic')
      return lerpCameraBox(cur.box, next.box, easedT)
    }
  }

  return last.box
}

/**
 * Membatasi posisi kamera agar tidak keluar dari batas kanvas dunia (berguna untuk Follow-Cam Pan).
 */
export function clampCameraBox(box: CameraBox, world: CameraBox): CameraBox {
  const w = Math.min(box.w, world.w)
  const h = Math.min(box.h, world.h)
  const x = Math.max(world.x, Math.min(world.x + world.w - w, box.x))
  const y = Math.max(world.y, Math.min(world.y + world.h - h, box.y))
  return { x, y, w, h }
}

/**
 * Membuat kotak kamera terpusat pada titik fokus (cx, cy) sambil tetap menjaga batas kanvas dunia.
 */
export function focusCameraOnPoint(
  cx: number,
  cy: number,
  w: number,
  h: number,
  world: CameraBox
): CameraBox {
  return clampCameraBox({ x: cx - w / 2, y: cy - h / 2, w, h }, world)
}

/** Memformat CameraBox menjadi string atribut SVG `viewBox` presisi 2 desimal. */
export function formatViewBox(box: CameraBox): string {
  return `${box.x.toFixed(2)} ${box.y.toFixed(2)} ${box.w.toFixed(2)} ${box.h.toFixed(2)}`
}
