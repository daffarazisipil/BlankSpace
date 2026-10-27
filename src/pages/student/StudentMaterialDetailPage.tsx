import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, FileText, Video } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../context/authContextStore'
import { fetchMaterialById } from '../../services/materialsService'
import type { Material } from '../../types/domain'

export function StudentMaterialDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { isConfigured } = useAuth()

  const [material, setMaterial] = useState<Material | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured && Boolean(id))
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!isConfigured || !id) {
      return
    }
    let active = true

    fetchMaterialById(id)
      .then((item) => {
        if (!active) return
        setMaterial(item && item.isPublished ? item : null)
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat detail materi.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured, id])

  if (isLoading) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-slate-600">Memuat isi materi...</p>
      </Card>
    )
  }

  if (errorMsg) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-medium text-red-700">{errorMsg}</p>
        <div className="mt-4">
          <Link to="/siswa/materi">
            <Button variant="outline">Kembali ke Daftar Materi</Button>
          </Link>
        </div>
      </Card>
    )
  }

  if (!material) {
    return (
      <Card className="p-8 text-center">
        <h1 className="text-lg font-bold text-slate-900">Materi Tidak Tersedia</h1>
        <p className="mt-1 text-sm text-slate-600">
          Materi tidak ditemukan atau belum dipublikasikan oleh pengajar.
        </p>
        <div className="mt-4">
          <Link to="/siswa/materi">
            <Button variant="outline">Kembali ke Daftar Materi</Button>
          </Link>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/siswa/materi"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Materi</span>
        </Link>
      </div>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="blue">{material.gradeLevel}</Badge>
          <Badge variant="slate">{material.topic}</Badge>
          <span className="text-xs text-slate-500">Diperbarui {material.updatedAt}</span>
        </div>

        <h1 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">{material.title}</h1>
        <p className="mt-2 text-sm text-slate-600">{material.summary}</p>

        {/* Tautan PDF & Video jika tersedia */}
        {(material.pdfUrl || material.videoUrl) && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {material.pdfUrl && (
              <a
                href={material.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-blue-950 transition-colors hover:bg-blue-100/70"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 shrink-0 text-blue-700" />
                  <div>
                    <p className="text-sm font-semibold">Modul Materi (PDF)</p>
                    <p className="text-xs text-blue-800">Buka atau unduh dokumen PDF</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-blue-700" />
              </a>
            )}

            {material.videoUrl && (
              <a
                href={material.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 transition-colors hover:bg-slate-100"
              >
                <div className="flex items-center gap-3">
                  <Video className="h-5 w-5 shrink-0 text-blue-700" />
                  <div>
                    <p className="text-sm font-semibold">Video Pembahasan</p>
                    <p className="text-xs text-slate-600">Tonton penjelasan melalui tautan video</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-slate-500" />
              </a>
            )}
          </div>
        )}

        {/* Isi Teks Materi */}
        <div className="mt-6 border-t border-slate-200 pt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Ringkasan & Penjelasan Materi
          </h2>
          <div className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 p-5 text-sm leading-relaxed text-slate-800">
            {material.contentText}
          </div>
        </div>
      </Card>
    </div>
  )
}
