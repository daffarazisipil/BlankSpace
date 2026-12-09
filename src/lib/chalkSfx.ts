const SFX_MUTE_STORAGE_KEY = 'blankspace-sfx-muted-v1'
// Terkunci pada Master Volume 120% (0.96 * 1.2) melewati DynamicsCompressorNode agar tegas tanpa clipping
const MASTER_GAIN_LEVEL = 1.152
const TICK_THROTTLE_MS = 40
const CHALK_THROTTLE_MS = 55

export interface ChalkSfxSnapshot {
  isMuted: boolean
  isSfxMuted: boolean
  isUnlocked: boolean
}

type SfxListener = (snapshot: ChalkSfxSnapshot) => void

function readInitialMute(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(SFX_MUTE_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

/**
 * Mesin Micro-SFX permanen blankspace (Pure Web Audio API, tanpa berkas MP3 eksternal).
 *
 * Profil suara final terkunci (Master Volume 120% + DynamicsCompressorNode):
 * - chalkStroke : modern-pop   (sapuan ringan jernih)
 * - tick        : tactile-mech (klik dial kamera kering 12ms)
 * - snap        : tactile-mech (snap magnet neodymium padat)
 * - switchOn    : modern-pop   (pop saklar garing ON)
 * - switchOff   : tactile-mech (klik saklar mekanis kering OFF)
 * - correct     : crisp-chalk  (marimba kayu kering & hangat)
 * - nudge       : modern-pop   (soft muted pop turun ramah)
 * - unlock      : modern-pop   (arpeggio sparkly 3 nada naik)
 */
class ChalkSfxEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private compressor: DynamicsCompressorNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private isMuted = readInitialMute()
  private hasUserGesture = false
  private lastTickAt = 0
  private lastChalkAt = 0
  private listeners = new Set<SfxListener>()

  constructor() {
    if (typeof window !== 'undefined') {
      const onFirstGesture = () => {
        this.unlockAudio()
        window.removeEventListener('pointerdown', onFirstGesture, true)
        window.removeEventListener('keydown', onFirstGesture, true)
        window.removeEventListener('touchstart', onFirstGesture, true)
      }
      window.addEventListener('pointerdown', onFirstGesture, { passive: true, capture: true })
      window.addEventListener('keydown', onFirstGesture, { passive: true, capture: true })
      window.addEventListener('touchstart', onFirstGesture, { passive: true, capture: true })
    }
  }

  private emit() {
    const snap = this.getSnapshot()
    for (const listener of this.listeners) {
      listener(snap)
    }
  }

  public getSnapshot(): ChalkSfxSnapshot {
    return {
      isMuted: this.isMuted,
      isSfxMuted: this.isMuted,
      isUnlocked: this.hasUserGesture,
    }
  }

  public subscribe(listener: SfxListener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /** Panggil dari handler klik/sentuh untuk membuka & me-resume AudioContext secara aman */
  public unlockAudio() {
    const changed = !this.hasUserGesture
    this.hasUserGesture = true
    if (changed) {
      this.emit()
    }
    if (!this.isMuted) {
      this.ensureContext()
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted
    try {
      window.localStorage.setItem(SFX_MUTE_STORAGE_KEY, String(muted))
    } catch {
      // Abaikan batasan storage browser
    }
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.setTargetAtTime(
          muted ? 0 : MASTER_GAIN_LEVEL,
          this.ctx.currentTime,
          0.012
        )
      } catch {
        // Abaikan error penjadwalan gain
      }
    }
    this.emit()
  }

  public toggleMute() {
    this.hasUserGesture = true
    const nextMuted = !this.isMuted
    this.setMuted(nextMuted)
    if (!nextMuted) {
      this.ensureContext()
      this.switchClick(true)
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.hasUserGesture) return null

    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      try {
        const ctx = new Ctx()
        const master = ctx.createGain()
        master.gain.value = this.isMuted ? 0 : MASTER_GAIN_LEVEL

        const comp = ctx.createDynamicsCompressor()
        comp.threshold.setValueAtTime(-14, ctx.currentTime)
        comp.knee.setValueAtTime(10, ctx.currentTime)
        comp.ratio.setValueAtTime(4.5, ctx.currentTime)
        comp.attack.setValueAtTime(0.002, ctx.currentTime)
        comp.release.setValueAtTime(0.075, ctx.currentTime)

        master.connect(comp)
        comp.connect(ctx.destination)

        this.ctx = ctx
        this.masterGain = master
        this.compressor = comp
      } catch {
        return null
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Abaikan penolakan resume sebelum gesture pengguna
      })
    }

    return this.ctx
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer
    }
    const sampleCount = Math.floor(ctx.sampleRate * 0.16)
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1
    }
    this.noiseBuffer = buffer
    return buffer
  }

  private getReadyNode(fromGesture = false): { ctx: AudioContext; out: GainNode } | null {
    if (this.isMuted) return null
    if (fromGesture) {
      this.hasUserGesture = true
    }
    if (!this.hasUserGesture) return null
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain || !this.compressor) return null
    return { ctx, out: this.masterGain }
  }

  private playNoiseBurst(
    ctx: AudioContext,
    out: AudioNode,
    opts: {
      start: number
      duration: number
      filterType: 'highpass' | 'bandpass'
      freq: number
      endFreq?: number
      q?: number
      peak: number
      attack?: number
    }
  ) {
    const src = ctx.createBufferSource()
    src.buffer = this.getNoiseBuffer(ctx)

    const filter = ctx.createBiquadFilter()
    filter.type = opts.filterType
    filter.frequency.setValueAtTime(opts.freq, opts.start)
    if (opts.endFreq) {
      filter.frequency.exponentialRampToValueAtTime(opts.endFreq, opts.start + opts.duration)
    }
    if (opts.q) {
      filter.Q.setValueAtTime(opts.q, opts.start)
    }

    const attack = opts.attack ?? 0.0015
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0008, opts.start)
    gain.gain.linearRampToValueAtTime(opts.peak, opts.start + attack)
    gain.gain.exponentialRampToValueAtTime(0.0008, opts.start + opts.duration)

    src.connect(filter)
    filter.connect(gain)
    gain.connect(out)

    src.start(opts.start)
    src.stop(opts.start + opts.duration + 0.008)
  }

  private playToneDrop(
    ctx: AudioContext,
    out: AudioNode,
    opts: {
      start: number
      duration: number
      type: 'sine' | 'triangle'
      startFreq: number
      endFreq: number
      peak: number
      attack?: number
    }
  ) {
    const osc = ctx.createOscillator()
    osc.type = opts.type
    osc.frequency.setValueAtTime(opts.startFreq, opts.start)
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(30, opts.endFreq),
      opts.start + opts.duration
    )

    const attack = opts.attack ?? 0.0018
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0008, opts.start)
    gain.gain.linearRampToValueAtTime(opts.peak, opts.start + attack)
    gain.gain.exponentialRampToValueAtTime(0.0008, opts.start + opts.duration)

    osc.connect(gain)
    gain.connect(out)

    osc.start(opts.start)
    osc.stop(opts.start + opts.duration + 0.008)
  }

  private playChime(
    ctx: AudioContext,
    out: AudioNode,
    opts: {
      start: number
      freq: number
      duration: number
      peak: number
      overtone2?: number
      overtone3?: number
      malletHz?: number
      malletPeak?: number
    }
  ) {
    if (opts.malletHz && opts.malletPeak) {
      this.playNoiseBurst(ctx, out, {
        start: opts.start,
        duration: 0.006,
        filterType: 'highpass',
        freq: opts.malletHz,
        peak: opts.malletPeak,
        attack: 0.001,
      })
    }

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(opts.freq, opts.start)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0008, opts.start)
    gain.gain.linearRampToValueAtTime(opts.peak, opts.start + 0.0025)
    gain.gain.exponentialRampToValueAtTime(0.0008, opts.start + opts.duration)

    osc.connect(gain)
    gain.connect(out)
    osc.start(opts.start)
    osc.stop(opts.start + opts.duration + 0.01)

    if (opts.overtone2) {
      const h2 = ctx.createOscillator()
      h2.type = 'triangle'
      h2.frequency.setValueAtTime(opts.freq * 2, opts.start)
      const g2 = ctx.createGain()
      g2.gain.setValueAtTime(0.0008, opts.start)
      g2.gain.linearRampToValueAtTime(opts.overtone2, opts.start + 0.002)
      g2.gain.exponentialRampToValueAtTime(0.0008, opts.start + opts.duration * 0.55)
      h2.connect(g2)
      g2.connect(out)
      h2.start(opts.start)
      h2.stop(opts.start + opts.duration * 0.6)
    }

    if (opts.overtone3) {
      const h3 = ctx.createOscillator()
      h3.type = 'sine'
      h3.frequency.setValueAtTime(opts.freq * 3, opts.start)
      const g3 = ctx.createGain()
      g3.gain.setValueAtTime(0.0008, opts.start)
      g3.gain.linearRampToValueAtTime(opts.overtone3, opts.start + 0.0018)
      g3.gain.exponentialRampToValueAtTime(0.0008, opts.start + opts.duration * 0.36)
      h3.connect(g3)
      g3.connect(out)
      h3.start(opts.start)
      h3.stop(opts.start + opts.duration * 0.4)
    }
  }

  /** 1. Sapuan jernih (modern-pop) saat menggambar langkah papan tulis atau panah Mindmap */
  public chalkStroke(options?: { fromGesture?: boolean }) {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now()
    if (nowMs - this.lastChalkAt < CHALK_THROTTLE_MS) return

    const ready = this.getReadyNode(options?.fromGesture ?? false)
    if (!ready) return
    this.lastChalkAt = nowMs

    const { ctx, out } = ready
    const t = ctx.currentTime
    try {
      this.playNoiseBurst(ctx, out, {
        start: t,
        duration: 0.064,
        filterType: 'highpass',
        freq: 3800,
        endFreq: 5400,
        peak: 0.16,
        attack: 0.003,
      })
      this.playToneDrop(ctx, out, {
        start: t + 0.003,
        duration: 0.055,
        type: 'sine',
        startFreq: 760,
        endFreq: 1240,
        peak: 0.13,
        attack: 0.003,
      })
    } catch {
      // Abaikan error penjadwalan Web Audio
    }
  }

  /** 2. Klik dial kamera kering 12ms (tactile-mech, throttle 40ms) saat geser grid/slider */
  public tick() {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now()
    if (nowMs - this.lastTickAt < TICK_THROTTLE_MS) return

    const ready = this.getReadyNode(true)
    if (!ready) return
    this.lastTickAt = nowMs

    const { ctx, out } = ready
    const t = ctx.currentTime
    try {
      this.playNoiseBurst(ctx, out, {
        start: t,
        duration: 0.0045,
        filterType: 'highpass',
        freq: 4800,
        peak: 0.28,
        attack: 0.001,
      })
      this.playToneDrop(ctx, out, {
        start: t,
        duration: 0.013,
        type: 'sine',
        startFreq: 1720,
        endFreq: 520,
        peak: 0.2,
        attack: 0.001,
      })
    } catch {
      // Abaikan error penjadwalan Web Audio
    }
  }

  /** 3. Snap magnet neodymium tajam + thock padat (tactile-mech) saat pas di target */
  public snap() {
    const ready = this.getReadyNode(true)
    if (!ready) return

    const { ctx, out } = ready
    const t = ctx.currentTime
    try {
      this.playNoiseBurst(ctx, out, {
        start: t,
        duration: 0.0055,
        filterType: 'highpass',
        freq: 4400,
        peak: 0.34,
        attack: 0.001,
      })
      this.playToneDrop(ctx, out, {
        start: t,
        duration: 0.042,
        type: 'sine',
        startFreq: 340,
        endFreq: 108,
        peak: 0.36,
        attack: 0.0012,
      })
      this.playToneDrop(ctx, out, {
        start: t + 0.002,
        duration: 0.026,
        type: 'triangle',
        startFreq: 1580,
        endFreq: 1120,
        peak: 0.16,
        attack: 0.001,
      })
    } catch {
      // Abaikan error penjadwalan Web Audio
    }
  }

  /** 4. Saklar ON (modern-pop garing) & OFF (tactile-mech kering) */
  public switchClick(on: boolean) {
    const ready = this.getReadyNode(true)
    if (!ready) return

    const { ctx, out } = ready
    const t = ctx.currentTime
    try {
      if (on) {
        this.playNoiseBurst(ctx, out, {
          start: t,
          duration: 0.004,
          filterType: 'highpass',
          freq: 5400,
          peak: 0.2,
          attack: 0.001,
        })
        this.playToneDrop(ctx, out, {
          start: t,
          duration: 0.032,
          type: 'sine',
          startFreq: 560,
          endFreq: 1160,
          peak: 0.27,
          attack: 0.0015,
        })
      } else {
        this.playNoiseBurst(ctx, out, {
          start: t,
          duration: 0.005,
          filterType: 'highpass',
          freq: 3300,
          peak: 0.32,
          attack: 0.001,
        })
        this.playToneDrop(ctx, out, {
          start: t,
          duration: 0.024,
          type: 'triangle',
          startFreq: 660,
          endFreq: 320,
          peak: 0.24,
          attack: 0.001,
        })
        this.playToneDrop(ctx, out, {
          start: t + 0.004,
          duration: 0.028,
          type: 'sine',
          startFreq: 210,
          endFreq: 105,
          peak: 0.22,
          attack: 0.0012,
        })
      }
    } catch {
      // Abaikan error penjadwalan Web Audio
    }
  }

  /** 5. Marimba kayu kering & hangat (crisp-chalk, C5 -> G5) saat jawaban/misi benar */
  public correct() {
    const ready = this.getReadyNode(true)
    if (!ready) return

    const { ctx, out } = ready
    const t = ctx.currentTime
    try {
      this.playChime(ctx, out, {
        start: t,
        freq: 523.25,
        duration: 0.145,
        peak: 0.27,
        overtone2: 0.07,
        malletHz: 3600,
        malletPeak: 0.24,
      })
      this.playChime(ctx, out, {
        start: t + 0.082,
        freq: 783.99,
        duration: 0.185,
        peak: 0.29,
        overtone2: 0.075,
        malletHz: 3900,
        malletPeak: 0.26,
      })
    } catch {
      // Abaikan error penjadwalan Web Audio
    }
  }

  /** 6. Soft muted pop turun ramah (modern-pop) saat jawaban kurang tepat */
  public nudge() {
    const ready = this.getReadyNode(true)
    if (!ready) return

    const { ctx, out } = ready
    const t = ctx.currentTime
    try {
      this.playNoiseBurst(ctx, out, {
        start: t,
        duration: 0.004,
        filterType: 'bandpass',
        freq: 2800,
        q: 2.0,
        peak: 0.16,
        attack: 0.001,
      })
      this.playToneDrop(ctx, out, {
        start: t,
        duration: 0.072,
        type: 'sine',
        startFreq: 255,
        endFreq: 138,
        peak: 0.28,
        attack: 0.002,
      })
      this.playToneDrop(ctx, out, {
        start: t + 0.052,
        duration: 0.065,
        type: 'triangle',
        startFreq: 195,
        endFreq: 122,
        peak: 0.15,
        attack: 0.002,
      })
    } catch {
      // Abaikan error penjadwalan Web Audio
    }
  }

  /** 7. Arpeggio sparkly 3 nada naik (modern-pop, C5 -> E5 -> G5) saat node baru terbuka */
  public unlock(options?: { fromGesture?: boolean }) {
    const ready = this.getReadyNode(options?.fromGesture ?? false)
    if (!ready) return

    const { ctx, out } = ready
    const t = ctx.currentTime
    try {
      const notes = [523.25, 659.25, 783.99]
      notes.forEach((freq, idx) => {
        this.playChime(ctx, out, {
          start: t + idx * 0.085,
          freq,
          duration: 0.22 + idx * 0.035,
          peak: 0.25 + idx * 0.025,
          overtone2: 0.095,
          overtone3: 0.048,
          malletHz: 5200 + idx * 250,
          malletPeak: 0.18,
        })
      })
    } catch {
      // Abaikan error penjadwalan Web Audio
    }
  }
}

export const chalkSfx = new ChalkSfxEngine()
