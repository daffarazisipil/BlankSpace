import { Link, useLocation } from 'react-router-dom'
import { Logo } from '../ui/Logo'

export function PublicFooter() {
  const { pathname } = useLocation()
  const isDarkHome = pathname === '/'

  return (
    <footer
      className={
        isDarkHome
          ? 'border-t border-[#f2f1ee]/15 bg-[#0b0c0f] text-[#f2f1ee]/70'
          : 'border-t border-slate-800 bg-navy-950 text-slate-300'
      }
    >
      <div
        className={`mx-auto max-w-7xl px-4 py-12 sm:px-6 ${
          isDarkHome ? 'lg:pr-28 lg:pl-8' : 'lg:px-8'
        }`}
      >
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Logo variant="inverted" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Kanvas belajar interaktif untuk membangun logika sains dan matematika dari nol lewat
              teks mikro, simulasi papan tulis 2D, dan peta konsep progresif. Gratis dan langsung
              bisa dicoba tanpa akun.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Navigasi Beranda
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="/#filosofi" className="transition-colors hover:text-white">
                  Filosofi
                </a>
              </li>
              <li>
                <a href="/#prinsip" className="transition-colors hover:text-white">
                  Prinsip
                </a>
              </li>
              <li>
                <a href="/#cara-kerja" className="transition-colors hover:text-white">
                  Cara Kerja
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Ruang Belajar
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/mindmap" className="transition-colors hover:text-white">
                  Peta Belajar
                </Link>
              </li>
              <li>
                <Link to="/lesson/phy-01-intro" className="transition-colors hover:text-white">
                  Mulai dari Nol
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} blankspace. Kanvas Belajar Interaktif.</p>
          <p>Dirancang untuk membangun pemahaman akar konsep tanpa hafalan rumus.</p>
        </div>
      </div>
    </footer>
  )
}
