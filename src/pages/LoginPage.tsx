import { ArrowLeft, ArrowRight, Eye, EyeOff, GraduationCap, Presentation } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button, ButtonLink } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { DemoBanner } from '../components/ui/DemoBanner'
import { Logo } from '../components/ui/Logo'
import { ErrorState } from '../components/ui/StateFeedback'
import type { UserRole } from '../types/domain'

export function LoginPage() {
  const navigate = useNavigate()
  const [role, setRole] = useState<UserRole>('siswa')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setValidationError('Silakan isi alamat email terlebih dahulu.')
      return
    }
    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setValidationError('Format alamat email belum sesuai (contoh: nama@demo-blankspace.id).')
      return
    }
    if (password.trim().length < 6) {
      setValidationError('Kata sandi minimal terdiri dari 6 karakter.')
      return
    }

    setValidationError(null)
    navigate('/mindmap', {
      state: {
        email: trimmedEmail,
        role,
      },
    })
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
          title="Masuk Akun blankspace (Mode Pratinjau)"
          description="Akun blankspace hanya dibuatkan oleh pemilik/admin. Setelah login berhasil, kamu langsung masuk ke ruang Mindmap dan bebas belajar kapan saja. Koneksi Supabase Auth nyata dijadwalkan di Fase 2."
        />

        <Card padding="lg" className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">
              Masuk ke blankspace
            </h1>
            <Badge variant="demo">UI Pratinjau</Badge>
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Gunakan email dan kata sandi yang sudah dibuatkan untuk membuka ruang belajar Mindmap.
          </p>

          {/* Pemilih Peran Pratinjau */}
          <div
            role="radiogroup"
            aria-label="Pilih peran pratinjau akun"
            className="mt-5 grid grid-cols-2 gap-2.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={role === 'siswa'}
              onClick={() => setRole('siswa')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                role === 'siswa'
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>Akun Pengguna</span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={role === 'pengajar'}
              onClick={() => setRole('pengajar')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                role === 'pengajar'
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Presentation className="h-4 w-4" aria-hidden="true" />
              <span>Admin Pemilik</span>
            </button>
          </div>

          {validationError ? (
            <div className="mt-5">
              <ErrorState title="Periksa Kembali Input Anda" message={validationError} />
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Alamat Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  role === 'siswa'
                    ? 'nama@demo-blankspace.id'
                    : 'admin@demo-blankspace.id'
                }
                aria-invalid={Boolean(validationError && !email.trim())}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Kata Sandi
                </label>
                <span className="text-xs text-slate-400">
                  Reset sandi melalui pemilik akun
                </span>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" variant="primary" size="md" fullWidth>
              Masuk ke Mindmap
            </Button>
          </form>

          {/* Pintasan Langsung Pratinjau */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="text-xs font-semibold text-slate-500">
              Atau langsung tinjau halaman pasca-login tanpa mengisi formulir:
            </p>
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <ButtonLink to="/mindmap" variant="subtle" size="sm" fullWidth>
                <span>Buka Halaman Mindmap</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
              {role === 'pengajar' ? (
                <ButtonLink to="/pengajar" variant="outline" size="sm" fullWidth>
                  <span>Panel Admin Demo</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </ButtonLink>
              ) : (
                <ButtonLink to="/siswa" variant="outline" size="sm" fullWidth>
                  <span>Arsip Modul Fase 1</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </ButtonLink>
              )}
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-600">
            Belum memiliki akun? Hubungi pemilik <strong>blankspace</strong> untuk dibuatkan akses.
          </p>
        </Card>
      </main>
    </div>
  )
}
