import { useEffect, useRef } from 'react'

export interface RailSectionItem {
  id: string
  label: string
}

const RAIL_SECTIONS: RailSectionItem[] = [
  { id: 'hero-top', label: 'BLANKSPACE' },
  { id: 'filosofi', label: 'FILOSOFI' },
  { id: 'prinsip', label: 'PRINSIP' },
  { id: 'cara-kerja', label: 'CARA KERJA' },
  { id: 'mulai', label: 'MULAI BELAJAR' },
]

const RULER_TICKS = Array.from({ length: 26 }, (_, idx) => ({
  value: idx,
  isMajor: idx % 5 === 0,
}))

function clamp01(value: number): number {
  if (value <= 0) return 0
  if (value >= 1) return 1
  return value
}

function smoothStep(t: number): number {
  const c = clamp01(t)
  return c * c * (3 - 2 * c)
}

function computeCChannelPoint(
  dRaw: number,
  distFromWall: number,
  xWall: number,
  yBot: number,
  yTop: number
): { x: number; y: number; deg: number } {
  const H = Math.max(40, yBot - yTop)
  const dist = Math.max(24, distFromWall)
  const r = Math.min(22, H * 0.25)

  const L1 = Math.max(0, dist - r)
  const L2 = (Math.PI * 0.5) * r
  const L3 = Math.max(0, H - 2 * r)
  const L4 = (Math.PI * 0.5) * r
  const L5 = Math.max(0, dist - r)
  const totalLen = L1 + L2 + L3 + L4 + L5

  const d = Math.max(0, Math.min(totalLen, dRaw))

  // Segment 1: Bottom horizontal moving right toward bottom-right corner
  if (d <= L1) {
    return {
      x: xWall - dist + d,
      y: yBot,
      deg: 0,
    }
  }

  // Segment 2: Bottom-right 90deg fillet curving upward (deg: 0 -> -90)
  if (d <= L1 + L2) {
    const u = L2 > 0 ? (d - L1) / L2 : 1
    const alpha = Math.PI * 0.5 * (1 - u)
    return {
      x: xWall - r + r * Math.cos(alpha),
      y: yBot - r + r * Math.sin(alpha),
      deg: -90 * u,
    }
  }

  // Segment 3: Right vertical rail climbing upward (deg = -90)
  if (d <= L1 + L2 + L3) {
    const u = d - L1 - L2
    return {
      x: xWall,
      y: yBot - r - u,
      deg: -90,
    }
  }

  // Segment 4: Top-right 90deg fillet unbending leftward (deg: -90 -> 0)
  if (d <= L1 + L2 + L3 + L4) {
    const u = L4 > 0 ? (d - L1 - L2 - L3) / L4 : 1
    const alpha = -Math.PI * 0.5 * u
    return {
      x: xWall - r + r * Math.cos(alpha),
      y: yTop + r + r * Math.sin(alpha),
      deg: -90 * (1 - u),
    }
  }

  // Segment 5: Top horizontal gliding left to final parked slot (deg = 0)
  const u = d - L1 - L2 - L3 - L4
  return {
    x: xWall - r - u,
    y: yTop,
    deg: 0,
  }
}

