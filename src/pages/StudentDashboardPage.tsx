import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { InteractiveMaterialStudio } from '../components/labs/InteractiveMaterialStudio'
import { PracticeExerciseStudio } from '../components/practice/PracticeExerciseStudio'
import {
  DashboardLayout,
  type DashboardNavItem,
} from '../components/layout/DashboardLayout'
import { MathText } from '../components/ui/MathRoot'
import { Modal } from '../components/ui/Modal'
import {
  STUDENT_ATTENDANCE_RECORDS,
  STUDENT_DEMO_PROFILE,
  STUDENT_PRACTICE_EXERCISES,
  STUDENT_STUDY_MATERIALS,
  STUDENT_STUDY_OUTCOMES,
} from '../data/studentDemo'
import { useDashboardTheme } from '../hooks/useDashboardTheme'
import type { PracticeExercise, StudyMaterial } from '../types/domain'

type StudentSection = 'dashboard' | 'materi' | 'latihan' | 'kehadiran' | 'hasil-studi'

const NAV_ITEMS: DashboardNavItem[] = [
  { id: 'dashboard', label: 'Ringkasan Belajar' },
  { id: 'materi', label: 'Materi Belajar' },
  { id: 'latihan', label: 'Latihan Soal' },
  { id: 'kehadiran', label: 'Kehadiran' },
  { id: 'hasil-studi', label: 'Hasil Studi' },
]

const SUBJECT_FILTERS = ['Semua', 'Fisika', 'Matematika', 'Kimia', 'Bahasa Inggris'] as const
const EXERCISE_FILTERS = ['Semua', 'Latihan Bab', 'Ujian / Tryout'] as const

