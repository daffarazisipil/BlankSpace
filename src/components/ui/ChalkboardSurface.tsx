import { useLayoutEffect, useRef, type ReactNode } from 'react'

interface FallingSpeck {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
  life: number
  maxLife: number
  color: string
}

interface DrawTarget {
  el: SVGGeometryElement
  totalLen: number
  delayMs: number
  durationMs: number
  color: string
  showTip: boolean
}

interface RevealTarget {
  el: HTMLElement
  delayMs: number
  durationMs: number
  color: string
  showTip: boolean
}

export function ChalkSvgFilterDefs({ id }: { id: string }) {
  return (
    <defs>
      <filter
        id={id}
        filterUnits="userSpaceOnUse"
        x="-40"
        y="-40"
        width="1200"
        height="600"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.68"
          numOctaves="3"
          seed="7"
          result="chalkNoise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="chalkNoise"
          scale="2.5"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </defs>
  )
}

export interface ChalkboardSurfaceProps {
  isDark: boolean
  triggerKey?: string | number
  className?: string
  children: ReactNode
}

export function ChalkboardSurface({
  isDark,
  triggerKey = 0,
  className = '',
  children,
}: ChalkboardSurfaceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useLayoutEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container) return

    const drawEls = Array.from(
      container.querySelectorAll<SVGGeometryElement>('[data-chalk-draw="true"]')
    )
    const revealEls = Array.from(
      container.querySelectorAll<HTMLElement>('[data-chalk-reveal="true"]')
    )

    const resetAllImmediate = () => {
      for (const el of drawEls) {
        el.style.strokeDasharray = ''
        el.style.strokeDashoffset = ''
        el.style.opacity = '1'
      }
      for (const el of revealEls) {
        el.style.clipPath = 'none'
        el.style.opacity = '1'
      }
      if (canvas) {
        const ctx = canvas.getContext('2d')
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!isDark || reducedMotion || !canvas || (drawEls.length === 0 && revealEls.length === 0)) {
      resetAllImmediate()
      return
    }

    const drawTargets: DrawTarget[] = drawEls
      .map((el) => {
        let totalLen: number
        try {
          totalLen = el.getTotalLength()
        } catch {
          totalLen = 0
        }
        return {
          el,
          totalLen,
          delayMs: Number(el.dataset.chalkDelay ?? 0),
          durationMs: Math.max(1, Number(el.dataset.chalkDur ?? 900)),
          color: el.dataset.chalkColor || el.getAttribute('stroke') || '#f4f3ef',
          showTip: el.dataset.chalkTip !== 'false',
        }
      })
      .filter((t) => t.totalLen > 0.5)

    const revealTargets: RevealTarget[] = revealEls.map((el) => ({
      el,
      delayMs: Number(el.dataset.chalkDelay ?? 0),
      durationMs: Math.max(1, Number(el.dataset.chalkDur ?? 900)),
      color: el.dataset.chalkColor || '#f4f3ef',
      showTip: el.dataset.chalkTip === 'true',
    }))

    if (drawTargets.length === 0 && revealTargets.length === 0) {
      resetAllImmediate()
      return
    }

    // Initialize hidden state synchronously before browser paint so nothing flashes
    for (const t of drawTargets) {
      t.el.style.strokeDasharray = `${t.totalLen} ${t.totalLen}`
      t.el.style.strokeDashoffset = `${t.totalLen}`
      t.el.style.opacity = '0'
    }
    for (const t of revealTargets) {
      t.el.style.clipPath = 'inset(0 100% 0 0)'
      t.el.style.opacity = '0'
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      resetAllImmediate()
      return
    }

    let seed = 1337 + (typeof triggerKey === 'number' ? triggerKey * 97 : triggerKey.length * 53)
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }

    const falling: FallingSpeck[] = []
    const allEndTimes = [
      ...drawTargets.map((t) => t.delayMs + t.durationMs),
      ...revealTargets.map((t) => t.delayMs + t.durationMs),
    ]
    const totalEndMs = Math.max(...allEndTimes) + 700
    const startTime = performance.now()
    let rafId = 0

    const drawChalkTip = (tipX: number, tipY: number, col: string) => {
      ctx.save()
      ctx.translate(tipX, tipY)
      // Angle off the -45deg diagonal so the chalk stick stays clearly visible even on diagonal vectors
      ctx.rotate(-0.36)

      // Exact contact point at (0, 0)
      ctx.globalAlpha = 0.95
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(0, 0, 2.4, 0, Math.PI * 2)
      ctx.fill()

      ctx.globalAlpha = 0.22
      ctx.beginPath()
      ctx.arc(0, 0, 6.2, 0, Math.PI * 2)
      ctx.fill()

      // Angled chalk stick extending up-right directly from the exact contact tip with crisp outline
      ctx.globalAlpha = 0.94
      ctx.fillStyle = col
      ctx.strokeStyle = 'rgba(16, 17, 21, 0.7)'
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.rect(1, -2.5, 17, 5)
      ctx.fill()
      ctx.stroke()
      ctx.restore()

      if (rand() > 0.35) {
        falling.push({
          x: tipX + (rand() - 0.5) * 5,
          y: tipY + (rand() - 0.5) * 4,
          vx: (rand() - 0.5) * 0.42,
          vy: 0.18 + rand() * 0.6,
          radius: 0.6 + rand() * 0.95,
          alpha: 0.26 + rand() * 0.32,
          life: 0,
          maxLife: 20 + rand() * 22,
          color: col,
        })
      }
    }

    const renderFrame = (now: number) => {
      const elapsed = now - startTime
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const canvasRect = canvas.getBoundingClientRect()
      const width = canvasRect.width
      const height = canvasRect.height

      if (width > 0 && height > 0) {
        const targetW = Math.round(width * dpr)
        const targetH = Math.round(height * dpr)
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW
          canvas.height = targetH
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, width, height)
      }

      // 1. Pixel-locked SVG strokes driven by the exact same elapsed clock as the chalk tip
      for (const t of drawTargets) {
        if (elapsed < t.delayMs) {
          t.el.style.strokeDashoffset = `${t.totalLen}`
          t.el.style.opacity = '0'
          continue
        }

        if (elapsed >= t.delayMs + t.durationMs) {
          t.el.style.strokeDashoffset = '0'
          t.el.style.opacity = '1'
          continue
        }

        const progress = Math.min(1, (elapsed - t.delayMs) / t.durationMs)
        const drawDist = t.totalLen * progress
        t.el.style.strokeDashoffset = `${t.totalLen - drawDist}`
        t.el.style.opacity = '1'

        if (t.showTip && width > 0 && height > 0) {
          const ctm = t.el.getScreenCTM()
          if (ctm) {
            const pt = t.el.getPointAtLength(drawDist)
            const screenX = pt.x * ctm.a + pt.y * ctm.c + ctm.e
            const screenY = pt.x * ctm.b + pt.y * ctm.d + ctm.f
            drawChalkTip(screenX - canvasRect.left, screenY - canvasRect.top, t.color)
          }
        }
      }

      // 2. Pixel-locked HTML/KaTeX sweep reveals driven by the exact same clock
      for (const t of revealTargets) {
        if (elapsed < t.delayMs) {
          t.el.style.clipPath = 'inset(0 100% 0 0)'
          t.el.style.opacity = '0'
          continue
        }

        if (elapsed >= t.delayMs + t.durationMs) {
          t.el.style.clipPath = 'none'
          t.el.style.opacity = '1'
          continue
        }

        const progress = Math.min(1, (elapsed - t.delayMs) / t.durationMs)
        t.el.style.clipPath = `inset(0 ${((1 - progress) * 100).toFixed(2)}% 0 0)`
        t.el.style.opacity = '1'

        if (t.showTip && width > 0 && height > 0) {
          const rect = t.el.getBoundingClientRect()
          const tipX = rect.left - canvasRect.left + rect.width * progress
          const tipY = rect.top - canvasRect.top + rect.height * 0.56
          drawChalkTip(tipX, tipY, t.color)
        }
      }

      // 3. Temporary falling chalk dust (fades out cleanly, leaves zero marks on board)
      for (let i = falling.length - 1; i >= 0; i--) {
        const p = falling[i]
        p.life += 1
        if (p.life >= p.maxLife) {
          falling.splice(i, 1)
          continue
        }
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.022
        p.vx *= 0.985

        const fade = 1 - p.life / p.maxLife
        ctx.globalAlpha = p.alpha * fade
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1

      if (elapsed < totalEndMs || falling.length > 0) {
        rafId = window.requestAnimationFrame(renderFrame)
      } else if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height)
      }
    }

    rafId = window.requestAnimationFrame(renderFrame)
    return () => {
      window.cancelAnimationFrame(rafId)
    }
  }, [triggerKey, isDark])

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl border ${
        isDark
          ? 'border-[#262a34] bg-[#15171d] text-[#f4f3ef]'
          : 'border-[#e6e4dd] bg-[#fafaf8] text-[#101115]'
      } ${className}`}
    >
      {isDark ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />
      ) : null}

      <div className="relative z-10">{children}</div>
    </div>
  )
}
