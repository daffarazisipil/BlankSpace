export type UserRole = 'teacher' | 'student'

export type GradeLevel = 'Kelas X' | 'Kelas XI' | 'Kelas XII'

export type OptionKey = 'A' | 'B' | 'C' | 'D'

export type AttendanceStatus = 'hadir' | 'izin' | 'alpa'

export interface UserProfile {
  id: string
  fullName: string
  email: string
  role: UserRole
  gradeLevel: GradeLevel | null
  isActive: boolean
  joinedAt: string
}

export interface Material {
  id: string
  title: string
  gradeLevel: GradeLevel
  topic: string
  summary: string
  contentText: string
  pdfUrl: string | null
  videoUrl: string | null
  isPublished: boolean
  updatedAt: string
}

export interface QuizQuestionPublic {
  id: string
  quizId: string
  order: number
  questionText: string
  options: Record<OptionKey, string>
}

export interface StudentQuizView {
  id: string
  title: string
  gradeLevel: GradeLevel
  topic: string
  description: string
  updatedAt: string
  questions: QuizQuestionPublic[]
}

export interface QuizQuestionWithKey extends QuizQuestionPublic {
  correctOption: OptionKey
  explanation: string
}

export interface Quiz {
  id: string
  title: string
  gradeLevel: GradeLevel
  topic: string
  description: string
  isPublished: boolean
  updatedAt: string
  questions: QuizQuestionWithKey[]
}

export interface QuizAttemptAnswerReview {
  questionId: string
  questionOrder: number
  questionText: string
  options: Record<OptionKey, string>
  selectedOption: OptionKey
  correctOption: OptionKey
  isCorrect: boolean
  explanation: string
}

export interface QuizAttempt {
  id: string
  quizId: string
  quizTitle: string
  gradeLevel: GradeLevel
  studentId: string
  studentName: string
  attemptNumber: number
  score: number
  correctCount: number
  totalQuestions: number
  submittedAt: string
  answers: QuizAttemptAnswerReview[]
}

export interface AttendanceSession {
  id: string
  sessionDate: string
  title: string
  gradeLevel: GradeLevel | 'Semua Kelas'
  notes: string
}

export interface AttendanceRecord {
  id: string
  sessionId: string
  studentId: string
  status: AttendanceStatus
  note: string
  updatedAt: string
}