export function StudentDashboardPage() {
  const { isDark, toggleTheme } = useDashboardTheme()
  const [activeSection, setActiveSection] = useState<StudentSection>('dashboard')

  // Filter states
  const [subjectFilter, setSubjectFilter] = useState<string>('Semua')
  const [materialSearch, setMaterialSearch] = useState('')
  const [exerciseFilter, setExerciseFilter] = useState<string>('Semua')
  const [highlightedPracticeId, setHighlightedPracticeId] = useState<string | null>(null)

  // Interactive studio & modal states
  const [completedMaterialIds, setCompletedMaterialIds] = useState<string[]>(() =>
    STUDENT_STUDY_MATERIALS.filter((m) => m.status === 'Selesai').map((m) => m.id)
  )
  const [activeStudioMaterial, setActiveStudioMaterial] = useState<StudyMaterial | null>(null)
  const [activePracticeExercise, setActivePracticeExercise] = useState<PracticeExercise | null>(null)
  const [previewExercise, setPreviewExercise] = useState<PracticeExercise | null>(null)

  const materialsWithStatus = useMemo(
    () =>
      STUDENT_STUDY_MATERIALS.map((mat) => ({
        ...mat,
        status: completedMaterialIds.includes(mat.id) ? ('Selesai' as const) : mat.status,
      })),
    [completedMaterialIds]
  )

  const completedMaterialsCount = completedMaterialIds.length
  const pastAttendance = STUDENT_ATTENDANCE_RECORDS.filter((a) => a.status !== 'Terjadwal')
  const presentCount = pastAttendance.filter((a) => a.status === 'Hadir').length
  const excusedCount = pastAttendance.filter((a) => a.status === 'Izin').length
  const absentCount = pastAttendance.filter((a) => a.status === 'Tidak Hadir').length
  const attendancePercent =
    pastAttendance.length > 0 ? Math.round((presentCount / pastAttendance.length) * 100) : 0
  const averageFinalScore = Math.round(
    STUDENT_STUDY_OUTCOMES.reduce((acc, item) => acc + item.finalScore, 0) /
      STUDENT_STUDY_OUTCOMES.length
  )
  const upcomingSession = STUDENT_ATTENDANCE_RECORDS.find((a) => a.status === 'Terjadwal')
  const continueMaterial =
    materialsWithStatus.find((m) => m.status === 'Sedang Dibaca') ?? materialsWithStatus[0]

  const filteredMaterials = useMemo(() => {
    const q = materialSearch.trim().toLowerCase()
    return materialsWithStatus.filter((mat) => {
      const matchSubj = subjectFilter === 'Semua' || mat.subject === subjectFilter
      const matchQuery =
        !q ||
        mat.title.toLowerCase().includes(q) ||
        mat.subject.toLowerCase().includes(q) ||
        mat.summaryOverview.toLowerCase().includes(q)
      return matchSubj && matchQuery
    })
  }, [materialsWithStatus, subjectFilter, materialSearch])

  const filteredExercises = useMemo(() => {
    if (exerciseFilter === 'Semua') return STUDENT_PRACTICE_EXERCISES
    return STUDENT_PRACTICE_EXERCISES.filter((ex) => ex.category === exerciseFilter)
  }, [exerciseFilter])

  const navigateSection = (section: StudentSection) => {
    setActiveStudioMaterial(null)
    setActivePracticeExercise(null)
    setActiveSection(section)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openMaterialLab = (material: StudyMaterial) => {
    setActivePracticeExercise(null)
    setActiveSection('materi')
    setActiveStudioMaterial(material)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleMarkMaterialComplete = (materialId: string) => {
    setCompletedMaterialIds((prev) =>
      prev.includes(materialId) ? prev : [...prev, materialId]
    )
  }

  const jumpToPractice = (practiceId?: string) => {
    const found = practiceId
      ? STUDENT_PRACTICE_EXERCISES.find((ex) => ex.id === practiceId) ?? null
      : null
    setActiveStudioMaterial(null)
    setActiveSection('latihan')
    if (found && found.questions && found.questions.length > 0) {
      setActivePracticeExercise(found)
      setHighlightedPracticeId(null)
    } else {
      setActivePracticeExercise(null)
      setHighlightedPracticeId(practiceId ?? null)
      setExerciseFilter('Semua')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const jumpToMaterial = (materialId?: string) => {
    const found = materialsWithStatus.find((m) => m.id === materialId)
    setSubjectFilter('Semua')
    setMaterialSearch('')
    setActivePracticeExercise(null)
    setActiveSection('materi')
    setActiveStudioMaterial(found ?? null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Opsi 2 crisp monochrome tokens (high WCAG AA contrast in both dark & light)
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

  const primaryBtnCls = `inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-bold transition-opacity cursor-pointer ${focusRing} ${
    isDark
      ? 'bg-[#f4f3ef] text-[#101115] hover:opacity-90'
      : 'bg-[#101115] text-white hover:bg-slate-800'
  }`

  const quietActionCls = `inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-semibold transition-colors cursor-pointer ${focusRing} ${
    isDark
      ? 'text-[#c7cad4] hover:bg-white/[0.05] hover:text-[#f4f3ef]'
      : 'text-[#374151] hover:bg-black/[0.04] hover:text-[#101115]'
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

  if (activePracticeExercise) {
    return (
      <PracticeExerciseStudio
        key={activePracticeExercise.id}
        exercise={activePracticeExercise}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onBack={() => setActivePracticeExercise(null)}
        onBackToMaterial={(materialId) => jumpToMaterial(materialId)}
      />
    )
  }

  if (activeStudioMaterial) {
    return (
      <InteractiveMaterialStudio
        key={activeStudioMaterial.id}
        material={activeStudioMaterial}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        isCompleted={completedMaterialIds.includes(activeStudioMaterial.id)}
        onBack={() => setActiveStudioMaterial(null)}
        onMarkComplete={handleMarkMaterialComplete}
        onGoToPractice={jumpToPractice}
      />
    )
  }

  return (
    <DashboardLayout
      role="siswa"
      pageTitle="Ruang Belajar Siswa"
      userName={STUDENT_DEMO_PROFILE.name}
      userMeta={STUDENT_DEMO_PROFILE.gradeLabel}
      navItems={NAV_ITEMS}
      activeSection={activeSection}
      onSelectSection={(id) => navigateSection(id as StudentSection)}
      isDark={isDark}
      onToggleTheme={toggleTheme}
    >
      {/* TAB 1: RINGKASAN BELAJAR */}
      {activeSection === 'dashboard' ? (
        <div className="space-y-10">
          <header>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Halo, {STUDENT_DEMO_PROFILE.name}
            </h1>
            <p className={`mt-2 text-sm ${mutedCls}`}>
              {completedMaterialsCount} dari {STUDENT_STUDY_MATERIALS.length} materi selesai ·
              Kehadiran {attendancePercent}% · Rata-rata nilai {averageFinalScore} (Data Demo)
            </p>
          </header>

          {/* 1 Fokus Utama: Lanjutkan Belajar */}
          <section aria-label="Materi yang sedang dipelajari" className={`${surfaceCls} p-6 sm:p-8`}>
            <p className={`text-xs font-semibold sm:text-sm ${accentTextCls}`}>
              Lanjutkan Belajar · {continueMaterial.subject} · {continueMaterial.chapterLabel}
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
              {continueMaterial.title}
            </h2>
            <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${mutedCls}`}>
              <MathText text={continueMaterial.summaryOverview} />
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openMaterialLab(continueMaterial)}
                className={primaryBtnCls}
              >
                Buka Papan Materi
              </button>
              <button
                type="button"
                onClick={() => jumpToPractice(continueMaterial.relatedPracticeId)}
                className={quietActionCls}
              >
                Kerjakan Latihan Bab Ini
              </button>
            </div>
          </section>

          {/* Daftar Materi Langsung (Tanpa Kotak Berlapis) */}
          <section aria-label="Daftar materi belajar">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="text-lg font-bold">Daftar Materi</h2>
              <div className="flex flex-wrap gap-1" role="group" aria-label="Filter mata pelajaran">
                {SUBJECT_FILTERS.map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setSubjectFilter(subj)}
                    className={filterBtnCls(subjectFilter === subj)}
                  >
                    {subj}
                  </button>
                ))}
              </div>
            </div>

            {filteredMaterials.length === 0 ? (
              <div className={`mt-4 border-t py-10 text-center ${dividerCls}`}>
                <p className="text-sm font-semibold">Belum ada materi pada filter ini.</p>
                <button
                  type="button"
                  onClick={() => setSubjectFilter('Semua')}
                  className={`mt-2 ${quietActionCls}`}
                >
                  Tampilkan semua materi
                </button>
              </div>
            ) : (
              <div className={`mt-3 divide-y border-y ${dividerCls}`}>
                {filteredMaterials.map((mat) => (
                  <div
                    key={mat.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center sm:gap-6"
                  >
                    <div className="min-w-0">
                      <p className={`text-xs font-medium ${mutedCls}`}>
                        {mat.subject} · {mat.chapterLabel} · {mat.readingMinutes} menit
                        {mat.status === 'Selesai' ? ' · Selesai' : ''}
                      </p>
                      <h3 className="mt-1 text-base font-semibold leading-snug">{mat.title}</h3>
                    </div>

                    <button
                      type="button"
                      data-open-lab={mat.id}
                      onClick={() => openMaterialLab(mat)}
                      className={`shrink-0 self-start sm:self-center ${quietActionCls}`}
                    >
                      {mat.status === 'Selesai' ? 'Ulas' : 'Buka'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Strip Tenang: Pertemuan Terdekat */}
          {upcomingSession ? (
            <section
              aria-label="Pertemuan terdekat"
              className={`${stripCls} flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center`}
            >
              <div className="min-w-0">
                <p className={`text-xs font-medium ${mutedCls}`}>Pertemuan Terdekat</p>
                <p className="mt-1 text-sm font-semibold">
                  {upcomingSession.sessionTitle} · {upcomingSession.dateLabel},{' '}
                  {upcomingSession.timeLabel} bersama {upcomingSession.teacherName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateSection('kehadiran')}
                className={`shrink-0 self-start sm:self-center ${quietActionCls}`}
              >
                Lihat Kehadiran
              </button>
            </section>
          ) : null}
        </div>
      ) : null}

      {/* TAB 2: MATERI BELAJAR */}
      {activeSection === 'materi' ? (
        <div className="space-y-8">
          <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Materi Belajar</h1>
              <p className={`mt-1.5 text-sm ${mutedCls}`}>
                Pilih bab untuk masuk ke papan tulis interaktif dan ringkasan konsep.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <label htmlFor="cari-materi" className="sr-only">
                Cari bab atau mata pelajaran
              </label>
              <Search
                className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${mutedCls}`}
                aria-hidden="true"
              />
              <input
                id="cari-materi"
                type="search"
                value={materialSearch}
                onChange={(e) => setMaterialSearch(e.target.value)}
                placeholder="Cari bab atau mapel..."
                className={`h-11 w-full rounded-xl border pr-3 pl-10 text-sm ${focusRing} ${
                  isDark
                    ? 'border-[#262933] bg-[#16181e] text-[#f4f3ef] placeholder:text-[#9ea2b0]'
                    : 'border-[#dcd9d0] bg-white text-[#101115] placeholder:text-[#52555f]'
                }`}
              />
            </div>
          </header>

          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter mata pelajaran">
            {SUBJECT_FILTERS.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={filterBtnCls(subjectFilter === subj)}
              >
                {subj}
              </button>
            ))}
          </div>

          {filteredMaterials.length === 0 ? (
            <div className={`${surfaceCls} p-10 text-center`}>
              <p className="text-base font-semibold">Materi tidak ditemukan</p>
              <p className={`mt-1.5 text-sm ${mutedCls}`}>
                Tidak ada bab yang cocok dengan pencarian &ldquo;{materialSearch}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMaterialSearch('')
                  setSubjectFilter('Semua')
                }}
                className={`mt-4 ${quietActionCls}`}
              >
                Reset filter pencarian
              </button>
            </div>
          ) : (
            <div className={`divide-y border-y ${dividerCls}`}>
              {filteredMaterials.map((mat) => (
                <article key={mat.id} className="py-6">
                  <p className={`text-xs font-medium ${mutedCls}`}>
                    {mat.subject} · {mat.chapterLabel} · {mat.readingMinutes} menit
                    {mat.status === 'Selesai'
                      ? ' · Selesai'
                      : mat.status === 'Sedang Dibaca'
                        ? ' · Sedang dipelajari'
                        : ''}
                  </p>
                  <h2 className="mt-1.5 text-lg font-bold">{mat.title}</h2>
                  <p className={`mt-1.5 max-w-2xl text-sm leading-relaxed ${mutedCls}`}>
                    <MathText text={mat.summaryOverview} />
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      data-open-lab={mat.id}
                      onClick={() => openMaterialLab(mat)}
                      className={primaryBtnCls}
                    >
                      Buka Papan Materi
                    </button>
                    {mat.relatedPracticeId ? (
                      <button
                        type="button"
                        onClick={() => jumpToPractice(mat.relatedPracticeId)}
                        className={quietActionCls}
                      >
                        Latihan Bab Ini
                      </button>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 3: LATIHAN SOAL & UJIAN */}
      {activeSection === 'latihan' ? (
        <div className="space-y-8">
          <header>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Latihan Soal</h1>
            <p className={`mt-1.5 text-sm ${mutedCls}`}>
              Latihan per bab dan ujian tryout yang dihitung ke dalam Hasil Studi.
            </p>
          </header>

          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter kategori latihan">
            {EXERCISE_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setExerciseFilter(cat)
                  setHighlightedPracticeId(null)
                }}
                className={filterBtnCls(exerciseFilter === cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className={`divide-y border-y ${dividerCls}`}>
            {filteredExercises.map((ex) => {
              const isHighlighted = highlightedPracticeId === ex.id
              return (
                <article
                  key={ex.id}
                  className={`flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center ${
                    isHighlighted
                      ? isDark
                        ? 'bg-white/[0.03] px-4 -mx-4 rounded-xl'
                        : 'bg-black/[0.03] px-4 -mx-4 rounded-xl'
                      : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className={`text-xs font-medium ${mutedCls}`}>
                      {ex.category} · {ex.subject} · {ex.questionCount} soal · {ex.durationMinutes}{' '}
                      menit
                      {ex.scheduledDateLabel ? ` · ${ex.scheduledDateLabel}` : ''}
                    </p>
                    <h2 className="mt-1 text-base font-bold">{ex.title}</h2>
                    <p className={`mt-1 text-xs font-medium ${mutedCls}`}>
                      Status: {ex.status}
                      {typeof ex.latestScore === 'number'
                        ? ` · Nilai terakhir ${ex.latestScore}/100 (Demo)`
                        : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {ex.questions && ex.questions.length > 0 ? (
                      <button
                        type="button"
                        data-open-practice={ex.id}
                        onClick={() => setActivePracticeExercise(ex)}
                        className={primaryBtnCls}
                      >
                        Kerjakan Soal &amp; Pembahasan
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPreviewExercise(ex)}
                        className={primaryBtnCls}
                      >
                        Pratinjau Soal
                      </button>
                    )}
                    {ex.relatedMaterialId ? (
                      <button
                        type="button"
                        onClick={() => jumpToMaterial(ex.relatedMaterialId)}
                        className={quietActionCls}
                      >
                        Buka Materi
                      </button>
                    ) : null}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      ) : null}

      {/* TAB 4: KEHADIRAN */}
      {activeSection === 'kehadiran' ? (
        <div className="space-y-8">
          <header>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Kehadiran</h1>
            <p className={`mt-1.5 text-sm ${mutedCls}`}>
              Tingkat hadir {attendancePercent}% ({presentCount} hadir, {excusedCount} izin,{' '}
              {absentCount} tidak hadir · Data Demo).
            </p>
          </header>

          <div className={`divide-y border-y ${dividerCls}`}>
            {STUDENT_ATTENDANCE_RECORDS.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center sm:gap-6"
              >
                <div className="min-w-0">
                  <p className={`text-xs font-medium ${mutedCls}`}>
                    {rec.subject} · {rec.dateLabel} · {rec.timeLabel}
                  </p>
                  <h2 className="mt-1 text-base font-semibold">{rec.sessionTitle}</h2>
                  <p className={`mt-0.5 text-xs ${mutedCls}`}>
                    Pengajar: {rec.teacherName}
                    {rec.note ? ` · ${rec.note}` : ''}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-xs font-semibold ${
                    rec.status === 'Terjadwal' ? accentTextCls : mutedCls
                  }`}
                >
                  {rec.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 5: HASIL STUDI */}
      {activeSection === 'hasil-studi' ? (
        <div className="space-y-8">
          <header>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Hasil Studi</h1>
            <p className={`mt-1.5 text-sm ${mutedCls}`}>
              Rata-rata nilai akhir {averageFinalScore} dari gabungan Latihan Soal (40%) dan Ujian
              (60%) · Data Demo.
            </p>
          </header>

          <div className={`divide-y border-y ${dividerCls}`}>
            {STUDENT_STUDY_OUTCOMES.map((out) => (
              <div
                key={out.id}
                className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className={`text-xs font-medium ${mutedCls}`}>
                    {out.subject} · {out.status}
                  </p>
                  <h2 className="mt-1 text-base font-semibold">{out.chapterLabel}</h2>
                  <p className={`mt-1 text-xs ${mutedCls}`}>
                    Latihan {out.practiceScore} · Ujian{' '}
                    {out.examScore !== null ? out.examScore : 'Belum'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  <div className="text-left sm:text-right">
                    <p className={`text-xs ${mutedCls}`}>Nilai Akhir</p>
                    <p className="text-xl font-bold">{out.finalScore}</p>
                  </div>
                  {out.relatedMaterialId ? (
                    <button
                      type="button"
                      onClick={() => jumpToMaterial(out.relatedMaterialId)}
                      className={quietActionCls}
                    >
                      Ulas Materi
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Modal Pratinjau Soal */}
      <Modal
        isOpen={Boolean(previewExercise)}
        onClose={() => setPreviewExercise(null)}
        dark={isDark}
        title={previewExercise?.title ?? ''}
        subtitle={
          previewExercise
            ? `${previewExercise.category} · ${previewExercise.questionCount} soal · ${previewExercise.durationMinutes} menit`
            : ''
        }
        footer={
          <button
            type="button"
            onClick={() => setPreviewExercise(null)}
            className={primaryBtnCls}
          >
            Tutup Pratinjau
          </button>
        }
      >
        {previewExercise ? (
          <div className="space-y-4 text-sm">
            <div className={`${stripCls} p-4`}>
              <p className={`text-xs font-semibold ${mutedCls}`}>Contoh Butir Soal (Demo)</p>
              <p className="mt-2 leading-relaxed font-medium">
                <MathText text={previewExercise.sampleQuestion} />
              </p>
            </div>
            <p className={`text-xs leading-relaxed ${mutedCls}`}>
              Catatan Fase 1: Pengerjaan ujian waktu nyata dan penyimpanan skor otomatis ke Hasil
              Studi akan diaktifkan pada Fase 2 setelah integrasi Supabase.
            </p>
          </div>
        ) : null}
      </Modal>
    </DashboardLayout>
  )
}
