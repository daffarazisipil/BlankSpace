import { ArrowLeft, CheckCircle2, Compass, LogOut, Moon, Sun } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Logo } from '../components/ui/Logo'
import { PHYSICS_MINDMAP_NODES } from '../data/physicsMindmap'
import { useDashboardTheme } from '../hooks/useDashboardTheme'
import { useMindmapProgress } from '../hooks/useMindmapProgress'

export function LessonPlaceholderPage() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const { isDark, toggleTheme } = useDashboardTheme()
  const { statusById } = useMindmapProgress()

  const matchedNode = PHYSICS_MINDMAP_NODES.find(
    (node) => node.lessonId === lessonId || node.id === lessonId
  )
  const status = matchedNode ? statusById[matchedNode.id] : undefined

  const pageBg = isDark ? 'bg-[#101115] text-[#f4f3ef]' : 'bg-white text-[#101115]'
  const headerBg = isDark
    ? 'border-[#1f222a] bg-[#0c0d10]/95'
    : 'border-[#e6e4dd] bg-[#fafaf8]/95'
  const borderCls = isDark ? 'border-[#242731]' : 'border-[#e6e4dd]'
  const surfaceCls = isDark ? 'bg-[#15171d]' : 'bg-[#fafaf8]'
  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const primaryBtn = isDark
    ? 'bg-[#f4f3ef] text-[#101115] font-bold hover:opacity-90'
    : 'bg-[#101115] text-white font-bold hover:opacity-90'
  const ghostBtn = isDark
    ? 'text-[#9ea2b0] hover:bg-white/[0.06] hover:text-[#f4f3ef]'
    : 'text-[#52555f] hover:bg-black/[0.04] hover:text-[#101115]'
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101115]'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115] focus-visible:ring-offset-2 focus-visible:ring-offset-white'

  return (
    <div
      data-dashboard-theme={isDark ? 'dark' : 'light'}
      className={`flex min-h-screen flex-col transition-colors duration-200 ${pageBg}`}
    >
      <header className={`sticky top-0 z-30 border-b backdrop-blur-sm ${headerBg}`}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 sm:gap-6">
            <Logo to="/mindmap" variant={isDark ? 'inverted' : 'default'} />

            <Link
              to="/mindmap"
              className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors ${ghostBtn} ${focusRing}`}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Mindmap</span>
            </Link>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Ubah ke Mode Putih' : 'Ubah ke Mode Hitam'}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors cursor-pointer ${ghostBtn} ${focusRing}`}
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Mode Putih</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Mode Hitam</span>
                </>
              )}
            </button>

            <Link
              to="/"
              className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors ${ghostBtn} ${focusRing}`}
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 py-12 sm:px-8">
        <div className={`rounded-xl border p-7 sm:p-10 ${borderCls} ${surfaceCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={`font-hud text-[11px] font-semibold uppercase tracking-[0.16em] ${mutedCls}`}>
              blankspace · modul interaktif
            </p>
            {status === 'completed' ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  isDark
                    ? 'border-[#2b3f66] bg-[#121928] text-[#93c5fd]'
                    : 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tuntas</span>
              </span>
            ) : null}
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            {matchedNode ? matchedNode.title : 'Modul Belum Tersedia'}
          </h1>

          <p className={`mt-3 text-sm leading-relaxed sm:text-base ${mutedCls}`}>
            {matchedNode
              ? 'Ruang belajar interaktif (Data-Driven Lesson Engine 5 Babak) untuk modul ini akan dibangun pada putaran berikutnya.'
              : `ID modul "${lessonId ?? '-'}" belum terdaftar pada peta konsep saat ini.`}
          </p>

          <div className={`mt-7 border-t pt-6 ${borderCls}`}>
            <Link
              to="/mindmap"
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm transition-transform active:scale-[0.98] ${primaryBtn} ${focusRing}`}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Mindmap</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
