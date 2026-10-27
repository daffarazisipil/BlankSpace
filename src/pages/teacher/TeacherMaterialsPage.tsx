import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Pencil, Plus, Trash2, Video } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import {
  deleteMaterial,
  fetchMaterials,
  setMaterialPublished,
} from '../../services/materialsService'
import type { Material } from '../../types/domain'

export function TeacherMaterialsPage() {
  const { isConfigured } = useAuth()

  const [displayedMaterials, setDisplayedMaterials] = useState<Material[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    if (!isConfigured) return
    let active = true

    fetchMaterials()
      .then((rows) => {
        if (!active) return
        setDisplayedMaterials(rows)
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat materi.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured])

  const handleTogglePublish = async (item: Material) => {
    setBusyId(item.id)
    setErrorMsg(null)
    try {
      const updated = await setMaterialPublished(item.id, !item.isPublished)
      setDisplayedMaterials((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengubah status publikasi.')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (materialId: string) => {
    setBusyId(materialId)
    setErrorMsg(null)
    try {
      await deleteMaterial(materialId)
      setDisplayedMaterials((prev) => prev.filter((m) => m.id !== materialId))
      setConfirmDeleteId(null)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus materi.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelola Materi Pembelajaran"
        description="Tambah, sunting, atur status publikasi, atau hapus materi Matematika SMA."
        action={
          <Link to="/pengajar/materi/baru">
            <Button variant="primary">
              <Plus className="h-4 w-4" />
              <span>Tambah Materi</span>
            </Button>
          </Link>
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

      {isLoading ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">Memuat daftar materi dari database...</p>
        </Card>
      ) : displayedMaterials.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            Belum ada materi pembelajaran yang tersimpan.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Klik tombol <strong>Tambah Materi</strong> di kanan atas untuk membuat materi pertama.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3">Judul & Topik</th>
                  <th className="px-4 py-3">Kelas</th>
                  <th className="px-4 py-3">Lampiran</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {displayedMaterials.map((item) => {
                  const isBusy = busyId === item.id
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-500">
                          {item.topic} • Diperbarui {item.updatedAt}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="blue">{item.gradeLevel}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <span>Teks</span>
                          {item.pdfUrl && (
                            <span className="inline-flex items-center gap-1 text-blue-700">
                              <FileText className="h-3.5 w-3.5" /> PDF
                            </span>
                          )}
                          {item.videoUrl && (
                            <span className="inline-flex items-center gap-1 text-blue-700">
                              <Video className="h-3.5 w-3.5" /> Video
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {item.isPublished ? (
                          <Badge variant="green">Dipublikasikan</Badge>
                        ) : (
                          <Badge variant="amber">Draf</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => void handleTogglePublish(item)}
                          >
                            {item.isPublished ? 'Jadikan Draf' : 'Publikasikan'}
                          </Button>

                          <Link to={`/pengajar/materi/${item.id}/edit`}>
                            <Button variant="outline" size="sm" disabled={isBusy}>
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </Button>
                          </Link>

                          {confirmDeleteId === item.id ? (
                            <div className="inline-flex items-center gap-1">
                              <Button
                                variant="danger"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => void handleDelete(item.id)}
                              >
                                {isBusy ? 'Menghapus...' : 'Ya, Hapus'}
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
                              aria-label={`Hapus ${item.title}`}
                              onClick={() => setConfirmDeleteId(item.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
