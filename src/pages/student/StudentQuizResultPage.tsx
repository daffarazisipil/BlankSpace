import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../context/authContextStore'
import { fetchAttemptDetail } from '../../services/quizzesService'
import type { OptionKey, QuizAttempt } from '../../types/domain'

const optionKeys: OptionKey[] = ['A', 'B', 'C', 'D']

export function StudentQuizResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>()
  const { isConfigured } = useAuth()

  const [attempt, setAttempt] = useState<QuizAttempt | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured && Boolean(attemptId))
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!isConfigured || !attemptId) return
    let active = true

    fetchAttemptDetail(attemptId)
      .then((loaded) => {
        if (!active) return
        setAttempt(loaded)
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat hasil pengerjaan kuis.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured, attemptId])

  if (isLoading) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-slate-600">Memuat skor dan pembahasan soal...</p>
      </Card>
    )
  }

  if (errorMsg) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-medium text-red-700">{errorMsg}</p>
        <div className="mt-4 flex justify-center gap-3">
          <Link to="/siswa/nilai">
            <Button variant="primary">Lihat Riwayat Nilai</Button>
          </Link>
        </div>
      </Card>
    )
  }

  if (!attempt) {
    return (
      <Card className="p-8 text-center">
        <h1 className="text-lg font-bold text-slate-900">Hasil Kuis Tidak Ditemukan</h1>
        <p className="mt-1 text-sm text-slate-600">
          Data hasil pengerjaan tidak ditemukan atau bukan milik akun siswa yang sedang aktif.
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <Link to="/siswa/nilai">
            <Button variant="primary">Lihat Riwayat Nilai</Button>
          </Link>
          <Link to="/siswa/kuis">
            <Button variant="outline">Daftar Kuis</Button>
          </Link>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Ringkasan Skor */}
      <Card className="border-blue-900 bg-blue-950 p-6 text-white sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
              Hasil Pengerjaan Kuis • Percobaan ke-{attempt.attemptNumber}
            </p>
            <h1 className="mt-1 text-xl font-bold sm:text-2xl">{attempt.quizTitle}</h1>
            <p className="mt-1 text-xs text-blue-200">
              Dikumpulkan pada {attempt.submittedAt} • Jawaban benar: {attempt.correctCount} dari{' '}
              {attempt.totalQuestions} soal
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-xl bg-blue-900/80 px-5 py-4">
            <div>
              <p className="text-xs text-blue-200">Skor Akhir</p>
              <p className="text-3xl font-extrabold text-white">{attempt.score}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-blue-900 pt-5">
          <Link to={`/siswa/kuis/${attempt.quizId}/kerjakan`}>
            <Button variant="secondary" size="sm">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulangi Kuis Ini</span>
            </Button>
          </Link>
          <Link to="/siswa/nilai">
            <Button
              variant="ghost"
              size="sm"
              className="border border-blue-800 text-blue-100 hover:bg-blue-900 hover:text-white"
            >
              Semua Riwayat Nilai
            </Button>
          </Link>
        </div>
      </Card>

      {/* Pembahasan Tiap Soal */}
      <div>
        <h2 className="mb-3 text-base font-bold text-slate-900">Pembahasan Soal</h2>
        <div className="space-y-4">
          {attempt.answers.map((ans) => (
            <Card key={ans.questionId} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Soal {ans.questionOrder}
                </span>
                {ans.isCorrect ? (
                  <Badge variant="green" className="gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Jawaban Benar</span>
                  </Badge>
                ) : (
                  <Badge variant="red" className="gap-1">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Kurang Tepat</span>
                  </Badge>
                )}
              </div>

              <p className="mt-2 text-sm font-medium text-slate-900 sm:text-base">
                {ans.questionText}
              </p>

              <div className="mt-4 space-y-2">
                {optionKeys.map((key) => {
                  const isCorrectOption = ans.correctOption === key
                  const isSelectedOption = ans.selectedOption === key

                  let boxStyle = 'border-slate-200 bg-white text-slate-700'
                  if (isCorrectOption) {
                    boxStyle = 'border-emerald-300 bg-emerald-50 text-emerald-950 font-medium'
                  } else if (isSelectedOption && !ans.isCorrect) {
                    boxStyle = 'border-red-300 bg-red-50 text-red-950'
                  }

                  return (
                    <div
                      key={key}
                      className={`flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm ${boxStyle}`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="font-bold">{key}.</span>
                        <span>{ans.options[key]}</span>
                      </div>
                      <div className="shrink-0 text-xs font-semibold">
                        {isCorrectOption && <span>Kunci Benar</span>}
                        {!isCorrectOption && isSelectedOption && <span>Pilihan Anda</span>}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-800">
                  Pembahasan
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-800">{ans.explanation}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
