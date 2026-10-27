import { useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Award,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/authContextStore'
import type { UserRole } from '../../types/domain'
import { DemoBanner } from './DemoBanner'

interface NavItem {
  label: string
  to: string
  icon: typeof LayoutDashboard
}

const studentNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/siswa/dashboard', icon: LayoutDashboard },
  { label: 'Materi', to: '/siswa/materi', icon: BookOpen },
  { label: 'Daftar Kuis', to: '/siswa/kuis', icon: ClipboardCheck },
  { label: 'Riwayat Nilai', to: '/siswa/nilai', icon: Award },
  { label: 'Riwayat Kehadiran', to: '/siswa/kehadiran', icon: CalendarCheck },
]

const teacherNavItems: NavItem[] = [
  { label: 'Dashboard', to: '/pengajar/dashboard', icon: LayoutDashboard },
  { label: 'Kelola Siswa', to: '/pengajar/siswa', icon: Users },
  { label: 'Kelola Materi', to: '/pengajar/materi', icon: BookOpen },
  { label: 'Kelola Kuis & Soal', to: '/pengajar/kuis', icon: ClipboardCheck },
  { label: 'Hasil Siswa', to: '/pengajar/hasil', icon: FileCheck2 },
  { label: 'Kelola Absensi', to: '/pengajar/absensi', icon: CalendarCheck },
]

interface AppShellProps {
  role: UserRole
  children: ReactNode
}

export function AppShell({ role, children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const { profile, signOut } = useAuth()

  const navItems = role === 'teacher' ? teacherNavItems : studentNavItems
  const profileName = profile?.fullName ?? (role === 'teacher' ? 'Pengajar' : 'Siswa')
  const profileSub =
    role === 'teacher'
      ? (profile?.email ?? 'Pengajar Matematika SMA')
      : `${profile?.gradeLevel ?? 'Siswa SMA'}${profile?.email ? ` • ${profile.email}` : ''}`

  const handleLogout = async () => {
    setMobileMenuOpen(false)
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:bg-blue-950 lg:text-white">
        <div className="flex h-16 items-center gap-3 border-b border-blue-900 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
            M
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-white">Bimbel Matematika</p>
            <p className="text-xs text-blue-200">Portal Belajar SMA</p>
          </div>
        </div>

        <div className="border-b border-blue-900 px-5 py-4">
          <p className="text-xs font-medium uppercase tracking-wider text-blue-300">
            {role === 'teacher' ? 'Akun Pengajar' : 'Akun Siswa'}
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-white">{profileName}</p>
          <p className="truncate text-xs text-blue-200">{profileSub}</p>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-100 hover:bg-blue-900 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-blue-900 p-4">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-blue-200 hover:bg-blue-900 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      {/* Konten Utama + Header Mobile */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        {/* Header Mobile */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-blue-900 bg-blue-950 px-4 text-white lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold">
              M
            </div>
            <div>
              <p className="text-sm font-semibold leading-none">Bimbel Matematika</p>
              <p className="mt-0.5 max-w-48 truncate text-[11px] text-blue-200">{profileName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center rounded-lg p-2 text-blue-100 hover:bg-blue-900 hover:text-white"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {/* Menu Navigasi Mobile */}
        {mobileMenuOpen && (
          <div className="border-b border-blue-900 bg-blue-950 px-4 pb-4 pt-2 text-white lg:hidden">
            <nav className="space-y-1" aria-label="Navigasi seluler">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-blue-700 text-white'
                          : 'text-blue-100 hover:bg-blue-900 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </nav>

            <div className="mt-3 border-t border-blue-900 pt-3">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-blue-200 hover:bg-blue-900"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar Akun</span>
              </button>
            </div>
          </div>
        )}

        <DemoBanner />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
