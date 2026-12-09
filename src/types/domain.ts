export type EducationLevel = 'SD' | 'SMP' | 'SMA'

export type UserRole = 'siswa' | 'pengajar'

export type DashboardTheme = 'light' | 'dark'

export type ProgramCategory =
  | 'Reguler Sekolah'
  | 'Persiapan Ujian'
  | 'Pendalaman Sains & Matematika'

export interface BimbelProgram {
  id: string
  slug: string
  title: string
  level: EducationLevel
  gradeRange: string
  category: ProgramCategory
  subject: string
  shortDescription: string
  mentorName: string
  mentorRole: string
  sessionsPerWeek: number
  sessionDurationMinutes: number
  totalModules: number
  scheduleSummary: string
  classCapacity: number
  highlights: string[]
  syllabusTopics: string[]
  featured?: boolean
}

export interface EducationLevelInfo {
  level: EducationLevel
  label: string
  gradeLabel: string
  headline: string
  description: string
  focusSubjects: string[]
  targetOutcomes: string[]
}

export interface PlatformFeature {
  id: string
  title: string
  description: string
  iconName: 'calendar' | 'book' | 'target' | 'users' | 'barChart' | 'shield'
}

export interface LearningStep {
  stepNumber: string
  title: string
  description: string
}

export interface StudentProfile {
  name: string
  gradeLabel: string
  level: EducationLevel
  schoolName: string
  email: string
}

export type InteractiveLabType =
  | 'units-quantities'
  | 'vector'
  | 'vector-resultant'
  | 'kinematics-quantities'
  | 'kinematics-glb-glbb'
  | 'derivative'
  | 'equilibrium'
  | 'thermodynamics'
  | 'text-evidence'

export interface ConceptTreeBranch {
  id: string
  term: string
  tagline: string
  examples: string[]
  isFocus?: boolean
}

export interface RealWorldAnalogy {
  id: string
  title: string
  categoryLabel: string
  scenario: string
  takeaway: string
}

export interface CommonPitfallItem {
  id: string
  title: string
  wrongSummary: string
  rightSummary: string
  mentorTip: string
}

export interface GuidedLessonConfig {
  pedagogyBadge: string
  macroContext: string
  conceptRoot: {
    term: string
    definition: string
    branches: ConceptTreeBranch[]
  }
  concreteAnalogies: RealWorldAnalogy[]
  notationNotes: Array<{
    label: string
    detail: string
  }>
  pitfalls: CommonPitfallItem[]
  nextChapterBridges: Array<{
    chapter: string
    reason: string
  }>
}

export interface ScientistDiscoveryStory {
  eraLabel: string
  personaTitle: string
  observationNarrative: string
  mysteryQuestion: string
  experimentGoal: string
}

export interface DiscoveryQuizOption {
  id: string
  label: string
  isCorrect: boolean
  explanation: string
}

export interface DiscoveryHypothesisCheck {
  prompt: string
  options: DiscoveryQuizOption[]
}

export interface MaterialSummaryItem {
  heading: string
  body: string
  alignedLatex?: string
}

export interface StudyMaterial {
  id: string
  title: string
  subject: string
  chapterLabel: string
  level: EducationLevel
  updatedAtLabel: string
  readingMinutes: number
  status: 'Selesai' | 'Sedang Dibaca' | 'Belum Dibaca'
  summaryOverview: string
  summaryPoints: string[]
  summaryItems?: MaterialSummaryItem[]
  labType: InteractiveLabType
  scientistStory: ScientistDiscoveryStory
  discoveryCheck: DiscoveryHypothesisCheck
  guidedLesson?: GuidedLessonConfig
  relatedPracticeId?: string
}

export type PracticeVisualDiagramId =
  | 'vec-minus-b'
  | 'vec-jarak-perpindahan'
  | 'vec-poligon-3'
  | 'vec-poligon-tertutup'
  | 'vec-resultan-60'
  | 'vec-resultan-120'
  | 'vec-sudut-60'
  | 'vec-maks-min-90'
  | 'vec-selisih-60'
  | 'kin-glb-xt'
  | 'kin-glbb-vt'
  | 'kin-glbb-predict'
  | 'kin-glbb-two-points'
  | 'kq-bakso-1d'
  | 'kq-semut-pythagoras'
  | 'kq-speed-velocity'
  | 'kq-two-segments'

export interface PracticeSolutionStep {
  stageTitle: string
  explanation: string
  alignedLatex?: string
  elimination?: {
    topRowsLatex: string[]
    operator: '+' | '−' | '×'
    resultLatex: string
  }
  closingNote?: string
}

export type PracticeRoleBadge =
  | '1 · Intuisi Visual'
  | '2 · Bongkar Miskonsepsi'
  | '3 · Hitung Inti'
  | '4 · Uji Penyamaran'
  | '5 · Boss Lintas Bab'

