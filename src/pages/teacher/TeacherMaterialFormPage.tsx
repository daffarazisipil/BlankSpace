import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import {
  createMaterial,
  fetchMaterialById,
  updateMaterial,
} from '../../services/materialsService'
import type { GradeLevel } from '../../types/domain'

const gradeOptions: GradeLevel[] = ['Kelas X', 'Kelas XI', 'Kelas XII']

export function TeacherMaterialFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEditMode = Boolean(id)
  const navigate = useNavigate()
  const { isConfigured, profile } = useAuth()

  const [isLoadingInitial, setIsLoadingInitial] = useState<boolean>(isConfigured && isEditMode)
  const [notFound, setNotFound] = useState<boolean>(false)

  const [title, setTitle] = useState('')
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>('Kelas X')
  const [topic, setTopic] = useState('')
  const [summary, setSummary] = useState('')
  const [contentText, setContentText] = useState('')
  const [pdfUrl, setPdfUrl] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [isPublished, setIsPublished] = useState(true)

  const [isSaving, setIsSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!isConfigured || !id) return
    let active = true

    fetchMaterialById(id)
      .then((item) => {
        if (!active) return
        if (!item) {
          setNotFound(true)
          setIsLoadingInitial(false)
          return
        }
        setTitle(item.title)
        setGradeLevel(item.gradeLevel)
        setTopic(item.topic)
        setSummary(item.summary)
        setContentText(item.contentText)
        setPdfUrl(item.pdfUrl ?? '')
        setVideoUrl(item.videoUrl ?? '')
        setIsPublished(item.isPublished)
        setIsLoadingInitial(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat data materi.')
        setIsLoadingInitial(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured, id])

  if (isLoadingInitial) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-slate-600">Memuat data materi...</p>
      </Card>
    )
  }

  if (notFound) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-medium text-slate-700">
          Materi yang ingin diedit tidak ditemukan.
        </p>
        <div className="mt-4">
          <Link to="/pengajar/materi">
            <Button variant="outline">Kembali ke Kelola Materi</Button>
          </Link>
        </div>
      </Card>
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (isSaving) return
    setErrorMsg(null)

    if (title.trim().length < 3) {
      setErrorMsg('Judul materi minimal 3 karakter.')
      return
    }
    if (topic.trim().length < 2) {
      setErrorMsg('Topik bahasan minimal 2 karakter.')
      return
    }
    if (contentText.trim().length < 5) {
      setErrorMsg('Isi materi teks minimal 5 karakter.')
      return
    }
    if (pdfUrl.trim() && !pdfUrl.trim().startsWith('https://')) {
      setErrorMsg('Tautan PDF harus diawali dengan https://')
      return
    }
    if (videoUrl.trim() && !videoUrl.trim().startsWith('https://')) {
      setErrorMsg('Tautan video harus diawali dengan https://')
      return
    }

    setIsSaving(true)
    try {
      const payload = {
        title,
        gradeLevel,
        topic,
        summary: summary.trim() || title.trim(),
        contentText,
        pdfUrl: pdfUrl.trim() || null,
        videoUrl: videoUrl.trim() || null,
        isPublished,
      }

      if (id) {
        await updateMaterial(id, payload)
      } else {
        await createMaterial(payload, profile?.id ?? '')
      }
      navigate('/pengajar/materi')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan materi ke database.')
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/pengajar/materi"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Kelola Materi</span>
        </Link>
      </div>

      <PageHeader
        title={isEditMode ? 'Edit Materi Pembelajaran' : 'Tambah Materi Baru'}
        description="Isi penjelasan materi, tautan PDF (opsional), dan tautan video (opsional)."
      />

      <Card className="p-6">
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="mat-title" className="block text-sm font-medium text-slate-700">
                Judul Materi
              </label>
              <input
                id="mat-title"
                type="text"
                required
                disabled={isSaving}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Barisan dan Deret Aritmetika"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>

            <div>
              <label htmlFor="mat-grade" className="block text-sm font-medium text-slate-700">
                Kelas
              </label>
              <select
                id="mat-grade"
                disabled={isSaving}
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value as GradeLevel)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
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
              <label htmlFor="mat-topic" className="block text-sm font-medium text-slate-700">
                Topik Bahasan
              </label>
              <input
                id="mat-topic"
                type="text"
                required
                disabled={isSaving}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Contoh: Aljabar / Kalkulus / Trigonometri"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>

            <div>
              <label htmlFor="mat-summary" className="block text-sm font-medium text-slate-700">
                Ringkasan Singkat
              </label>
              <input
                id="mat-summary"
                type="text"
                disabled={isSaving}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Ringkasan 1 kalimat untuk daftar materi"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="mat-content" className="block text-sm font-medium text-slate-700">
              Isi Materi (Teks)
            </label>
            <textarea
              id="mat-content"
              rows={8}
              required
              disabled={isSaving}
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Tuliskan rumus inti, penjelasan konsep, dan contoh penyelesaian soal..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mat-pdf" className="block text-sm font-medium text-slate-700">
                Tautan Dokumen PDF (Opsional)
              </label>
              <input
                id="mat-pdf"
                type="url"
                disabled={isSaving}
                value={pdfUrl}
                onChange={(e) => setPdfUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>

            <div>
              <label htmlFor="mat-video" className="block text-sm font-medium text-slate-700">
                Tautan Video Pembelajaran (Opsional)
              </label>
              <input
                id="mat-video"
                type="url"
                disabled={isSaving}
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              id="mat-published"
              type="checkbox"
              disabled={isSaving}
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <label htmlFor="mat-published" className="text-sm font-medium text-slate-800">
              Langsung publikasikan ke halaman siswa
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Link to="/pengajar/materi">
              <Button variant="outline" disabled={isSaving}>
                Batal
              </Button>
            </Link>
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving ? 'Menyimpan...' : 'Simpan Materi'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
