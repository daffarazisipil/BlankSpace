import { useCallback, useEffect, useMemo, useState } from 'react'
import { PHYSICS_MINDMAP_EDGES, PHYSICS_MINDMAP_NODES } from '../data/physicsMindmap'
import type { MapEdge, MapNode, NodeStatus } from '../types/mindmap'

const STORAGE_KEY = 'blankspace-mindmap-progress-v1'

const VALID_NODE_IDS = new Set(PHYSICS_MINDMAP_NODES.map((node) => node.id))

function readCompletedIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string' && VALID_NODE_IDS.has(item))
  } catch {
    return []
  }
}

function computeForwardDistances(startIds: string[], edges: MapEdge[]): Map<string, number> {
  const distances = new Map<string, number>()
  if (startIds.length === 0) return distances

  const adjacency = new Map<string, string[]>()
  for (const edge of edges) {
    const list = adjacency.get(edge.from) ?? []
    list.push(edge.to)
    adjacency.set(edge.from, list)
  }

  const queue: string[] = []
  for (const id of startIds) {
    if (!distances.has(id)) {
      distances.set(id, 0)
      queue.push(id)
    }
  }

  while (queue.length > 0) {
    const current = queue.shift()!
    const currentDist = distances.get(current) ?? 0
    const neighbors = adjacency.get(current) ?? []
    for (const nextId of neighbors) {
      if (!distances.has(nextId)) {
        distances.set(nextId, currentDist + 1)
        queue.push(nextId)
      }
    }
  }

  return distances
}

export function computeNodeStatuses(
  nodes: MapNode[],
  edges: MapEdge[],
  completedIds: string[]
): {
  statusById: Record<string, NodeStatus>
  currentNodeId: string | null
  distanceById: Map<string, number>
} {
  const completedSet = new Set(completedIds)

  const readyNodes = nodes.filter(
    (node) =>
      !completedSet.has(node.id) &&
      node.prerequisites.every((prereqId) => completedSet.has(prereqId))
  )

  const currentNodeId = readyNodes[0]?.id ?? null
  const distanceById = computeForwardDistances(
    readyNodes.map((n) => n.id),
    edges
  )

  const incomingEdgesByNode = new Map<string, MapEdge[]>()
  for (const edge of edges) {
    const list = incomingEdgesByNode.get(edge.to) ?? []
    list.push(edge)
    incomingEdgesByNode.set(edge.to, list)
  }

  const statusById: Record<string, NodeStatus> = {}

  for (const node of nodes) {
    if (completedSet.has(node.id)) {
      statusById[node.id] = 'completed'
      continue
    }

    if (node.id === currentNodeId) {
      statusById[node.id] = 'current'
      continue
    }

    const prereqsMet = node.prerequisites.every((prereqId) => completedSet.has(prereqId))
    if (prereqsMet) {
      statusById[node.id] = 'unlocked'
      continue
    }

    const distance = distanceById.get(node.id)
    if (distance === undefined || distance > 2) {
      statusById[node.id] = 'hidden'
      continue
    }

    const incoming = incomingEdgesByNode.get(node.id) ?? []
    const isFutureBranchOnly =
      incoming.length > 0 && incoming.every((edge) => edge.kind === 'future_link')

    if (distance === 1 && !isFutureBranchOnly) {
      statusById[node.id] = 'unlocked'
    } else {
      statusById[node.id] = 'teaser'
    }
  }

  return { statusById, currentNodeId, distanceById }
}

function writeCompletedIds(ids: string[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Ignore storage access restrictions
  }
}

export function useMindmapProgress() {
  const [completedIds, setCompletedIds] = useState<string[]>(readCompletedIds)

  useEffect(() => {
    writeCompletedIds(completedIds)
  }, [completedIds])

  const { statusById, currentNodeId, distanceById } = useMemo(
    () => computeNodeStatuses(PHYSICS_MINDMAP_NODES, PHYSICS_MINDMAP_EDGES, completedIds),
    [completedIds]
  )

  const completeCurrentNode = useCallback(() => {
    if (!currentNodeId) return
    setCompletedIds((prev) => {
      const next = prev.includes(currentNodeId) ? prev : [...prev, currentNodeId]
      writeCompletedIds(next)
      return next
    })
  }, [currentNodeId])

  const completeNodeById = useCallback((nodeId: string) => {
    if (!VALID_NODE_IDS.has(nodeId)) return
    const current = readCompletedIds()
    const next = current.includes(nodeId) ? current : [...current, nodeId]
    writeCompletedIds(next)
    setCompletedIds(next)
  }, [])

  const resetProgress = useCallback(() => {
    writeCompletedIds([])
    setCompletedIds([])
  }, [])

  const visibleNodes = useMemo(
    () => PHYSICS_MINDMAP_NODES.filter((node) => statusById[node.id] !== 'hidden'),
    [statusById]
  )

  const visibleNodeIdSet = useMemo(
    () => new Set(visibleNodes.map((node) => node.id)),
    [visibleNodes]
  )

  const visibleEdges = useMemo(
    () =>
      PHYSICS_MINDMAP_EDGES.filter(
        (edge) => visibleNodeIdSet.has(edge.from) && visibleNodeIdSet.has(edge.to)
      ),
    [visibleNodeIdSet]
  )

  return {
    allNodes: PHYSICS_MINDMAP_NODES,
    allEdges: PHYSICS_MINDMAP_EDGES,
    visibleNodes,
    visibleEdges,
    completedIds,
    statusById,
    currentNodeId,
    distanceById,
    completedCount: completedIds.length,
    totalCount: PHYSICS_MINDMAP_NODES.length,
    completeCurrentNode,
    completeNodeById,
    resetProgress,
  }
}
