import { AlertTriangle, ArrowLeft, CheckCircle2, Play, RefreshCw, Square } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import rawManifest from '../../scripts/audio-manifest.json'
import { audioController } from '../lib/audioController'
import { chalkSfx } from '../lib/chalkSfx'

interface ManifestBatch {
  batchId: string
  moduleId: string
  label: string
  clipCount: number
}

interface ManifestClip {
  batchId: string
  id: string
  outputPath: string
  screenText: string
  spokenText: string
}

interface AudioManifestData {
  batches: ManifestBatch[]
  clips: ManifestClip[]
}

type ClipHealthStatus = 'checking' | 'ok' | 'missing' | 'zero'

interface ClipProbeResult {
  status: ClipHealthStatus
  durationSec: number | null
  reason?: string
}

const manifest = rawManifest as AudioManifestData

function toPublicUrl(outputPath: string): string {
  const normalized = outputPath.replace(/\\/g, '/').replace(/^public\//, '')
  return normalized.startsWith('/') ? normalized : `/${normalized}`
}

async function probeAudioClip(url: string): Promise<ClipProbeResult> {
  try {
    const res = await fetch(url, { method: 'HEAD', cache: 'no-cache' })
    const contentType = (res.headers.get('content-type') ?? '').toLowerCase()
    const contentLength = Number(res.headers.get('content-length') ?? '0')
    const isAudioMime =
      contentType.startsWith('audio/') ||
      contentType.includes('mpeg') ||
      contentType.includes('octet-stream')

    if (!res.ok || !isAudioMime) {
      return {
        status: 'missing',
        durationSec: null,
        reason: res.ok ? 'Bukan file audio (HTML fallback / 404)' : `HTTP ${res.status} (404)`,
      }
    }

    if (Number.isFinite(contentLength) && contentLength === 0 && res.headers.has('content-length')) {
      return {
        status: 'zero',
        durationSec: 0,
        reason: 'Ukuran file 0 byte',
      }
    }

    const duration = await new Promise<number | null>((resolve) => {
      const audio = new Audio()
      let settled = false
      const finish = (val: number | null) => {
        if (settled) return
        settled = true
        window.clearTimeout(timer)
        audio.onloadedmetadata = null
        audio.onerror = null
        audio.src = ''
        resolve(val)
      }
      const timer = window.setTimeout(() => finish(null), 5000)
      audio.preload = 'metadata'
      audio.onloadedmetadata = () => {
        finish(Number.isFinite(audio.duration) ? audio.duration : null)
      }
      audio.onerror = () => finish(-1)
      audio.src = `${url}?t=${Date.now()}`
    })

    if (duration === -1) {
      return { status: 'missing', durationSec: null, reason: 'Gagal decode audio (korup/404)' }
    }
    if (duration === null || duration <= 0.05) {
      return {
        status: 'zero',
        durationSec: duration ?? 0,
        reason: 'Durasi 0 detik / kosong',
      }
    }

    return { status: 'ok', durationSec: duration }
  } catch {
    return { status: 'missing', durationSec: null, reason: 'Gagal memuat file (404)' }
  }
}

export function AudioCheckPage() {
  const moduleIds = useMemo(() => {
    const seen = new Set<string>()
    const list: string[] = []
    for (const batch of manifest.batches) {
      if (!seen.has(batch.moduleId)) {
        seen.add(batch.moduleId)
        list.push(batch.moduleId)
      }
    }
    return list
  }, [])

  const moduleByBatch = useMemo(() => {
    const map = new Map<string, string>()
    for (const b of manifest.batches) {
      map.set(b.batchId, b.moduleId)
    }
    return map
  }, [])

  const [selectedModule, setSelectedModule] = useState<string>('phy-02-measurement')
  const [onlyBroken, setOnlyBroken] = useState<boolean>(false)
  const [playingId, setPlayingId] = useState<string | null>(null)
  const [probeMap, setProbeMap] = useState<Record<string, ClipProbeResult>>({})
  const [probeRun, setProbeRun] = useState(0)

  const moduleClips = useMemo(() => {
    return manifest.clips.filter((clip) => {
      if (selectedModule === 'all') return true
      return moduleByBatch.get(clip.batchId) === selectedModule
    })
  }, [selectedModule, moduleByBatch])

  const runProbes = useCallback(async (clips: ManifestClip[], isCancelled: () => boolean) => {
    for (const clip of clips) {
      if (isCancelled()) return
      const res = await probeAudioClip(toPublicUrl(clip.outputPath))
      if (isCancelled()) return
      setProbeMap((prev) => ({ ...prev, [clip.id]: res }))
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(() => {
      void runProbes(moduleClips, () => cancelled)
    }, 0)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [moduleClips, probeRun, runProbes])

  useEffect(() => {
    return () => {
      audioController.stop()
    }
  }, [])

  const counts = useMemo(() => {
    let ok = 0
    let broken = 0
    let checking = 0
    for (const clip of moduleClips) {
      const p = probeMap[clip.id]
      if (!p || p.status === 'checking') checking += 1
      else if (p.status === 'ok') ok += 1
      else broken += 1
    }
    return { total: moduleClips.length, ok, broken, checking }
  }, [moduleClips, probeMap])

  const visibleClips = useMemo(() => {
    if (!onlyBroken) return moduleClips
    return moduleClips.filter((clip) => {
      const st = probeMap[clip.id]?.status
      return st === 'missing' || st === 'zero'
    })
  }, [moduleClips, onlyBroken, probeMap])

  const handleTogglePlay = (clip: ManifestClip) => {
    chalkSfx.unlockAudio()
    if (playingId === clip.id) {
      audioController.stop()
      setPlayingId(null)
      return
    }
    setPlayingId(clip.id)
    audioController.playPreviewVoice(toPublicUrl(clip.outputPath))
  }

  return (
    <div
      data-dashboard-theme="dark"
      className="min-h-screen bg-[#101115] text-[#f4f3ef]"
    >
      <header className="sticky top-0 z-20 border-b border-[#1f222a] bg-[#0c0d10]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/mindmap"
              onClick={() => audioController.stop()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#9ea2b0] transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Mindmap</span>
            </Link>
            <h1 className="text-sm font-bold tracking-tight text-[#f4f3ef] sm:text-base">
              Audio Check · Inspektor Klip Narasi
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              audioController.stop()
              setPlayingId(null)
              setProbeMap({})
              setProbeRun((r) => r + 1)
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#2a2e3a] bg-[#15171d] px-3 text-xs font-semibold text-[#d8dae2] transition-colors hover:border-[#4b5163] hover:text-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cek Ulang</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        {/* Filter Modul */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedModule('all')}
              className={`h-9 rounded-lg border px-3 font-hud text-xs font-semibold cursor-pointer ${
                selectedModule === 'all'
                  ? 'border-[#60a5fa] bg-[#141c2c] text-[#f4f3ef]'
                  : 'border-[#242731] bg-[#13151b] text-[#9ea2b0] hover:text-white'
              }`}
            >
              Semua Modul ({manifest.clips.length})
            </button>
            {moduleIds.map((modId) => (
              <button
                key={modId}
                type="button"
                onClick={() => setSelectedModule(modId)}
                className={`h-9 rounded-lg border px-3 font-hud text-xs font-semibold cursor-pointer ${
                  selectedModule === modId
                    ? 'border-[#60a5fa] bg-[#141c2c] text-[#f4f3ef]'
                    : 'border-[#242731] bg-[#13151b] text-[#9ea2b0] hover:text-white'
                }`}
              >
                {modId}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlyBroken((prev) => !prev)}
            className={`h-9 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
              onlyBroken
                ? 'border-[#f2726f] bg-[#241416] text-[#f2726f]'
                : 'border-[#242731] bg-[#13151b] text-[#9ea2b0] hover:text-white'
            }`}
          >
            Hanya Bermasalah ({counts.broken})
          </button>
        </div>

        {/* Ringkasan Status Kesehatan Audio */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#242731] bg-[#13151b] px-4 py-3">
            <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
              Total Klip
            </p>
            <p className="mt-1 font-hud text-2xl font-bold text-[#f4f3ef] tabular-nums">
              {counts.total}
            </p>
          </div>
          <div className="rounded-xl border border-[#2b4a3d] bg-[#101c18] px-4 py-3">
            <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7fd1a8]">
              Siap Putar (OK)
            </p>
            <p className="mt-1 font-hud text-2xl font-bold text-[#7fd1a8] tabular-nums">
              {counts.ok}
            </p>
          </div>
          <div
            className={`rounded-xl border px-4 py-3 ${
              counts.broken > 0
                ? 'border-[#f2726f] bg-[#241416]'
                : 'border-[#242731] bg-[#13151b]'
            }`}
          >
            <p
              className={`font-hud text-[10px] font-semibold uppercase tracking-[0.14em] ${
                counts.broken > 0 ? 'text-[#f2726f]' : 'text-[#9ea2b0]'
              }`}
            >
              Hilang (404) / 0 Detik
            </p>
            <p
              className={`mt-1 font-hud text-2xl font-bold tabular-nums ${
                counts.broken > 0 ? 'text-[#f2726f]' : 'text-[#f4f3ef]'
              }`}
            >
              {counts.broken}
            </p>
          </div>
        </div>

        {/* Daftar Klip */}
        <div className="space-y-2.5">
          {visibleClips.map((clip) => {
            const url = toPublicUrl(clip.outputPath)
            const probe = probeMap[clip.id]
            const isBroken = probe?.status === 'missing' || probe?.status === 'zero'
            const isOk = probe?.status === 'ok'
            const isPlaying = playingId === clip.id

            return (
              <div
                key={clip.id}
                className={`rounded-xl border p-4 transition-colors ${
                  isBroken
                    ? 'border-[#f2726f] bg-[#1f1316]'
                    : 'border-[#242731] bg-[#13151b]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-hud text-xs font-bold text-[#f4f3ef]">{clip.id}</span>
                    <span className="rounded-md border border-[#2a2e3a] bg-[#181b23] px-2 py-0.5 font-hud text-[10px] text-[#9ea2b0]">
                      {clip.batchId}
                    </span>

                    {isBroken ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#f2726f]/70 bg-[#f2726f]/15 px-2 py-0.5 font-hud text-[11px] font-bold text-[#f2726f]">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        <span>{probe?.reason ?? 'Hilang / 0 detik'}</span>
                      </span>
                    ) : isOk ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#7fd1a8]/40 bg-[#7fd1a8]/10 px-2 py-0.5 font-hud text-[11px] font-semibold text-[#7fd1a8] tabular-nums">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        <span>{probe.durationSec?.toFixed(2)} dtk · OK</span>
                      </span>
                    ) : (
                      <span className="font-hud text-[11px] text-[#9ea2b0]">Memeriksa...</span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isBroken}
                    onClick={() => handleTogglePlay(clip)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-transform active:scale-[0.98] ${
                      isBroken
                        ? 'border border-[#3a2226] bg-[#181012] text-[#7a4b50] cursor-not-allowed'
                        : isPlaying
                          ? 'bg-[#60a5fa] text-[#101115] cursor-pointer'
                          : 'bg-[#f4f3ef] text-[#101115] hover:opacity-90 cursor-pointer'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Square className="h-3 w-3" aria-hidden="true" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" aria-hidden="true" />
                        <span>Putar</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-2 font-hud text-[11px] text-[#6f7485]">{url}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#d8dae2]">{clip.screenText}</p>
              </div>
            )
          })}

          {visibleClips.length === 0 ? (
            <div className="rounded-xl border border-[#242731] bg-[#13151b] p-6 text-center text-sm text-[#9ea2b0]">
              Tidak ada klip bermasalah pada filter ini.
            </div>
          ) : null}
        </div>
      </main>
    </div>
  )
}
