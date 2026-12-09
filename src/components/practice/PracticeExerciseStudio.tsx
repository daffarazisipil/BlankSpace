import {
  ArrowLeft,
  Check,
  Menu,
  Mic,
  MicOff,
  Moon,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { audioController } from '../../lib/audioController'
import { chalkSfx } from '../../lib/chalkSfx'
import type {
  PracticeExercise,
  PracticeNumericConfig,
  PracticeQuestionItem,
  PracticeRoleBadge,
} from '../../types/domain'
import { MathFormula } from '../ui/MathFormula'
import { MathText } from '../ui/MathRoot'
import { GlbbPracticeScene } from './glbb/GlbbPracticeScenes'
import { Motion1dPracticeScene } from './motion1d/Motion1dPracticeScenes'
import { ProjectilePracticeScene } from './projectile/ProjectilePracticeScenes'
import { VectorPracticeDiagram } from './VectorPracticeDiagrams'
import { VerticalPracticeScene } from './vertical/VerticalPracticeScenes'

const PRACTICE_STORAGE_KEY = 'blankspace-practice-progress-v1'

interface StoredExerciseProgress {
  solvedIds: Record<string, boolean>
}

function readStoredExerciseProgress(exerciseId: string): StoredExerciseProgress {
  if (typeof window === 'undefined') return { solvedIds: {} }
  try {
    const raw = window.localStorage.getItem(PRACTICE_STORAGE_KEY)
    if (!raw) return { solvedIds: {} }
    const parsed = JSON.parse(raw) as Record<string, StoredExerciseProgress>
    return parsed[exerciseId] ?? { solvedIds: {} }
  } catch {
    return { solvedIds: {} }
  }
}

function writeStoredExerciseProgress(exerciseId: string, progress: StoredExerciseProgress): void {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(PRACTICE_STORAGE_KEY)
    const all: Record<string, StoredExerciseProgress> = raw ? JSON.parse(raw) : {}
    all[exerciseId] = progress
    window.localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(all))
  } catch {
    // Abaikan jika storage penuh/dibatasi
  }
}

function parseNumericInput(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.')
  if (!cleaned) return null
  const num = Number(cleaned)
  return Number.isFinite(num) ? num : null
}

function evaluateNumericMisconception(value: number, config: PracticeNumericConfig): string {
  for (const m of config.misconceptions ?? []) {
    const tol = m.tolerance ?? 0.08
    if (m.match === 'exact' && Math.abs(value - m.value) <= tol) {
      return m.diagnostic
    }
    if (m.match === 'lt' && value < m.value - tol) {
      return m.diagnostic
    }
    if (m.match === 'gt' && value > m.value + tol) {
      return m.diagnostic
    }
  }
  return config.defaultWrongDiagnostic
}

function getRoleBadgeClass(role: PracticeRoleBadge, isDark: boolean): string {
  if (role.startsWith('1')) {
    return isDark
      ? 'border-[#254534] bg-[#102018] text-[#7fd1a8]'
      : 'border-emerald-200 bg-emerald-50 text-emerald-800'
  }
  if (role.startsWith('2')) {
    return isDark
      ? 'border-[#4a3520] bg-[#1f1710] text-[#fbbf24]'
      : 'border-amber-200 bg-amber-50 text-amber-800'
  }
  if (role.startsWith('3')) {
    return isDark
      ? 'border-[#233a5c] bg-[#101926] text-[#60a5fa]'
      : 'border-blue-200 bg-blue-50 text-blue-800'
  }
  if (role.startsWith('4')) {
    return isDark
      ? 'border-[#3f2c59] bg-[#1a1324] text-[#c084fc]'
      : 'border-purple-200 bg-purple-50 text-purple-800'
  }
  return isDark
    ? 'border-[#54292c] bg-[#211214] text-[#fca5a5]'
    : 'border-rose-200 bg-rose-50 text-rose-800'
}

function getFormatLabel(q: PracticeQuestionItem): string {
  switch (q.questionType) {
    case 'concept_mcq':
      return 'Analisis Konsep'
    case 'numeric_input':
      return 'Isian Numerik Interaktif'
    case 'spot_flaw_line':
      return 'Temukan Baris Janggal'
    default:
      return 'Pilihan Ganda'
  }
}

interface InteractiveAttemptState {
  attempts: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
  diagnosticMessage: string | null
  submittedNumber: number | null
  submittedChoice: string | null
  simRunKey: number
}

const DEFAULT_ATTEMPT: InteractiveAttemptState = {
  attempts: 0,
  outcome: 'idle',
  nudgeActive: false,
  diagnosticMessage: null,
  submittedNumber: null,
  submittedChoice: null,
  simRunKey: 0,
}

export interface PracticeExerciseStudioProps {
  exercise: PracticeExercise
  isDark: boolean
  onToggleTheme?: () => void
  onBack: () => void
  backLabel?: string
  onBackToMaterial?: (materialId: string) => void
  onBackToLesson?: () => void
  lessonBackLabel?: string
}

