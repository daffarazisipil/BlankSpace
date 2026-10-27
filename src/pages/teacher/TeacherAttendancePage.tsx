import { useEffect, useState, type FormEvent } from 'react'
import { CheckCheck, Plus, Trash2 } from 'lucide-react'
import { Badge, type BadgeVariant } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import {
  createAttendanceSession,
  deleteAttendanceSession,
  fetchAttendanceRecords,
  fetchAttendanceSessions,
  upsertAttendanceRecord,
  upsertBulkAttendanceRecords,
} from '../../services/attendanceService'
import { fetchStudents } from '../../services/studentsService'
import type {
  AttendanceRecord,
  AttendanceSession,
  AttendanceStatus,
  GradeLevel,
  UserProfile,
} from '../../types/domain'

const statusOptions: Array<{
  value: AttendanceStatus
  label: string
  activeClass: string
  badgeVariant: BadgeVariant
}> = [
  {
    value: 'hadir',
    label: 'Hadir',
    activeClass: 'bg-emerald-600 text-white border-emerald-600',
    badgeVariant: 'green',
  },
  {
    value: 'izin',
    label: 'Izin',
    activeClass: 'bg-amber-600 text-white border-amber-600',
    badgeVariant: 'amber',
  },
  {
    value: 'alpa',
    label: 'Alpa',
    activeClass: 'bg-red-600 text-white border-red-600',
    badgeVariant: 'red',
  },
]

function todayJakartaDate(): string {
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return formatter.format(new Date())
}

