import { ArrowRight, Check, Dumbbell, HelpCircle, LocateFixed, Lock, RotateCcw } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { getPracticeQuestionCount } from '../../data/practiceRegistry'
import { chalkSfx } from '../../lib/chalkSfx'
import type { MapEdge, MapNode, NodeStatus } from '../../types/mindmap'

const WORLD_WIDTH = 1120
const WORLD_HEIGHT = 1630
const NODE_WIDTH = 276
const NODE_HEIGHT = 96
const DRAG_THRESHOLD_PX = 6

interface ProgressiveMindmapCanvasProps {
  nodes: MapNode[]
  edges: MapEdge[]
  statusById: Record<string, NodeStatus>
  currentNodeId: string | null
  completedCount: number
  totalCount: number
  isDark: boolean
  unlockedAt?: number
  onCompleteCurrent: () => void
  onResetProgress: () => void
}

interface CurveGeometry {
  d: string
  x1: number
  y1: number
  x2: number
  y2: number
  arrowAngleDeg: number
}

function buildOrganicCubicBezier(from: MapNode, to: MapNode, edgeIndex: number): CurveGeometry {
  const x1 = from.x
  const y1 = from.y + NODE_HEIGHT / 2 + 2
  const x2 = to.x
  const y2 = to.y - NODE_HEIGHT / 2 - 9
  const dy = y2 - y1
  const dx = x2 - x1

  const isVertical = Math.abs(dx) < 8
  const gentleBow = edgeIndex % 2 === 0 ? 22 : -22
  const c1x = isVertical ? x1 + gentleBow : x1 + dx * 0.14
  const c2x = isVertical ? x2 - gentleBow * 0.65 : x2 - dx * 0.18

  const c1y = y1 + dy * 0.54
  const c2y = y2 - dy * 0.46
  const arrowAngleDeg = (Math.atan2(y2 - c2y, x2 - c2x) * 180) / Math.PI

  return {
    d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    x1,
    y1,
    x2,
    y2,
    arrowAngleDeg,
  }
}

