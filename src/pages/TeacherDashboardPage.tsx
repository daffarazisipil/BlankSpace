import { RotateCcw, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { InteractiveMaterialStudio } from '../components/labs/InteractiveMaterialStudio'
import {
  DashboardLayout,
  type DashboardNavItem,
} from '../components/layout/DashboardLayout'
import { MathText } from '../components/ui/MathRoot'
import { Modal } from '../components/ui/Modal'
import {
  MANAGED_STUDENTS_DEMO,
  TEACHER_ATTENDANCE_SESSIONS_DEMO,
  TEACHER_DEMO_PROFILE,
  TEACHER_EXERCISES_DEMO,
  TEACHER_MATERIALS_DEMO,
} from '../data/teacherDemo'
import { useDashboardTheme } from '../hooks/useDashboardTheme'
import type { EducationLevel, ManagedStudentAccount, StudyMaterial } from '../types/domain'

type TeacherSection =
  | 'dashboard'
  | 'materi'
  | 'latihan'
  | 'kehadiran'
  | 'hasil-studi'
  | 'akun-murid'

const NAV_ITEMS: DashboardNavItem[] = [
  { id: 'dashboard', label: 'Ringkasan Kelas' },
  { id: 'materi', label: 'Materi & Ringkasan' },
  { id: 'latihan', label: 'Latihan & Ujian' },
  { id: 'kehadiran', label: 'Kehadiran' },
  { id: 'hasil-studi', label: 'Hasil Studi' },
  { id: 'akun-murid', label: 'Kelola Akun Murid' },
]

type LevelFilter = 'Semua' | EducationLevel

export function TeacherDashboardPage() {
  const { isDark, toggleTheme } = useDashboardTheme()
  const [activeSection, setActiveSection] = useState<TeacherSection>('dashboard')

  // Local demo state for managed student accounts (Reset Password & Delete Account UI simulation)
  const [students, setStudents] = useState<ManagedStudentAccount[]>(MANAGED_STUDENTS_DEMO)
  const [studentSearch, setStudentSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('Semua')
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null)

  // Modals
  const [previewMaterial, setPreviewMaterial] = useState<StudyMaterial | null>(null)
  const [resetTarget, setResetTarget] = useState<ManagedStudentAccount | null>(null)
  const [tempPassword, setTempPassword] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<ManagedStudentAccount | null>(null)
  const [phase2PlaceholderTitle, setPhase2PlaceholderTitle] = useState<string | null>(null)

  const averageAttendance = useMemo(() => {
    if (students.length === 0) return 0
    return Math.round(
      students.reduce((acc, s) => acc + s.attendancePercent, 0) / students.length
    )
  }, [students])

  const averageScore = useMemo(() => {
    if (students.length === 0) return 0
    return Math.round(
      students.reduce((acc, s) => acc + s.finalAverage, 0) / students.length
    )
  }, [students])

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase()
    return students.filter((s) => {
      const matchLevel = levelFilter === 'Semua' || s.level === levelFilter
      const matchQuery =
        !q || s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)
      return matchLevel && matchQuery
    })
  }, [students, studentSearch, levelFilter])

  const navigateSection = (section: TeacherSection) => {
    setPreviewMaterial(null)
    setActiveSection(section)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleConfirmResetPassword = () => {
    if (!resetTarget) return
    const targetName = resetTarget.name
    setStudents((prev) =>
      prev.map((s) =>
        s.id === resetTarget.id ? { ...s, status: 'Reset Disimulasikan' } : s
      )
    )
    setFeedbackNotice(
      `Simulasi reset password untuk ${targetName} dicatat di state demo lokal. Pada Fase 2, aksi ini berjalan aman lewat Supabase Edge Function.`
    )
    setTempPassword('')
    setResetTarget(null)
  }

  const handleConfirmDeleteAccount = () => {
    if (!deleteTarget) return
    const targetName = deleteTarget.name
    setStudents((prev) => prev.filter((s) => s.id !== deleteTarget.id))
    setFeedbackNotice(
      `Simulasi penghapusan akun murid "${targetName}" diterapkan di daftar demo lokal. Klik "Pulihkan Daftar Demo" untuk mengembalikan.`
    )
    setDeleteTarget(null)
  }

  const handleRestoreDemoStudents = () => {
    setStudents(MANAGED_STUDENTS_DEMO)
    setFeedbackNotice('Daftar akun murid demonstrasi telah dipulihkan ke kondisi awal.')
  }

  // Opsi 2 crisp monochrome tokens
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101115]'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115] focus-visible:ring-offset-2 focus-visible:ring-offset-white'

  const surfaceCls = isDark
    ? 'rounded-2xl border border-[#262933] bg-[#16181e]'
    : 'rounded-2xl border border-[#e6e4dd] bg-[#fafaf8]'

  const stripCls = isDark
    ? 'rounded-xl border border-[#22252e] bg-[#14161b]'
    : 'rounded-xl border border-[#e6e4dd] bg-[#fafaf8]'

  const dividerCls = isDark ? 'divide-[#1f222a] border-[#1f222a]' : 'divide-[#e6e4dd] border-[#e6e4dd]'
  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const accentTextCls = isDark ? 'text-[#f6e27f]' : 'text-[#92400e]'

  const primaryBtnCls = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-opacity cursor-pointer ${focusRing} ${
    isDark
      ? 'bg-[#f4f3ef] text-[#101115] hover:opacity-90'
      : 'bg-[#101115] text-white hover:bg-slate-800'
  }`

  const quietActionCls = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors cursor-pointer ${focusRing} ${
    isDark
      ? 'text-[#c7cad4] hover:bg-white/[0.05] hover:text-[#f4f3ef]'
      : 'text-[#374151] hover:bg-black/[0.04] hover:text-[#101115]'
  }`

  const dangerBtnCls = `inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-sm font-semibold transition-colors cursor-pointer ${focusRing} ${
    isDark
      ? 'border-[#f2726f]/40 bg-[#f2726f]/12 text-[#fca5a5] hover:bg-[#f2726f]/20'
      : 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
  }`

  const filterBtnCls = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-lg px-3 text-xs sm:text-sm transition-colors cursor-pointer ${focusRing} ${
      active
        ? isDark
          ? 'bg-white/[0.08] font-bold text-[#f4f3ef]'
          : 'bg-[#101115] font-bold text-white'
        : isDark
          ? 'font-medium text-[#9ea2b0] hover:bg-white/[0.04] hover:text-[#f4f3ef]'
          : 'font-medium text-[#52555f] hover:bg-black/[0.04] hover:text-[#101115]'
    }`

  const isModifiedDemoList =
    students.length !== MANAGED_STUDENTS_DEMO.length ||
    students.some((s) => s.status !== 'Aktif')

  if (previewMaterial) {
    return (
      <InteractiveMaterialStudio
        key={previewMaterial.id}
        material={previewMaterial}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        isCompleted={false}
        onBack={() => setPreviewMaterial(null)}
      />
    )
  }

  return (
    <DashboardLayout
      role="pengajar"
      pageTitle="Ruang Kerja Pengajar"
      userName={TEACHER_DEMO_PROFILE.name}
      userMeta={TEACHER_DEMO_PROFILE.specialization}
      navItems={NAV_ITEMS}
      activeSection={activeSection}
      onSelectSection={(id) => navigateSection(id as TeacherSection)}
      isDark={isDark}
      onToggleTheme={toggleTheme}
    >
      {/* TAB 1: RINGKASAN KELAS */}
      {activeSection === 'dashboard' ? (
        <div className="space-y-10">
          <header>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Selamat bertugas, {TEACHER_DEMO_PROFILE.name}
            </h1>
            <p className={`mt-2 text-sm ${mutedCls}`}>
              {students.length} murid aktif · {TEACHER_MATERIALS_DEMO.length} modul materi ·
              Kehadiran rata-rata {averageAttendance}% · Rata-rata nilai {averageScore} (Data Demo)
            </p>
          </header>

          {/* 1 Fokus Utama Pengajar */}
          <section className={`${surfaceCls} p-6 sm:p-8`}>
            <p className={`text-xs font-semibold sm:text-sm ${accentTextCls}`}>
              {TEACHER_DEMO_PROFILE.activeTermLabel}
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
              Kelola materi papan tulis, kehadiran, dan akun murid
            </h2>
            <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${mutedCls}`}>
              Semua simulasi reset kata sandi dan hapus akun murid pada Fase 1 berjalan lokal di
              browser tanpa menyentuh server.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigateSection('akun-murid')}
                className={primaryBtnCls}
              >
                Kelola Akun Murid
              </button>
              <button
                type="button"
                onClick={() => navigateSection('materi')}
                className={quietActionCls}
              >
                Lihat Daftar Materi
              </button>
            </div>
          </section>

          {/* Daftar Pertemuan Terbaru */}
          <section>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold">Pertemuan Terbaru</h2>
              <button
                type="button"
                onClick={() => navigateSection('kehadiran')}
                className={quietActionCls}
              >
                Lihat Semua
              </button>
            </div>
            <div className={`mt-2 divide-y border-y ${dividerCls}`}>
              {TEACHER_ATTENDANCE_SESSIONS_DEMO.map((sess) => (
                <div
                  key={sess.id}
                  className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className={`text-xs font-medium ${mutedCls}`}>
                      {sess.dateLabel} · {sess.className}
                    </p>
                    <h3 className="mt-1 text-base font-semibold">{sess.topic}</h3>
                  </div>
                  <span className="shrink-0 text-sm font-semibold">
                    {sess.presentCount}/{sess.totalStudents} Hadir
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Pantauan Cepat Murid */}
          <section>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold">Pantauan Cepat Murid</h2>
              <button
                type="button"
                onClick={() => navigateSection('akun-murid')}
                className={quietActionCls}
              >
                Kelola Akun
              </button>
            </div>
            <div className={`mt-2 divide-y border-y ${dividerCls}`}>
              {students.slice(0, 4).map((stu) => (
                <div
                  key={stu.id}
                  className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className={`text-xs font-medium ${mutedCls}`}>
                      {stu.gradeLabel} · Kehadiran {stu.attendancePercent}%
                    </p>
                    <h3 className="mt-1 text-base font-semibold">{stu.name}</h3>
                  </div>
                  <span className="shrink-0 text-sm font-semibold">Nilai {stu.finalAverage}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 2: MATERI & RINGKASAN */}
      {activeSection === 'materi' ? (
        <div className="space-y-8">
          <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Materi &amp; Ringkasan</h1>
              <p className={`mt-1.5 text-sm ${mutedCls}`}>
                Pratinjau papan tulis interaktif persis seperti yang dilihat siswa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPhase2PlaceholderTitle('Tambah atau Edit Materi')}
              className={primaryBtnCls}
            >
              Tambah Materi (Fase 2)
            </button>
          </header>

          <div className={`divide-y border-y ${dividerCls}`}>
            {TEACHER_MATERIALS_DEMO.map((mat) => (
              <article
                key={mat.id}
                className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className={`text-xs font-medium ${mutedCls}`}>
                    {mat.subject} · {mat.chapterLabel} · {mat.updatedAtLabel}
                  </p>
                  <h2 className="mt-1 text-base font-bold">{mat.title}</h2>
                  <p className={`mt-1 max-w-2xl text-sm ${mutedCls}`}>
                    <MathText text={mat.summaryOverview} />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewMaterial(mat)}
                  className={`shrink-0 self-start sm:self-center ${quietActionCls}`}
                >
                  Pratinjau Papan
                </button>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 3: LATIHAN & UJIAN */}
      {activeSection === 'latihan' ? (
        <div className="space-y-8">
          <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Latihan &amp; Ujian</h1>
              <p className={`mt-1.5 text-sm ${mutedCls}`}>
                Paket latihan bab dan tryout yang terhubung ke rekap Hasil Studi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPhase2PlaceholderTitle('Buat Paket Latihan atau Ujian Baru')}
              className={primaryBtnCls}
            >
              Buat Paket Soal (Fase 2)
            </button>
          </header>

          <div className={`divide-y border-y ${dividerCls}`}>
            {TEACHER_EXERCISES_DEMO.map((ex) => (
              <article key={ex.id} className="py-5">
                <p className={`text-xs font-medium ${mutedCls}`}>
                  {ex.category} · {ex.status} · {ex.questionCount} soal · {ex.durationMinutes} menit
                  {ex.scheduledDateLabel ? ` · ${ex.scheduledDateLabel}` : ''}
                </p>
                <h2 className="mt-1 text-base font-bold">{ex.title}</h2>
                <p className={`mt-2 text-sm leading-relaxed ${mutedCls}`}>
                  <MathText text={ex.sampleQuestion} />
                </p>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 4: KEHADIRAN */}
      {activeSection === 'kehadiran' ? (
        <div className="space-y-8">
          <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Rekap Kehadiran</h1>
              <p className={`mt-1.5 text-sm ${mutedCls}`}>
                Catatan presensi murid per pertemuan (Data Demo).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPhase2PlaceholderTitle('Input Presensi Pertemuan Baru')}
              className={primaryBtnCls}
            >
              Input Presensi (Fase 2)
            </button>
          </header>

          <div className={`divide-y border-y ${dividerCls}`}>
            {TEACHER_ATTENDANCE_SESSIONS_DEMO.map((sess) => (
              <div
                key={sess.id}
                className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className={`text-xs font-medium ${mutedCls}`}>
                    {sess.dateLabel} · {sess.timeLabel} · {sess.className}
                  </p>
                  <h2 className="mt-1 text-base font-semibold">{sess.topic}</h2>
                </div>
                <p className={`shrink-0 text-sm font-medium ${mutedCls}`}>
                  Hadir {sess.presentCount} · Izin {sess.excusedCount} · Alfa {sess.absentCount}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 5: HASIL STUDI MURID */}
      {activeSection === 'hasil-studi' ? (
        <div className="space-y-8">
          <header>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Hasil Studi Murid</h1>
            <p className={`mt-1.5 text-sm ${mutedCls}`}>
              Rekap nilai rata-rata Latihan (40%) dan Ujian (60%) seluruh murid demo.
            </p>
          </header>

          <div className={`divide-y border-y ${dividerCls}`}>
            {students.map((stu) => (
              <div
                key={stu.id}
                className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className={`text-xs font-medium ${mutedCls}`}>
                    {stu.gradeLabel} · Kehadiran {stu.attendancePercent}% ·{' '}
                    {stu.finalAverage >= 75 ? 'Tuntas' : 'Perlu Penguatan'}
                  </p>
                  <h2 className="mt-1 text-base font-semibold">{stu.name}</h2>
                  <p className={`mt-1 text-xs ${mutedCls}`}>
                    Latihan {stu.practiceAverage} · Ujian{' '}
                    {stu.examAverage !== null ? stu.examAverage : 'Belum'}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className={`text-xs ${mutedCls}`}>Nilai Akhir</p>
                  <p className="text-xl font-bold">{stu.finalAverage}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 6: KELOLA AKUN MURID */}
      {activeSection === 'akun-murid' ? (
        <div className="space-y-8">
          <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Kelola Akun Murid</h1>
              <p className={`mt-1.5 text-sm ${mutedCls}`}>
                Reset kata sandi atau hapus akun murid (simulasi lokal Fase 1).
              </p>
            </div>
            {isModifiedDemoList ? (
              <button
                type="button"
                onClick={handleRestoreDemoStudents}
                className={quietActionCls}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Pulihkan Daftar Demo</span>
              </button>
            ) : null}
          </header>

          {feedbackNotice ? (
            <div
              role="status"
              className={`${stripCls} flex items-start justify-between gap-4 px-5 py-4 text-sm`}
            >
              <p className="leading-relaxed">{feedbackNotice}</p>
              <button
                type="button"
                onClick={() => setFeedbackNotice(null)}
                className={`shrink-0 text-xs font-bold underline cursor-pointer ${focusRing}`}
              >
                Tutup
              </button>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <label htmlFor="cari-murid" className="sr-only">
                Cari nama atau email murid
              </label>
              <Search
                className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${mutedCls}`}
                aria-hidden="true"
              />
              <input
                id="cari-murid"
                type="search"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Cari nama atau email murid..."
                className={`h-11 w-full rounded-xl border pr-3 pl-10 text-sm ${focusRing} ${
                  isDark
                    ? 'border-[#262933] bg-[#16181e] text-[#f4f3ef] placeholder:text-[#9ea2b0]'
                    : 'border-[#dcd9d0] bg-white text-[#101115] placeholder:text-[#52555f]'
                }`}
              />
            </div>

            <div className="flex flex-wrap gap-1" role="group" aria-label="Filter jenjang murid">
              {(['Semua', 'SD', 'SMP', 'SMA'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={filterBtnCls(levelFilter === lvl)}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className={`${surfaceCls} p-10 text-center`}>
              <p className="text-base font-semibold">Tidak ada akun murid yang cocok</p>
              <p className={`mt-1.5 text-sm ${mutedCls}`}>
                Ubah kata kunci pencarian atau pulihkan daftar demo.
              </p>
            </div>
          ) : (
            <div className={`divide-y border-y ${dividerCls}`}>
              {filteredStudents.map((stu) => (
                <article
                  key={stu.id}
                  data-student-account={stu.id}
                  className="flex flex-col justify-between gap-4 py-5 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0">
                    <p className={`text-xs font-medium ${mutedCls}`}>
                      {stu.gradeLabel} ·{' '}
                      <span className={stu.status === 'Reset Disimulasikan' ? accentTextCls : ''}>
                        {stu.status}
                      </span>
                    </p>
                    <h2 className="mt-1 text-base font-bold">{stu.name}</h2>
                    <p className={`mt-0.5 text-xs ${mutedCls}`}>
                      {stu.email} · Aktivitas terakhir: {stu.lastLoginLabel}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTempPassword('')
                        setResetTarget(stu)
                      }}
                      className={quietActionCls}
                    >
                      Reset Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(stu)}
                      className={dangerBtnCls}
                    >
                      Hapus Akun
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className={`text-xs leading-relaxed ${mutedCls}`}>
            Arsitektur Keamanan Fase 2 (Supabase): tombol Reset Password dan Hapus Akun Murid akan
            memanggil Supabase Edge Function yang memverifikasi peran pengajar di sisi server tanpa
            mengekspos service role key ke browser.
          </p>
        </div>
      ) : null}

      {/* Modal Reset Password Murid */}
      <Modal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        dark={isDark}
        title="Reset Kata Sandi Murid (Simulasi UI)"
        subtitle={resetTarget ? `${resetTarget.name} (${resetTarget.email})` : ''}
        footer={
          <>
            <button
              type="button"
              onClick={() => setResetTarget(null)}
              className={quietActionCls}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmResetPassword}
              className={primaryBtnCls}
            >
              Konfirmasi Reset (Demo)
            </button>
          </>
        }
      >
        {resetTarget ? (
          <div className="space-y-4 text-sm">
            <p className={mutedCls}>
              Atur kata sandi sementara untuk <strong>{resetTarget.name}</strong> atau biarkan kosong
              untuk menyimulasikan pengiriman tautan pemulihan ke{' '}
              <strong>{resetTarget.email}</strong>.
            </p>
            <div>
              <label htmlFor="temp-password-input" className="block text-xs font-semibold">
                Kata Sandi Sementara (Opsional, Simulasi UI)
              </label>
              <input
                id="temp-password-input"
                type="text"
                value={tempPassword}
                onChange={(e) => setTempPassword(e.target.value)}
                placeholder="Masukkan kata sandi sementara"
                className={`mt-1.5 h-11 w-full rounded-xl border px-3.5 text-sm ${focusRing} ${
                  isDark
                    ? 'border-[#262933] bg-[#101115] text-[#f4f3ef] placeholder:text-[#9ea2b0]'
                    : 'border-[#dcd9d0] bg-white text-[#101115] placeholder:text-[#52555f]'
                }`}
              />
            </div>
            <p className={`text-xs ${mutedCls}`}>
              Mode Fase 1: Tidak ada perubahan pada server atau database. Aksi nyata diaktifkan lewat
              Supabase Auth Admin di Fase 2.
            </p>
          </div>
        ) : null}
      </Modal>

      {/* Modal Konfirmasi Hapus Akun Murid */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        dark={isDark}
        title="Hapus Akun Murid (Simulasi UI)"
        subtitle={deleteTarget ? `${deleteTarget.name} (${deleteTarget.email})` : ''}
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className={quietActionCls}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmDeleteAccount}
              className={dangerBtnCls}
            >
              Ya, Hapus dari Daftar Demo
            </button>
          </>
        }
      >
        {deleteTarget ? (
          <div className="space-y-4 text-sm">
            <p className="leading-relaxed">
              Anda akan menghapus akun murid <strong>{deleteTarget.name}</strong> (
              {deleteTarget.email}). Pada Fase 2 (Supabase), aksi ini menghapus akses login dan data
              profil terkait secara permanen.
            </p>
            <p className={`text-xs ${mutedCls}`}>
              Pada Fase 1 ini penghapusan hanya berlaku pada daftar demo sementara dan dapat
              dipulihkan kapan saja.
            </p>
          </div>
        ) : null}
      </Modal>

      {/* Modal Info Placeholder Fase 2 */}
      <Modal
        isOpen={Boolean(phase2PlaceholderTitle)}
        onClose={() => setPhase2PlaceholderTitle(null)}
        dark={isDark}
        title={phase2PlaceholderTitle ?? ''}
        subtitle="Fitur Tulis Database: Terjadwal Fase 2 (Supabase)"
        footer={
          <button
            type="button"
            onClick={() => setPhase2PlaceholderTitle(null)}
            className={primaryBtnCls}
          >
            Mengerti
          </button>
        }
      >
        <p className={`text-sm leading-relaxed ${mutedCls}`}>
          Pada MVP Fase 1, operasi penambahan materi baru, penyusunan paket soal/ujian, dan
          penyimpanan presensi ke database belum diaktifkan. Antarmuka ini disiapkan agar langsung
          terhubung ke PostgreSQL dan Row Level Security (RLS) pada Fase 2.
        </p>
      </Modal>
    </DashboardLayout>
  )
}