export function TeacherAttendancePage() {
  const { profile } = useAuth()

  const [students, setStudents] = useState<UserProfile[]>([])
  const [sessions, setSessions] = useState<AttendanceSession[]>([])
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<'catat' | 'riwayat'>('catat')
  const [selectedSessionId, setSelectedSessionId] = useState<string>('')
  const [selectedHistoryStudentId, setSelectedHistoryStudentId] = useState<string>('')

  const [showNewSessionForm, setShowNewSessionForm] = useState(false)
  const [sessionDate, setSessionDate] = useState(todayJakartaDate)
  const [sessionTitle, setSessionTitle] = useState('')
  const [sessionGrade, setSessionGrade] = useState<GradeLevel | 'Semua Kelas'>('Semua Kelas')
  const [sessionNotes, setSessionNotes] = useState('')
  const [isCreatingSession, setIsCreatingSession] = useState(false)
  const [confirmDeleteSession, setConfirmDeleteSession] = useState(false)
  const [isDeletingSession, setIsDeletingSession] = useState(false)

  // Catatan lokal per "sessionId:studentId" agar ketikan keterangan tersimpan rapi saat onBlur / ubah status
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({})
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [isMarkingBulk, setIsMarkingBulk] = useState(false)

  useEffect(() => {
    let active = true

    Promise.all([fetchStudents(), fetchAttendanceSessions(), fetchAttendanceRecords()])
      .then(([loadedStudents, loadedSessions, loadedRecords]) => {
        if (!active) return
        setStudents(loadedStudents)
        setSessions(loadedSessions)
        setRecords(loadedRecords)
        if (loadedSessions.length > 0) {
          setSelectedSessionId(loadedSessions[0].id)
        }
        const firstActive = loadedStudents.find((s) => s.isActive) ?? loadedStudents[0]
        if (firstActive) {
          setSelectedHistoryStudentId(firstActive.id)
        }
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat data absensi.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const currentSession = sessions.find((s) => s.id === selectedSessionId)

  // Siswa yang ditampilkan pada sesi terpilih (filter sesuai sasaran kelas pertemuan)
  const studentsForCurrentSession = currentSession
    ? students.filter((s) => {
        const alreadyRecorded = records.some(
          (r) => r.sessionId === currentSession.id && r.studentId === s.id,
        )
        if (alreadyRecorded) return true
        if (!s.isActive) return false
        if (currentSession.gradeLevel === 'Semua Kelas') return true
        return s.gradeLevel === currentSession.gradeLevel
      })
    : []

  const getNoteValue = (sessionId: string, studentId: string, savedNote: string): string => {
    const key = `${sessionId}:${studentId}`
    return draftNotes[key] !== undefined ? draftNotes[key] : savedNote
  }

  const handleCreateSession = async (e: FormEvent) => {
    e.preventDefault()
    if (isCreatingSession) return
    setErrorMsg(null)
    setFeedback(null)

    if (sessionTitle.trim().length < 3 || !sessionDate) {
      setErrorMsg('Tanggal pertemuan dan judul (minimal 3 karakter) wajib diisi.')
      return
    }

    setIsCreatingSession(true)
    try {
      const created = await createAttendanceSession(
        {
          sessionDate,
          title: sessionTitle,
          gradeLevel: sessionGrade,
          notes: sessionNotes,
        },
        profile?.id ?? '',
      )
      setSessions((prev) => [created, ...prev])
      setSelectedSessionId(created.id)
      setSessionTitle('')
      setSessionNotes('')
      setShowNewSessionForm(false)
      setActiveTab('catat')
      setFeedback(`Pertemuan "${created.title}" berhasil dibuat. Silakan catat kehadiran siswa.`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat pertemuan baru.')
    } finally {
      setIsCreatingSession(false)
    }
  }

  const handleDeleteCurrentSession = async () => {
    if (!currentSession || isDeletingSession) return
    setIsDeletingSession(true)
    setErrorMsg(null)
    setFeedback(null)

    try {
      await deleteAttendanceSession(currentSession.id)
      const remaining = sessions.filter((s) => s.id !== currentSession.id)
      setSessions(remaining)
      setRecords((prev) => prev.filter((r) => r.sessionId !== currentSession.id))
      setSelectedSessionId(remaining[0]?.id ?? '')
      setConfirmDeleteSession(false)
      setFeedback(`Pertemuan "${currentSession.title}" berhasil dihapus.`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus pertemuan.')
    } finally {
      setIsDeletingSession(false)
    }
  }

  const handleSetStatus = async (
    sessionId: string,
    studentId: string,
    status: AttendanceStatus,
    currentSavedNote: string,
  ) => {
    const key = `${sessionId}:${studentId}`
    const noteToSave = getNoteValue(sessionId, studentId, currentSavedNote)
    setBusyKey(key)
    setErrorMsg(null)

    try {
      const saved = await upsertAttendanceRecord({
        sessionId,
        studentId,
        status,
        note: noteToSave,
      })

      setRecords((prev) => {
        const idx = prev.findIndex(
          (r) => r.sessionId === saved.sessionId && r.studentId === saved.studentId,
        )
        if (idx >= 0) {
          const next = [...prev]
          next[idx] = saved
          return next
        }
        return [...prev, saved]
      })
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan status kehadiran.')
    } finally {
      setBusyKey(null)
    }
  }

  const handleNoteBlur = async (
    sessionId: string,
    studentId: string,
    existingRecord: AttendanceRecord | undefined,
  ) => {
    const key = `${sessionId}:${studentId}`
    const draft = draftNotes[key]
    if (draft === undefined) return
    if (!existingRecord) return
    if (draft.trim() === existingRecord.note.trim()) return

    setBusyKey(key)
    setErrorMsg(null)
    try {
      const saved = await upsertAttendanceRecord({
        sessionId,
        studentId,
        status: existingRecord.status,
        note: draft,
      })
      setRecords((prev) =>
        prev.map((r) =>
          r.sessionId === saved.sessionId && r.studentId === saved.studentId ? saved : r,
        ),
      )
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan keterangan kehadiran.')
    } finally {
      setBusyKey(null)
    }
  }

  const handleMarkUnrecordedAsHadir = async () => {
    if (!currentSession || isMarkingBulk) return
    const unrecordedStudents = studentsForCurrentSession.filter(
      (s) => !records.some((r) => r.sessionId === currentSession.id && r.studentId === s.id),
    )

    if (unrecordedStudents.length === 0) {
      setFeedback('Seluruh siswa pada pertemuan ini sudah memiliki status kehadiran.')
      return
    }

    setIsMarkingBulk(true)
    setErrorMsg(null)
    setFeedback(null)

    try {
      const savedRows = await upsertBulkAttendanceRecords(
        unrecordedStudents.map((s) => ({
          sessionId: currentSession.id,
          studentId: s.id,
          status: 'hadir' as const,
          note: getNoteValue(currentSession.id, s.id, ''),
        })),
      )

      setRecords((prev) => {
        const filtered = prev.filter(
          (r) =>
            !savedRows.some(
              (sr) => sr.sessionId === r.sessionId && sr.studentId === r.studentId,
            ),
        )
        return [...filtered, ...savedRows]
      })
      setFeedback(`${savedRows.length} siswa yang belum tercatat ditandai Hadir.`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan kehadiran massal.')
    } finally {
      setIsMarkingBulk(false)
    }
  }

  const selectedHistoryStudent = students.find((s) => s.id === selectedHistoryStudentId)
  const historyRecordsForStudent = records.filter((r) => r.studentId === selectedHistoryStudentId)
  const historyHadir = historyRecordsForStudent.filter((r) => r.status === 'hadir').length
  const historyIzin = historyRecordsForStudent.filter((r) => r.status === 'izin').length
  const historyAlpa = historyRecordsForStudent.filter((r) => r.status === 'alpa').length

  const relevantSessionsForStudent = sessions.filter((ses) => {
    const hasRec = historyRecordsForStudent.some((r) => r.sessionId === ses.id)
    if (hasRec) return true
    if (ses.gradeLevel === 'Semua Kelas') return true
    return ses.gradeLevel === selectedHistoryStudent?.gradeLevel
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelola Absensi Siswa"
        description="Pencatatan kehadiran manual setiap pertemuan oleh pengajar (satu catatan per siswa per pertemuan)."
        action={
          <Button variant="primary" onClick={() => setShowNewSessionForm((prev) => !prev)}>
            <Plus className="h-4 w-4" />
            <span>Pertemuan Baru</span>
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

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
        >
          {feedback}
        </div>
      )}

      {showNewSessionForm && (
        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">Buat Pertemuan Absensi Baru</h2>
          <form
            onSubmit={(e) => void handleCreateSession(e)}
            className="mt-4 grid gap-4 sm:grid-cols-3"
          >
            <div>
              <label htmlFor="ses-date" className="block text-xs font-medium text-slate-700">
                Tanggal Pertemuan
              </label>
              <input
                id="ses-date"
                type="date"
                required
                disabled={isCreatingSession}
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ses-title" className="block text-xs font-medium text-slate-700">
                Judul / Topik Pertemuan
              </label>
              <input
                id="ses-title"
                type="text"
                required
                disabled={isCreatingSession}
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="Contoh: Pertemuan 1 — Fungsi & Persamaan Kuadrat"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>

            <div>
              <label htmlFor="ses-grade" className="block text-xs font-medium text-slate-700">
                Sasaran Kelas
              </label>
              <select
                id="ses-grade"
                disabled={isCreatingSession}
                value={sessionGrade}
                onChange={(e) => setSessionGrade(e.target.value as GradeLevel | 'Semua Kelas')}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              >
                <option value="Semua Kelas">Semua Kelas</option>
                <option value="Kelas X">Kelas X</option>
                <option value="Kelas XI">Kelas XI</option>
                <option value="Kelas XII">Kelas XII</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ses-notes" className="block text-xs font-medium text-slate-700">
                Catatan Pertemuan (Opsional)
              </label>
              <input
                id="ses-notes"
                type="text"
                disabled={isCreatingSession}
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                placeholder="Catatan singkat materi yang dibahas"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>

            <div className="flex justify-end gap-2 sm:col-span-3">
              <Button
                variant="outline"
                disabled={isCreatingSession}
                onClick={() => setShowNewSessionForm(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={isCreatingSession}>
                {isCreatingSession ? 'Menyimpan...' : 'Simpan & Isi Absensi'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tab Mode Absensi */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('catat')}
          className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium ${
            activeTab === 'catat'
              ? 'bg-blue-700 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          Catat per Pertemuan
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('riwayat')}
          className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium ${
            activeTab === 'riwayat'
              ? 'bg-blue-700 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          Riwayat per Siswa
        </button>
      </div>

      {isLoading ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">Memuat data pertemuan dan absensi...</p>
        </Card>
      ) : activeTab === 'catat' ? (
        sessions.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              Belum ada sesi pertemuan yang dicatat.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Klik tombol <strong>Pertemuan Baru</strong> di kanan atas untuk memulai absensi.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            <Card className="p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex-1">
                  <label
                    htmlFor="select-session"
                    className="block text-xs font-medium text-slate-600"
                  >
                    Pilih Pertemuan untuk Dicatat / Dikoreksi
                  </label>
                  <select
                    id="select-session"
                    value={selectedSessionId}
                    onChange={(e) => {
                      setSelectedSessionId(e.target.value)
                      setConfirmDeleteSession(false)
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {sessions.map((ses) => (
                      <option key={ses.id} value={ses.id}>
                        {ses.sessionDate} — {ses.title} ({ses.gradeLevel})
                      </option>
                    ))}
                  </select>
                </div>

                {currentSession && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isMarkingBulk || studentsForCurrentSession.length === 0}
                      onClick={() => void handleMarkUnrecordedAsHadir()}
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>
                        {isMarkingBulk ? 'Menyimpan...' : 'Tandai Belum Tercatat → Hadir'}
                      </span>
                    </Button>

                    {confirmDeleteSession ? (
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={isDeletingSession}
                          onClick={() => void handleDeleteCurrentSession()}
                        >
                          {isDeletingSession ? 'Menghapus...' : 'Ya, Hapus Pertemuan'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isDeletingSession}
                          onClick={() => setConfirmDeleteSession(false)}
                        >
                          Batal
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="danger"
                        size="sm"
                        aria-label="Hapus pertemuan ini"
                        onClick={() => setConfirmDeleteSession(true)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {currentSession?.notes && (
                <p className="mt-2 text-xs text-slate-500">Catatan: {currentSession.notes}</p>
              )}
            </Card>

            {currentSession &&
              (studentsForCurrentSession.length === 0 ? (
                <Card className="p-8 text-center">
                  <p className="text-sm text-slate-600">
                    Belum ada siswa aktif untuk sasaran <strong>{currentSession.gradeLevel}</strong>
                    . Tambahkan siswa di menu <strong>Kelola Siswa</strong> terlebih dahulu.
                  </p>
                </Card>
              ) : (
                <Card className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                          <th className="px-4 py-3">Nama Siswa</th>
                          <th className="px-4 py-3">Kelas</th>
                          <th className="px-4 py-3">Status Kehadiran</th>
                          <th className="px-4 py-3">Keterangan (Opsional)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {studentsForCurrentSession.map((student) => {
                          const rec = records.find(
                            (r) =>
                              r.sessionId === currentSession.id && r.studentId === student.id,
                          )
                          const rowKey = `${currentSession.id}:${student.id}`
                          const isBusy = busyKey === rowKey
                          const noteValue = getNoteValue(
                            currentSession.id,
                            student.id,
                            rec?.note ?? '',
                          )

                          return (
                            <tr key={student.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3.5 font-semibold text-slate-900">
                                {student.fullName}
                              </td>
                              <td className="px-4 py-3.5">
                                <Badge variant="blue">{student.gradeLevel ?? 'Kelas X'}</Badge>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="inline-flex items-center gap-1.5">
                                  {statusOptions.map((opt) => {
                                    const isSelected = rec?.status === opt.value
                                    return (
                                      <button
                                        key={opt.value}
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() =>
                                          void handleSetStatus(
                                            currentSession.id,
                                            student.id,
                                            opt.value,
                                            rec?.note ?? '',
                                          )
                                        }
                                        className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                                          isSelected
                                            ? opt.activeClass
                                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    )
                                  })}
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <input
                                  type="text"
                                  placeholder={
                                    rec
                                      ? 'Ketik keterangan (otomatis simpan)...'
                                      : 'Pilih status terlebih dahulu atau isi catatan...'
                                  }
                                  value={noteValue}
                                  onChange={(e) =>
                                    setDraftNotes((prev) => ({
                                      ...prev,
                                      [rowKey]: e.target.value,
                                    }))
                                  }
                                  onBlur={() =>
                                    void handleNoteBlur(currentSession.id, student.id, rec)
                                  }
                                  aria-label={`Keterangan kehadiran ${student.fullName}`}
                                  className="w-full min-w-48 rounded-md border border-slate-300 px-2.5 py-1 text-xs focus:border-blue-600 focus:outline-none"
                                />
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              ))}
          </div>
        )
      ) : students.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">Belum ada akun siswa terdaftar.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="sm:w-96">
                <label
                  htmlFor="select-history-student"
                  className="block text-xs font-medium text-slate-600"
                >
                  Pilih Siswa untuk Melihat Riwayat Kehadiran Lengkap
                </label>
                <select
                  id="select-history-student"
                  value={selectedHistoryStudentId}
                  onChange={(e) => setSelectedHistoryStudentId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.gradeLevel ?? 'Kelas X'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <Badge variant="green">Hadir: {historyHadir}</Badge>
                <Badge variant="amber">Izin: {historyIzin}</Badge>
                <Badge variant="red">Alpa: {historyAlpa}</Badge>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            {relevantSessionsForStudent.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-600">
                Belum ada riwayat pertemuan untuk siswa ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <th className="px-4 py-3">Tanggal</th>
                      <th className="px-4 py-3">Pertemuan</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {relevantSessionsForStudent.map((ses) => {
                      const rec = historyRecordsForStudent.find((r) => r.sessionId === ses.id)
                      const matchedOpt = statusOptions.find((o) => o.value === rec?.status)

                      return (
                        <tr key={ses.id} className="hover:bg-slate-50/70">
                          <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                            {ses.sessionDate}
                          </td>
                          <td className="px-4 py-3.5 font-medium text-slate-900">{ses.title}</td>
                          <td className="px-4 py-3.5">
                            {matchedOpt ? (
                              <Badge variant={matchedOpt.badgeVariant}>{matchedOpt.label}</Badge>
                            ) : (
                              <Badge variant="slate">Belum Dicatat</Badge>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-slate-600">{rec?.note || '-'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
