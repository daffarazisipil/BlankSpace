import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../context/authContextStore'
import {
  fetchStudentQuizForAttempt,
  submitStudentQuizAttempt,
} from '../../services/quizzesService'
import type { OptionKey, StudentQuizView } from '../../types/domain'

const optionKeys: OptionKey[] = ['A', 'B', 'C', 'D']

export function StudentQuizAttemptPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isConfigured } = useAuth()

  const [quiz, setQuiz] = useState<StudentQuizView | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured && Boolean(id))
  const [loadError, setLoadError] = useState<string | null>(null)

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, OptionKey>>({})
  const [validationMessage, setValidationMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLockRef = useRef(false)

  useEffect(() => {
    if (!isConfigured || !id) return
    let active = true

    fetchStudentQuizForAttempt(id)
      .then((loaded) => {
        if (!active) return
        setQuiz(loaded)
        setLoadError(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat soal kuis.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured, id])

  if (isLoading) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-slate-600">Memuat lembar soal kuis...</p>
      </Card>
    )
  }

  if (loadError) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-medium text-red-700">{loadError}</p>
        <div className="mt-4">
          <Link to="/siswa/kuis">
            <Button variant="outline">Kembali ke Daftar Kuis</Button>
          </Link>
        </div>
      </Card>
    )
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <Card className="p-8 text-center">
        <h1 className="text-lg font-bold text-slate-900">Kuis Tidak Tersedia</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kuis yang Anda cari tidak ditemukan, belum dipublikasikan, atau belum memiliki soal.
        </p>
        <div className="mt-4">
          <Link to="/siswa/kuis">
            <Button variant="outline">Kembali ke Daftar Kuis</Button>
          </Link>
        </div>
      </Card>
    )
  }

  const answeredCount = Object.keys(selectedAnswers).length
  const totalQuestions = quiz.questions.length

  const handleSelectOption = (questionId: string, option: OptionKey) => {
    if (isSubmitting) return
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: option }))
    if (validationMessage) setValidationMessage(null)
  }

  const handleFinishQuiz = async () => {
    if (submitLockRef.current || isSubmitting) return

    if (answeredCount < totalQuestions) {
      const unansweredNumbers = quiz.questions
        .filter((q) => !selectedAnswers[q.id])
        .map((q) => q.order)
        .join(', ')
      setValidationMessage(
        `Masih ada soal yang belum dijawab (Nomor: ${unansweredNumbers}). Silakan lengkapi seluruh jawaban terlebih dahulu.`,
      )
      return
    }

    submitLockRef.current = true
    setIsSubmitting(true)
    setValidationMessage(null)

    try {
      const attemptId = await submitStudentQuizAttempt(quiz.id, selectedAnswers)
      navigate(`/siswa/kuis/hasil/${attemptId}`, { replace: true })
    } catch (err) {
      submitLockRef.current = false
      setIsSubmitting(false)
      setValidationMessage(
        err instanceof Error
          ? err.message
          : 'Gagal mengumpulkan jawaban kuis ke server. Silakan coba lagi.',
      )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/siswa/kuis"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Kuis</span>
        </Link>

        <Badge variant="blue">
          Terjawab {answeredCount} dari {totalQuestions} soal • Tanpa batas waktu
        </Badge>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="navy">{quiz.gradeLevel}</Badge>
          <Badge variant="slate">{quiz.topic}</Badge>
        </div>
        <h1 className="mt-3 text-xl font-bold text-slate-900">{quiz.title}</h1>
        <p className="mt-1 text-sm text-slate-600">{quiz.description}</p>
      </Card>

      {validationMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>{validationMessage}</p>
        </div>
      )}

      {/* Daftar Soal */}
      <div className="space-y-4">
        {quiz.questions.map((question) => {
          const chosen = selectedAnswers[question.id]
          return (
            <Card key={question.id} className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                  Soal {question.order}
                </p>
                {chosen && <Badge variant="green">Terjawab ({chosen})</Badge>}
              </div>

              <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900 sm:text-base">
                {question.questionText}
              </p>

              <div className="mt-4 space-y-2.5">
                {optionKeys.map((optKey) => {
                  const isSelected = chosen === optKey
                  return (
                    <button
                      key={optKey}
                      type="button"
                      onClick={() => handleSelectOption(question.id, optKey)}
                      disabled={isSubmitting}
                      className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 text-blue-950 ring-1 ring-blue-600'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                          isSelected
                            ? 'bg-blue-700 text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {optKey}
                      </span>
                      <span className="pt-0.5">{question.options[optKey]}</span>
                    </button>
                  )
                })}
              </div>
            </Card>
          )
        })}
      </div>

      {/* Panel Pengumpulan */}
      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Sudah yakin dengan seluruh jawaban Anda?
          </p>
          <p className="text-xs text-slate-600">
            Skor dan pembahasan akan langsung ditampilkan setelah pengumpulan berhasil dinilai.
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={() => void handleFinishQuiz()}
          disabled={isSubmitting || totalQuestions === 0}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{isSubmitting ? 'Menilai & Menyimpan...' : 'Selesaikan Kuis'}</span>
        </Button>
      </Card>
    </div>
  )
}
