import type { PracticeExercise } from '../types/domain'
import { GLBB_PRACTICE_EXERCISE } from './glbbPractice'
import { MOTION_1D_PRACTICE_EXERCISE } from './motion1dPractice'
import { PROJECTILE_PRACTICE_EXERCISE } from './projectilePractice'
import { VERTICAL_PRACTICE_EXERCISE } from './verticalPractice'

const PRACTICE_BY_LESSON_ID: Record<string, PracticeExercise> = {
  'phy-05-motion-1d': MOTION_1D_PRACTICE_EXERCISE,
  'phy-06-glbb': GLBB_PRACTICE_EXERCISE,
  'phy-06b-vertical': VERTICAL_PRACTICE_EXERCISE,
  'phy-07-projectile': PROJECTILE_PRACTICE_EXERCISE,
}

export function getPracticeByLessonId(lessonId: string | undefined): PracticeExercise | undefined {
  if (!lessonId) return undefined
  return PRACTICE_BY_LESSON_ID[lessonId]
}

export function hasPracticeForLesson(lessonId: string | undefined): boolean {
  return Boolean(getPracticeByLessonId(lessonId))
}

export function getPracticeQuestionCount(lessonId: string | undefined): number {
  return getPracticeByLessonId(lessonId)?.questionCount ?? 0
}
