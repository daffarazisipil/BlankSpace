import { Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { UserRole } from '../../types/domain'
import { Logo } from '../ui/Logo'

export interface DashboardNavItem {
  id: string
  label: string
  icon?: ReactNode
  badgeText?: string
}

interface DashboardLayoutProps {
  role: UserRole
  pageTitle: string
  pageSubtitle?: string
  userName: string
  userMeta: string
  navItems: DashboardNavItem[]
  activeSection: string
  onSelectSection: (id: string) => void
  isDark: boolean
  onToggleTheme: () => void
  children: ReactNode
}

export function DashboardLayout({
  role,
  pageTitle,
  userName,
  userMeta,
  navItems,
  activeSection,
  onSelectSection,
  isDark,
  onToggleTheme,
  children,
}: DashboardLayoutProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!isMobileSidebarOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileSidebarOpen(false)
        menuTriggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMobileSidebarOpen])

  const closeMobileSidebar = () => {
    setIsMobileSidebarOpen(false)
    menuTriggerRef.current?.focus()
  }

  const handleSelect = (id: string) => {
    onSelectSection(id)
    setIsMobileSidebarOpen(false)
  }

  const oppositeRolePath = role === 'siswa' ? '/pengajar' : '/siswa'
  const oppositeRoleLabel = role === 'siswa' ? 'Buka Demo Pengajar' : 'Buka Demo Siswa'

  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d10]'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115] focus-visible:ring-offset-2 focus-visible:ring-offset-white'

  const railBg = isDark
    ? 'border-[#1f222a] bg-[#0c0d10] text-[#f4f3ef]'
    : 'border-[#e6e4dd] bg-[#fafaf8] text-[#101115]'

  const mutedText = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const dividerBorder = isDark ? 'border-[#1f222a]' : 'border-[#e6e4dd]'

  const renderSidebarContent = () => (
    <div className={`flex h-full flex-col justify-between border-r px-5 py-7 ${railBg}`}>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-2 px-1">
          <div className="min-w-0">
            <Logo variant={isDark ? 'inverted' : 'default'} />
            <p className={`mt-1.5 text-xs font-medium ${mutedText}`}>
              {role === 'siswa' ? 'Ruang Belajar Siswa' : 'Ruang Kerja Pengajar'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeMobileSidebar}
            aria-label="Tutup daftar navigasi"
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg lg:hidden cursor-pointer ${mutedText} ${
              isDark ? 'hover:bg-white/5 hover:text-[#f4f3ef]' : 'hover:bg-black/5 hover:text-[#101115]'
            } ${focusRing}`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label={`Menu utama ${role}`} className="mt-8 space-y-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
                className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3.5 text-left text-sm transition-colors cursor-pointer ${focusRing} ${
                  isActive
                    ? isDark
                      ? 'bg-[#f4f3ef] font-bold text-[#101115]'
                      : 'bg-[#101115] font-bold text-white'
                    : isDark
                      ? 'font-medium text-[#9ea2b0] hover:bg-white/[0.05] hover:text-[#f4f3ef]'
                      : 'font-medium text-[#52555f] hover:bg-black/[0.04] hover:text-[#101115]'
                }`}
              >
                <span className="truncate">{item.label}</span>
                {item.badgeText ? (
                  <span
                    className={`ml-2 shrink-0 text-[11px] font-medium ${
                      isActive
                        ? isDark
                          ? 'text-[#101115]/75'
                          : 'text-white/80'
                        : mutedText
                    }`}
                  >
                    {item.badgeText}
                  </span>
                ) : null}
              </button>
            )
          })}
        </nav>
      </div>

      <div className={`mt-6 border-t pt-5 ${dividerBorder}`}>
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={onToggleTheme}
            data-theme-toggle="true"
            aria-label={isDark ? 'Ubah ke Mode Putih' : 'Ubah ke Mode Hitam'}
            className={`flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2 text-left text-xs font-medium transition-colors cursor-pointer ${mutedText} ${
              isDark ? 'hover:bg-white/[0.05] hover:text-[#f4f3ef]' : 'hover:bg-black/[0.04] hover:text-[#101115]'
            } ${focusRing}`}
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Mode Putih</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Mode Hitam</span>
              </>
            )}
          </button>

          <Link
            to="/mindmap"
            onClick={() => setIsMobileSidebarOpen(false)}
            className={`flex min-h-10 items-center rounded-lg px-2 text-xs font-semibold transition-colors ${mutedText} ${
              isDark ? 'hover:bg-white/[0.05] hover:text-[#f4f3ef]' : 'hover:bg-black/[0.04] hover:text-[#101115]'
            } ${focusRing}`}
          >
            Mindmap
          </Link>

          <Link
            to={oppositeRolePath}
            onClick={() => setIsMobileSidebarOpen(false)}
            className={`flex min-h-10 items-center rounded-lg px-2 text-xs font-medium transition-colors ${mutedText} ${
              isDark ? 'hover:bg-white/[0.05] hover:text-[#f4f3ef]' : 'hover:bg-black/[0.04] hover:text-[#101115]'
            } ${focusRing}`}
          >
            {oppositeRoleLabel}
          </Link>

          <Link
            to="/"
            onClick={() => setIsMobileSidebarOpen(false)}
            className={`flex min-h-10 items-center rounded-lg px-2 text-xs font-medium transition-colors ${mutedText} ${
              isDark ? 'hover:bg-white/[0.05] hover:text-[#f4f3ef]' : 'hover:bg-black/[0.04] hover:text-[#101115]'
            } ${focusRing}`}
          >
            Kembali ke Beranda
          </Link>
        </div>

        <div className="mt-5 px-2">
          <p className="truncate text-xs font-semibold">{userName}</p>
          <p className={`mt-0.5 truncate text-[11px] ${mutedText}`}>
            {userMeta} · Data Demo Fase 1
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <div
      data-dashboard-theme={isDark ? 'dark' : 'light'}
      className={`min-h-screen transition-colors duration-200 lg:flex ${
        isDark ? 'bg-[#101115] text-[#f4f3ef]' : 'bg-white text-[#101115]'
      }`}
    >
      <a
        href="#isi-dashboard"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#f4f3ef] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#101115]"
      >
        Lewati ke konten utama
      </a>

      {/* Desktop Left Outline Rail */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Navigation Drawer */}
      {isMobileSidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigasi dashboard">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={closeMobileSidebar}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      ) : null}

      {/* Main Clean Reading Column */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col overflow-x-clip lg:pl-64">
        {/* Slim Mobile-Only Top Bar */}
        <header
          className={`sticky top-0 z-20 flex h-14 items-center justify-between border-b px-4 lg:hidden ${
            isDark
              ? 'border-[#1f222a] bg-[#101115]/95 backdrop-blur-sm'
              : 'border-[#e6e4dd] bg-white/95 backdrop-blur-sm'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={isMobileSidebarOpen}
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg cursor-pointer ${
                isDark ? 'text-[#f4f3ef] hover:bg-white/5' : 'text-[#101115] hover:bg-black/5'
              } ${focusRing}`}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="truncate text-sm font-bold">{pageTitle}</span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Ubah ke Mode Putih' : 'Ubah ke Mode Hitam'}
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg cursor-pointer ${mutedText} ${
              isDark ? 'hover:bg-white/5 hover:text-[#f4f3ef]' : 'hover:bg-black/5 hover:text-[#101115]'
            } ${focusRing}`}
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </header>

        <main
          id="isi-dashboard"
          className="mx-auto w-full min-w-0 max-w-[920px] flex-1 px-5 py-8 sm:px-10 sm:py-12"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
