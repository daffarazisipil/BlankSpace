import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  FileCheck2,
  Plus,
  Users,
} from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import { fetchMaterials } from '../../services/materialsService'
import {
  fetchAttemptSummaries,
  fetchQuizSummaries,
  type AttemptSummary,
  type QuizSummary,
} from '../../services/quizzesService'
import { fetchStudents } from '../../services/studentsService'
import type { Material, UserProfile } from '../../types/domain'

export function TeacherDashboardPage() {
  const { isConfigured, profile } = useAuth()

  const [students, setStudents] = useState<UserProfile[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([])
  const [attempts, setAttempts] = useState<AttemptSummary[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured)

  useEffect(() => {
    if (!isConfigured) return
    let active = true

    Promise.all([
      fetchStudents(),
      fetchMaterials(),
      fetchQuizSummaries(),
      fetchAttemptSummaries(),
    ])
      .then(([loadedStudents, loadedMaterials, loadedQuizzes, loadedAttempts]) => {
        if (!active) return
        setStudents(loadedStudents)
        setMaterials(loadedMaterials)
        setQuizzes(loadedQuizzes)
        setAttempts(loadedAttempts)
        setIsLoading(false)
      })
      .catch(() => {
        if (!active) return
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured])

  const teacherName = profile?.fullName ?? 'Pengajar'
  const totalQuizzes = quizzes.length
  const publishedQuizzesCount = quizzes.filter((q) => q.isPublished).length
  const totalAttemptsCount = attempts.length

  const activeStudentsCount = students.filter((s) => s.isActive).length
  const publishedMaterialsCount = materials.filter((m) => m.isPublished).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Pengajar"
        description={`Selamat datang, ${teacherName}. Kelola materi, kuis, hasil pengerjaan, dan absensi siswa Matematika SMA.`}
      />

      {/* Ringkasan Angka Utama */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">Jumlah Siswa</p>
            <Users className="h-5 w-5 text-blue-700" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {isLoading ? '...' : students.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isLoading ? 'Memuat data...' : `${activeStudentsCount} siswa aktif terdaftar`}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">Materi Pembelajaran</p>
            <BookOpen className="h-5 w-5 text-blue-700" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {isLoading ? '...' : materials.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isLoading
              ? 'Memuat data...'
              : `${publishedMaterialsCount} dipublikasikan • ${materials.length - publishedMaterialsCount} draf`}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">Kuis & Latihan</p>
            <ClipboardCheck className="h-5 w-5 text-blue-700" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {isLoading ? '...' : totalQuizzes}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isLoading
              ? 'Memuat data...'
              : `${publishedQuizzesCount} aktif • ${totalAttemptsCount} total percobaan siswa`}
          </p>
        </Card>
      </div>

      {/* Akses Cepat Pengelolaan */}
      <Card className="p-5">
        <h2 className="text-base font-semibold text-slate-900">Akses Cepat Pengelolaan</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/pengajar/materi/baru"
            className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <Plus className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Tambah Materi</p>
                <p className="text-xs text-slate-500">Teks, PDF, atau Video</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>

          <Link
            to="/pengajar/kuis"
            className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <ClipboardCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Kelola Kuis</p>
                <p className="text-xs text-slate-500">Soal & pembahasan</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>

          <Link
            to="/pengajar/hasil"
            className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <FileCheck2 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Hasil Siswa</p>
                <p className="text-xs text-slate-500">Pantau nilai kuis</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>

          <Link
            to="/pengajar/absensi"
            className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <CalendarCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Catat Absensi</p>
                <p className="text-xs text-slate-500">Hadir, Izin, Alpa</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>
        </div>
      </Card>

      {/* Daftar Siswa */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Daftar Siswa</h2>
            <p className="text-xs text-slate-500">Ringkasan akun siswa bimbel Matematika SMA</p>
          </div>
          <Link to="/pengajar/siswa">
            <Button variant="secondary" size="sm">
              Kelola Siswa
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-sm text-slate-600">Memuat daftar siswa...</div>
        ) : students.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-600">
            Belum ada akun siswa terdaftar. Buka menu <strong>Kelola Siswa</strong> untuk menambah
            siswa.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <th className="px-5 py-3">Nama Siswa</th>
                  <th className="px-5 py-3">Kelas</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-medium text-slate-900">{student.fullName}</td>
                    <td className="px-5 py-3">
                      <Badge variant="blue">{student.gradeLevel ?? 'Kelas X'}</Badge>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{student.email}</td>
                    <td className="px-5 py-3">
                      {student.isActive ? (
                        <Badge variant="green">Aktif</Badge>
                      ) : (
                        <Badge variant="slate">Nonaktif</Badge>
                      )}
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
