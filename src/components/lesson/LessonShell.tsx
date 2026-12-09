import {
  ArrowLeft,
  ArrowRight,
  Compass,
  CornerDownLeft,
  Mic,
  MicOff,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { audioController } from '../../lib/audioController'
import { chalkSfx } from '../../lib/chalkSfx'
import { MathText } from '../ui/MathRoot'
import type {
  LessonFeedbackState,
  LessonStage,
  LessonStep,
  LessonWidgetCallbacks,
} from '../../types/lesson'

const STAGE_LABEL: Record<LessonStage, string> = {
  hook: 'Pancingan Konflik',
  sandbox: 'Utak-Atik Aturan',
  spot_flaw: 'Cari yang Janggal',
  naming: 'Penamaan Konsep',
  disguise: 'Uji Penyamaran',
}

export interface LessonShellProps {
  lessonTitle: string
  steps: LessonStep[]
  renderWidget: (
    step: LessonStep,
    callbacks: LessonWidgetCallbacks,
    isSolved: boolean
  ) => ReactNode
  finalCtaLabel?: string
  onCompleteAndReturn?: () => void
  practiceCta?: {
    label: string
    onClick: () => void
  }
  onFinish?: () => void
  finishNotice?: string
}

export function LessonShell({
  lessonTitle,
  steps,
  renderWidget,
  finalCtaLabel,
  onCompleteAndReturn,
  practiceCta,
  onFinish,
  finishNotice,
}: LessonShellProps) {
  // Pisahkan langkah utama dari langkah fallback agar progress bar tetap akurat
  const fallbackIds = useMemo(
    () =>
      new Set(
        steps
          .map((s) => s.fallbackStepId)
          .filter((id): id is string => typeof id === 'string')
      ),
    [steps]
  )

  const mainSteps = useMemo(
    () => steps.filter((step) => !fallbackIds.has(step.id)),
    [steps, fallbackIds]
  )

  const stepById = useMemo(() => {
    const map = new Map<string, LessonStep>()
    for (const s of steps) map.set(s.id, s)
    return map
  }, [steps])

  const [mainIndex, setMainIndex] = useState(0)
  const [maxReachedIndex, setMaxReachedIndex] = useState(0)
  const [activeFallbackId, setActiveFallbackId] = useState<string | null>(null)
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({})
  const [historyStack, setHistoryStack] = useState<
    Array<{ mainIndex: number; fallbackId: string | null }>
  >([{ mainIndex: 0, fallbackId: null }])
  const [feedback, setFeedback] = useState<LessonFeedbackState | null>(null)
  const [isCompletedView, setIsCompletedView] = useState(false)
  const [audioSnap, setAudioSnap] = useState(() => audioController.getSnapshot())
  const [sfxSnap, setSfxSnap] = useState(() => chalkSfx.getSnapshot())
  const [hasLoadedNarration, setHasLoadedNarration] = useState(false)

  useEffect(() => audioController.subscribe(setAudioSnap), [])
  useEffect(() => chalkSfx.subscribe(setSfxSnap), [])

  const currentMainStep = mainSteps[mainIndex] ?? mainSteps[0]
  const activeStep = activeFallbackId
    ? (stepById.get(activeFallbackId) ?? currentMainStep)
    : currentMainStep

  const isInFallback = Boolean(activeFallbackId)
  const isCurrentMainSolved = currentMainStep ? Boolean(completedSteps[currentMainStep.id]) : false
  const completedMainCount = useMemo(
    () => mainSteps.filter((step) => Boolean(completedSteps[step.id])).length,
    [mainSteps, completedSteps]
  )
  const progressPercent = mainSteps.length
    ? Math.round((completedMainCount / mainSteps.length) * 100)
    : 0
  const highestUnlockedIndex = useMemo(() => {
    let highest = maxReachedIndex
    for (let i = 0; i < mainSteps.length; i += 1) {
      if (completedSteps[mainSteps[i].id]) {
        highest = Math.max(highest, Math.min(mainSteps.length - 1, i + 1))
      }
    }
    return Math.min(mainSteps.length - 1, Math.max(highest, mainIndex))
  }, [completedSteps, mainIndex, mainSteps, maxReachedIndex])

  // Daftar URL narasi aktif untuk layar ini (untuk probe ketersediaan & tombol Dengar Ulang)
  const activeReplayKey = (() => {
    if (isCompletedView || !activeStep) return ''
    if (activeStep.stage === 'naming') {
      return [activeStep.audioUrl, activeStep.feedback?.correct?.audioUrl]
        .filter((u): u is string => Boolean(u))
        .join('|')
    }
    if (feedback?.audioUrl) return feedback.audioUrl
    return activeStep.audioUrl ?? ''
  })()

  // Probe ketersediaan file .mp3 secara senyap agar tombol Dengar Ulang hanya tampil jika file benar-benar ada
  useEffect(() => {
    let cancelled = false
    const urls = activeReplayKey ? activeReplayKey.split('|') : []
    if (urls.length === 0) {
      queueMicrotask(() => {
        if (!cancelled) setHasLoadedNarration(false)
      })
      return () => {
        cancelled = true
      }
    }
    void audioController.checkAnyAvailable(urls).then((available) => {
      if (!cancelled) {
        setHasLoadedNarration(available)
      }
    })
    return () => {
      cancelled = true
    }
  }, [activeReplayKey])

  // Hentikan narasi lama saat pindah layar & putar narasi baru jika sudah unlock dan berkas .mp3 tersedia
  useEffect(() => {
    audioController.stop()
    if (!isCompletedView && activeStep?.audioUrl) {
      const urls =
        activeStep.stage === 'naming' && activeStep.feedback?.correct?.audioUrl
          ? [activeStep.audioUrl, activeStep.feedback.correct.audioUrl]
          : [activeStep.audioUrl]
      audioController.playVoiceSequence(urls)
    }
    return () => {
      audioController.stop()
    }
  }, [
    activeStep?.id,
    activeStep?.audioUrl,
    activeStep?.stage,
    activeStep?.feedback?.correct?.audioUrl,
    isCompletedView,
  ])

  const handleReplayNarration = () => {
    const urls = activeReplayKey ? activeReplayKey.split('|') : []
    if (urls.length === 0) return
    audioController.replayVoiceSequence(urls)
  }

  const handleFeedback = (nextFeedback: LessonFeedbackState) => {
    chalkSfx.unlockAudio()
    audioController.stop()
    setFeedback(nextFeedback)
    if (nextFeedback.audioUrl) {
      audioController.playVoice(nextFeedback.audioUrl)
    }
  }

  const handleSolved = (customFeedback?: LessonFeedbackState) => {
    const isAutoNaming = activeStep?.stage === 'naming'
    if (!isAutoNaming) {
      chalkSfx.unlockAudio()
      audioController.stop()
    }
    if (!isInFallback && currentMainStep) {
      setCompletedSteps((prev) => ({ ...prev, [currentMainStep.id]: true }))
      setMaxReachedIndex((prev) => Math.max(prev, Math.min(mainSteps.length - 1, mainIndex + 1)))
    }
    if (customFeedback) {
      setFeedback(customFeedback)
      if (!isAutoNaming && customFeedback.audioUrl) {
        audioController.playVoice(customFeedback.audioUrl)
      }
    }
  }

  const clearTextSelection = () => {
    try {
      window.getSelection()?.removeAllRanges()
    } catch {
      // Ignore selection API errors
    }
  }

  const recordHistory = (nextMainIndex: number, nextFallbackId: string | null) => {
    setHistoryStack((prev) => {
      const last = prev[prev.length - 1]
      if (last && last.mainIndex === nextMainIndex && last.fallbackId === nextFallbackId) {
        return prev
      }
      return [...prev, { mainIndex: nextMainIndex, fallbackId: nextFallbackId }]
    })
  }

  const handleOpenFallback = () => {
    if (!currentMainStep?.fallbackStepId) return
    clearTextSelection()
    audioController.stop()
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setFeedback(null)
    setActiveFallbackId(currentMainStep.fallbackStepId)
    recordHistory(mainIndex, currentMainStep.fallbackStepId)
  }

  const handleExitFallback = () => {
    clearTextSelection()
    audioController.stop()
    chalkSfx.unlockAudio()
    chalkSfx.tick()
    setFeedback(null)
    setActiveFallbackId(null)
    recordHistory(mainIndex, null)
  }

  const handleNextStep = () => {
    clearTextSelection()
    audioController.stop()
    chalkSfx.unlockAudio()
    setFeedback(null)
    setActiveFallbackId(null)

    if (mainIndex < mainSteps.length - 1) {
      const nextIndex = mainIndex + 1
      chalkSfx.chalkStroke({ fromGesture: true })
      setMainIndex(nextIndex)
      setMaxReachedIndex((prev) => Math.max(prev, nextIndex))
      recordHistory(nextIndex, null)
    } else if (onCompleteAndReturn) {
      chalkSfx.correct()
      onCompleteAndReturn()
    } else {
      chalkSfx.correct()
      setIsCompletedView(true)
      onFinish?.()
    }
  }

  const handlePrevStep = () => {
    clearTextSelection()
    audioController.stop()
    chalkSfx.unlockAudio()
    chalkSfx.tick()
    setFeedback(null)
    setIsCompletedView(false)

    // Jika sedang di layar bantuan (fallback), Kembali selalu pulang ke layar utama pemicunya
    if (activeFallbackId) {
      setActiveFallbackId(null)
      recordHistory(mainIndex, null)
      return
    }

    if (mainIndex > 0) {
      const prevIndex = mainIndex - 1
      setMainIndex(prevIndex)
      recordHistory(prevIndex, null)
    }
  }

  const handleJumpToStep = (targetIndex: number) => {
    if (targetIndex < 0 || targetIndex > highestUnlockedIndex) return
    if (!isInFallback && !isCompletedView && targetIndex === mainIndex) return

    clearTextSelection()
    audioController.stop()
    chalkSfx.unlockAudio()
    chalkSfx.tick()
    setFeedback(null)
    setActiveFallbackId(null)
    setIsCompletedView(false)
    setMainIndex(targetIndex)
    recordHistory(targetIndex, null)
  }

  const handleReplayFromStart = () => {
    audioController.stop()
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setFeedback(null)
    setActiveFallbackId(null)
    setCompletedSteps({})
    setMaxReachedIndex(0)
    setMainIndex(0)
    setHistoryStack([{ mainIndex: 0, fallbackId: null }])
    setIsCompletedView(false)
  }

  return (
    <div
      data-dashboard-theme="dark"
      className="flex min-h-screen flex-col bg-[#101115] text-[#f4f3ef]"
    >
      {/* Header Tipis: Kembali ke Mindmap + Progress Bar + Kontrol Terpisah Narasi & SFX */}
      <header className="sticky top-0 z-30 border-b border-[#1f222a] bg-[#0c0d10]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
          <Link
            to="/mindmap"
            onClick={() => audioController.stop()}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#9ea2b0] transition-colors hover:bg-white/[0.06] hover:text-[#f4f3ef] sm:px-2.5"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">Mindmap</span>
          </Link>

          <div className="min-w-0 flex-1 px-2">
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#9ea2b0]">
              <span className="truncate font-semibold text-[#f4f3ef]">{lessonTitle}</span>
              <span className="shrink-0 font-hud tabular-nums">
                {Math.min(mainIndex + 1, mainSteps.length)}/{mainSteps.length}
              </span>
            </div>
            <nav
              aria-label="Navigasi progres layar modul"
              data-history-depth={historyStack.length}
              className="mt-1 flex w-full items-center gap-1"
            >
              <span className="sr-only">Progres selesai {progressPercent}%</span>
              {mainSteps.map((step, idx) => {
                const isActive = !isCompletedView && idx === mainIndex
                const isStepCompleted = Boolean(completedSteps[step.id])
                const isReachable = idx <= highestUnlockedIndex
                const stepTitle = `Layar ${idx + 1}: ${STAGE_LABEL[step.stage]}`

                return (
                  <button
                    key={step.id}
                    type="button"
                    disabled={!isReachable}
                    onClick={() => handleJumpToStep(idx)}
                    aria-label={
                      isReachable
                        ? `Lompat ke ${stepTitle}${isActive ? ' (aktif)' : isStepCompleted ? ' (selesai)' : ''}`
                        : `${stepTitle} (terkunci)`
                    }
                    aria-current={isActive ? 'step' : undefined}
                    title={
                      isReachable
                        ? `${stepTitle}${isStepCompleted ? ' · Selesai' : ''}`
                        : `${stepTitle} · Selesaikan layar sebelumnya dulu`
                    }
                    className={`group flex flex-1 items-center py-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#60a5fa] ${
                      isReachable ? 'cursor-pointer' : 'cursor-not-allowed'
                    }`}
                  >
                    <span
                      className={`block w-full rounded-full transition-all duration-200 ${
                        isActive
                          ? 'h-1.5 bg-[#f4f3ef]'
                          : isStepCompleted
                            ? 'h-1 bg-[#60a5fa] group-hover:h-1.5 group-hover:bg-[#93c5fd]'
                            : isReachable
                              ? 'h-1 bg-[#60a5fa]/50 group-hover:h-1.5 group-hover:bg-[#60a5fa]/85'
                              : 'h-1 bg-[#20232d]'
                      }`}
                    />
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            {hasLoadedNarration ? (
              <button
                type="button"
                onClick={handleReplayNarration}
                aria-label="Dengar ulang narasi mentor"
                title={
                  audioSnap.isNarrationMuted
                    ? 'Narasi sedang mati · Klik untuk mengaktifkan & memutar ulang'
                    : 'Dengar ulang narasi mentor'
                }
                data-audio-action="replay"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#242731] bg-[#13151b] px-2 text-[11px] font-medium text-[#d8dae2] transition-colors hover:border-[#4b5163] hover:text-white cursor-pointer sm:px-2.5 sm:text-xs"
              >
                <span className="relative flex h-2 w-2 items-center justify-center" aria-hidden="true">
                  {audioSnap.isSpeaking && !audioSnap.isNarrationMuted ? (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#60a5fa] opacity-75" />
                  ) : null}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full transition-colors ${
                      audioSnap.isNarrationMuted
                        ? 'bg-[#52555f]'
                        : audioSnap.isSpeaking
                          ? 'bg-[#60a5fa]'
                          : 'bg-[#7fd1a8]'
                    }`}
                  />
                </span>
                <RotateCcw className="h-3.5 w-3.5 text-[#9ea2b0]" aria-hidden="true" />
                <span className="hidden sm:inline">Dengar Ulang</span>
              </button>
            ) : null}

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
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer sm:w-auto sm:px-2.5 sm:text-xs ${
                audioSnap.isNarrationMuted
                  ? 'border-[#1f222a] bg-[#0e1015] text-[#6f7485] hover:border-[#363b49] hover:text-[#9ea2b0]'
                  : 'border-[#242731] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163] hover:text-white'
              }`}
            >
              {audioSnap.isNarrationMuted ? (
                <MicOff className="h-3.5 w-3.5 shrink-0 text-[#6f7485]" aria-hidden="true" />
              ) : (
                <Mic className="h-3.5 w-3.5 shrink-0 text-[#7fd1a8]" aria-hidden="true" />
              )}
              <span className={`hidden sm:inline ${audioSnap.isNarrationMuted ? 'line-through' : ''}`}>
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
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer sm:w-auto sm:px-2.5 sm:text-xs ${
                sfxSnap.isSfxMuted
                  ? 'border-[#1f222a] bg-[#0e1015] text-[#6f7485] hover:border-[#363b49] hover:text-[#9ea2b0]'
                  : 'border-[#242731] bg-[#13151b] text-[#f4f3ef] hover:border-[#4b5163] hover:text-white'
              }`}
            >
              {sfxSnap.isSfxMuted ? (
                <VolumeX className="h-3.5 w-3.5 shrink-0 text-[#6f7485]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#f4f3ef]" aria-hidden="true" />
              )}
              <span className={`hidden sm:inline ${sfxSnap.isSfxMuted ? 'line-through' : ''}`}>
                SFX
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Satu Layar, Satu Fokus */}
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-8">
        {isCompletedView ? (
          <div className="mx-auto w-full max-w-xl rounded-2xl border border-[#242731] bg-[#13151b] p-7 sm:p-9">
            <p className="font-hud text-[11px] font-semibold uppercase tracking-[0.16em] text-[#60a5fa]">
              Bagian Awal Selesai
            </p>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#f4f3ef]">
              Fondasi arah, skala, sudut, dan gambar sudah nyangkut!
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#9ea2b0]">
              {finishNotice ??
                'Kamu baru saja menuntaskan 4 layar pertama modul ini. Layar berikutnya (bayangan senter, penamaan resmi, dan soal penyamaran) akan segera hadir di Putaran 4.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#242731] pt-5">
              <Link
                to="/mindmap"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#f4f3ef] px-4 text-sm font-bold text-[#101115] transition-transform active:scale-[0.98]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Kembali ke Mindmap</span>
              </Link>
              <button
                type="button"
                onClick={handleReplayFromStart}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#2a2e3a] px-4 text-sm font-medium text-[#d8dae2] transition-colors hover:border-[#4b5163] hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Ulangi Layar 1-4</span>
              </button>
            </div>
          </div>
        ) : activeStep ? (
          <div className="space-y-5">
            {/* 1. Tag Tahap + Teks Mentor (Maks 2-3 kalimat pendek) */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60a5fa]">
                    {isInFallback
                      ? 'Mundur Selangkah · Analogi Sehari-Hari'
                      : `Layar ${mainIndex + 1} · ${STAGE_LABEL[activeStep.stage]}`}
                  </span>
                  {hasLoadedNarration ? (
                    audioSnap.isNarrationMuted ? (
                      <span
                        data-narration-badge="muted"
                        className="inline-flex items-center gap-1 font-hud text-[10px] uppercase tracking-[0.12em] text-[#6f7485]"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#52555f]" />
                        narasi mati
                      </span>
                    ) : audioSnap.isSpeaking ? (
                      <span
                        data-narration-badge="speaking"
                        className="inline-flex items-center gap-1 font-hud text-[10px] uppercase tracking-[0.12em] text-[#7fd1a8]"
                      >
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#7fd1a8]" />
                        suara aktif
                      </span>
                    ) : null
                  ) : null}
                </div>
              </div>

              <p className="max-w-3xl text-[15px] leading-relaxed font-medium text-[#f4f3ef] sm:text-[17px]">
                <MathText text={activeStep.prompt} />
              </p>
            </div>

            {/* 2. Kanvas Papan Tulis Gelap / Widget Interaktif */}
            <div>
              {renderWidget(
                activeStep,
                {
                  onSolved: handleSolved,
                  onFeedback: handleFeedback,
                },
                isInFallback ? true : isCurrentMainSolved
              )}
            </div>

            {/* 3. Reaksi Empatik Mentor (bukan kotak merah/hijau kaku) */}
            {feedback ? (
              <div
                role="status"
                className={`rounded-xl border px-4 py-3.5 text-sm leading-relaxed transition-colors ${
                  feedback.tone === 'correct'
                    ? 'border-[#2e4463] bg-[#121926] text-[#f4f3ef]'
                    : 'border-[#333642] bg-[#15171d] text-[#e2e4ec]'
                }`}
              >
                <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
                  {feedback.tone === 'correct' ? 'Catatan Mentor' : 'Coba Lihat Lagi'}
                </p>
                <p className="mt-1 text-sm leading-relaxed sm:text-[15px]">
                  <MathText text={feedback.text} />
                </p>
              </div>
            ) : null}

            {/* 4. Bar Aksi Bawah: Tombol Kembali (kiri bawah) + Fallback + Tombol Lanjut (kanan bawah) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {isInFallback || mainIndex > 0 ? (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#2c303d] bg-[#141720] px-4 text-sm font-semibold text-[#e2e4ec] transition-colors hover:border-[#4b5163] hover:text-white active:scale-[0.98] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Kembali</span>
                  </button>
                ) : null}

                {!isInFallback && currentMainStep?.fallbackStepId ? (
                  <button
                    type="button"
                    onClick={handleOpenFallback}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#242731] bg-[#12141a] px-3.5 text-xs font-semibold text-[#9ea2b0] transition-colors hover:border-[#60a5fa] hover:text-white cursor-pointer sm:text-sm"
                  >
                    <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {currentMainStep.fallbackLabel ?? 'Belum kebayang, mundur selangkah'}
                    </span>
                  </button>
                ) : null}
              </div>

              {isInFallback ? (
                <button
                  type="button"
                  onClick={handleExitFallback}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#f4f3ef] px-4 text-sm font-bold text-[#101115] transition-transform active:scale-[0.98] cursor-pointer"
                >
                  <CornerDownLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Oke kebayang, balik ke percobaan utama</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  {mainIndex === mainSteps.length - 1 && isCurrentMainSolved && practiceCta ? (
                    <button
                      type="button"
                      data-lesson-practice-cta="true"
                      onClick={() => {
                        audioController.stop()
                        chalkSfx.unlockAudio()
                        chalkSfx.correct()
                        practiceCta.onClick()
                      }}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#3b82f6] bg-[#13223b] px-4 text-sm font-bold text-[#bfdbfe] transition-colors hover:border-[#60a5fa] hover:bg-[#1a2f52] hover:text-white active:scale-[0.98] cursor-pointer"
                    >
                      <span>{practiceCta.label}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={handleNextStep}
                    disabled={!isCurrentMainSolved}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-bold transition-transform active:scale-[0.98] ${
                      isCurrentMainSolved
                        ? 'bg-[#f4f3ef] text-[#101115] hover:opacity-90 cursor-pointer'
                        : 'border border-[#242731] bg-[#15171d] text-[#6f7485] cursor-not-allowed'
                    }`}
                  >
                    <span>
                      {mainIndex < mainSteps.length - 1
                        ? 'Lanjut'
                        : (finalCtaLabel ?? 'Selesai & Kembali ke Mindmap')}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  )
}
