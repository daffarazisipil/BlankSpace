import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Settings2, Trash2 } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import {
  createQuizMeta,
  deleteQuiz,
  fetchAttemptSummaries,
  fetchQuizSummaries,
  setQuizPublished,
  type AttemptSummary,
  type QuizSummary,
} from '../../services/quizzesService'
import type { GradeLevel } from '../../types/domain'

const gradeOptions: GradeLevel[] = ['Kelas X', 'Kelas XI', 'Kelas XII']

export function TeacherQuizzesPage() {
  const navigate = useNavigate()
  const { isConfigured, profile } = useAuth()

  const [displayedQuizzes, setDisplayedQuizzes] = useState<QuizSummary[]>([])
  const [attempts, setAttempts] = useState<AttemptSummary[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [title, setTitle] = useState('')
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>('Kelas X')
  const [topic, setTopic] = useState('')
  const [description, setDescription] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    if (!isConfigured) return
    let active = true

    Promise.all([fetchQuizSummaries(), fetchAttemptSummaries()])
      .then(([loadedQuizzes, loadedAttempts]) => {
        if (!active) return
        setDisplayedQuizzes(loadedQuizzes)
        setAttempts(loadedAttempts)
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

  const getAttemptCountForQuiz = (quizId: string): number =>
    attempts.filter((a) => a.quizId === quizId).length

  const handleCreateQuiz = async (e: FormEvent) => {
    e.preventDefault()
    if (isCreating) return
    setErrorMsg(null)

    if (title.trim().length < 3 || topic.trim().length < 2) {
      setErrorMsg('Judul kuis (min. 3 karakter) dan topik (min. 2 karakter) wajib diisi.')
      return
    }

    const finalDescription =
      description.trim() || 'Kerjakan soal pilihan ganda berikut tanpa batas waktu.'

    setIsCreating(true)
    try {
      const created = await createQuizMeta(
        {
          title,
          gradeLevel,
          topic,
          description: finalDescription,
          isPublished: false,
        },
        profile?.id ?? '',
      )
      setShowCreateForm(false)
      navigate(`/pengajar/kuis/${created.id}`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat kuis baru.')
      setIsCreating(false)
    }
  }

  const handleTogglePublish = async (quiz: QuizSummary) => {
    setErrorMsg(null)

    if (!quiz.isPublished && quiz.questionCount === 0) {
      setErrorMsg(
        `Kuis "${quiz.title}" belum memiliki soal. Tambahkan minimal 1 soal sebelum memublikasikan ke siswa.`,
      )
      return
    }

    setBusyId(quiz.id)
    try {
      const nextPublished = !quiz.isPublished
      await setQuizPublished(quiz.id, nextPublished)
      setDisplayedQuizzes((prev) =>
        prev.map((q) => (q.id === quiz.id ? { ...q, isPublished: nextPublished } : q)),
      )
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengubah status publikasi kuis.')
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteQuiz = async (quizId: string) => {
    setBusyId(quizId)
    setErrorMsg(null)
    try {
      await deleteQuiz(quizId)
      setDisplayedQuizzes((prev) => prev.filter((q) => q.id !== quizId))
      setConfirmDeleteId(null)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus kuis.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelola Kuis dan Soal"
        description="Buat kuis pilihan ganda tanpa batas waktu, atur kunci jawaban benar, serta tulis pembahasan tiap soal."
        action={
          <Button variant="primary" onClick={() => setShowCreateForm((prev) => !prev)}>
            <Plus className="h-4 w-4" />
            <span>Buat Kuis Baru</span>
          </Button>
        }
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {showCreateForm && (
        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">Buat Kuis Baru</h2>
          <p className="mt-1 text-xs text-slate-600">
            Setelah kuis dibuat, Anda akan diarahkan ke halaman pengelolaan butir soal, kunci
            jawaban, dan pembahasan.
          </p>

          <form onSubmit={(e) => void handleCreateQuiz(e)} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="quiz-title" className="block text-xs font-medium text-slate-700">
                  Judul Kuis
                </label>
                <input
                  id="quiz-title"
                  type="text"
                  required
                  disabled={isCreating}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Latihan Trigonometri Sudut Istimewa"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                />
              </div>

              <div>
                <label htmlFor="quiz-grade" className="block text-xs font-medium text-slate-700">
                  Kelas
                </label>
                <select
                  id="quiz-grade"
                  disabled={isCreating}
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value as GradeLevel)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                >
                  {gradeOptions.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="quiz-topic" className="block text-xs font-medium text-slate-700">
                  Topik Matematika
                </label>
                <input
                  id="quiz-topic"
                  type="text"
                  required
                  disabled={isCreating}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Contoh: Trigonometri"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                />
              </div>

              <div>
                <label htmlFor="quiz-desc" className="block text-xs font-medium text-slate-700">
                  Petunjuk Singkat
                </label>
                <input
                  id="quiz-desc"
                  type="text"
                  disabled={isCreating}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Petunjuk pengerjaan untuk siswa"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={isCreating}
                onClick={() => setShowCreateForm(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={isCreating}>
                {isCreating ? 'Membuat Kuis...' : 'Lanjut Kelola Soal'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">Memuat daftar kuis dari database...</p>
        </Card>
      ) : displayedQuizzes.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-medium text-slate-700">Belum ada kuis yang dibuat.</p>
          <p className="mt-1 text-xs text-slate-500">
            Klik tombol <strong>Buat Kuis Baru</strong> di kanan atas untuk menyusun soal latihan.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {displayedQuizzes.map((quiz) => {
            const attemptCount = getAttemptCountForQuiz(quiz.id)
            const isBusy = busyId === quiz.id

            return (
              <Card key={quiz.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="blue">{quiz.gradeLevel}</Badge>
                      <Badge variant="slate">{quiz.topic}</Badge>
                    </div>
                    {quiz.isPublished ? (
                      <Badge variant="green">Dipublikasikan</Badge>
                    ) : (
                      <Badge variant="amber">Draf</Badge>
                    )}
                  </div>

                  <h2 className="mt-3 text-base font-bold text-slate-900">{quiz.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{quiz.description}</p>

                  <p className="mt-3 text-xs text-slate-500">
                    {quiz.questionCount} soal • {attemptCount} percobaan siswa • Diperbarui{' '}
                    {quiz.updatedAt}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => void handleTogglePublish(quiz)}
                    >
                      {quiz.isPublished ? 'Tarik ke Draf' : 'Publikasikan'}
                    </Button>

                    {isConfigured &&
                      (confirmDeleteId === quiz.id ? (
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => void handleDeleteQuiz(quiz.id)}
                          >
                            Ya, Hapus
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Batal
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={isBusy}
                          aria-label={`Hapus ${quiz.title}`}
                          onClick={() => setConfirmDeleteId(quiz.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      ))}
                  </div>

                  <Link to={`/pengajar/kuis/${quiz.id}`}>
                    <Button variant="primary" size="sm" disabled={isBusy}>
                      <Settings2 className="h-3.5 w-3.5" />
                      <span>Kelola Soal & Kunci</span>
                    </Button>
                  </Link>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
