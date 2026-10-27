import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { BookOpen, CalendarCheck, ClipboardCheck } from 'lucide-react'
import { DemoBanner } from '../../components/layout/DemoBanner'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useAuth } from '../../context/authContextStore'

export function LoginPage() {
  const navigate = useNavigate()
  const { isConfigured, isLoading, profile, authError, signIn } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  if (isConfigured && !isLoading && profile && profile.isActive) {
    const target = profile.role === 'teacher' ? '/pengajar/dashboard' : '/siswa/dashboard'
    return <Navigate to={target} replace />
  }

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const normalized = email.trim().toLowerCase()

    if (!normalized || !password) {
      setFormError('Masukkan alamat email dan kata sandi terlebih dahulu.')
      return
    }

    if (!isConfigured) {
      setFormError(
        'Konfigurasi Supabase belum diatur. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY telah terisi.',
      )
      return
    }

    setIsSubmitting(true)
    const result = await signIn(normalized, password)
    setIsSubmitting(false)

    if (!result.ok) {
      setFormError(result.error ?? 'Gagal masuk ke akun.')
      return
    }

    navigate(result.role === 'teacher' ? '/pengajar/dashboard' : '/siswa/dashboard', {
      replace: true,
    })
  }

  const displayedError = formError ?? authError

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <DemoBanner />

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* Kolom Informasi Singkat */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-lg bg-blue-950 px-3 py-1.5 text-xs font-semibold text-white">
              <span>Bimbel Matematika SMA</span>
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Portal Belajar Matematika SMA yang Ringkas dan Terarah
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Akses materi kelas X, XI, dan XII, kerjakan latihan soal pilihan ganda tanpa batas
              waktu, dan pantau rekap kehadiran pertemuan dalam satu tempat.
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Materi Terstruktur</p>
                  <p className="text-xs text-slate-600">
                    Ringkasan rumus, contoh penyelesaian, modul PDF, dan tautan video pembahasan.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <ClipboardCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Kuis Tanpa Batas Waktu</p>
                  <p className="text-xs text-slate-600">
                    Fokus memahami perhitungan tanpa tekanan stopwatch, lengkap dengan pembahasan.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <CalendarCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Rekap Kehadiran Jelas</p>
                  <p className="text-xs text-slate-600">
                    Catatan kehadiran setiap pertemuan yang dikelola langsung oleh pengajar.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kartu Login */}
          <div className="lg:col-span-6">
            <Card className="p-6 sm:p-8">
              <h2 className="text-lg font-bold text-slate-900">Masuk ke Akun</h2>
              <p className="mt-1 text-sm text-slate-600">
                Gunakan email dan kata sandi akun Siswa atau Pengajar yang terdaftar.
              </p>

              {displayedError && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                >
                  {displayedError}
                </div>
              )}

              <form onSubmit={(e) => void handleFormSubmit(e)} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                    Kata Sandi
                  </label>
                  <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                  />
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? 'Memverifikasi Akun...' : 'Masuk'}
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