export function ProgressiveMindmapCanvas({
  nodes,
  edges,
  statusById,
  currentNodeId,
  completedCount,
  totalCount,
  isDark,
  unlockedAt,
  onCompleteCurrent,
  onResetProgress,
}: ProgressiveMindmapCanvasProps) {
  const navigate = useNavigate()
  const svgUid = useId().replace(/:/g, '')

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 })
  const [camera, setCamera] = useState({ x: 0, y: 0 })
  const [isSmoothPan, setIsSmoothPan] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [activeTeaserId, setActiveTeaserId] = useState<string | null>(null)
  const [lockedNoticeId, setLockedNoticeId] = useState<string | null>(null)
  const [hasInitializedCamera, setHasInitializedCamera] = useState(false)

  const dragStateRef = useRef<{
    pointerId: number | null
    startX: number
    startY: number
    originCamX: number
    originCamY: number
    moved: boolean
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    originCamX: 0,
    originCamY: 0,
    moved: false,
  })
  const suppressNextClickRef = useRef(false)
  const prevCompletedRef = useRef(completedCount)
  const handledUnlockAtRef = useRef<number | undefined>(undefined)

  // Bunyi chalkStroke tipis saat panah wavy SVG mengalir & unlock saat node baru terbuka
  useEffect(() => {
    const timers: number[] = []
    const increased = completedCount > prevCompletedRef.current
    const returnedFromLesson = Boolean(unlockedAt && handledUnlockAtRef.current !== unlockedAt)

    prevCompletedRef.current = completedCount
    if (unlockedAt) {
      handledUnlockAtRef.current = unlockedAt
    }

    if (increased || returnedFromLesson) {
      // Panah wavy SVG mengalir lembut lalu node baru terbuka dengan 3 nada naik
      timers.push(window.setTimeout(() => chalkSfx.chalkStroke(), 90))
      timers.push(window.setTimeout(() => chalkSfx.unlock(), 480))
    }

    return () => {
      for (const id of timers) window.clearTimeout(id)
    }
  }, [completedCount, unlockedAt])

  const nodeById = useMemo(() => {
    const map = new Map<string, MapNode>()
    for (const node of nodes) {
      map.set(node.id, node)
    }
    return map
  }, [nodes])

  const focusNode = useMemo(() => {
    if (currentNodeId) {
      return nodeById.get(currentNodeId) ?? nodes[0] ?? null
    }
    return nodes[nodes.length - 1] ?? null
  }, [currentNodeId, nodeById, nodes])

  const centerOnNode = useCallback(
    (target: MapNode | null, smooth: boolean) => {
      if (!target || viewportSize.width === 0 || viewportSize.height === 0) return
      // Jika ada cabang saudara paralel pada baris Y yang sama di layar desktop/tablet, pusatkan X pada tengah baris cabang agar kedua cabang tampil simetris tanpa terpotong
      let focusX = target.x
      if (viewportSize.width >= 760) {
        const sameRowPeers = nodes.filter(
          (n) => Math.abs(n.y - target.y) < 16 && statusById[n.id] !== 'hidden'
        )
        if (sameRowPeers.length > 1) {
          const minX = Math.min(...sameRowPeers.map((n) => n.x))
          const maxX = Math.max(...sameRowPeers.map((n) => n.x))
          focusX = (minX + maxX) / 2
        }
      }
      const nextX = viewportSize.width / 2 - focusX
      // Saat di node akar (belum ada node di atasnya), naikkan titik fokus agar node teaser di bawah tidak tertutup HUD
      const verticalAnchor = completedCount === 0 ? 0.22 : 0.38
      const nextY = viewportSize.height * verticalAnchor - target.y
      setIsSmoothPan(smooth)
      setCamera({ x: nextX, y: nextY })
    },
    [completedCount, nodes, statusById, viewportSize.height, viewportSize.width]
  )

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return

    const updateSize = () => {
      setViewportSize({
        width: el.clientWidth,
        height: el.clientHeight,
      })
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Auto-focus kamera ke node aktif saat kanvas siap atau saat progres berubah
  useEffect(() => {
    if (viewportSize.width === 0 || viewportSize.height === 0 || !focusNode) return
    const frameId = window.requestAnimationFrame(() => {
      centerOnNode(focusNode, hasInitializedCamera)
      if (!hasInitializedCamera) {
        setHasInitializedCamera(true)
      }
    })
    return () => window.cancelAnimationFrame(frameId)
  }, [focusNode, viewportSize.width, viewportSize.height, centerOnNode, hasInitializedCamera])

  useEffect(() => {
    if (!lockedNoticeId) return
    const timer = window.setTimeout(() => setLockedNoticeId(null), 2600)
    return () => window.clearTimeout(timer)
  }, [lockedNoticeId])

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    const targetEl = event.target as HTMLElement | null
    // Jangan mulai drag dari bilah kontrol HUD di sudut layar
    if (targetEl?.closest('[data-mindmap-hud="true"]')) return

    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originCamX: camera.x,
      originCamY: camera.y,
      moved: false,
    }
    suppressNextClickRef.current = false
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    if (drag.pointerId !== event.pointerId) return

    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY

    if (!drag.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return
      drag.moved = true
      suppressNextClickRef.current = true
      setIsSmoothPan(false)
      setIsDragging(true)
      setActiveTeaserId(null)
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // Ignore capture edge cases on synthetic events
      }
    }

    setCamera({
      x: drag.originCamX + dx,
      y: drag.originCamY + dy,
    })
  }

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    if (drag.pointerId !== event.pointerId) return

    if (drag.moved) {
      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId)
        }
      } catch {
        // Ignore capture release errors
      }
      window.setTimeout(() => {
        suppressNextClickRef.current = false
      }, 60)
    }

    dragStateRef.current.pointerId = null
    dragStateRef.current.moved = false
    setIsDragging(false)
  }

  const handleCanvasBackgroundClick = (event: ReactPointerEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
    if (suppressNextClickRef.current) return
    const targetEl = event.target as HTMLElement | null
    if (!targetEl?.closest('[data-mindmap-node="true"]')) {
      setActiveTeaserId(null)
    }
  }

  const handleNodeActivate = (node: MapNode, status: NodeStatus) => {
    if (suppressNextClickRef.current) return

    if (status === 'teaser') {
      chalkSfx.nudge()
      setActiveTeaserId((prev) => (prev === node.id ? null : node.id))
      return
    }

    if (status === 'current' || status === 'completed') {
      if (node.lessonId) {
        chalkSfx.chalkStroke({ fromGesture: true })
        navigate(`/lesson/${node.lessonId}`)
      }
      return
    }

    if (status === 'unlocked') {
      const prereqsCompleted = node.prerequisites.every(
        (prereqId) => statusById[prereqId] === 'completed'
      )
      // Izinkan modul selesai Wilayah 0 (phy-02b-precision & phy-03-vector) langsung dibuka saat judulnya sudah terbuka di Mindmap
      if (
        (prereqsCompleted ||
          node.lessonId === 'phy-02b-precision' ||
          node.lessonId === 'phy-03-vector') &&
        node.lessonId
      ) {
        chalkSfx.chalkStroke({ fromGesture: true })
        navigate(`/lesson/${node.lessonId}`)
      } else {
        chalkSfx.nudge()
        setLockedNoticeId(node.id)
      }
    }
  }

  const canvasDotColor = isDark ? 'rgba(244, 243, 239, 0.07)' : 'rgba(16, 17, 21, 0.08)'
  const hudBg = isDark
    ? 'border-[#242731] bg-[#0c0d10]/95 text-[#f4f3ef]'
    : 'border-[#e6e4dd] bg-[#fafaf8]/95 text-[#101115]'
  const mutedText = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101115]'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115] focus-visible:ring-offset-2 focus-visible:ring-offset-white'

  const allCompleted = currentNodeId === null

  return (
    <div
      ref={viewportRef}
      role="region"
      aria-label="Kanvas Progressive Mindmap"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClick={handleCanvasBackgroundClick}
      className={`relative flex-1 overflow-hidden select-none touch-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{
        backgroundImage: `radial-gradient(${canvasDotColor} 1px, transparent 1px)`,
        backgroundSize: '28px 28px',
        backgroundPosition: `${camera.x % 28}px ${camera.y % 28}px`,
      }}
    >
      {/* World Stage: SVG Cubic Bezier Edges + Node Cards */}
      <div
        className="absolute top-0 left-0 will-change-transform"
        style={{
          width: `${WORLD_WIDTH}px`,
          height: `${WORLD_HEIGHT}px`,
          transform: `translate3d(${camera.x.toFixed(1)}px, ${camera.y.toFixed(1)}px, 0)`,
          transition: isSmoothPan
            ? 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'none',
        }}
      >
        {/* Layer 1: Organic Cubic Bezier Flowing Edges */}
        <svg
          width={WORLD_WIDTH}
          height={WORLD_HEIGHT}
          viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
          className="pointer-events-none absolute inset-0 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {edges.map((edge, index) => {
              const fromNode = nodeById.get(edge.from)
              const toNode = nodeById.get(edge.to)
              if (!fromNode || !toNode) return null
              const toStatus = statusById[toNode.id]
              const isTeaserEdge = toStatus === 'teaser'
              if (!isTeaserEdge) return null

              const geom = buildOrganicCubicBezier(fromNode, toNode, index)
              const edgeKey = `${edge.from}-${edge.to}`
              const gradId = `bs-fade-${svgUid}-${edgeKey}`
              const maskId = `bs-mask-${svgUid}-${edgeKey}`
              const strokeColor = isDark ? '#9ea2b0' : '#52555f'

              return (
                <g key={`defs-${edgeKey}`}>
                  <linearGradient
                    id={gradId}
                    gradientUnits="userSpaceOnUse"
                    x1={geom.x1}
                    y1={geom.y1}
                    x2={geom.x2}
                    y2={geom.y2}
                  >
                    <stop offset="0%" stopColor={strokeColor} stopOpacity={isDark ? 0.58 : 0.52} />
                    <stop offset="72%" stopColor={strokeColor} stopOpacity={isDark ? 0.32 : 0.3} />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity={isDark ? 0.14 : 0.14} />
                  </linearGradient>
                  <mask id={maskId}>
                    <path
                      key={`mask-path-${edgeKey}-${completedCount}`}
                      d={geom.d}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="10"
                      strokeLinecap="round"
                      pathLength={1}
                      className="bs-edge-flow"
                      style={
                        {
                          '--edge-dur': '840ms',
                          '--edge-delay': `${140 + index * 90}ms`,
                        } as CSSProperties
                      }
                    />
                  </mask>
                </g>
              )
            })}
          </defs>

          {edges.map((edge, index) => {
            const fromNode = nodeById.get(edge.from)
            const toNode = nodeById.get(edge.to)
            if (!fromNode || !toNode) return null

            const fromStatus = statusById[fromNode.id]
            const toStatus = statusById[toNode.id]
            const isTeaserEdge = toStatus === 'teaser'
            const isCompletedFlow =
              fromStatus === 'completed' &&
              (toStatus === 'completed' || toStatus === 'current')

            const geom = buildOrganicCubicBezier(fromNode, toNode, index)
            const edgeKey = `${edge.from}-${edge.to}`
            const flowDelayMs = 60 + index * 85
            const flowDurMs = isTeaserEdge ? 720 : 640
            const arrowDelayMs = flowDelayMs + flowDurMs - 70

            const solidStroke = isCompletedFlow
              ? isDark
                ? '#60a5fa'
                : '#2563eb'
              : isDark
                ? '#d4d6de'
                : '#1f2430'

            const arrowColor = isTeaserEdge
              ? isDark
                ? 'rgba(158, 162, 176, 0.42)'
                : 'rgba(82, 85, 95, 0.38)'
              : solidStroke

            return (
              <g key={`${edgeKey}-${isTeaserEdge ? 'teaser' : 'solid'}-${isCompletedFlow ? 'done' : 'live'}`}>
                {isTeaserEdge ? (
                  <path
                    d={geom.d}
                    fill="none"
                    stroke={`url(#bs-fade-${svgUid}-${edgeKey})`}
                    strokeWidth="1.75"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    mask={`url(#bs-mask-${svgUid}-${edgeKey})`}
                  />
                ) : (
                  <path
                    d={geom.d}
                    fill="none"
                    stroke={solidStroke}
                    strokeWidth={isCompletedFlow ? '2.4' : '2.1'}
                    strokeLinecap="round"
                    pathLength={1}
                    className="bs-edge-flow"
                    style={
                      {
                        '--edge-dur': `${flowDurMs}ms`,
                        '--edge-delay': `${flowDelayMs}ms`,
                      } as CSSProperties
                    }
                  />
                )}

                {/* Ujung panah muncul halus tepat saat aliran garis tiba */}
                <g transform={`translate(${geom.x2.toFixed(1)}, ${geom.y2.toFixed(1)}) rotate(${geom.arrowAngleDeg.toFixed(1)})`}>
                  <path
                    d="M -8 -4.5 L 1.5 0 L -8 4.5"
                    fill="none"
                    stroke={arrowColor}
                    strokeWidth={isTeaserEdge ? '1.8' : '2.2'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="bs-arrowhead-pop"
                    style={{ '--arrow-delay': `${arrowDelayMs}ms` } as CSSProperties}
                  />
                </g>
              </g>
            )
          })}
        </svg>

        {/* Layer 1.5: Penanda Wilayah (tampil hanya jika ada node wilayah terkait yang terbuka di Fog-of-War) */}
        {nodes.some((n) => n.region === 'Wilayah 1 · Kinematika' && statusById[n.id] && statusById[n.id] !== 'hidden') ? (
          <div
            aria-hidden="true"
            data-mindmap-region="wilayah-1"
            className="pointer-events-none absolute left-0 right-0 flex items-center"
            style={{ top: '808px', width: `${WORLD_WIDTH}px` }}
          >
            <div
              className={`ml-[140px] h-px w-[84px] border-t border-dashed ${
                isDark ? 'border-[#2b3040]' : 'border-[#d6d3c9]'
              }`}
            />
            <span
              className={`mx-2.5 rounded-full border px-3 py-1 font-hud text-[10px] font-semibold uppercase tracking-[0.16em] ${
                isDark
                  ? 'border-[#2c3852] bg-[#121622]/95 text-[#7ba4ff]'
                  : 'border-[#cbd5e1] bg-white/95 text-[#1d4ed8]'
              }`}
            >
              Wilayah 1 · Kinematika
            </span>
            <div
              className={`h-px flex-1 mr-[140px] border-t border-dashed ${
                isDark ? 'border-[#2b3040]' : 'border-[#d6d3c9]'
              }`}
            />
          </div>
        ) : null}

        {/* Layer 2: Visible Fog-of-War Nodes (Node hidden TIDAK dirender sama sekali) */}
        {nodes.map((node) => {
          const status = statusById[node.id]
          if (!status || status === 'hidden') return null

          const isCurrent = status === 'current'
          const isCompleted = status === 'completed'
          const isUnlocked = status === 'unlocked'
          const isTeaser = status === 'teaser'
          const isTeaserHintVisible = isTeaser && activeTeaserId === node.id
          const isLockedNoticeVisible = isUnlocked && lockedNoticeId === node.id

          const prereqsCompleted = node.prerequisites.every(
            (prereqId) => statusById[prereqId] === 'completed'
          )
          const isActionable = isCurrent || isCompleted || (isUnlocked && prereqsCompleted)

          const cardStyleCls = (() => {
            if (isCurrent) {
              return isDark
                ? 'border-[#60a5fa] bg-[#151822] text-[#f4f3ef]'
                : 'border-[#2563eb] bg-white text-[#101115]'
            }
            if (isCompleted) {
              return isDark
                ? 'border-[#2b3f66] bg-[#121928] text-[#f4f3ef] hover:border-[#60a5fa]'
                : 'border-[#bfdbfe] bg-[#eff6ff] text-[#0f294a] hover:border-[#2563eb]'
            }
            if (isUnlocked) {
              return isDark
                ? 'border-[#2a2e3a] bg-[#15171d] text-[#f4f3ef] hover:border-[#4b5163]'
                : 'border-[#d6d3c9] bg-[#fafaf8] text-[#101115] hover:border-[#9ca3af]'
            }
            return isDark
              ? 'border-dashed border-[#2a2e39] bg-[#13151b]/70 text-[#9ea2b0]'
              : 'border-dashed border-[#d8d5cc] bg-[#fafaf8]/85 text-[#52555f]'
          })()

          return (
            <div
              key={node.id}
              data-mindmap-node="true"
              data-node-id={node.id}
              data-node-status={status}
              className="bs-node-appear absolute"
              style={{
                left: `${node.x - NODE_WIDTH / 2}px`,
                top: `${node.y - NODE_HEIGHT / 2}px`,
                width: `${NODE_WIDTH}px`,
              }}
              onMouseEnter={() => {
                if (isTeaser) setActiveTeaserId(node.id)
              }}
              onMouseLeave={() => {
                if (isTeaser) setActiveTeaserId((prev) => (prev === node.id ? null : prev))
              }}
            >
              {/* Cincin denyut lembut (soft pulse) khusus node current */}
              {isCurrent ? (
                <span
                  aria-hidden="true"
                  className={`bs-current-pulse pointer-events-none absolute -inset-2 rounded-[16px] border-2 ${
                    isDark ? 'border-[#60a5fa]/65' : 'border-[#2563eb]/50'
                  }`}
                />
              ) : null}

              <button
                type="button"
                onClick={() => handleNodeActivate(node, status)}
                aria-disabled={isTeaser}
                aria-label={
                  isTeaser
                    ? `Topik tersamar. ${node.teaserHint ?? 'Selesaikan materi sebelumnya untuk membuka.'}`
                    : `${node.title} (${status})`
                }
                className={`relative flex min-h-[96px] w-full flex-col justify-between rounded-xl border px-4 py-3.5 text-left transition-transform duration-150 ${
                  isActionable ? 'cursor-pointer active:scale-[0.98]' : isTeaser ? 'cursor-help' : 'cursor-pointer active:scale-[0.99]'
                } ${cardStyleCls} ${focusRing}`}
              >
                {/* Baris Status Mini */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-hud text-[10px] font-semibold uppercase tracking-[0.14em] ${
                      isCurrent
                        ? isDark
                          ? 'text-[#60a5fa]'
                          : 'text-[#2563eb]'
                        : isCompleted
                          ? isDark
                            ? 'text-[#93c5fd]'
                            : 'text-[#1d4ed8]'
                          : mutedText
                    }`}
                  >
                    {isCurrent
                      ? 'Fokus Saat Ini'
                      : isCompleted
                        ? 'Tuntas'
                        : isUnlocked
                          ? prereqsCompleted
                            ? 'Siap Dibuka'
                            : 'Langkah Berikutnya'
                          : 'Terhubung Nanti'}
                  </span>

                  {isCompleted ? (
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${
                        isDark ? 'bg-[#60a5fa]/20 text-[#93c5fd]' : 'bg-[#2563eb] text-white'
                      }`}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  ) : isCurrent ? (
                    <ArrowRight
                      className={`h-4 w-4 ${isDark ? 'text-[#60a5fa]' : 'text-[#2563eb]'}`}
                      aria-hidden="true"
                    />
                  ) : isTeaser ? (
                    <HelpCircle className={`h-4 w-4 ${mutedText}`} aria-hidden="true" />
                  ) : (
                    <Lock className={`h-3.5 w-3.5 opacity-60 ${mutedText}`} aria-hidden="true" />
                  )}
                </div>

                {/* Judul Rasa Ingin Tahu atau Siluet Teaser ??? */}
                {isTeaser ? (
                  <div className="mt-2.5 flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-7 items-center rounded-md border px-2 font-hud text-xs font-bold tracking-[0.16em] ${
                        isDark
                          ? 'border-[#2b303d] bg-[#1a1d26] text-[#c7cbd6]'
                          : 'border-[#ddd9ce] bg-white text-[#52555f]'
                      }`}
                    >
                      ???
                    </span>
                    <span
                      aria-hidden="true"
                      className="truncate text-sm font-medium opacity-35 blur-[3.5px] select-none"
                    >
                      {node.title}
                    </span>
                  </div>
                ) : (
                  <p className="mt-2 text-[15px] font-bold leading-snug tracking-tight">
                    {node.title}
                  </p>
                )}
              </button>

              {/* Lencana tombol Latihan Bab pada node terbuka/tuntas yang sudah punya bank soal */}
              {!isTeaser && isActionable && node.lessonId && getPracticeQuestionCount(node.lessonId) > 0 ? (
                <button
                  type="button"
                  data-mindmap-practice={node.lessonId}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation()
                    chalkSfx.unlockAudio()
                    chalkSfx.chalkStroke({ fromGesture: true })
                    navigate(`/practice/${node.lessonId}`)
                  }}
                  className={`absolute -bottom-3.5 right-3 z-20 inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-bold shadow-sm transition-colors cursor-pointer ${focusRing} ${
                    isDark
                      ? 'border-[#33507d] bg-[#111c30] text-[#93c5fd] hover:border-[#60a5fa] hover:bg-[#162744] hover:text-white'
                      : 'border-[#93c5fd] bg-white text-[#1d4ed8] hover:border-[#2563eb] hover:bg-[#eff6ff]'
                  }`}
                >
                  <Dumbbell className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Latihan · {getPracticeQuestionCount(node.lessonId)} Soal</span>
                </button>
              ) : null}

              {/* Tooltip Halus untuk Teaser Hint di atas kartu agar tidak pernah terpotong tepi bawah layar */}
              {isTeaserHintVisible ? (
                <div
                  role="status"
                  className={`pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-30 w-[264px] -translate-x-1/2 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${
                    isDark
                      ? 'border-[#2f3443] bg-[#0c0d10] text-[#d8dae2]'
                      : 'border-[#d6d3c9] bg-white text-[#262933]'
                  }`}
                >
                  {node.teaserHint ??
                    'Terhubung dengan materi ini - selesaikan materi sebelumnya untuk membuka.'}
                </div>
              ) : null}

              {/* Pengingat Singkat bila node unlocked diklik sebelum prasyaratnya tuntas */}
              {isLockedNoticeVisible ? (
                <div
                  role="status"
                  className={`pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-30 w-[256px] -translate-x-1/2 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                    isDark
                      ? 'border-[#2f3443] bg-[#0c0d10] text-[#d8dae2]'
                      : 'border-[#d6d3c9] bg-white text-[#262933]'
                  }`}
                >
                  Selesaikan node fokus saat ini dulu untuk membuka langkah ini.
                </div>
              ) : null}
            </div>
          )
        })}
      </div>

      {/* Sudut Kiri Bawah: Kontrol Pusatkan Kamera & Petunjuk Geser */}
      <div
        data-mindmap-hud="true"
        className="pointer-events-none absolute right-4 bottom-4 left-4 z-20 flex flex-wrap items-end justify-between gap-2.5 sm:right-6 sm:bottom-5 sm:left-6"
      >
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              chalkSfx.tick()
              centerOnNode(focusNode, true)
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-transform active:scale-[0.98] cursor-pointer ${hudBg} ${focusRing}`}
          >
            <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pusatkan</span>
          </button>
          <span className={`hidden text-xs sm:inline ${mutedText}`}>
            Geser kanvas untuk melihat jalur
          </span>
        </div>

        {/* Sudut Kanan Bawah: Kontrol Dev Preview Kecil & Tidak Mencolok */}
        <div
          className={`pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-lg border p-1.5 ${hudBg}`}
        >
          <span
            className={`px-2 font-hud text-[11px] font-semibold tabular-nums ${mutedText}`}
            title="Progres node selesai"
          >
            {completedCount}/{totalCount}
          </span>

          <button
            type="button"
            onClick={() => {
              chalkSfx.unlockAudio()
              onCompleteCurrent()
            }}
            disabled={allCompleted}
            className={`inline-flex h-8 items-center rounded-md border px-2.5 text-xs font-semibold transition-transform active:scale-[0.98] ${
              allCompleted
                ? 'cursor-not-allowed opacity-40'
                : isDark
                  ? 'cursor-pointer border-[#313747] bg-[#181c27] text-[#f4f3ef] hover:border-[#60a5fa]'
                  : 'cursor-pointer border-[#cbd5e1] bg-white text-[#101115] hover:border-[#2563eb]'
            } ${focusRing}`}
          >
            Tes: Selesaikan Node Aktif
          </button>

          <button
            type="button"
            onClick={() => {
              chalkSfx.tick()
              onResetProgress()
            }}
            disabled={completedCount === 0}
            className={`inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors ${
              completedCount === 0
                ? 'cursor-not-allowed opacity-35'
                : isDark
                  ? 'cursor-pointer text-[#9ea2b0] hover:bg-white/[0.06] hover:text-[#f4f3ef]'
                  : 'cursor-pointer text-[#52555f] hover:bg-black/[0.05] hover:text-[#101115]'
            } ${focusRing}`}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Peta</span>
          </button>
        </div>
      </div>
    </div>
  )
}
