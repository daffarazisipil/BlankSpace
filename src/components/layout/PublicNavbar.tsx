import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ButtonLink } from '../ui/Button'
import { BlankspaceMark, Logo } from '../ui/Logo'

interface AnchorNavItem {
  label: string
  href: string
}

const SECTION_LINKS: AnchorNavItem[] = [
  { label: 'Filosofi', href: '/#filosofi' },
  { label: 'Prinsip', href: '/#prinsip' },
  { label: 'Cara Kerja', href: '/#cara-kerja' },
]

export function PublicNavbar() {
  const location = useLocation()
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null)
  const routeKey = `${location.pathname}${location.search}`
  const isMobileMenuOpen = openMenuKey === routeKey
  const isDarkHome = location.pathname === '/'

  const toggleMobileMenu = () => {
    setOpenMenuKey((prev) => (prev === routeKey ? null : routeKey))
  }

  const closeMobileMenu = () => {
    setOpenMenuKey(null)
  }

  if (isDarkHome) {
    return (
      <header className="sticky top-0 z-50 border-b border-[#f2f1ee]/15 bg-[#121316]/95 text-[#f2f1ee] backdrop-blur-sm">
        <div className="flex h-12 w-full items-stretch justify-between">
          {/* Left: Geometric Brand Mark + Anchor Nav Links */}
          <div className="flex items-stretch">
            <Link
              to="/"
              aria-label="blankspace - Beranda"
              className="flex items-center gap-2.5 border-r border-[#f2f1ee]/15 px-3.5 text-white transition-colors hover:bg-white hover:text-[#0b0b0c]"
            >
              <BlankspaceMark className="h-3.5 w-auto shrink-0" />
              <span className="ac-brand-text text-[13px] font-extrabold uppercase leading-none tracking-[0.06em]">
                BLANKSPACE
              </span>
            </Link>

            <nav
              aria-label="Navigasi utama"
              className="hidden items-center gap-1 px-3 lg:flex"
            >
              {SECTION_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center px-3 py-1.5 font-hud text-[11px] font-medium uppercase tracking-[0.14em] text-[#f2f1ee]/75 transition-colors hover:bg-white hover:text-[#0b0b0c]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Right: 1 Primary CTA to Progressive Mindmap */}
          <div className="hidden items-stretch lg:flex">
            <Link
              to="/mindmap"
              className="flex items-center bg-white px-5 font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-[#0b0b0c] transition-opacity hover:opacity-85"
            >
              Buka Peta Belajar
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-expanded={isMobileMenuOpen}
            aria-controls="menu-navigasi-seluler"
            aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="flex w-12 items-center justify-center border-l border-[#f2f1ee]/15 text-[#f2f1ee] transition-colors hover:bg-white hover:text-[#0b0b0c] lg:hidden cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {isMobileMenuOpen ? (
          <div
            id="menu-navigasi-seluler"
            className="border-t border-[#f2f1ee]/15 bg-[#121316] px-4 py-4 lg:hidden"
          >
            <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
              {SECTION_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className="flex items-center px-3 py-2.5 font-hud text-xs font-medium uppercase tracking-[0.14em] text-[#f2f1ee]/80 hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </a>
              ))}

              <div className="mt-3 border-t border-[#f2f1ee]/15 pt-3">
                <Link
                  to="/mindmap"
                  onClick={closeMobileMenu}
                  className="flex h-11 w-full items-center justify-center bg-white font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-[#0b0b0c] hover:opacity-90"
                >
                  Buka Peta Belajar
                </Link>
              </div>
            </nav>
          </div>
        ) : null}
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {SECTION_LINKS.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center lg:flex">
          <ButtonLink to="/mindmap" variant="primary" size="sm">
            Buka Peta Belajar
          </ButtonLink>
        </div>

        <button
          type="button"
          onClick={toggleMobileMenu}
          aria-expanded={isMobileMenuOpen}
          aria-controls="menu-navigasi-seluler"
          aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer"
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {isMobileMenuOpen ? (
        <div
          id="menu-navigasi-seluler"
          className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden"
        >
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
            {SECTION_LINKS.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={closeMobileMenu}
                className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-3 border-t border-slate-100 pt-3">
              <ButtonLink
                to="/mindmap"
                variant="primary"
                size="md"
                onClick={closeMobileMenu}
                className="w-full"
              >
                Buka Peta Belajar
              </ButtonLink>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
