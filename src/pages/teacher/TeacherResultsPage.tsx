import { useEffect, useState } from 'react'
import { CheckCircle2, X, XCircle } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import {
  fetchAttemptDetail,
  fetchAttemptSummaries,
  fetchQuizSummaries,
  type AttemptSummary,
  type QuizSummary,
} from '../../services/quizzesService'
import { fetchStudents } from '../../services/studentsService'
import type { QuizAttempt, UserProfile } from '../../types/domain'

export function TeacherResultsPage() {
  const { isConfigured } = useAuth()

  const [summaries, setSummaries] = useState<AttemptSummary[]>([])
  const [students, setStudents] = useState<UserProfile[]>([])
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [selectedStudentId, setSelectedStudentId] = useState<string>('ALL')
  const [selectedQuizId, setSelectedQuizId] = useState<string>('ALL')
  const [inspectedAttempt, setInspectedAttempt] = useState<QuizAttempt | null>(null)
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null)

  useEffect(() => {
    if (!isConfigured) return
    let active = true

    Promise.all([fetchAttemptSummaries(), fetchStudents(), fetchQuizSummaries()])
      .then(([loadedAttempts, loadedStudents, loadedQuizzes]) => {
        if (!active) return
        setSummaries(loadedAttempts)
        setStudents(loadedStudents)
        setQuizzes(loadedQuizzes)
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat hasil pengerjaan siswa.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured])

  const quizzesList = quizzes.map((q) => ({ id: q.id, title: q.title }))

  const filteredAttempts = summaries.filter((att) => {
    const matchStudent = selectedStudentId === 'ALL' || att.studentId === selectedStudentId
    const matchQuiz = selectedQuizId === 'ALL' || att.quizId === selectedQuizId
    return matchStudent && matchQuiz
  })

  const handleInspect = async (attemptId: string) => {
    setLoadingDetailId(attemptId)
    setErrorMsg(null)
    try {
      const detail = await fetchAttemptDetail(attemptId)
      setInspectedAttempt(detail)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat rincian jawaban siswa.')
    } finally {
      setLoadingDetailId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hasil Pengerjaan Kuis Siswa"
        description="Pantau skor, jumlah percobaan, dan rincian jawaban setiap siswa."
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Filter Siswa & Kuis */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="filter-student" className="block text-xs font-medium text-slate-600">
              Filter Siswa
            </label>
            <select
              id="filter-student"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              <option value="ALL">Semua Siswa</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.gradeLevel ?? 'Kelas X'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-quiz" className="block text-xs font-medium text-slate-600">
              Filter Kuis
            </label>
            <select
              id="filter-quiz"
              value={selectedQuizId}
              onChange={(e) => setSelectedQuizId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              <option value="ALL">Semua Kuis</option>
              {quizzesList.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Panel Rincian Jawaban jika dipilih */}
      {inspectedAttempt && (
        <Card className="border-blue-300 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Rincian Jawaban Siswa
              </p>
              <h2 className="mt-1 text-base font-bold text-slate-900">
                {inspectedAttempt.studentName} — {inspectedAttempt.quizTitle}
              </h2>
              <p className="text-xs text-slate-600">
                Percobaan ke-{inspectedAttempt.attemptNumber} • {inspectedAttempt.submittedAt} •
                Skor {inspectedAttempt.score} ({inspectedAttempt.correctCount}/
                {inspectedAttempt.totalQuestions} benar)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInspectedAttempt(null)}
              aria-label="Tutup rincian jawaban"
              className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {inspectedAttempt.answers.map((ans) => (
              <div
                key={ans.questionId}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600">
                    Soal {ans.questionOrder}
                  </span>
                  {ans.isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Benar
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                      <XCircle className="h-3.5 w-3.5" /> Salah
                    </span>
                  )}
                </div>
                <p className="mt-1 font-medium text-slate-900">{ans.questionText}</p>
                <p className="mt-1.5 text-xs text-slate-700">
                  Jawaban siswa:{' '}
                  <strong>
                    {ans.selectedOption}. {ans.options[ans.selectedOption]}
                  </strong>{' '}
                  • Kunci benar:{' '}
                  <strong>
                    {ans.correctOption}. {ans.options[ans.correctOption]}
                  </strong>
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tabel Hasil Siswa */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-slate-600">
            Memuat hasil pengerjaan kuis siswa...
          </div>
        ) : filteredAttempts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            Belum ada data hasil pengerjaan yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3">Siswa</th>
                  <th className="px-4 py-3">Kuis</th>
                  <th className="px-4 py-3">Percobaan</th>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Benar</th>
                  <th className="px-4 py-3">Skor</th>
                  <th className="px-4 py-3 text-right">Rincian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAttempts.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-semibold text-slate-900">{att.studentName}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800">{att.quizTitle}</p>
                      <p className="text-xs text-slate-500">{att.gradeLevel}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">Ke-{att.attemptNumber}</td>
                    <td className="px-4 py-3.5 text-slate-600">{att.submittedAt}</td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {att.correctCount} / {att.totalQuestions}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={att.score >= 75 ? 'green' : 'amber'}>{att.score}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={loadingDetailId === att.id}
                        onClick={() => void handleInspect(att.id)}
                      >
                        {loadingDetailId === att.id ? 'Memuat...' : 'Lihat Jawaban'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
