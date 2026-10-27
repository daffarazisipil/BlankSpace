import { useEffect, useState, type FormEvent } from 'react'
import { KeyRound, UserPlus } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../context/authContextStore'
import {
  createStudentAccount,
  fetchStudents,
  resetStudentPassword,
  setStudentActiveStatus,
  updateStudentProfile,
} from '../../services/studentsService'
import type { GradeLevel, UserProfile } from '../../types/domain'

const gradeOptions: GradeLevel[] = ['Kelas X', 'Kelas XI', 'Kelas XII']

export function TeacherStudentsPage() {
  const { isConfigured } = useAuth()

  const [displayedStudents, setDisplayedStudents] = useState<UserProfile[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(isConfigured)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const [showForm, setShowForm] = useState(false)
  const [editingStudent, setEditingStudent] = useState<UserProfile | null>(null)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>('Kelas X')
  const [isSavingForm, setIsSavingForm] = useState(false)

  const [resetTarget, setResetTarget] = useState<UserProfile | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [isResetting, setIsResetting] = useState(false)
  const [busyStudentId, setBusyStudentId] = useState<string | null>(null)

  useEffect(() => {
    if (!isConfigured) return
    let active = true

    fetchStudents()
      .then((rows) => {
        if (!active) return
        setDisplayedStudents(rows)
        setErrorMsg(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat daftar siswa.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured])

  const openCreateForm = () => {
    setEditingStudent(null)
    setFullName('')
    setEmail('')
    setPassword('')
    setGradeLevel('Kelas X')
    setResetTarget(null)
    setShowForm(true)
    setErrorMsg(null)
    setFeedback(null)
  }

  const openEditForm = (student: UserProfile) => {
    setEditingStudent(student)
    setFullName(student.fullName)
    setEmail(student.email)
    setPassword('')
    setGradeLevel(student.gradeLevel ?? 'Kelas X')
    setResetTarget(null)
    setShowForm(true)
    setErrorMsg(null)
    setFeedback(null)
  }

  const openResetPassword = (student: UserProfile) => {
    setShowForm(false)
    setResetTarget(student)
    setNewPassword('')
    setErrorMsg(null)
    setFeedback(null)
  }

  const handleSubmitForm = async (e: FormEvent) => {
    e.preventDefault()
    if (isSavingForm) return
    setErrorMsg(null)
    setFeedback(null)

    if (fullName.trim().length < 2) {
      setErrorMsg('Nama lengkap siswa minimal 2 karakter.')
      return
    }

    setIsSavingForm(true)
    try {
      if (editingStudent) {
        const updated = await updateStudentProfile(editingStudent.id, {
          fullName,
          gradeLevel,
        })
        setDisplayedStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
        setFeedback(`Profil siswa "${updated.fullName}" berhasil diperbarui di database.`)
      } else {
        if (password.length < 6) {
          setErrorMsg('Kata sandi awal siswa minimal 6 karakter.')
          setIsSavingForm(false)
          return
        }
        const created = await createStudentAccount({
          fullName,
          email,
          password,
          gradeLevel,
        })
        setDisplayedStudents((prev) => [created, ...prev.filter((s) => s.id !== created.id)])
        setFeedback(
          `Akun siswa "${created.fullName}" (${created.email}) berhasil dibuat dan siap digunakan login.`,
        )
      }
      setShowForm(false)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan data akun siswa.')
    } finally {
      setIsSavingForm(false)
    }
  }

  const handleResetPasswordSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!resetTarget || isResetting) return
    setErrorMsg(null)
    setFeedback(null)

    if (newPassword.length < 6) {
      setErrorMsg('Kata sandi baru minimal 6 karakter.')
      return
    }

    setIsResetting(true)
    try {
      await resetStudentPassword(resetTarget.id, newPassword)
      setFeedback(`Kata sandi untuk "${resetTarget.fullName}" berhasil diperbarui.`)
      setResetTarget(null)
      setNewPassword('')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memperbarui kata sandi siswa.')
    } finally {
      setIsResetting(false)
    }
  }

  const handleToggleActive = async (student: UserProfile) => {
    setErrorMsg(null)
    setFeedback(null)

    setBusyStudentId(student.id)
    try {
      const updated = await setStudentActiveStatus(student.id, !student.isActive)
      setDisplayedStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
      setFeedback(
        `Status akun "${updated.fullName}" diubah menjadi ${updated.isActive ? 'Aktif' : 'Nonaktif'}.`,
      )
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengubah status akun siswa.')
    } finally {
      setBusyStudentId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelola Akun Siswa"
        description="Tambah akun login siswa, perbarui nama/kelas, reset kata sandi, atau atur status aktif akun."
        action={
          <Button variant="primary" onClick={openCreateForm}>
            <UserPlus className="h-4 w-4" />
            <span>Tambah Siswa</span>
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

      {/* Formulir Tambah / Edit Siswa */}
      {showForm && (
        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">
            {editingStudent ? 'Edit Profil Siswa' : 'Buat Akun Login Siswa Baru'}
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            {editingStudent
              ? 'Perbarui nama lengkap dan penempatan jenjang kelas siswa.'
              : 'Siswa dapat langsung masuk menggunakan alamat email dan kata sandi awal yang Anda buat di sini.'}
          </p>

          <form onSubmit={(e) => void handleSubmitForm(e)} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="student-name" className="block text-xs font-medium text-slate-700">
                Nama Lengkap Siswa
              </label>
              <input
                id="student-name"
                type="text"
                required
                disabled={isSavingForm}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Bima Sakti"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>

            <div>
              <label htmlFor="student-grade" className="block text-xs font-medium text-slate-700">
                Jenjang Kelas
              </label>
              <select
                id="student-grade"
                disabled={isSavingForm}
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

            <div>
              <label htmlFor="student-email" className="block text-xs font-medium text-slate-700">
                Email Login Siswa
              </label>
              <input
                id="student-email"
                type="email"
                required
                disabled={isSavingForm || Boolean(editingStudent && isConfigured)}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="bima@siswa.bimbel.id"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            {!editingStudent && (
              <div>
                <label
                  htmlFor="student-password"
                  className="block text-xs font-medium text-slate-700"
                >
                  Kata Sandi Awal (Min. 6 Karakter)
                </label>
                <input
                  id="student-password"
                  type="password"
                  required={isConfigured}
                  minLength={6}
                  disabled={isSavingForm}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button variant="outline" disabled={isSavingForm} onClick={() => setShowForm(false)}>
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={isSavingForm}>
                {isSavingForm
                  ? 'Menyimpan...'
                  : editingStudent
                    ? 'Simpan Perubahan'
                    : 'Buat Akun Siswa'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Formulir Reset Kata Sandi Siswa */}
      {resetTarget && (
        <Card className="border-blue-200 p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">
            Reset Kata Sandi — {resetTarget.fullName}
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Masukkan kata sandi baru untuk akun <strong>{resetTarget.email}</strong>.
          </p>

          <form
            onSubmit={(e) => void handleResetPasswordSubmit(e)}
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label htmlFor="reset-password" className="block text-xs font-medium text-slate-700">
                Kata Sandi Baru (Min. 6 Karakter)
              </label>
              <input
                id="reset-password"
                type="password"
                required
                minLength={6}
                disabled={isResetting}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Ketik kata sandi baru..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={isResetting}
                onClick={() => setResetTarget(null)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={isResetting}>
                {isResetting ? 'Memperbarui...' : 'Simpan Sandi Baru'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tabel Daftar Siswa */}
      {isLoading ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">Memuat daftar akun siswa dari database...</p>
        </Card>
      ) : displayedStudents.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-medium text-slate-700">Belum ada akun siswa terdaftar.</p>
          <p className="mt-1 text-xs text-slate-500">
            Klik tombol <strong>Tambah Siswa</strong> di kanan atas untuk mendaftarkan siswa
            pertama.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3">Nama & Email</th>
                  <th className="px-4 py-3">Kelas</th>
                  <th className="px-4 py-3">Terdaftar</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {displayedStudents.map((student) => {
                  const isBusy = busyStudentId === student.id
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{student.fullName}</p>
                        <p className="text-xs text-slate-500">{student.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="blue">{student.gradeLevel ?? 'Kelas X'}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{student.joinedAt || '-'}</td>
                      <td className="px-4 py-3.5">
                        {student.isActive ? (
                          <Badge variant="green">Aktif</Badge>
                        ) : (
                          <Badge variant="slate">Nonaktif</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => openEditForm(student)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => openResetPassword(student)}
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>Reset Sandi</span>
                          </Button>
                          <Button
                            variant={student.isActive ? 'danger' : 'secondary'}
                            size="sm"
                            disabled={isBusy}
                            onClick={() => void handleToggleActive(student)}
                          >
                            {isBusy
                              ? 'Memproses...'
                              : student.isActive
                                ? 'Nonaktifkan'
                                : 'Aktifkan'}
                          </Button>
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