export function PracticeExerciseStudio({
  exercise,
  isDark,
  onToggleTheme,
  onBack,
  backLabel = 'Semua Latihan',
  onBackToMaterial,
  onBackToLesson,
  lessonBackLabel = 'Ulas Kembali Modul',
}: PracticeExerciseStudioProps) {
  const questions = exercise.questions ?? []
  const isInteractivePack = questions.some(
    (q) => q.questionType && q.questionType !== 'legacy_mcq'
  )

  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({})
  const [numericInputs, setNumericInputs] = useState<Record<string, string>>({})
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>(
    () => readStoredExerciseProgress(exercise.id).solvedIds
  )
  const [attemptById, setAttemptById] = useState<Record<string, InteractiveAttemptState>>({})
  const [inputError, setInputError] = useState<string | null>(null)
  const [mobileRailOpen, setMobileRailOpen] = useState(false)

  const [audioSnap, setAudioSnap] = useState(() => audioController.getSnapshot())
  const [sfxSnap, setSfxSnap] = useState(() => chalkSfx.getSnapshot())

  const mobileMenuBtnRef = useRef<HTMLButtonElement | null>(null)
  const numericInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => audioController.subscribe(setAudioSnap), [])
  useEffect(() => chalkSfx.subscribe(setSfxSnap), [])

  useEffect(() => {
    if (!mobileRailOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileRailOpen(false)
        mobileMenuBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileRailOpen])

  const currentQuestion: PracticeQuestionItem | undefined = questions[currentIndex]

  const solvedCount = questions.filter((q) => Boolean(solvedIds[q.id])).length
  const answeredCount = Object.keys(revealedIds).filter((id) => revealedIds[id]).length
  const legacyCorrectCount = questions.filter(
    (q) => revealedIds[q.id] && selectedAnswers[q.id] === q.correctLetter
  ).length

  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101115]'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115] focus-visible:ring-offset-2 focus-visible:ring-offset-white'

  const pageBg = isDark ? 'bg-[#101115] text-[#f4f3ef]' : 'bg-white text-[#101115]'
  const railBg = isDark
    ? 'border-[#1f222a] bg-[#0c0d10] text-[#f4f3ef]'
    : 'border-[#e6e4dd] bg-[#fafaf8] text-[#101115]'
  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const borderCls = isDark ? 'border-[#242731]' : 'border-[#e6e4dd]'
  const surfaceCls = isDark
    ? 'rounded-2xl border border-[#242731] bg-[#15171d]'
    : 'rounded-2xl border border-[#e6e4dd] bg-[#fafaf8]'

  const primaryBtnCls = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-opacity cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${focusRing} ${
    isDark
      ? 'bg-[#f4f3ef] text-[#101115] hover:opacity-90'
      : 'bg-[#101115] text-white hover:bg-slate-800'
  }`

  const quietBtnCls = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${focusRing} ${
    isDark
      ? 'text-[#c7cad4] hover:bg-white/[0.05] hover:text-[#f4f3ef]'
      : 'text-[#374151] hover:bg-black/[0.04] hover:text-[#101115]'
  }`

  const markQuestionSolved = (questionId: string) => {
    setSolvedIds((prev) => {
      if (prev[questionId]) return prev
      const next = { ...prev, [questionId]: true }
      writeStoredExerciseProgress(exercise.id, { solvedIds: next })
      const allNowSolved = questions.length > 0 && questions.every((item) => Boolean(next[item.id]))
      if (allNowSolved) {
        window.setTimeout(() => chalkSfx.unlock(), 380)
      }
      return next
    })
  }

  const goToQuestion = (idx: number) => {
    chalkSfx.unlockAudio()
    chalkSfx.tick()
    setInputError(null)
    setCurrentIndex(idx)
    setMobileRailOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectOption = (questionId: string, value: string) => {
    chalkSfx.unlockAudio()
    chalkSfx.tick()
    setInputError(null)
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: value }))
  }

  const handleRevealSolution = (questionId: string) => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setRevealedIds((prev) => ({ ...prev, [questionId]: true }))
  }

  const handleSubmitInteractive = (q: PracticeQuestionItem) => {
    chalkSfx.unlockAudio()
    setInputError(null)
    const prev = attemptById[q.id] ?? DEFAULT_ATTEMPT
    const qType = q.questionType ?? 'legacy_mcq'

    if (qType === 'numeric_input' && q.numericConfig) {
      const parsed = parseNumericInput(numericInputs[q.id] ?? '')
      if (parsed === null) {
        chalkSfx.nudge()
        setInputError(
          'Masukkan angka yang valid dulu ya (boleh pakai titik atau koma untuk desimal).'
        )
        return
      }
      const minAllowed = q.numericConfig.visualRange?.min ?? 0
      if (parsed < minAllowed) {
        chalkSfx.nudge()
        setInputError(
          `Angka tidak boleh negatif (< ${minAllowed}) ya — masukkan nilai non-negatif sesuai soal.`
        )
        return
      }
      const tol = q.numericConfig.tolerance ?? 0.05
      const isCorrect = Math.abs(parsed - q.numericConfig.correctValue) <= tol

      if (isCorrect) {
        chalkSfx.correct()
        setAttemptById((all) => ({
          ...all,
          [q.id]: {
            attempts: prev.attempts + 1,
            outcome: 'correct',
            nudgeActive: false,
            diagnosticMessage:
              q.correctFeedback ?? 'Tepat sekali! Simulasi membuktikan jawabanmu pas di target.',
            submittedNumber: parsed,
            submittedChoice: null,
            simRunKey: prev.simRunKey + 1,
          },
        }))
        markQuestionSolved(q.id)
        setRevealedIds((r) => ({ ...r, [q.id]: true }))
      } else {
        chalkSfx.nudge()
        const diag = evaluateNumericMisconception(parsed, q.numericConfig)
        setAttemptById((all) => ({
          ...all,
          [q.id]: {
            attempts: prev.attempts + 1,
            outcome: 'wrong',
            nudgeActive: true,
            diagnosticMessage: diag,
            submittedNumber: parsed,
            submittedChoice: null,
            simRunKey: prev.simRunKey + 1,
          },
        }))
      }
      return
    }

    if (qType === 'spot_flaw_line' && q.flawCards) {
      const chosenId = selectedAnswers[q.id]
      if (!chosenId) return
      const card = q.flawCards.find((c) => c.id === chosenId)
      if (!card) return

      if (card.isFlawed) {
        chalkSfx.correct()
        setAttemptById((all) => ({
          ...all,
          [q.id]: {
            attempts: prev.attempts + 1,
            outcome: 'correct',
            nudgeActive: false,
            diagnosticMessage: q.correctFeedback ?? card.diagnostic,
            submittedNumber: null,
            submittedChoice: chosenId,
            simRunKey: prev.simRunKey + 1,
          },
        }))
        markQuestionSolved(q.id)
        setRevealedIds((r) => ({ ...r, [q.id]: true }))
      } else {
        chalkSfx.nudge()
        setAttemptById((all) => ({
          ...all,
          [q.id]: {
            attempts: prev.attempts + 1,
            outcome: 'wrong',
            nudgeActive: true,
            diagnosticMessage: card.diagnostic,
            submittedNumber: null,
            submittedChoice: chosenId,
            simRunKey: prev.simRunKey + 1,
          },
        }))
      }
      return
    }

    if (qType === 'concept_mcq' && q.options) {
      const chosenLetter = selectedAnswers[q.id]
      if (!chosenLetter) return
      const opt = q.options.find((o) => o.letter === chosenLetter)
      const isCorrect = chosenLetter === q.correctLetter

      if (isCorrect) {
        chalkSfx.correct()
        setAttemptById((all) => ({
          ...all,
          [q.id]: {
            attempts: prev.attempts + 1,
            outcome: 'correct',
            nudgeActive: false,
            diagnosticMessage:
              q.correctFeedback ??
              opt?.diagnostic ??
              'Tepat! Insting fisikamu klop dengan simulasi di atas.',
            submittedNumber: null,
            submittedChoice: chosenLetter,
            simRunKey: prev.simRunKey + 1,
          },
        }))
        markQuestionSolved(q.id)
        setRevealedIds((r) => ({ ...r, [q.id]: true }))
      } else {
        chalkSfx.nudge()
        setAttemptById((all) => ({
          ...all,
          [q.id]: {
            attempts: prev.attempts + 1,
            outcome: 'wrong',
            nudgeActive: true,
            diagnosticMessage:
              opt?.diagnostic ??
              'Belum tepat — amati lagi arah dan besaran pada simulasi di atas, lalu coba lagi.',
            submittedNumber: null,
            submittedChoice: chosenLetter,
            simRunKey: prev.simRunKey + 1,
          },
        }))
      }
    }
  }

  const handleRetryFocus = (q: PracticeQuestionItem) => {
    chalkSfx.unlockAudio()
    chalkSfx.switchClick(true)
    setInputError(null)
    if (q.questionType === 'numeric_input') {
      setNumericInputs((prev) => ({ ...prev, [q.id]: '' }))
      window.setTimeout(() => numericInputRef.current?.focus(), 40)
    } else {
      setSelectedAnswers((prev) => {
        const next = { ...prev }
        delete next[q.id]
        return next
      })
    }
  }

  const renderLeftRail = () => (
    <div className={`flex h-full flex-col justify-between border-r px-5 py-7 ${railBg}`}>
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-1 text-xs font-semibold transition-colors cursor-pointer ${mutedCls} hover:text-current ${focusRing}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileRailOpen(false)
              mobileMenuBtnRef.current?.focus()
            }}
            aria-label="Tutup daftar soal"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-lg lg:hidden cursor-pointer ${mutedCls} ${focusRing}`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5">
          <p className={`text-xs font-medium ${mutedCls}`}>
            {exercise.subject} · {exercise.chapterLabel}
          </p>
          <h2 className="mt-1 text-base font-bold leading-snug">{exercise.title}</h2>
        </div>

        <nav aria-label="Daftar nomor soal" className="mt-6 space-y-1">
          {questions.map((q, idx) => {
            const isActive = idx === currentIndex
            const isSolved = Boolean(solvedIds[q.id])
            const isRevealed = Boolean(revealedIds[q.id])
            const isLegacyCorrect =
              !isInteractivePack && isRevealed && selectedAnswers[q.id] === q.correctLetter
            const roleShort = q.roleBadge ? q.roleBadge.replace(/^\d+\s*·\s*/, '') : null

            return (
              <button
                key={q.id}
                type="button"
                data-practice-nav={q.number}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => goToQuestion(idx)}
                className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-left text-sm transition-colors cursor-pointer ${focusRing} ${
                  isActive
                    ? isDark
                      ? 'bg-[#f4f3ef] font-bold text-[#101115]'
                      : 'bg-[#101115] font-bold text-white'
                    : isDark
                      ? 'font-medium text-[#9ea2b0] hover:bg-white/[0.05] hover:text-[#f4f3ef]'
                      : 'font-medium text-[#52555f] hover:bg-black/[0.04] hover:text-[#101115]'
                }`}
              >
                <div className="min-w-0">
                  <span className="block leading-tight">Soal {q.number}</span>
                  {roleShort ? (
                    <span
                      className={`mt-0.5 block truncate text-[10px] font-medium ${
                        isActive ? 'opacity-75' : 'opacity-70'
                      }`}
                    >
                      {roleShort}
                    </span>
                  ) : null}
                </div>

                {isInteractivePack ? (
                  isSolved ? (
                    <Star
                      className="h-3.5 w-3.5 shrink-0 fill-[#facc15] text-[#facc15]"
                      aria-label="Selesai benar"
                    />
                  ) : isRevealed ? (
                    <span className="shrink-0 text-[11px] font-semibold opacity-80">Dibahas</span>
                  ) : null
                ) : isRevealed ? (
                  <span className="shrink-0 text-xs font-semibold">
                    {isLegacyCorrect ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : 'Dibahas'}
                  </span>
                ) : null}
              </button>
            )
          })}
        </nav>
      </div>

      <div className={`mt-6 space-y-2 border-t pt-5 ${borderCls}`}>
        {isInteractivePack ? (
          <p className={`flex items-center gap-1.5 text-xs font-semibold ${mutedCls}`}>
            <Star className="h-3.5 w-3.5 fill-[#facc15] text-[#facc15]" aria-hidden="true" />
            <span>
              Tuntas: {solvedCount}/{questions.length} Soal
            </span>
          </p>
        ) : (
          <p className={`text-xs font-medium ${mutedCls}`}>
            Selesai dibahas: {answeredCount}/{questions.length} · Benar: {legacyCorrectCount}
          </p>
        )}

        {onBackToLesson ? (
          <button
            type="button"
            onClick={onBackToLesson}
            className={`flex min-h-10 w-full items-center rounded-lg px-1 text-left text-xs font-semibold transition-colors cursor-pointer ${mutedCls} hover:text-current ${focusRing}`}
          >
            {lessonBackLabel}
          </button>
        ) : exercise.relatedMaterialId && onBackToMaterial ? (
          <button
            type="button"
            onClick={() => onBackToMaterial(exercise.relatedMaterialId!)}
            className={`flex min-h-10 w-full items-center rounded-lg px-1 text-left text-xs font-semibold transition-colors cursor-pointer ${mutedCls} hover:text-current ${focusRing}`}
          >
            Ulas Kembali Papan Materi
          </button>
        ) : null}

        {onToggleTheme ? (
          <button
            type="button"
            onClick={onToggleTheme}
            data-theme-toggle="true"
            className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-1 text-left text-xs font-medium transition-colors cursor-pointer ${mutedCls} hover:text-current ${focusRing}`}
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mode Putih</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mode Hitam</span>
              </>
            )}
          </button>
        ) : null}

        <p className={`px-1 pt-1 text-[11px] ${mutedCls}`}>Studio Latihan · blankspace</p>
      </div>
    </div>
  )

  if (!currentQuestion) {
    return (
      <div className={`min-h-screen p-8 ${pageBg}`}>
        <p className="text-sm">Belum ada soal interaktif pada paket ini.</p>
        <button type="button" onClick={onBack} className={`mt-4 ${primaryBtnCls}`}>
          Kembali
        </button>
      </div>
    )
  }

  const qType = currentQuestion.questionType ?? 'legacy_mcq'
  const isLegacyMode = qType === 'legacy_mcq'
  const chosenValue = selectedAnswers[currentQuestion.id] ?? null
  const isSolutionOpen = Boolean(revealedIds[currentQuestion.id])
  const isLegacyChosenCorrect = chosenValue === currentQuestion.correctLetter
  const attempt = attemptById[currentQuestion.id] ?? DEFAULT_ATTEMPT
  const isCurrentSolved = Boolean(solvedIds[currentQuestion.id])
  const parsedDraft =
    qType === 'numeric_input'
      ? parseNumericInput(numericInputs[currentQuestion.id] ?? '')
      : null
  const minVisualAllowed = currentQuestion.numericConfig?.visualRange?.min ?? 0
  const livePreviewNumber =
    parsedDraft !== null && parsedDraft >= minVisualAllowed ? parsedDraft : null
  const sceneOutcome = attempt.outcome

  return (
    <div
      data-practice-studio={exercise.id}
      data-dashboard-theme={isDark ? 'dark' : 'light'}
      className={`min-h-screen transition-colors duration-200 lg:flex ${pageBg}`}
    >
      {/* Desktop Left Outline Rail */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {renderLeftRail()}
      </aside>

      {/* Mobile Drawer */}
      {mobileRailOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Daftar nomor soal"
        >
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => {
              setMobileRailOpen(false)
              mobileMenuBtnRef.current?.focus()
            }}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderLeftRail()}
          </aside>
        </div>
      ) : null}

      {/* Main Question + Reactive Scene + Formal 7-Part Solution Column */}
      <main className="min-h-screen min-w-0 flex-1 overflow-x-clip lg:pl-64">
        <div className="mx-auto w-full max-w-[840px] px-4 py-6 sm:px-10 sm:py-10">
          {/* Top Bar: Mobile Menu + Progress + Dual Audio Mute (Narasi & SFX) + Theme */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-3">
              <button
                ref={mobileMenuBtnRef}
                type="button"
                onClick={() => setMobileRailOpen(true)}
                aria-label="Buka daftar nomor soal"
                aria-expanded={mobileRailOpen}
                className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-semibold lg:hidden cursor-pointer ${borderCls} ${focusRing}`}
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
                <span>Daftar Soal</span>
              </button>
              <span className={`text-xs font-medium ${mutedCls}`}>
                Soal {currentQuestion.number} dari {questions.length} ·{' '}
                {getFormatLabel(currentQuestion)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Kontrol Mute Terpisah Narasi & SFX (selaras LessonShell) */}
              <button
                type="button"
                onClick={() => audioController.toggleNarrationMute()}
                data-audio-toggle="narration"
                aria-label={
                  audioSnap.isNarrationMuted
                    ? 'Aktifkan suara narasi mentor'
                    : 'Bisukan suara narasi mentor'
                }
                aria-pressed={audioSnap.isNarrationMuted}
                title={
                  audioSnap.isNarrationMuted
                    ? 'Narasi Mentor Mati · Klik untuk mengaktifkan'
                    : 'Narasi Mentor Aktif · Klik untuk membisukan'
                }
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer sm:w-auto sm:px-2.5 sm:text-xs ${focusRing} ${
                  isDark
                    ? audioSnap.isNarrationMuted
                      ? 'border-[#1f222a] bg-[#0e1015] text-[#6f7485] hover:border-[#363b49] hover:text-[#9ea2b0]'
                      : 'border-[#242731] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163] hover:text-white'
                    : audioSnap.isNarrationMuted
                      ? 'border-[#e6e4dd] bg-[#f5f4f0] text-[#7b8090]'
                      : 'border-[#d6d3c9] bg-white text-[#101115]'
                }`}
              >
                {audioSnap.isNarrationMuted ? (
                  <MicOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Mic className="h-3.5 w-3.5 shrink-0 text-[#7fd1a8]" aria-hidden="true" />
                )}
                <span
                  className={`hidden sm:inline ${audioSnap.isNarrationMuted ? 'line-through' : ''}`}
                >
                  Narasi
                </span>
              </button>

              <button
                type="button"
                onClick={() => chalkSfx.toggleMute()}
                data-audio-toggle="sfx"
                aria-label={
                  sfxSnap.isSfxMuted ? 'Aktifkan efek suara SFX' : 'Bisukan efek suara SFX'
                }
                aria-pressed={sfxSnap.isSfxMuted}
                title={
                  sfxSnap.isSfxMuted
                    ? 'Efek Suara (SFX) Mati · Klik untuk mengaktifkan'
                    : 'Efek Suara (SFX) Aktif · Klik untuk membisukan'
                }
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer sm:w-auto sm:px-2.5 sm:text-xs ${focusRing} ${
                  isDark
                    ? sfxSnap.isSfxMuted
                      ? 'border-[#1f222a] bg-[#0e1015] text-[#6f7485] hover:border-[#363b49] hover:text-[#9ea2b0]'
                      : 'border-[#242731] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163] hover:text-white'
                    : sfxSnap.isSfxMuted
                      ? 'border-[#e6e4dd] bg-[#f5f4f0] text-[#7b8090]'
                      : 'border-[#d6d3c9] bg-white text-[#101115]'
                }`}
              >
                {sfxSnap.isSfxMuted ? (
                  <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className={`hidden sm:inline ${sfxSnap.isSfxMuted ? 'line-through' : ''}`}>
                  SFX
                </span>
              </button>

              {onToggleTheme ? (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors cursor-pointer ${mutedCls} hover:text-current ${focusRing}`}
                >
                  {isDark ? (
                    <>
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden md:inline">Mode Putih</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden md:inline">Mode Hitam</span>
                    </>
                  )}
                </button>
              ) : null}
            </div>
          </div>

          {/* QUESTION BLOCK */}
          <article className="mt-6">
            {/* Role Badge (Tangga 5 Peran Soal) */}
            {currentQuestion.roleBadge ? (
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span
                  data-practice-role={currentQuestion.roleBadge}
                  className={`inline-flex items-center rounded-full border px-3 py-1 font-hud text-[11px] font-semibold uppercase tracking-[0.12em] ${getRoleBadgeClass(
                    currentQuestion.roleBadge,
                    isDark
                  )}`}
                >
                  {currentQuestion.roleBadge}
                </span>
                {isCurrentSolved ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#3a3319] bg-[#1e1a0d] px-2.5 py-1 text-[11px] font-semibold text-[#fde047]">
                    <Star className="h-3 w-3 fill-[#facc15] text-[#facc15]" aria-hidden="true" />
                    <span>Tuntas</span>
                  </span>
                ) : null}
              </div>
            ) : null}

            <h1 className="text-lg font-bold leading-snug tracking-tight sm:text-[22px]">
              {currentQuestion.number}. <MathText text={currentQuestion.promptText} />
            </h1>

            {currentQuestion.promptLatex ? (
              <div className="mt-4 overflow-x-auto py-1">
                <MathFormula latex={currentQuestion.promptLatex} displayMode />
              </div>
            ) : null}

            {/* Realistic Animated Scene SEBELUM menjawab & reaktif setelah diuji */}
            {currentQuestion.sceneId ? (
              <div className="mt-5">
                {currentQuestion.sceneId.startsWith('glbb-') ? (
                  <GlbbPracticeScene
                    sceneId={currentQuestion.sceneId}
                    simRunKey={attempt.simRunKey}
                    submittedNumber={attempt.submittedNumber}
                    previewNumber={livePreviewNumber}
                    visualRange={currentQuestion.numericConfig?.visualRange}
                    submittedChoice={attempt.submittedChoice}
                    outcome={sceneOutcome}
                    nudgeActive={attempt.nudgeActive}
                  />
                ) : currentQuestion.sceneId.startsWith('vert-') ? (
                  <VerticalPracticeScene
                    sceneId={currentQuestion.sceneId}
                    simRunKey={attempt.simRunKey}
                    submittedNumber={attempt.submittedNumber}
                    previewNumber={livePreviewNumber}
                    visualRange={currentQuestion.numericConfig?.visualRange}
                    submittedChoice={attempt.submittedChoice}
                    outcome={sceneOutcome}
                    nudgeActive={attempt.nudgeActive}
                  />
                ) : currentQuestion.sceneId.startsWith('proj-') ? (
                  <ProjectilePracticeScene
                    sceneId={currentQuestion.sceneId}
                    simRunKey={attempt.simRunKey}
                    submittedNumber={attempt.submittedNumber}
                    previewNumber={livePreviewNumber}
                    visualRange={currentQuestion.numericConfig?.visualRange}
                    submittedChoice={attempt.submittedChoice}
                    outcome={sceneOutcome}
                    nudgeActive={attempt.nudgeActive}
                    solutionOpen={isSolutionOpen}
                  />
                ) : (
                  <Motion1dPracticeScene
                    sceneId={currentQuestion.sceneId}
                    simRunKey={attempt.simRunKey}
                    submittedNumber={attempt.submittedNumber}
                    previewNumber={livePreviewNumber}
                    visualRange={currentQuestion.numericConfig?.visualRange}
                    submittedChoice={attempt.submittedChoice}
                    outcome={sceneOutcome}
                    nudgeActive={attempt.nudgeActive}
                  />
                )}
                {currentQuestion.sceneCaption ? (
                  <p className={`mt-2 text-xs ${mutedCls}`}>
                    <MathText text={currentQuestion.sceneCaption} />
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* Optional (1)-(4) Statements (untuk soal arsip) */}
            {currentQuestion.statements ? (
              <div className="mt-4 space-y-1.5 pl-4 text-sm sm:text-base">
                {currentQuestion.statements.map((st) => (
                  <p key={st.indexLabel}>
                    <span className="font-semibold">{st.indexLabel}</span> {st.text}
                  </p>
                ))}
                <p className={`pt-2 text-sm ${mutedCls}`}>
                  {currentQuestion.statementsClosing ??
                    'Pernyataan yang benar ditunjukkan oleh nomor ...'}
                </p>
              </div>
            ) : null}

            {/* FORMAT 1 & LEGACY: Options A-E / A-D */}
            {(isLegacyMode || qType === 'concept_mcq') && currentQuestion.options ? (
              <div
                className={`mt-6 ${
                  currentQuestion.optionsLayout === 'horizontal'
                    ? 'grid grid-cols-1 gap-2.5 sm:grid-cols-5'
                    : 'space-y-2.5'
                }`}
                role="radiogroup"
                aria-label={`Pilihan jawaban soal ${currentQuestion.number}`}
              >
                {currentQuestion.options.map((opt) => {
                  const isSelected = chosenValue === opt.letter
                  const isAnswer = isSolutionOpen && opt.letter === currentQuestion.correctLetter
                  const isWrongPicked =
                    !isLegacyMode &&
                    attempt.outcome === 'wrong' &&
                    attempt.submittedChoice === opt.letter

                  return (
                    <button
                      key={opt.letter}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      data-practice-option={opt.letter}
                      onClick={() => handleSelectOption(currentQuestion.id, opt.letter)}
                      className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${focusRing} ${
                        isAnswer
                          ? isDark
                            ? 'border-[#4ade80] bg-[#102318] font-bold text-[#f4f3ef]'
                            : 'border-[#101115] bg-[#101115] font-bold text-white'
                          : isWrongPicked
                            ? 'border-[#f2726f]/70 bg-[#221315] text-[#fca5a5]'
                            : isSelected
                              ? isDark
                                ? 'border-[#60a5fa] bg-[#121c2c] font-semibold text-[#f4f3ef]'
                                : 'border-[#101115] bg-black/[0.05] font-semibold text-[#101115]'
                              : isDark
                                ? 'border-[#242731] bg-[#15171d] text-[#d8dae2] hover:border-[#3c4150]'
                                : 'border-[#e6e4dd] bg-[#fafaf8] text-[#101115] hover:border-slate-400'
                      }`}
                    >
                      <span className="shrink-0 font-bold">{opt.letter}.</span>
                      <span className="min-w-0 leading-snug">
                        {opt.latex ? (
                          <MathFormula latex={opt.latex} />
                        ) : (
                          <MathText text={opt.label} />
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            ) : null}

            {/* FORMAT 2: NUMERIC INPUT */}
            {qType === 'numeric_input' && currentQuestion.numericConfig ? (
              <div className={`mt-6 p-4 sm:p-5 ${surfaceCls}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label
                    htmlFor={`num-input-${currentQuestion.id}`}
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#9ea2b0]"
                  >
                    <MathText
                      text={currentQuestion.numericConfig.inputLabel ?? 'Tulis hasil hitunganmu'}
                    />
                  </label>
                  {currentQuestion.numericConfig.visualRange ? (
                    <span
                      data-visual-range="true"
                      className={`text-[11px] font-medium ${mutedCls}`}
                    >
                      Rentang arena: {currentQuestion.numericConfig.visualRange.min} –{' '}
                      {currentQuestion.numericConfig.visualRange.max}{' '}
                      {currentQuestion.numericConfig.visualRange.unit ??
                        currentQuestion.numericConfig.unit}
                    </span>
                  ) : null}
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <div className="relative flex items-center">
                    <input
                      ref={numericInputRef}
                      id={`num-input-${currentQuestion.id}`}
                      data-practice-numeric-input="true"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder={currentQuestion.numericConfig.placeholder ?? 'Contoh: 30'}
                      value={numericInputs[currentQuestion.id] ?? ''}
                      onChange={(e) => {
                        setInputError(null)
                        setNumericInputs((prev) => ({
                          ...prev,
                          [currentQuestion.id]: e.target.value,
                        }))
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleSubmitInteractive(currentQuestion)
                        }
                      }}
                      className={`h-12 w-44 rounded-xl border px-4 text-base font-bold tabular-nums transition-colors ${focusRing} ${
                        isDark
                          ? 'border-[#333847] bg-[#0e1015] text-[#f4f3ef] placeholder:text-[#5c6173] focus:border-[#60a5fa]'
                          : 'border-[#d6d3c9] bg-white text-[#101115] focus:border-[#101115]'
                      }`}
                    />
                    <span
                      className={`ml-2.5 rounded-lg border px-3 py-2 font-hud text-sm font-bold ${
                        isDark
                          ? 'border-[#282c38] bg-[#101218] text-[#93c5fd]'
                          : 'border-[#e6e4dd] bg-white text-[#101115]'
                      }`}
                    >
                      {currentQuestion.numericConfig.unit}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-check-answer="true"
                    onClick={() => handleSubmitInteractive(currentQuestion)}
                    className={primaryBtnCls}
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Uji Jawaban</span>
                  </button>
                </div>

                {inputError ? (
                  <p role="alert" className="mt-2.5 text-xs font-medium text-[#fca5a5]">
                    {inputError}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* FORMAT 3: SPOT FLAW LINE (Kartu Papan Tulis Pekerjaan Murid) */}
            {qType === 'spot_flaw_line' && currentQuestion.flawCards ? (
              <div
                className="mt-6 space-y-2.5"
                role="radiogroup"
                aria-label={`Pilih baris penalaran yang janggal pada soal ${currentQuestion.number}`}
              >
                <p className={`text-xs font-semibold uppercase tracking-[0.12em] ${mutedCls}`}>
                  Klik salah satu catatan murid di bawah yang mengandung kesalahan konsep:
                </p>
                {currentQuestion.flawCards.map((card) => {
                  const isSelected = chosenValue === card.id
                  const isAnswer = isSolutionOpen && card.isFlawed
                  const isWrongPicked =
                    attempt.outcome === 'wrong' && attempt.submittedChoice === card.id

                  return (
                    <button
                      key={card.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      data-practice-flaw={card.id}
                      onClick={() => handleSelectOption(currentQuestion.id, card.id)}
                      className={`block w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${focusRing} ${
                        isAnswer
                          ? 'border-[#4ade80] bg-[#102318] text-[#f4f3ef]'
                          : isWrongPicked
                            ? 'border-[#f2726f]/70 bg-[#221315] text-[#fca5a5]'
                            : isSelected
                              ? isDark
                                ? 'border-[#60a5fa] bg-[#121c2c] text-[#f4f3ef]'
                                : 'border-[#101115] bg-black/[0.05] text-[#101115]'
                              : isDark
                                ? 'border-[#242731] bg-[#13151b] text-[#e2e4ec] hover:border-[#3c4150]'
                                : 'border-[#e6e4dd] bg-[#fafaf8] text-[#101115] hover:border-slate-400'
                      }`}
                    >
                      <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
                        {card.stepLabel}
                      </span>
                      <p className="mt-1 text-sm leading-relaxed font-medium">
                        &ldquo;<MathText text={card.studentQuote} />&rdquo;
                      </p>
                      {card.latex ? (
                        <div className="mt-2">
                          <MathFormula latex={card.latex} />
                        </div>
                      ) : null}
                    </button>
                  )
                })}
              </div>
            ) : null}

            {/* ACTION BAR & DIAGNOSTIC FEEDBACK */}
            {isLegacyMode ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {!isSolutionOpen ? (
                  <>
                    <button
                      type="button"
                      data-check-answer="true"
                      disabled={!chosenValue}
                      onClick={() => handleRevealSolution(currentQuestion.id)}
                      className={primaryBtnCls}
                    >
                      Periksa Jawaban
                    </button>
                    <button
                      type="button"
                      data-show-solution="true"
                      onClick={() => handleRevealSolution(currentQuestion.id)}
                      className={quietBtnCls}
                    >
                      Lihat Pembahasan
                    </button>
                  </>
                ) : (
                  <p role="status" className="text-sm font-semibold">
                    {chosenValue
                      ? isLegacyChosenCorrect
                        ? `Pilihan ${chosenValue}: BENAR.`
                        : `Pilihan ${chosenValue}: SALAH. Kunci jawaban yang tepat adalah ${currentQuestion.correctLetter}.`
                      : `Pembahasan dibuka. Kunci jawaban: ${currentQuestion.correctLetter}.`}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {/* Tombol Uji Jawaban untuk concept_mcq & spot_flaw_line */}
                {qType !== 'numeric_input' && !isSolutionOpen ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      data-check-answer="true"
                      disabled={!chosenValue}
                      onClick={() => handleSubmitInteractive(currentQuestion)}
                      className={primaryBtnCls}
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>Uji Jawaban</span>
                    </button>
                  </div>
                ) : null}

                {/* Panel Umpan Balik Diagnostik (Salah Pertama = Visual Nudge, BUKAN bocoran kunci!) */}
                {attempt.diagnosticMessage ? (
                  <div
                    role="status"
                    data-practice-feedback={attempt.outcome}
                    className={`rounded-xl border px-4 py-3.5 text-sm leading-relaxed ${
                      attempt.outcome === 'correct'
                        ? isDark
                          ? 'border-[#25543a] bg-[#0f2117] text-[#e7f8ee]'
                          : 'border-emerald-300 bg-emerald-50 text-emerald-950'
                        : isDark
                          ? 'border-[#5c3d20] bg-[#1e160f] text-[#fef3c7]'
                          : 'border-amber-300 bg-amber-50 text-amber-950'
                    }`}
                  >
                    <p
                      className={`font-hud text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        attempt.outcome === 'correct' ? 'text-[#4ade80]' : 'text-[#fbbf24]'
                      }`}
                    >
                      {attempt.outcome === 'correct'
                        ? 'Tepat · Simulasi Sesuai Target'
                        : `Coba Cek Lagi · Percobaan ke-${attempt.attempts}`}
                    </p>
                    <p className="mt-1 leading-relaxed">
                      <MathText text={attempt.diagnosticMessage} />
                    </p>

                    {attempt.outcome === 'wrong' && !isSolutionOpen ? (
                      <div className="mt-3 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          data-retry-button="true"
                          onClick={() => handleRetryFocus(currentQuestion)}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#fbbf24]/45 bg-[#2a1f12] px-3.5 text-xs font-bold text-[#fde68a] transition-colors hover:border-[#fbbf24] hover:text-white cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {qType === 'numeric_input' ? 'Coba Hitung Ulang' : 'Coba Pilih Ulang'}
                          </span>
                        </button>

                        {attempt.attempts >= 1 ? (
                          <button
                            type="button"
                            data-show-solution="true"
                            onClick={() => handleRevealSolution(currentQuestion.id)}
                            className={`inline-flex min-h-9 items-center rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${mutedCls} hover:text-current`}
                          >
                            Lihat Pembahasan Lengkap
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )}

            {/* 7-PART FORMAL MONOCHROME PEMBAHASAN (100% KaTeX SEJAJAR VERTIKAL '=') */}
            {isSolutionOpen ? (
              <section
                aria-label={`Pembahasan soal ${currentQuestion.number}`}
                data-solution-panel={currentQuestion.id}
                className="mt-8 space-y-5 text-sm leading-relaxed sm:text-[15px]"
              >
                {/* 1. Pembahasan: */}
                <div className={`border-b pb-2 ${borderCls}`}>
                  <h2 className="text-base font-bold">Pembahasan:</h2>
                </div>

                {/* 2. Diketahui: */}
                <div className="space-y-1">
                  <p className="font-bold">Diketahui:</p>
                  {currentQuestion.solution.knownItems.map((item) => (
                    <p key={item.indexLabel}>
                      <span className="font-medium">{item.indexLabel}</span>{' '}
                      {item.latex ? (
                        <>
                          <MathFormula latex={item.latex} />{' '}
                        </>
                      ) : null}
                      <MathText text={item.text} />
                    </p>
                  ))}
                </div>

                {/* 3. Ditanya: */}
                <div className="space-y-1">
                  <p className="font-bold">Ditanya:</p>
                  {currentQuestion.solution.askedItems.map((item, idx) => (
                    <p key={item.indexLabel ?? idx}>
                      {item.indexLabel ? (
                        <span className="font-medium">{item.indexLabel} </span>
                      ) : null}
                      {item.latex ? (
                        <>
                          <MathFormula latex={item.latex} />{' '}
                        </>
                      ) : null}
                      <MathText text={item.text} />
                    </p>
                  ))}
                </div>

                {/* 4. Visualisasi Pembahasan: (untuk soal arsip berdiagram statis) */}
                {currentQuestion.solution.visualDiagramId ? (
                  <div className="space-y-2.5">
                    <p className="font-bold italic">Visualisasi Pembahasan:</p>
                    <div className={`${surfaceCls} flex flex-col items-center px-4 py-5 sm:px-6`}>
                      <VectorPracticeDiagram
                        id={currentQuestion.solution.visualDiagramId}
                        isDark={isDark}
                      />
                      {currentQuestion.solution.visualCaption ? (
                        <p className={`mt-2 text-center text-xs ${mutedCls}`}>
                          <MathText text={currentQuestion.solution.visualCaption} />
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {/* 5. Penyelesaian: */}
                <div className="space-y-7 pt-1">
                  <p className="font-bold">Penyelesaian:</p>
                  {currentQuestion.solution.steps.map((step) => (
                    <div key={step.stageTitle} className="space-y-4">
                      <p className="leading-[1.8]">
                        <strong className="font-bold">
                          <MathText text={step.stageTitle} />
                        </strong>{' '}
                        <MathText text={step.explanation} />
                      </p>

                      {step.elimination ? (
                        <div className="flex justify-center overflow-x-auto py-1">
                          <div className="inline-flex flex-col">
                            <div className="flex items-end gap-3">
                              <div className={`border-b pb-1.5 ${borderCls}`}>
                                <MathFormula
                                  latex={`\\begin{aligned}${step.elimination.topRowsLatex.join(' \\\\ ')}\\end{aligned}`}
                                  displayMode
                                  className="block text-left"
                                />
                              </div>
                              <span className="pb-1 text-base font-bold">
                                {step.elimination.operator}
                              </span>
                            </div>
                            <div className="pt-1.5">
                              <MathFormula
                                latex={`\\begin{aligned}${step.elimination.resultLatex}\\end{aligned}`}
                                displayMode
                                className="block text-left"
                              />
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {step.alignedLatex ? (
                        <div className="overflow-x-auto py-1 text-center">
                          <MathFormula
                            latex={`\\begin{aligned}${step.alignedLatex}\\end{aligned}`}
                            displayMode
                            className="inline-block text-left"
                          />
                        </div>
                      ) : null}

                      {step.closingNote ? (
                        <p className="leading-[1.8]">
                          <MathText text={step.closingNote} />
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>

                {/* 6. Jawaban: */}
                <p className="pt-1 font-bold">
                  Jawaban: <MathText text={currentQuestion.solution.answerLabel} />{' '}
                  {currentQuestion.solution.answerLatex ? (
                    <MathFormula latex={currentQuestion.solution.answerLatex} />
                  ) : null}
                </p>

                {/* 7. Catatan: */}
                <div className={`border-b pb-4 ${borderCls}`}>
                  <p className={`text-xs italic leading-relaxed sm:text-[13px] ${mutedCls}`}>
                    <strong className="font-bold not-italic sm:italic">Catatan:</strong>{' '}
                    <MathText text={currentQuestion.solution.catatan} />
                  </p>
                </div>
              </section>
            ) : null}
          </article>

          {/* Bottom Sequential Navigation */}
          <footer
            className={`mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-6 ${borderCls}`}
          >
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => goToQuestion(Math.max(0, currentIndex - 1))}
              className={quietBtnCls}
            >
              Soal Sebelumnya
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => goToQuestion(currentIndex + 1)}
                className={primaryBtnCls}
              >
                Lanjut ke Soal {currentIndex + 2}
              </button>
            ) : (
              <button type="button" onClick={onBack} className={primaryBtnCls}>
                {isInteractivePack
                  ? `Selesai · Kembali ke ${backLabel}`
                  : 'Selesai & Kembali ke Daftar Latihan'}
              </button>
            )}
          </footer>
        </div>
      </main>
    </div>
  )
}
