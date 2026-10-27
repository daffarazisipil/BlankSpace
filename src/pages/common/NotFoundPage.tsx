import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="max-w-md p-6 text-center sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Error 404</p>
        <h1 className="mt-2 text-xl font-bold text-slate-900">Halaman Tidak Ditemukan</h1>
        <p className="mt-2 text-sm text-slate-600">
          Alamat halaman yang Anda tuju tidak tersedia. Silakan kembali ke halaman masuk atau
          dashboard.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/login">
            <Button variant="primary">Ke Halaman Login</Button>
          </Link>
          <Link to="/siswa/dashboard">
            <Button variant="outline">Dashboard Siswa</Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