export type PracticeQuestionType =
  | 'legacy_mcq'
  | 'concept_mcq'
  | 'numeric_input'
  | 'spot_flaw_line'

export type PracticeSceneId =
  | 'm1d-p1-courier'
  | 'm1d-p2-flat-vt'
  | 'm1d-p3-pickup-area'
  | 'm1d-p4-drone-steps'
  | 'm1d-p5-two-cars-chase'
  | 'm1d-p6-river-boat'
  | 'm1d-p7-x-intersection'
  | 'glbb-p1-traffic-jump'
  | 'glbb-p2-negative-accel'
  | 'glbb-p3-trapezoid-area'
  | 'glbb-p4-emergency-brake'
  | 'glbb-p5-police-chase'
  | 'glbb-p6-reaction-brake'
  | 'vert-p1-vacuum'
  | 'vert-p2-peak-freeze'
  | 'vert-p3-roof-drop'
  | 'vert-p4-deep-well'
  | 'vert-p5-balcony-down'
  | 'vert-p6-roof-throw-up'
  | 'proj-p1-cliff-drop'
  | 'proj-p2-peak-freeze'
  | 'proj-p3-kick-range'
  | 'proj-p4-cargo-drop'
  | 'proj-p5-free-kick-wall'
  | 'proj-p6-cliff-cannon'

export interface PracticeNumericMisconception {
  match: 'exact' | 'lt' | 'gt'
  value: number
  tolerance?: number
  diagnostic: string
  nudgeTag?: string
}

export interface PracticeVisualRange {
  min: number
  max: number
  unit?: string
}

export interface PracticeNumericConfig {
  correctValue: number
  tolerance?: number
  unit: string
  placeholder?: string
  inputLabel?: string
  visualRange?: PracticeVisualRange
  misconceptions?: PracticeNumericMisconception[]
  defaultWrongDiagnostic: string
}

export interface PracticeFlawCard {
  id: string
  stepLabel: string
  studentQuote: string
  latex?: string
  isFlawed: boolean
  diagnostic: string
}

export interface PracticeQuestionItem {
  id: string
  number: number
  roleBadge?: PracticeRoleBadge
  questionType?: PracticeQuestionType
  sceneId?: PracticeSceneId
  sceneCaption?: string
  promptText: string
  promptLatex?: string
  statements?: Array<{ indexLabel: string; text: string }>
  statementsClosing?: string
  options?: Array<{
    letter: 'A' | 'B' | 'C' | 'D' | 'E'
    label: string
    latex?: string
    diagnostic?: string
  }>
  optionsLayout?: 'horizontal' | 'vertical'
  correctLetter?: 'A' | 'B' | 'C' | 'D' | 'E'
  numericConfig?: PracticeNumericConfig
  flawCards?: PracticeFlawCard[]
  correctFeedback?: string
  solution: {
    knownItems: Array<{
      indexLabel: string
      latex?: string
      text: string
    }>
    askedItems: Array<{
      indexLabel?: string
      latex?: string
      text: string
    }>
    visualDiagramId?: PracticeVisualDiagramId
    visualCaption?: string
    steps: PracticeSolutionStep[]
    answerLabel: string
    answerLatex?: string
    catatan: string
  }
}

export interface PracticeExercise {
  id: string
  lessonId?: string
  title: string
  subject: string
  chapterLabel: string
  category: 'Latihan Bab' | 'Ujian / Tryout'
  questionCount: number
  durationMinutes: number
  status: 'Selesai' | 'Tersedia' | 'Terjadwal'
  latestScore?: number
  scheduledDateLabel?: string
  sampleQuestion: string
  relatedMaterialId?: string
  questions?: PracticeQuestionItem[]
}

export interface AttendanceRecord {
  id: string
  dateLabel: string
  timeLabel: string
  sessionTitle: string
  subject: string
  teacherName: string
  status: 'Hadir' | 'Izin' | 'Tidak Hadir' | 'Terjadwal'
  note?: string
}

export interface StudyOutcome {
  id: string
  subject: string
  chapterLabel: string
  practiceScore: number
  examScore: number | null
  finalScore: number
  status: 'Tuntas' | 'Perlu Penguatan' | 'Menunggu Ujian'
  relatedMaterialId?: string
}

export interface TeacherProfile {
  name: string
  specialization: string
  teachingLevels: EducationLevel[]
  activeTermLabel: string
}

export interface TeacherAttendanceSession {
  id: string
  dateLabel: string
  timeLabel: string
  className: string
  topic: string
  presentCount: number
  excusedCount: number
  absentCount: number
  totalStudents: number
}

export interface ManagedStudentAccount {
  id: string
  name: string
  email: string
  level: EducationLevel
  gradeLabel: string
  attendancePercent: number
  practiceAverage: number
  examAverage: number | null
  finalAverage: number
  status: 'Aktif' | 'Reset Disimulasikan'
  lastLoginLabel: string
}
