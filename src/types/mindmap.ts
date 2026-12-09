export type NodeStatus = 'completed' | 'current' | 'unlocked' | 'teaser' | 'hidden'

export type MapNode = {
  id: string
  title: string
  lessonId?: string
  region?: string
  x: number
  y: number
  teaserHint?: string
  prerequisites: string[]
}

export type MapEdge = {
  from: string
  to: string
  kind: 'next' | 'future_link'
}
