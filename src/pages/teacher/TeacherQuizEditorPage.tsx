import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../context/authContextStore'
import {
  deleteTeacherQuizQuestion,
  fetchTeacherQuizWithQuestions,
  saveTeacherQuizQuestion,
  updateQuizMeta,
} from '../../services/quizzesService'
import type { GradeLevel, OptionKey, Quiz, QuizQuestionWithKey } from '../../types/domain'

const gradeOptions: GradeLevel[] = ['Kelas X', 'Kelas XI', 'Kelas XII']
const optionKeys: OptionKey[] = ['A', 'B', 'C', 'D']

export function TeacherQuizEditorPage() {
  const { id } = useParams<{ id: string }>()
  const { isConfigured } = useAuth()

  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured && Boolean(id))
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [metaSavedNotice, setMetaSavedNotice] = useState<string | null>(null)
  const [isSavingMeta, setIsSavingMeta] = useState(false)

  const [title, setTitle] = useState('')
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>('Kelas X')
  const [topic, setTopic] = useState('')
  const [description, setDescription] = useState('')
  const [isPublished, setIsPublished] = useState(false)

  const [showQuestionForm, setShowQuestionForm] = useState(false)
  const [editingQuestionId, setEditingQuestionId] = useState<string | undefined>(undefined)
  const [questionText, setQuestionText] = useState('')
  const [options, setOptions] = useState<Record<OptionKey, string>>({
    A: '',
    B: '',
    C: '',
    D: '',
  })
  const [correctOption, setCorrectOption] = useState<OptionKey>('A')
  const [explanation, setExplanation] = useState('')
  const [isSavingQuestion, setIsSavingQuestion] = useState(false)
  const [busyQuestionId, setBusyQuestionId] = useState<string | null>(null)

  useEffect(() => {
    if (!isConfigured || !id) return
    let active = true

    fetchTeacherQuizWithQuestions(id)
      .then((loaded) => {
        if (!active) return
        if (loaded) {
          setQuiz(loaded)
          setTitle(loaded.title)
          setGradeLevel(loaded.gradeLevel)
          setTopic(loaded.topic)
          setDescription(loaded.description)
          setIsPublished(loaded.isPublished)
        }
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat detail kuis.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured, id])

  if (isLoading) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-slate-600">Memuat data kuis dan bank soal...</p>
      </Card>
    )
  }

  if (!quiz) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-medium text-slate-700">Kuis tidak ditemukan.</p>
        <div className="mt-4">
          <Link to="/pengajar/kuis">
            <Button variant="outline">Kembali ke Kelola Kuis</Button>
          </Link>
        </div>
      </Card>
    )
  }

  const handleSaveMeta = async (e: FormEvent) => {
    e.preventDefault()
    if (isSavingMeta) return
    setErrorMsg(null)
    setMetaSavedNotice(null)

    if (isPublished && quiz.questions.length === 0) {
      setErrorMsg(
        'Tambahkan minimal 1 butir soal terlebih dahulu sebelum memublikasikan kuis ke siswa.',
      )
      return
    }

    setIsSavingMeta(true)
    try {
      await updateQuizMeta(quiz.id, {
        title,
        gradeLevel,
        topic,
        description,
        isPublished,
      })
      setQuiz((prev) =>
        prev
          ? {
              ...prev,
              title: title.trim(),
              gradeLevel,
              topic: topic.trim(),
              description: description.trim(),
              isPublished,
            }
          : prev,
      )
      setMetaSavedNotice('Pengaturan kuis berhasil disimpan ke database.')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan kuis.')
    } finally {
      setIsSavingMeta(false)
    }
  }

  const openNewQuestionForm = () => {
    setEditingQuestionId(undefined)
    setQuestionText('')
    setOptions({ A: '', B: '', C: '', D: '' })
    setCorrectOption('A')
    setExplanation('')
    setErrorMsg(null)
    setShowQuestionForm(true)
  }

  const openEditQuestionForm = (q: QuizQuestionWithKey) => {
    setEditingQuestionId(q.id)
    setQuestionText(q.questionText)
    setOptions({ ...q.options })
    setCorrectOption(q.correctOption)
    setExplanation(q.explanation)
    setErrorMsg(null)
    setShowQuestionForm(true)
  }

  const handleSaveQuestion = async (e: FormEvent) => {
    e.preventDefault()
    if (isSavingQuestion) return
    setErrorMsg(null)

    if (
      questionText.trim().length < 3 ||
      !options.A.trim() ||
      !options.B.trim() ||
      !options.C.trim() ||
      !options.D.trim() ||
      !explanation.trim()
    ) {
      setErrorMsg('Pertanyaan, seluruh pilihan A–D, dan pembahasan wajib diisi lengkap.')
      return
    }

    setIsSavingQuestion(true)
    try {
      const saved = await saveTeacherQuizQuestion({
        id: editingQuestionId,
        quizId: quiz.id,
        questionText,
        options,
        correctOption,
        explanation,
      })

      setQuiz((prev) => {
        if (!prev) return prev
        const exists = prev.questions.some((q) => q.id === saved.id)
        const nextQuestions = exists
          ? prev.questions.map((q) => (q.id === saved.id ? saved : q))
          : [...prev.questions, saved]
        return { ...prev, questions: nextQuestions }
      })
      setShowQuestionForm(false)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan butir soal.')
    } finally {
      setIsSavingQuestion(false)
    }
  }

  const handleDeleteQuestion = async (questionId: string) => {
    setErrorMsg(null)

    setBusyQuestionId(questionId)
    try {
      await deleteTeacherQuizQuestion(quiz.id, questionId)
      setQuiz((prev) => {
        if (!prev) return prev
        const remaining = prev.questions
          .filter((q) => q.id !== questionId)
          .map((q, idx) => ({ ...q, order: idx + 1 }))
        return { ...prev, questions: remaining }
      })
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus butir soal.')
    } finally {
      setBusyQuestionId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/pengajar/kuis"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Kuis</span>
        </Link>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Informasi Kuis */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold text-slate-900">Pengaturan Kuis</h1>
          {quiz.isPublished ? (
            <Badge variant="green">Dipublikasikan</Badge>
          ) : (
            <Badge variant="amber">Draf</Badge>
          )}
        </div>

        {metaSavedNotice && (
          <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
            {metaSavedNotice}
          </div>
        )}

        <form onSubmit={(e) => void handleSaveMeta(e)} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="edit-quiz-title" className="block text-xs font-medium text-slate-700">
                Judul Kuis
              </label>
              <input
                id="edit-quiz-title"
                type="text"
                required
                disabled={isSavingMeta}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>

            <div>
              <label htmlFor="edit-quiz-grade" className="block text-xs font-medium text-slate-700">
                Kelas
              </label>
              <select
                id="edit-quiz-grade"
                disabled={isSavingMeta}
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
              <label htmlFor="edit-quiz-topic" className="block text-xs font-medium text-slate-700">
                Topik
              </label>
              <input
                id="edit-quiz-topic"
                type="text"
                required
                disabled={isSavingMeta}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>

            <div>
              <label htmlFor="edit-quiz-desc" className="block text-xs font-medium text-slate-700">
                Deskripsi / Petunjuk
              </label>
              <input
                id="edit-quiz-desc"
                type="text"
                disabled={isSavingMeta}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                disabled={isSavingMeta}
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>Tampilkan kuis di halaman siswa</span>
            </label>

            <Button type="submit" variant="primary" size="sm" disabled={isSavingMeta}>
              {isSavingMeta ? 'Menyimpan...' : 'Simpan Pengaturan Kuis'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Daftar & Editor Soal Pilihan Ganda */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Butir Soal Pilihan Ganda ({quiz.questions.length} Soal)
          </h2>
          <p className="text-xs text-slate-600">
            Kunci jawaban disimpan terpisah di tabel rahasia server dan baru dikirim ke siswa
            setelah pengumpulan dinilai.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openNewQuestionForm}>
          <Plus className="h-4 w-4" />
          <span>Tambah Soal</span>
        </Button>
      </div>

      {showQuestionForm && (
        <Card className="border-blue-200 p-6">
          <h3 className="text-base font-bold text-slate-900">
            {editingQuestionId ? 'Edit Soal Pilihan Ganda' : 'Tambah Soal Pilihan Ganda Baru'}
          </h3>

          <form onSubmit={(e) => void handleSaveQuestion(e)} className="mt-4 space-y-4">
            <div>
              <label htmlFor="q-text" className="block text-xs font-medium text-slate-700">
                Pertanyaan Soal
              </label>
              <textarea
                id="q-text"
                rows={3}
                required
                disabled={isSavingQuestion}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Tuliskan soal Matematika di sini..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {optionKeys.map((key) => (
                <div key={key}>
                  <label
                    htmlFor={`opt-${key}`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Pilihan {key}
                  </label>
                  <input
                    id={`opt-${key}`}
                    type="text"
                    required
                    disabled={isSavingQuestion}
                    value={options[key]}
                    onChange={(e) =>
                      setOptions((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    placeholder={`Isi pilihan jawaban ${key}`}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                  />
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="q-correct" className="block text-xs font-medium text-slate-700">
                  Kunci Jawaban Benar
                </label>
                <select
                  id="q-correct"
                  disabled={isSavingQuestion}
                  value={correctOption}
                  onChange={(e) => setCorrectOption(e.target.value as OptionKey)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-blue-900 focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                >
                  {optionKeys.map((key) => (
                    <option key={key} value={key}>
                      Pilihan {key}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="q-explanation"
                  className="block text-xs font-medium text-slate-700"
                >
                  Pembahasan Penyelesaian
                </label>
                <textarea
                  id="q-explanation"
                  rows={2}
                  required
                  disabled={isSavingQuestion}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Tuliskan langkah penyelesaian singkat yang mudah dipahami siswa..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={isSavingQuestion}
                onClick={() => setShowQuestionForm(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={isSavingQuestion}>
                {isSavingQuestion ? 'Menyimpan Soal...' : 'Simpan Soal'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {quiz.questions.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">
            Belum ada soal pada kuis ini. Klik tombol <strong>Tambah Soal</strong> di atas.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {quiz.questions.map((q) => {
            const isBusy = busyQuestionId === q.id
            return (
              <Card key={q.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                      Soal {q.order}
                    </span>
                    <p className="mt-1 text-sm font-medium text-slate-900">{q.questionText}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => openEditQuestionForm(q)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={isBusy}
                      aria-label={`Hapus soal ${q.order}`}
                      onClick={() => void handleDeleteQuestion(q.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {optionKeys.map((key) => {
                    const isKey = q.correctOption === key
                    return (
                      <div
                        key={key}
                        className={`rounded-lg border px-3 py-2 text-xs ${
                          isKey
                            ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="font-bold">{key}.</span> {q.options[key]}{' '}
                        {isKey && <span className="ml-1 text-emerald-700">(Kunci Benar)</span>}
                      </div>
                    )
                  })}
                </div>

                <div className="mt-3 rounded-lg bg-blue-50/70 px-3.5 py-2.5 text-xs text-slate-700">
                  <span className="font-semibold text-blue-900">Pembahasan: </span>
                  {q.explanation}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
