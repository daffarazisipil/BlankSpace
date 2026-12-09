import { chalkSfx } from './chalkSfx'

const NARRATION_MUTE_STORAGE_KEY = 'blankspace-narration-muted-v1'

export interface AudioControllerSnapshot {
  isNarrationMuted: boolean
  /** Alias untuk isNarrationMuted (khusus jalur narasi, terpisah penuh dari isSfxMuted) */
  isMuted: boolean
  isUnlocked: boolean
  isSpeaking: boolean
}

type SnapshotListener = (snapshot: AudioControllerSnapshot) => void

function readInitialNarrationMute(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(NARRATION_MUTE_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

/**
 * Pengontrol narasi mentor pra-render (.mp3) yang sepenuhnya terisolasi dari ChalkSfx.
 * - Membaca dan menyimpan state mute khusus narasi (`isNarrationMuted` di localStorage)
 *   tanpa memengaruhi ataupun terpengaruh oleh `isSfxMuted` milik ChalkSfx.
 * - Otomatis menghentikan narasi seketika saat dimute atau saat pindah layar.
 * - Mengecek ketersediaan berkas .mp3 secara aman lewat HEAD + Content-Type agar 0 error console.
 */
class GlobalAudioController {
  private audioEl: HTMLAudioElement | null = null
  private playQueue: string[] = []
  private queueDelayTimer: number | null = null
  private isNarrationMuted = readInitialNarrationMute()
  private isSpeaking = false
  private sessionId = 0
  private lastKnownUnlocked = chalkSfx.getSnapshot().isUnlocked
  private availabilityCache = new Map<string, boolean>()
  private pendingChecks = new Map<string, Promise<boolean>>()
  private listeners = new Set<SnapshotListener>()

  constructor() {
    // Hanya pantau perubahan status unlock gesture dari ChalkSfx (abaikan status isSfxMuted)
    chalkSfx.subscribe((snap) => {
      if (snap.isUnlocked !== this.lastKnownUnlocked) {
        this.lastKnownUnlocked = snap.isUnlocked
        this.emit()
      }
    })
  }

  private emit() {
    const snap = this.getSnapshot()
    for (const listener of this.listeners) {
      listener(snap)
    }
  }

  public getSnapshot(): AudioControllerSnapshot {
    const isUnlocked = chalkSfx.getSnapshot().isUnlocked
    return {
      isNarrationMuted: this.isNarrationMuted,
      isMuted: this.isNarrationMuted,
      isUnlocked,
      isSpeaking: this.isSpeaking && !this.isNarrationMuted,
    }
  }

  public subscribe(listener: SnapshotListener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  public unlock() {
    chalkSfx.unlockAudio()
  }

  public setNarrationMuted(muted: boolean) {
    this.isNarrationMuted = muted
    try {
      window.localStorage.setItem(NARRATION_MUTE_STORAGE_KEY, String(muted))
    } catch {
      // Abaikan batasan storage browser
    }
    if (muted) {
      this.stop()
    }
    this.emit()
  }

  public toggleNarrationMute() {
    chalkSfx.unlockAudio()
    this.setNarrationMuted(!this.isNarrationMuted)
  }

  public setMuted(muted: boolean) {
    this.setNarrationMuted(muted)
  }

  public toggleMute() {
    this.toggleNarrationMute()
  }

  public stop() {
    this.sessionId += 1
    this.playQueue = []

    if (this.queueDelayTimer !== null) {
      window.clearTimeout(this.queueDelayTimer)
      this.queueDelayTimer = null
    }

    if (this.audioEl) {
      try {
        this.audioEl.pause()
        this.audioEl.currentTime = 0
      } catch {
        // Abaikan error reset media
      }
      this.audioEl.onplaying = null
      this.audioEl.onended = null
      this.audioEl.onerror = null
      this.audioEl = null
    }

    if (this.isSpeaking) {
      this.isSpeaking = false
      this.emit()
    }
  }

  /**
   * Mengecek apakah file .mp3 benar-benar tersedia (bukan SPA fallback HTML) dengan cache in-memory.
   */
  public async checkAvailable(url?: string): Promise<boolean> {
    if (!url || typeof window === 'undefined' || typeof fetch === 'undefined') return false

    const cached = this.availabilityCache.get(url)
    if (cached !== undefined) return cached

    const inFlight = this.pendingChecks.get(url)
    if (inFlight) return inFlight

    const probe = (async () => {
      try {
        const res = await fetch(url, { method: 'HEAD', cache: 'no-cache' })
        const contentType = (res.headers.get('content-type') ?? '').toLowerCase()
        const isAudio =
          res.ok &&
          (contentType.startsWith('audio/') ||
            contentType.includes('mpeg') ||
            contentType.includes('octet-stream'))
        this.availabilityCache.set(url, isAudio)
        return isAudio
      } catch {
        this.availabilityCache.set(url, false)
        return false
      } finally {
        this.pendingChecks.delete(url)
      }
    })()

    this.pendingChecks.set(url, probe)
    return probe
  }

  public async checkAnyAvailable(urls: string[]): Promise<boolean> {
    const clean = urls.filter(Boolean)
    if (clean.length === 0) return false
    const results = await Promise.all(clean.map((u) => this.checkAvailable(u)))
    return results.some(Boolean)
  }

  public playVoice(url?: string) {
    if (!url) {
      this.stop()
      return
    }
    this.playVoiceSequence([url])
  }

  /**
   * Khusus inspektor /dev/audio-check: memutar klip pratinjau tanpa terhalang
   * maupun mengubah status `isNarrationMuted` milik pengguna.
   */
  public playPreviewVoice(url?: string) {
    chalkSfx.unlockAudio()
    if (!url) {
      this.stop()
      return
    }
    this.playVoiceSequence([url], { ignoreMute: true })
  }

  public playVoiceSequence(urls: string[], options?: { ignoreMute?: boolean }) {
    this.stop()
    const cleanUrls = urls.filter(Boolean)
    const ignoreMute = Boolean(options?.ignoreMute)
    const isUnlocked = chalkSfx.getSnapshot().isUnlocked
    if (cleanUrls.length === 0 || (!ignoreMute && this.isNarrationMuted) || !isUnlocked) return
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return

    const currentSession = this.sessionId
    this.playQueue = [...cleanUrls]
    void this.playNextInQueue(currentSession, ignoreMute)
  }

  public replayVoiceSequence(urls: string[]) {
    chalkSfx.unlockAudio()
    if (this.isNarrationMuted) {
      this.setNarrationMuted(false)
    }
    this.playVoiceSequence(urls)
  }

  private async playNextInQueue(expectedSession: number, ignoreMute: boolean) {
    if (this.sessionId !== expectedSession) return
    const isUnlocked = chalkSfx.getSnapshot().isUnlocked
    if ((!ignoreMute && this.isNarrationMuted) || !isUnlocked || this.playQueue.length === 0) {
      if (this.isSpeaking) {
        this.isSpeaking = false
        this.emit()
      }
      return
    }

    const nextUrl = this.playQueue.shift()
    if (!nextUrl) return

    const exists = await this.checkAvailable(nextUrl)
    if (this.sessionId !== expectedSession) return

    if (!exists) {
      if (this.playQueue.length > 0) {
        void this.playNextInQueue(expectedSession, ignoreMute)
      } else if (this.isSpeaking) {
        this.isSpeaking = false
        this.emit()
      }
      return
    }

    try {
      const audio = new Audio(nextUrl)
      audio.preload = 'auto'
      this.audioEl = audio

      audio.onplaying = () => {
        if (
          this.audioEl === audio &&
          this.sessionId === expectedSession &&
          (ignoreMute || !this.isNarrationMuted)
        ) {
          this.isSpeaking = true
          this.emit()
        }
      }

      audio.onended = () => {
        if (this.audioEl !== audio || this.sessionId !== expectedSession) return
        this.audioEl = null
        if (this.playQueue.length > 0 && (ignoreMute || !this.isNarrationMuted)) {
          this.queueDelayTimer = window.setTimeout(() => {
            this.queueDelayTimer = null
            void this.playNextInQueue(expectedSession, ignoreMute)
          }, 280)
        } else {
          this.isSpeaking = false
          this.emit()
        }
      }

      audio.onerror = () => {
        if (this.audioEl !== audio || this.sessionId !== expectedSession) return
        this.audioEl = null
        this.availabilityCache.set(nextUrl, false)
        this.playQueue = []
        if (this.isSpeaking) {
          this.isSpeaking = false
          this.emit()
        }
      }

      const playPromise = audio.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (this.audioEl !== audio || this.sessionId !== expectedSession) return
          this.audioEl = null
          this.playQueue = []
          if (this.isSpeaking) {
            this.isSpeaking = false
            this.emit()
          }
        })
      }
    } catch {
      this.playQueue = []
      if (this.isSpeaking) {
        this.isSpeaking = false
        this.emit()
      }
    }
  }

  public playTick() {
    chalkSfx.tick()
  }

  public playSnap() {
    chalkSfx.snap()
  }

  public playPop() {
    chalkSfx.correct()
  }
}

export const audioController = new GlobalAudioController()
