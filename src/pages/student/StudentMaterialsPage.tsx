import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, FileText, Video } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import { fetchMaterials } from '../../services/materialsService'
import type { GradeLevel, Material } from '../../types/domain'

const gradeFilters: Array<'Semua' | GradeLevel> = ['Semua', 'Kelas X', 'Kelas XI', 'Kelas XII']

export function StudentMaterialsPage() {
  const { isConfigured } = useAuth()

  const [materials, setMaterials] = useState<Material[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [selectedGrade, setSelectedGrade] = useState<'Semua' | GradeLevel>('Semua')
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!isConfigured) return
    let active = true

    fetchMaterials()
      .then((rows) => {
        if (!active) return
        setMaterials(rows)
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat materi pembelajaran.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured])

  const filteredMaterials = materials.filter((item) => {
    if (!item.isPublished) return false
    const matchesGrade = selectedGrade === 'Semua' || item.gradeLevel === selectedGrade
    const q = query.trim().toLowerCase()
    const matchesQuery =
      !q || item.title.toLowerCase().includes(q) || item.topic.toLowerCase().includes(q)
    return matchesGrade && matchesQuery
  })

  return (
    <div>
      <PageHeader
        title="Materi Pembelajaran"
        description="Pelajari konsep, contoh penyelesaian soal, modul PDF, dan video pembahasan Matematika SMA."
      />

      {/* Filter Kelas & Pencarian */}
      <Card className="mb-6 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {gradeFilters.map((grade) => (
              <button
                key={grade}
                type="button"
                onClick={() => setSelectedGrade(grade)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedGrade === grade
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {grade}
              </button>
            ))}
          </div>

          <input
            type="search"
            placeholder="Cari judul atau topik materi..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Cari materi"
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:w-64"
          />
        </div>
      </Card>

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
          <p className="text-sm text-slate-600">Memuat materi pembelajaran...</p>
        </Card>
      ) : filteredMaterials.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            {materials.length === 0
              ? 'Belum ada materi yang dipublikasikan oleh pengajar.'
              : 'Tidak ada materi yang sesuai dengan filter pencarian.'}
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredMaterials.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="blue">{item.gradeLevel}</Badge>
                  <Badge variant="slate">{item.topic}</Badge>
                </div>

                <h2 className="mt-3 text-base font-bold text-slate-900">{item.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.summary}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-blue-700" />
                    Teks
                  </span>
                  {item.pdfUrl && (
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5 text-blue-700" />
                      PDF
                    </span>
                  )}
                  {item.videoUrl && (
                    <span className="inline-flex items-center gap-1">
                      <Video className="h-3.5 w-3.5 text-blue-700" />
                      Video
                    </span>
                  )}
                </div>

                <Link to={`/siswa/materi/${item.id}`}>
                  <Button variant="primary" size="sm">
                    Buka Materi
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
