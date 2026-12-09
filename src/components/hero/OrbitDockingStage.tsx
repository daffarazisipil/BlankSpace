import { useEffect, useRef, useState, type RefObject } from 'react'
import { SCIENCE_ORBIT_TILES } from '../../data/orbitTiles'
import { ScienceTileBox } from './TileSvgIcon'

export interface OrbitDockingStageProps {
  heroRef: RefObject<HTMLElement | null>
  gridSectionRef: RefObject<HTMLElement | null>
  slotRefs: RefObject<Array<HTMLDivElement | null>>
  pointerRef: RefObject<{ x: number; y: number }>
  onSelectTile?: (tileId: string) => void
}

function clamp01(value: number): number {
  if (value <= 0) return 0
  if (value >= 1) return 1
  return value
}

function smootherStep(t: number): number {
  const c = clamp01(t)
  return c * c * c * (c * (c * 6 - 15) + 10)
}

export function OrbitDockingStage({
  heroRef,
  gridSectionRef,
  slotRefs,
  pointerRef,
  onSelectTile,
}: OrbitDockingStageProps) {
  const flyingRefs = useRef<Array<HTMLButtonElement | null>>([])
  const hoveredIdRef = useRef<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const angles = SCIENCE_ORBIT_TILES.map((t) => (t.initialAngleDeg * Math.PI) / 180)
    let speedMultiplier = 1
    let smoothPx = 0
    let smoothPy = 0
    let lastTime = performance.now()
    let frameId = 0

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const heroEl = heroRef.current
      const gridSectionEl = gridSectionRef.current
      if (!heroEl || !gridSectionEl) {
        frameId = window.requestAnimationFrame(renderFrame)
        return
      }

      const scrollY = window.scrollY
      const vh = window.innerHeight || 800
      const heroRect = heroEl.getBoundingClientRect()
      const heroWidth = heroRect.width || window.innerWidth
      const heroHeight = heroRect.height || vh

      // Morph starts immediately after 12px scroll and completes when Section 01 sits comfortably in view
      const dockStart = 12
      const dockEnd = Math.max(280, gridSectionEl.offsetTop - vh * 0.2)
      const globalRawMorph = clamp01((scrollY - dockStart) / Math.max(1, dockEnd - dockStart))

      // Clear hover highlight if user starts scrolling into morph
      if (globalRawMorph > 0.12 && hoveredIdRef.current !== null) {
        hoveredIdRef.current = null
        setHoveredId(null)
      }

      const targetSpeed = hoveredIdRef.current ? 0.15 : 1 - globalRawMorph * 0.75
      speedMultiplier += (targetSpeed - speedMultiplier) * 0.09

      const ptr = pointerRef.current ?? { x: 0, y: 0 }
      smoothPx += (ptr.x - smoothPx) * 0.07
      smoothPy += (ptr.y - smoothPy) * 0.07

      const isCompact = heroWidth < 640
      const baseRx = isCompact
        ? [heroWidth * 0.44, heroWidth * 0.54, heroWidth * 0.62]
        : [
            Math.min(heroWidth * 0.255, 345),
            Math.min(heroWidth * 0.35, 470),
            Math.min(heroWidth * 0.445, 600),
          ]

      const baseRy = isCompact
        ? [heroHeight * 0.42, heroHeight * 0.47, heroHeight * 0.52]
        : [
            Math.min(heroHeight * 0.38, 295),
            Math.min(heroHeight * 0.45, 365),
            Math.min(heroHeight * 0.5, 425),
          ]

      const heroCx = heroRect.left + heroWidth * 0.5
      const heroCy = heroRect.top + heroHeight * 0.5

      const slots = slotRefs.current ?? []

      for (let i = 0; i < SCIENCE_ORBIT_TILES.length; i++) {
        const tile = SCIENCE_ORBIT_TILES[i]
        if (!prefersReducedMotion) {
          angles[i] += tile.speedRadPerSec * speedMultiplier * dt
        }

        const flyingEl = flyingRefs.current[i]
        const slotEl = slots[i]
        if (!flyingEl) continue

        // Subtle per-tile stagger so tiles cascade gracefully into the grid
        const staggerOffset = i * 0.028
        const tileRawMorph = clamp01((globalRawMorph - staggerOffset) / (1 - 7 * 0.028))
        const ease = smootherStep(tileRawMorph)

        if (ease >= 0.998 && slotEl) {
          flyingEl.style.opacity = '0'
          flyingEl.style.pointerEvents = 'none'
          slotEl.style.opacity = '1'
          continue
        }

        if (slotEl) {
          slotEl.style.opacity = '0'
        }

        const rx = baseRx[tile.ringIndex]
        const ry = baseRy[tile.ringIndex]
        const parallaxFactor = (tile.ringIndex + 1) * 6 * (1 - ease)

        const orbitVpX = heroCx + Math.cos(angles[i]) * rx + smoothPx * parallaxFactor
        const orbitVpY = heroCy + Math.sin(angles[i]) * ry + smoothPy * parallaxFactor

        let targetVpX = orbitVpX
        let targetVpY = orbitVpY
        let targetScale = 1

        if (slotEl && ease > 0) {
          const slotRect = slotEl.getBoundingClientRect()
          const slotVpX = slotRect.left + slotRect.width * 0.5
          const slotVpY = slotRect.top + slotRect.height * 0.5
          const baseSize = isCompact ? 56 : 64
          const slotScale = slotRect.width > 0 ? slotRect.width / baseSize : 1

          targetVpX = orbitVpX + (slotVpX - orbitVpX) * ease
          targetVpY = orbitVpY + (slotVpY - orbitVpY) * ease
          targetScale = 1 + (slotScale - 1) * ease
        }

        flyingEl.style.opacity = '1'
        flyingEl.style.pointerEvents = globalRawMorph < 0.15 ? 'auto' : 'none'
        flyingEl.style.transform = `translate3d(${targetVpX.toFixed(1)}px, ${targetVpY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${targetScale.toFixed(3)})`
      }

      if (!prefersReducedMotion) {
        frameId = window.requestAnimationFrame(renderFrame)
      }
    }

    renderFrame(performance.now())

    const handleScrollOrResize = () => {
      if (prefersReducedMotion) {
        renderFrame(performance.now())
      }
    }

    if (!prefersReducedMotion) {
      frameId = window.requestAnimationFrame(renderFrame)
    } else {
      window.addEventListener('scroll', handleScrollOrResize, { passive: true })
      window.addEventListener('resize', handleScrollOrResize)
    }

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId)
      }
      window.removeEventListener('scroll', handleScrollOrResize)
      window.removeEventListener('resize', handleScrollOrResize)
    }
  }, [heroRef, gridSectionRef, slotRefs, pointerRef])

  return (
    <div
      aria-hidden="false"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {SCIENCE_ORBIT_TILES.map((tile, index) => {
        const isHovered = hoveredId === tile.id
        const isAnotherHovered = hoveredId !== null && !isHovered

        return (
          <button
            key={tile.id}
            type="button"
            ref={(el) => {
              flyingRefs.current[index] = el
            }}
            onClick={() => {
              onSelectTile?.(tile.id)
              const target = document.getElementById('filosofi')
              target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
            aria-label={`${tile.code} — ${tile.shortTitle}`}
            data-orbit-tile={tile.id}
            onPointerEnter={() => {
              hoveredIdRef.current = tile.id
              setHoveredId(tile.id)
            }}
            onPointerLeave={() => {
              hoveredIdRef.current = null
              setHoveredId(null)
            }}
            onFocus={() => {
              hoveredIdRef.current = tile.id
              setHoveredId(tile.id)
            }}
            onBlur={() => {
              hoveredIdRef.current = null
              setHoveredId(null)
            }}
            className={`fixed top-0 left-0 flex flex-col items-center cursor-pointer focus-visible:outline-none ${
              isHovered ? 'z-40' : 'z-30'
            }`}
            style={{ willChange: 'transform, opacity' }}
          >
            <ScienceTileBox
              tile={tile}
              isHighlighted={isHovered}
              isDimmed={isAnotherHovered}
              sizeClass="h-14 w-14 sm:h-16 sm:w-16"
            />

            <span
              data-orbit-label={tile.id}
              className={`mt-2 whitespace-nowrap bg-white px-2 py-0.5 font-hud text-[10px] font-bold uppercase tracking-[0.14em] text-[#0b0b0c] transition-all duration-150 ${
                isHovered
                  ? 'translate-y-0 opacity-100'
                  : 'pointer-events-none -translate-y-1 opacity-0'
              }`}
            >
              {tile.code}
            </span>
          </button>
        )
      })}
    </div>
  )
}
