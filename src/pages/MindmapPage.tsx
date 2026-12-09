import { Compass, LogOut, Mic, MicOff, Moon, Sun, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ProgressiveMindmapCanvas } from '../components/mindmap/ProgressiveMindmapCanvas'
import { Logo } from '../components/ui/Logo'
import { useDashboardTheme } from '../hooks/useDashboardTheme'
import { useMindmapProgress } from '../hooks/useMindmapProgress'
import { audioController } from '../lib/audioController'
import { chalkSfx } from '../lib/chalkSfx'

export function MindmapPage() {
  const location = useLocation()
  const navState = location.state as { unlockedFrom?: string; unlockedAt?: number } | null
  const { isDark, toggleTheme } = useDashboardTheme()
  const [audioSnap, setAudioSnap] = useState(() => audioController.getSnapshot())
  const [sfxSnap, setSfxSnap] = useState(() => chalkSfx.getSnapshot())

  useEffect(() => audioController.subscribe(setAudioSnap), [])
  useEffect(() => chalkSfx.subscribe(setSfxSnap), [])
  const {
    visibleNodes,
    visibleEdges,
    statusById,
    currentNodeId,
    completedCount,
    totalCount,
    completeCurrentNode,
    resetProgress,
  } = useMindmapProgress()

  const pageBg = isDark ? 'bg-[#101115] text-[#f4f3ef]' : 'bg-white text-[#101115]'
  const headerBg = isDark
    ? 'border-[#1f222a] bg-[#0c0d10]/95'
    : 'border-[#e6e4dd] bg-[#fafaf8]/95'
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101115]'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115] focus-visible:ring-offset-2 focus-visible:ring-offset-white'

  const activeNavBtn = isDark
    ? 'bg-[#f4f3ef] text-[#101115] font-bold'
    : 'bg-[#101115] text-white font-bold'

  const ghostBtn = isDark
    ? 'text-[#9ea2b0] hover:bg-white/[0.06] hover:text-[#f4f3ef]'
    : 'text-[#52555f] hover:bg-black/[0.04] hover:text-[#101115]'

  return (
    <div
      data-dashboard-theme={isDark ? 'dark' : 'light'}
      className={`flex h-screen flex-col overflow-hidden transition-colors duration-200 ${pageBg}`}
    >
      {/* Navigasi Pasca-Login Bersih: Satu Pintu Masuk "Mindmap" */}
      <header className={`z-30 shrink-0 border-b backdrop-blur-sm ${headerBg}`}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-6">
            <Logo to="/mindmap" variant={isDark ? 'inverted' : 'default'} />

            <nav aria-label="Navigasi ruang belajar" className="hidden items-center sm:flex">
              <Link
                to="/mindmap"
                aria-current="page"
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm transition-transform active:scale-[0.98] ${activeNavBtn} ${focusRing}`}
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Mindmap</span>
              </Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <Link
              to="/siswa"
              className={`hidden h-10 items-center rounded-lg px-3 text-xs font-medium transition-colors md:inline-flex ${ghostBtn} ${focusRing}`}
            >
              Modul Fase 1
            </Link>

            <button
              type="button"
              onClick={() => audioController.toggleNarrationMute()}
              data-audio-toggle="narration"
              aria-label={
                audioSnap.isNarrationMuted
                  ? 'Aktifkan suara narasi mentor'
                  : 'Bisukan suara narasi mentor'
              }
              aria-pressed={audioSnap.isNarrationMuted}
              title={
                audioSnap.isNarrationMuted
                  ? 'Narasi Mentor Mati · Klik untuk mengaktifkan'
                  : 'Narasi Mentor Aktif · Klik untuk membisukan'
              }
              className={`inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer sm:h-10 lg:w-auto lg:px-2.5 ${ghostBtn} ${focusRing}`}
            >
              {audioSnap.isNarrationMuted ? (
                <MicOff className="h-4 w-4 opacity-55" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4 text-[#7fd1a8]" aria-hidden="true" />
              )}
              <span className={`hidden lg:inline ${audioSnap.isNarrationMuted ? 'line-through opacity-60' : ''}`}>
                Narasi
              </span>
            </button>

            <button
              type="button"
              onClick={() => chalkSfx.toggleMute()}
              data-audio-toggle="sfx"
              aria-label={sfxSnap.isSfxMuted ? 'Aktifkan efek suara SFX' : 'Bisukan efek suara SFX'}
              aria-pressed={sfxSnap.isSfxMuted}
              title={
                sfxSnap.isSfxMuted
                  ? 'Efek Suara (SFX) Mati · Klik untuk mengaktifkan'
                  : 'Efek Suara (SFX) Aktif · Klik untuk membisukan'
              }
              className={`inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer sm:h-10 lg:w-auto lg:px-2.5 ${ghostBtn} ${focusRing}`}
            >
              {sfxSnap.isSfxMuted ? (
                <VolumeX className="h-4 w-4 opacity-55" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span className={`hidden lg:inline ${sfxSnap.isSfxMuted ? 'line-through opacity-60' : ''}`}>
                SFX
              </span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Ubah ke Mode Putih' : 'Ubah ke Mode Hitam'}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer sm:px-3 ${ghostBtn} ${focusRing}`}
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
              className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors sm:px-3 ${ghostBtn} ${focusRing}`}
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Kanvas Progressive Mindmap (Fog-of-War) */}
      <ProgressiveMindmapCanvas
        nodes={visibleNodes}
        edges={visibleEdges}
        statusById={statusById}
        currentNodeId={currentNodeId}
        completedCount={completedCount}
        totalCount={totalCount}
        isDark={isDark}
        unlockedAt={navState?.unlockedAt}
        onCompleteCurrent={completeCurrentNode}
        onResetProgress={resetProgress}
      />
    </div>
  )
}
