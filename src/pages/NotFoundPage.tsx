import { Compass, FileQuestion, Home } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { ButtonLink } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

export function NotFoundPage() {
  const location = useLocation()

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <Card padding="lg" className="w-full">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <FileQuestion className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-blue-700">
          Kesalahan 404
        </p>
        <h1 className="mt-1.5 text-2xl font-bold text-navy-900 sm:text-3xl">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Maaf, alamat <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800">{location.pathname}</code> tidak tersedia pada aplikasi blankspace. Silakan kembali ke beranda atau buka ruang Mindmap.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink to="/" variant="primary" size="md">
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </ButtonLink>
          <ButtonLink to="/mindmap" variant="outline" size="md">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Buka Mindmap</span>
          </ButtonLink>
        </div>
      </Card>
    </div>
  )
}
