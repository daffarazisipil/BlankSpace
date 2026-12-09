import { Outlet } from 'react-router-dom'
import { PublicFooter } from './PublicFooter'
import { PublicNavbar } from './PublicNavbar'

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>
      <PublicNavbar />
      <main id="konten-utama" className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  )
}
