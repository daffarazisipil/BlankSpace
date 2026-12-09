export type LessonStage = 'hook' | 'sandbox' | 'spot_flaw' | 'naming' | 'disguise'

export interface LessonFeedbackItem {
  text: string
  audioUrl?: string
}

export interface LessonStep {
  id: string
  stage: LessonStage
  prompt: string
  audioUrl?: string
  widget?: {
    name: string
    config: Record<string, unknown>
  }
  feedback?: {
    correct: LessonFeedbackItem
    incorrect: Record<string, LessonFeedbackItem>
  }
  fallbackStepId?: string
  fallbackLabel?: string
  conceptTags: string[]
  prerequisites: string[]
}

export interface LessonFeedbackState {
  tone: 'correct' | 'hint'
  text: string
  audioUrl?: string
}

export interface LessonWidgetCallbacks {
  onSolved: (customFeedback?: LessonFeedbackState) => void
  onFeedback: (feedback: LessonFeedbackState) => void
}
