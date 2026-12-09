import { ArrowLeft, ArrowRight, CheckCircle2, GraduationCap, Presentation } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button, ButtonLink } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { DemoBanner } from '../components/ui/DemoBanner'
import { Logo } from '../components/ui/Logo'
import { ErrorState } from '../components/ui/StateFeedback'
import type { EducationLevel, UserRole } from '../types/domain'

export function RegisterPage() {
  const [role, setRole] = useState<UserRole>('siswa')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [level, setLevel] = useState<EducationLevel>('SMA')
  const [subjectSpecialization, setSubjectSpecialization] = useState('Matematika')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [isPreviewSubmitted, setIsPreviewSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsPreviewSubmitted(false)

    if (fullName.trim().length < 3) {
      setValidationError('Nama lengkap minimal terdiri dari 3 karakter.')
      return
    }
    if (!email.trim().includes('@') || !email.trim().includes('.')) {
      setValidationError('Mohon masukkan format alamat email yang valid.')
      return
    }
    if (password.length < 8) {
      setValidationError('Kata sandi minimal 8 karakter untuk menjaga keamanan akun nantinya.')
      return
    }
    if (password !== confirmPassword) {
      setValidationError('Konfirmasi kata sandi belum sama dengan kata sandi utama.')
      return
    }

    setValidationError(null)
    setIsPreviewSubmitted(true)
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-10 sm:px-6">
        <DemoBanner
          compact
          title="Pendaftaran Mandiri Publik Ditutup - Akses Khusus Akun Buatan Pemilik"
          description="Akun blankspace hanya dibuatkan oleh pemilik/admin. Halaman pratinjau pendaftaran Fase 1 ini dipertahankan sementara sebagai arsip UI; untuk masuk silakan gunakan halaman Masuk Akun."
        />

        <Card padding="lg" className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">
              Informasi Akun blankspace
            </h1>
            <Badge variant="demo">Khusus Admin</Badge>
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Lengkapi simulasi formulir di bawah ini sesuai jenis pengguna yang ingin ditinjau.
          </p>

          {/* Pemilih Peran */}
          <div
            role="radiogroup"
            aria-label="Daftar sebagai"
            className="mt-5 grid grid-cols-2 gap-2.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={role === 'siswa'}
              onClick={() => {
                setRole('siswa')
                setIsPreviewSubmitted(false)
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                role === 'siswa'
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>Akun Siswa</span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={role === 'pengajar'}
              onClick={() => {
                setRole('pengajar')
                setIsPreviewSubmitted(false)
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                role === 'pengajar'
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Presentation className="h-4 w-4" aria-hidden="true" />
              <span>Akun Pengajar</span>
            </button>
          </div>

          {validationError ? (
            <div className="mt-5">
              <ErrorState title="Validasi Formulir" message={validationError} />
            </div>
          ) : null}

          {isPreviewSubmitted ? (
            <div
              role="status"
              className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">
                    Pratinjau Formulir Tervalidasi untuk {fullName.trim()}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-900">
                    Catatan transparan: Akun <strong>tidak</strong> dibuat secara nyata karena
                    database Supabase baru akan dihubungkan pada Fase 2. Anda dapat meninjau
                    tampilan dashboard demonstrasi melalui tautan berikut:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <ButtonLink
                      to={role === 'siswa' ? '/siswa' : '/pengajar'}
                      variant="primary"
                      size="sm"
                    >
                      <span>
                        Lihat {role === 'siswa' ? 'Dashboard Siswa' : 'Dashboard Pengajar'} (Demo)
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </ButtonLink>
                    <ButtonLink to="/program" variant="outline" size="sm">
                      Lihat Katalog Program
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-xs font-semibold text-slate-700"
              >
                Nama Lengkap
              </label>
              <input
                id="reg-fullname"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={
                  role === 'siswa' ? 'Contoh: Nadia Putri Maharani' : 'Contoh: Hendra Wijaya, M.Sc.'
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700">
                Alamat Email
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email-sekolah.id"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
              />
            </div>

            {role === 'siswa' ? (
              <div>
                <label
                  htmlFor="reg-level"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Jenjang Pendidikan Saat Ini
                </label>
                <select
                  id="reg-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as EducationLevel)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600"
                >
                  <option value="SD">Sekolah Dasar (SD — Kelas 4–6)</option>
                  <option value="SMP">Sekolah Menengah Pertama (SMP — Kelas 7–9)</option>
                  <option value="SMA">Sekolah Menengah Atas (SMA — Kelas 10–12)</option>
                </select>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="reg-subject"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Bidang Studi Utama yang Diampu
                </label>
                <select
                  id="reg-subject"
                  value={subjectSpecialization}
                  onChange={(e) => setSubjectSpecialization(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600"
                >
                  <option value="Matematika">Matematika &amp; Penalaran Kuantitatif</option>
                  <option value="IPA & Sains">IPA Terpadu, Fisika, Kimia, &amp; Biologi</option>
                  <option value="Bahasa & Literasi">
                    Bahasa Indonesia, Bahasa Inggris, &amp; Literasi
                  </option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Kata Sandi
                </label>
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 karakter"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-confirm-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Konfirmasi Kata Sandi
                </label>
                <input
                  id="reg-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" size="md" fullWidth>
              Uji Pendaftaran Akun (Mode UI)
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600">
            Sudah memiliki akun?{' '}
            <Link to="/masuk" className="font-semibold text-blue-700 hover:underline">
              Buka Halaman Masuk (UI)
            </Link>
          </p>
        </Card>
      </main>
    </div>
  )
}
