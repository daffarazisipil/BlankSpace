import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, BookOpen, CalendarCheck, ClipboardCheck } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../context/authContextStore'
import { fetchAttendanceRecords } from '../../services/attendanceService'
import { fetchMaterials } from '../../services/materialsService'
import {
  fetchAttemptSummaries,
  fetchQuizSummaries,
  type AttemptSummary,
  type QuizSummary,
} from '../../services/quizzesService'
import type { AttendanceRecord, Material } from '../../types/domain'

export function StudentDashboardPage() {
  const { profile } = useAuth()

  const [materials, setMaterials] = useState<Material[]>([])
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([])
  const [attempts, setAttempts] = useState<AttemptSummary[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    Promise.all([
      fetchMaterials(),
      fetchQuizSummaries(),
      fetchAttemptSummaries(),
      fetchAttendanceRecords(),
    ])
      .then(([loadedMaterials, loadedQuizzes, loadedAttempts, loadedAttendance]) => {
        if (!active) return
        setMaterials(loadedMaterials)
        setQuizzes(loadedQuizzes)
        setAttempts(loadedAttempts)
        setAttendanceRecords(loadedAttendance)
        setIsLoading(false)
      })
      .catch(() => {
        if (!active) return
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const studentName = profile?.fullName ?? 'Siswa'
  const studentGrade = profile?.gradeLevel ?? 'Siswa SMA'

  const publishedMaterials = materials.filter((m) => m.isPublished).slice(0, 3)
  const publishedQuizzes = quizzes
    .filter((q) => q.isPublished && q.questionCount > 0)
    .slice(0, 3)
  const latestAttempts = attempts.slice(0, 3)

  const hadirCount = attendanceRecords.filter((r) => r.status === 'hadir').length
  const izinCount = attendanceRecords.filter((r) => r.status === 'izin').length
  const alpaCount = attendanceRecords.filter((r) => r.status === 'alpa').length

  return (
    <div className="space-y-6">
      {/* Sapaan Siswa */}
      <Card className="border-blue-900 bg-blue-950 p-6 text-white">
        <p className="text-xs font-medium uppercase tracking-wider text-blue-200">
          Selamat belajar
        </p>
        <h1 className="mt-1 text-xl font-bold sm:text-2xl">Halo, {studentName}</h1>
        <p className="mt-1 text-sm text-blue-100">
          {studentGrade} • Pelajari materi terbaru dan kerjakan kuis latihan kapan saja tanpa batas
          waktu.
        </p>
      </Card>

      {/* Ringkasan Kehadiran & Hasil Kuis Terbaru */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Ringkasan Kehadiran */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-blue-700" />
              <h2 className="text-base font-semibold text-slate-900">Ringkasan Kehadiran</h2>
            </div>
            <Link
              to="/siswa/kehadiran"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              <span>Selengkapnya</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="text-2xl font-bold text-emerald-700">
                {isLoading ? '...' : hadirCount}
              </p>
              <p className="mt-0.5 text-xs font-medium text-emerald-800">Hadir</p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
              <p className="text-2xl font-bold text-amber-800">
                {isLoading ? '...' : izinCount}
              </p>
              <p className="mt-0.5 text-xs font-medium text-amber-900">Izin</p>
            </div>
            <div className="rounded-lg border border-red-200 bg-red-50/70 p-3">
              <p className="text-2xl font-bold text-red-700">{isLoading ? '...' : alpaCount}</p>
              <p className="mt-0.5 text-xs font-medium text-red-800">Alpa</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Total pertemuan tercatat: {isLoading ? '...' : attendanceRecords.length} pertemuan.
          </p>
        </Card>

        {/* Ringkasan Hasil Kuis Terbaru */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-700" />
              <h2 className="text-base font-semibold text-slate-900">Hasil Kuis Terbaru</h2>
            </div>
            <Link
              to="/siswa/nilai"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              <span>Riwayat Nilai</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <p className="mt-4 text-xs text-slate-500">Memuat hasil kuis terbaru...</p>
          ) : latestAttempts.length === 0 ? (
            <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              Belum ada kuis yang dikerjakan. Mulai dari daftar kuis di bawah.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {latestAttempts.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-sm font-medium text-slate-900">{att.quizTitle}</p>
                    <p className="text-xs text-slate-500">
                      Percobaan ke-{att.attemptNumber} • {att.submittedAt}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <Badge variant={att.score >= 75 ? 'green' : 'amber'}>Skor {att.score}</Badge>
                    <Link
                      to={`/siswa/kuis/hasil/${att.id}`}
                      className="text-xs font-medium text-blue-700 hover:underline"
                    >
                      Bahas
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Materi Terbaru & Kuis Tersedia */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Materi Terbaru */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-700" />
              <h2 className="text-base font-semibold text-slate-900">Materi Terbaru</h2>
            </div>
            <Link
              to="/siswa/materi"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              <span>Semua Materi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <p className="mt-4 text-xs text-slate-500">Memuat materi terbaru...</p>
          ) : publishedMaterials.length === 0 ? (
            <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              Belum ada materi yang dipublikasikan oleh pengajar.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {publishedMaterials.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="blue">{item.gradeLevel}</Badge>
                      <span className="text-xs text-slate-500">{item.topic}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900">{item.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">{item.summary}</p>
                  </div>
                  <Link to={`/siswa/materi/${item.id}`} className="shrink-0">
                    <Button variant="secondary" size="sm">
                      Buka
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Kuis yang Tersedia */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-blue-700" />
              <h2 className="text-base font-semibold text-slate-900">Kuis yang Tersedia</h2>
            </div>
            <Link
              to="/siswa/kuis"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              <span>Semua Kuis</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <p className="mt-4 text-xs text-slate-500">Memuat daftar kuis...</p>
          ) : publishedQuizzes.length === 0 ? (
            <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              Belum ada kuis aktif saat ini.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {publishedQuizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="blue">{quiz.gradeLevel}</Badge>
                      <span className="text-xs text-slate-500">
                        {quiz.questionCount} Soal • Tanpa batas waktu
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900">{quiz.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">{quiz.description}</p>
                  </div>
                  <Link to={`/siswa/kuis/${quiz.id}/kerjakan`} className="shrink-0">
                    <Button variant="primary" size="sm">
                      Mulai
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
