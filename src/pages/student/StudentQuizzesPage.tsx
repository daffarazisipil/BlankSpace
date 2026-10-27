import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ClipboardCheck, RotateCcw } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import {
  fetchAttemptSummaries,
  fetchQuizSummaries,
  type AttemptSummary,
  type QuizSummary,
} from '../../services/quizzesService'

export function StudentQuizzesPage() {
  const { isConfigured } = useAuth()

  const [quizzes, setQuizzes] = useState<QuizSummary[]>([])
  const [myAttempts, setMyAttempts] = useState<AttemptSummary[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!isConfigured) return
    let active = true

    Promise.all([fetchQuizSummaries(), fetchAttemptSummaries()])
      .then(([loadedQuizzes, loadedAttempts]) => {
        if (!active) return
        setQuizzes(loadedQuizzes)
        setMyAttempts(loadedAttempts)
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat daftar kuis.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured])

  const publishedQuizzes = quizzes.filter((q) => q.isPublished)

  return (
    <div>
      <PageHeader
        title="Daftar Kuis"
        description="Kerjakan soal pilihan ganda tanpa batas waktu. Anda dapat mengulang kuis untuk memperdalam pemahaman."
      />

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {isLoading ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">Memuat daftar kuis...</p>
        </Card>
      ) : publishedQuizzes.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">Belum ada kuis yang dipublikasikan oleh pengajar.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {publishedQuizzes.map((quiz) => {
            const studentQuizAttempts = myAttempts.filter((a) => a.quizId === quiz.id)
            const latestAttempt = studentQuizAttempts[0]

            return (
              <Card key={quiz.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="blue">{quiz.gradeLevel}</Badge>
                    <Badge variant="slate">{quiz.topic}</Badge>
                  </div>

                  <h2 className="mt-3 text-base font-bold text-slate-900">{quiz.title}</h2>
                  <p className="mt-1.5 text-sm text-slate-600">{quiz.description}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>{quiz.questionCount} soal pilihan ganda</span>
                    <span>•</span>
                    <span>Tanpa stopwatch / batas waktu</span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  {latestAttempt ? (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        {studentQuizAttempts.length}x dikerjakan • Skor terakhir{' '}
                        <strong>{latestAttempt.score}</strong>
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">Belum pernah dikerjakan</span>
                  )}

                  {quiz.questionCount > 0 ? (
                    <Link to={`/siswa/kuis/${quiz.id}/kerjakan`}>
                      <Button variant="primary" size="sm">
                        {latestAttempt ? (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Ulangi Kuis</span>
                          </>
                        ) : (
                          <>
                            <ClipboardCheck className="h-3.5 w-3.5" />
                            <span>Kerjakan Kuis</span>
                          </>
                        )}
                      </Button>
                    </Link>
                  ) : (
                    <Button variant="outline" size="sm" disabled>
                      Soal Belum Tersedia
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