export function KineticSectionRail() {
  const charRefs = useRef<Array<Array<HTMLSpanElement | null>>>(
    RAIL_SECTIONS.map(() => [])
  )
  const hitboxRefs = useRef<Array<HTMLAnchorElement | null>>([])
  const scrollThumbRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    // Measured unscaled glyph widths & cumulative right-aligned offsets
    let charMetrics: Array<Array<{ rightOffset: number; width: number }>> = []
    const wordWidths: number[] = []
    let sectionTops: number[] = []

    const measureAll = () => {
      if (!mql.matches) return

      charMetrics = RAIL_SECTIONS.map((sec, sIdx) => {
        const spans = charRefs.current[sIdx] ?? []
        const widths = Array.from(sec.label).map((ch, cIdx) => {
          if (ch === ' ') return 9
          const el = spans[cIdx]
          const w = el ? el.offsetWidth : 16
          return w > 0 ? w + 1.4 : 16
        })
        const total = widths.reduce((acc, w) => acc + w, 0)
        wordWidths[sIdx] = total

        let cursor = 0
        return widths.map((w) => {
          const centerFromLeft = cursor + w * 0.5
          cursor += w
          // Distance from right end of word to this character's center
          return {
            width: w,
            rightOffset: total - centerFromLeft,
          }
        })
      })

      sectionTops = RAIL_SECTIONS.map((sec) => {
        const el = document.getElementById(sec.id)
        if (!el) return 0
        const rect = el.getBoundingClientRect()
        return rect.top + window.scrollY
      })
    }

    const updateRail = () => {
      if (!mql.matches) return
      if (charMetrics.length === 0) {
        measureAll()
      }

      const vw = window.innerWidth
      const vh = window.innerHeight
      const scrollY = window.scrollY
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh)

      // Update ruler scroll indicator thumb
      if (scrollThumbRef.current) {
        const ratio = clamp01(scrollY / maxScroll)
        const trackHeight = Math.max(100, vh - 80)
        scrollThumbRef.current.style.transform = `translate3d(0, ${(ratio * trackHeight).toFixed(1)}px, 0)`
      }

      const xRightAnchor = vw - 62
      const xWall = vw - 34

      // Compute progress p_k in [0, 1] for sections 1..5
      const progresses: number[] = [clamp01((scrollY - 50) / 300)]
      for (let k = 1; k < RAIL_SECTIONS.length; k++) {
        const rawTop = sectionTops[k] || k * vh
        const isLast = k === RAIL_SECTIONS.length - 1
        const endScroll = isLast
          ? Math.min(rawTop - vh * 0.48, maxScroll - 24)
          : rawTop - vh * 0.4
        const span = Math.max(260, vh * 0.65)
        const startScroll = Math.max(16, endScroll - span)
        progresses[k] = clamp01((scrollY - startScroll) / Math.max(1, endScroll - startScroll))
      }

      // Render Index 0 ("BLANKSPACE" passed top-right brand label once user scrolls out of Hero)
      {
        const p0 = smoothStep(progresses[0])
        const scale0 = 0.45
        const y0 = 64 - (1 - p0) * 10
        const op0 = p0 * 0.42
        const metrics0 = charMetrics[0] ?? []
        const spans0 = charRefs.current[0] ?? []

        for (let i = 0; i < spans0.length; i++) {
          const sp = spans0[i]
          const m = metrics0[i]
          if (!sp || !m) continue
          const x = xRightAnchor - m.rightOffset * scale0
          sp.style.opacity = op0.toFixed(3)
          sp.style.transform = `translate3d(${x.toFixed(1)}px, ${y0.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale0})`
        }

        const hit0 = hitboxRefs.current[0]
        if (hit0) {
          const w0 = (wordWidths[0] ?? 180) * scale0
          hit0.style.opacity = p0 > 0.2 ? '1' : '0'
          hit0.style.pointerEvents = p0 > 0.2 ? 'auto' : 'none'
          hit0.style.width = `${w0.toFixed(0)}px`
          hit0.style.height = '18px'
          hit0.style.transform = `translate3d(${(xRightAnchor - w0).toFixed(1)}px, ${(y0 - 9).toFixed(1)}px, 0)`
        }
      }

      // Render Sections 1..5 along the C-channel track
      const totalSections = RAIL_SECTIONS.length - 1
      for (let k = 1; k < RAIL_SECTIONS.length; k++) {
        const pk = reducedMotion.matches ? (progresses[k] >= 0.5 ? 1 : 0) : progresses[k]
        const easePk = smoothStep(pk)
        const nextPk = k < totalSections ? progresses[k + 1] : 0
        const push = k < totalSections ? smoothStep((nextPk - 0.48) / 0.52) : 0

        const yPassed = 64 + k * 17
        const yActive = yPassed + 10
        const yTop = yActive + (yPassed - yActive) * push
        const yBot = vh - 26 - (totalSections - k) * 20

        let scale: number
        let opacity: number
        if (pk <= 0) {
          scale = 0.48
          opacity = 0.38
        } else if (pk < 1) {
          scale = 0.48 + (0.98 - 0.48) * easePk
          opacity = 0.42 + (0.98 - 0.42) * easePk
        } else {
          scale = 0.98 + (0.45 - 0.98) * push
          opacity = 0.98 + (0.38 - 0.98) * push
        }

        const metrics = charMetrics[k] ?? []
        const spans = charRefs.current[k] ?? []
        const wordW = (wordWidths[k] ?? 160) * scale

        // Max C-channel travel needed so the leftmost character (i = 0) finishes parking cleanly at pk = 1
        const maxDistFromWall =
          (xWall - (xRightAnchor - (metrics[0]?.rightOffset ?? 150) * scale))
        const channelH = Math.max(40, yBot - yTop)
        const maxChannelLen = channelH + 2 * maxDistFromWall
        const currentD = pk * maxChannelLen

        for (let i = 0; i < spans.length; i++) {
          const sp = spans[i]
          const m = metrics[i]
          if (!sp || !m) continue

          const xTarget = xRightAnchor - m.rightOffset * scale
          const distFromWall = Math.max(4, xWall - xTarget)

          let x = xTarget
          let y = pk >= 1 ? yTop : yBot
          let deg = 0

          if (pk > 0 && pk < 1) {
            const pt = computeCChannelPoint(
              currentD,
              distFromWall,
              xWall,
              yBot,
              yTop
            )
            x = pt.x
            y = pt.y
            deg = pt.deg
          }

          sp.style.opacity = opacity.toFixed(3)
          sp.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${deg.toFixed(1)}deg) scale(${scale.toFixed(3)})`
        }

        // Position clickable anchor hitbox when resting at bottom or parked at top
        const hit = hitboxRefs.current[k]
        if (hit) {
          const isParked = pk <= 0.04 || pk >= 0.96
          const hitY = pk >= 0.96 ? yTop : yBot
          const hitH = scale > 0.7 ? 26 : 18
          hit.style.opacity = isParked ? '1' : '0'
          hit.style.pointerEvents = isParked ? 'auto' : 'none'
          hit.style.width = `${Math.max(48, wordW).toFixed(0)}px`
          hit.style.height = `${hitH}px`
          hit.style.transform = `translate3d(${(xRightAnchor - wordW).toFixed(1)}px, ${(hitY - hitH * 0.5).toFixed(1)}px, 0)`
        }
      }
    }

    let rafPending = false
    const onScroll = () => {
      if (rafPending) return
      rafPending = true
      window.requestAnimationFrame(() => {
        rafPending = false
        updateRail()
      })
    }

    const onResize = () => {
      measureAll()
      updateRail()
    }

    measureAll()
    updateRail()

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        measureAll()
        updateRail()
      })
    }

    // Re-measure once after layout settles
    const settleTimer = window.setTimeout(() => {
      measureAll()
      updateRail()
    }, 350)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      window.clearTimeout(settleTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div
      aria-label="Navigasi tepi seksi halaman"
      className="pointer-events-none fixed inset-0 z-40 hidden overflow-hidden lg:block"
    >
      {/* Right-Edge Precision Ruler Strip */}
      <div
        aria-hidden="true"
        className="absolute top-12 right-0 bottom-0 flex w-14 flex-col justify-between py-4"
        style={{
          background:
            'linear-gradient(to left, rgba(18, 19, 22, 0.9) 0%, rgba(18, 19, 22, 0.45) 58%, rgba(18, 19, 22, 0) 100%)',
        }}
      >
        {/* Active scroll position marker */}
        <div
          ref={scrollThumbRef}
          className="absolute top-4 right-0 h-0.5 w-6 bg-[#4f7cff] shadow-[0_0_8px_#4f7cff]"
          style={{ willChange: 'transform' }}
        />

        {RULER_TICKS.map((tick) => (
          <div key={tick.value} className="flex items-center justify-end gap-1.5">
            {tick.isMajor ? (
              <span className="font-hud text-[9px] tracking-[0.08em] text-[#f2f1ee]/45">
                {tick.value}
              </span>
            ) : null}
            <span
              className={`block h-px bg-[#f2f1ee] ${
                tick.isMajor ? 'w-4 opacity-70' : 'w-2 opacity-28'
              }`}
            />
          </div>
        ))}
      </div>

      {/* Per-Character Kinetic Section Labels */}
      <div aria-hidden="true">
        {RAIL_SECTIONS.map((sec, sIdx) => (
          <div key={sec.id}>
            {Array.from(sec.label).map((ch, cIdx) => (
              <span
                key={`${sec.id}-${cIdx}`}
                ref={(el) => {
                  if (!charRefs.current[sIdx]) {
                    charRefs.current[sIdx] = []
                  }
                  charRefs.current[sIdx][cIdx] = el
                }}
                className="ac-subheading fixed top-0 left-0 inline-block font-bold uppercase tracking-[0.06em] text-white select-none"
                style={{
                  fontSize: '25px',
                  lineHeight: 1,
                  textShadow: '0 2px 12px rgba(18, 19, 22, 0.95)',
                  willChange: 'transform, opacity',
                }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* Accessible Clickable Hitboxes for Each Section Jump */}
      <nav aria-label="Lompat ke bagian beranda">
        {RAIL_SECTIONS.map((sec, sIdx) => (
          <a
            key={sec.id}
            ref={(el) => {
              hitboxRefs.current[sIdx] = el
            }}
            href={`#${sec.id}`}
            aria-label={`Lompat ke bagian ${sec.label}`}
            className="fixed top-0 left-0 block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4f7cff]"
          />
        ))}
      </nav>
    </div>
  )
}
