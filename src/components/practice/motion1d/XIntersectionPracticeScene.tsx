import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import type { PracticeVisualRange } from '../../../types/domain'
import { PropTopDownCar, PropXIntersectionScene } from '../../ui/props'

export interface XIntersectionPracticeSceneProps {
  simRunKey: number
  submittedNumber: number | null
  previewNumber?: number | null
  visualRange?: PracticeVisualRange
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}

const CENTER_X = 355
const CENTER_Y = 170
const ROAD_ANGLE_DEG = 20
const PX_PER_METER = 1.95
const RAD_A = (-ROAD_ANGLE_DEG * Math.PI) / 180
const RAD_B = (ROAD_ANGLE_DEG * Math.PI) / 180
const UA_X = Math.cos(RAD_A)
const UA_Y = Math.sin(RAD_A)
const UB_X = Math.cos(RAD_B)
const UB_Y = Math.sin(RAD_B)

const INTRO_DURATION_MS = 3000
const TEST_DURATION_MS = 2400

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t)
}

interface CameraFrame {
  vx: number
  vy: number
  vw: number
  vh: number
  carTimeSec: number
  isBraking: boolean
  showDistanceMarkers: boolean
  stageLabel: string
}

function computeIntroFrame(elapsedMs: number): CameraFrame {
  // Babak 1 (0.0s - 1.3s): Close-up dekat Mobil A & Mobil B saat mulai melaju
  if (elapsedMs < 1300) {
    const f1 = clamp(elapsedMs / 1300, 0, 1)
    const panX = 20 * easeOutQuad(f1)
    return {
      vx: 102 + panX,
      vy: 88,
      vw: 250,
      vh: 133,
      carTimeSec: 1.45 * f1,
      isBraking: false,
      showDistanceMarkers: false,
      stageLabel: 'Babak 1 · Close-Up Mobil A & B',
    }
  }

  // Babak 2 (1.3s - 2.85s): Smooth zoom-out membuka seluruh jalanan huruf X
  if (elapsedMs < 2850) {
    const f2 = clamp((elapsedMs - 1300) / 1550, 0, 1)
    const e = easeInOutCubic(f2)

    // Mobil maju sedikit lagi (1.3s - 2.05s) lalu kembali rapi ke garis start (2.05s - 2.85s)
    const carTimeSec =
      elapsedMs < 2050
        ? lerp(1.45, 2.35, easeOutQuad((elapsedMs - 1300) / 750))
        : lerp(2.35, 0, easeInOutCubic((elapsedMs - 2050) / 800))

    return {
      vx: lerp(122, 0, e),
      vy: lerp(88, 0, e),
      vw: lerp(250, 640, e),
      vh: lerp(133, 340, e),
      carTimeSec,
      isBraking: elapsedMs > 2680,
      showDistanceMarkers: f2 > 0.62,
      stageLabel: 'Babak 2 · Zoom-Out Peta Persimpangan X',
    }
  }

  // Babak 3 (2.85s - 3.0s+): Berhenti di garis start dengan lampu rem menyala & siap dijawab
  return {
    vx: 0,
    vy: 0,
    vw: 640,
    vh: 340,
    carTimeSec: 0,
    isBraking: true,
    showDistanceMarkers: true,
    stageLabel: 'Siap Diuji · Kapan Bertemu di Pusat X?',
  }
}

export function XIntersectionPracticeScene({
  simRunKey,
  submittedNumber,
  previewNumber = null,
  visualRange,
  outcome,
  nudgeActive,
}: XIntersectionPracticeSceneProps) {
  const [mode, setMode] = useState<'intro' | 'test'>(simRunKey > 0 ? 'test' : 'intro')
  const [elapsedMs, setElapsedMs] = useState(0)
  const [replayNonce, setReplayNonce] = useState(0)
  const brakeTickFiredRef = useRef(false)
  const testSnapFiredRef = useRef(false)
  const prevRunKeyRef = useRef(simRunKey)

  // Saat murid menekan "Uji Jawaban", jalankan simulasi reaktif menuju detik jawaban murid
  useEffect(() => {
    if (prevRunKeyRef.current !== simRunKey) {
      prevRunKeyRef.current = simRunKey
      testSnapFiredRef.current = false
      const id = window.requestAnimationFrame(() => {
        setMode('test')
        setElapsedMs(0)
        setReplayNonce((n) => n + 1)
      })
      return () => window.cancelAnimationFrame(id)
    }
    return undefined
  }, [simRunKey])

  // Loop animasi 60fps requestAnimationFrame (bebas performance.now di luar callback)
  useEffect(() => {
    const durationMs = mode === 'intro' ? INTRO_DURATION_MS : TEST_DURATION_MS
    let rafId = 0
    let t0: number | null = null

    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const nextElapsed = Math.min(now - t0, durationMs)
      setElapsedMs(nextElapsed)

      if (mode === 'intro' && nextElapsed >= 2850 && !brakeTickFiredRef.current) {
        brakeTickFiredRef.current = true
        chalkSfx.tick()
      }

      if (nextElapsed < durationMs) {
        rafId = window.requestAnimationFrame(tick)
      } else if (mode === 'test' && !testSnapFiredRef.current) {
        testSnapFiredRef.current = true
        chalkSfx.snap()
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [mode, replayNonce])

  const handleReplayIntro = () => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    brakeTickFiredRef.current = false
    setMode('intro')
    setElapsedMs(0)
    setReplayNonce((n) => n + 1)
  }

  // Hitung frame kamera & posisi mobil aktif
  const isTestMode = mode === 'test' && submittedNumber !== null
  const testProgress = clamp(elapsedMs / TEST_DURATION_MS, 0, 1)
  const targetTimeSec = clamp(submittedNumber ?? 6, 0.5, 10)

  const frame: CameraFrame = isTestMode
    ? {
        vx: 0,
        vy: 0,
        vw: 640,
        vh: 340,
        carTimeSec: testProgress * targetTimeSec,
        isBraking: testProgress >= 0.92,
        showDistanceMarkers: true,
        stageLabel:
          testProgress < 0.99
            ? `Menguji t = ${(testProgress * targetTimeSec).toFixed(1)} s...`
            : `Hasil Uji pada t = ${submittedNumber} s`,
      }
    : computeIntroFrame(elapsedMs)

  // Posisi jarak bertanda terhadap Pusat X (negatif = sebelum X, 0 = tepat di X, positif = lewat X)
  const signedDistA = -60 + 10 * frame.carTimeSec
  const signedDistB = -90 + 15 * frame.carTimeSec

  const carAx = CENTER_X + signedDistA * PX_PER_METER * UA_X
  const carAy = CENTER_Y + signedDistA * PX_PER_METER * UA_Y
  const carBx = CENTER_X + signedDistB * PX_PER_METER * UB_X
  const carBy = CENTER_Y + signedDistB * PX_PER_METER * UB_Y

  const isTestFinished = isTestMode && testProgress >= 0.96
  const isExactMeet = isTestFinished && outcome === 'correct'
  const isTooEarly = isTestFinished && outcome === 'wrong' && (submittedNumber ?? 0) < 6
  const isTooLate = isTestFinished && outcome === 'wrong' && (submittedNumber ?? 0) > 6

  // Posisi label mobil:
  // - Saat intro close-up: masuk rapi di celah antara kedua jalan agar tidak terpotong tepi viewBox
  // - Saat mode uji (peta penuh 640x340): B di atas-kiri, A di bawah-kiri sehingga tidak pernah saling bertumpuk atau menyentuh label Pusat X
  const isNearCenter = Math.abs(signedDistA) < 28
  const labelAOffsetX = isTestMode ? (isNearCenter ? -64 : -8) : 20
  const labelAOffsetY = isTestMode ? (isNearCenter ? 32 : 26) : -22
  const labelBOffsetX = isTestMode ? (isNearCenter ? -64 : -8) : 22
  const labelBOffsetY = isTestMode ? (isNearCenter ? -30 : -26) : 22

  const intersectionState = isExactMeet ? 'meeting' : nudgeActive ? 'nudge' : 'idle'

  return (
    <div
      data-practice-scene="m1d-p7-x-intersection"
      data-scene-outcome={outcome}
      data-scene-nudge={nudgeActive ? 'true' : 'false'}
      data-camera-mode={mode}
      className="overflow-hidden rounded-2xl border border-[#242731] bg-[#101115]"
    >
      {/* Header Simulasi + Tombol Putar Ulang Intro Kamera */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f222a] bg-[#0c0d10] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              outcome === 'correct'
                ? 'bg-[#4ade80]'
                : outcome === 'wrong'
                  ? 'bg-[#f2726f]'
                  : 'animate-pulse bg-[#38bdf8]'
            }`}
            aria-hidden="true"
          />
          <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
            PERSIMPANGAN X · {frame.stageLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={handleReplayIntro}
          data-scene-action="replay-intro"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#282c38] bg-[#151821] px-2.5 text-[11px] font-semibold text-[#e2e4ec] transition-colors hover:border-[#4b5163] hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Putar Ulang Intro</span>
        </button>
      </div>

      {/* Kanvas SVG dengan Kamera viewBox Dinamis (0 filter kapur agar close-up tetap super tajam) */}
      <div className="px-2 py-2.5 sm:px-3.5 sm:py-3">
        <svg
          viewBox={`${frame.vx.toFixed(2)} ${frame.vy.toFixed(2)} ${frame.vw.toFixed(2)} ${frame.vh.toFixed(2)}`}
          className="mx-auto block h-auto w-full max-w-[680px] rounded-xl border border-[#1d2230]"
          role="img"
          aria-label="Simulasi animasi kamera persimpangan jalan berbentuk huruf X dengan Mobil A 10 meter per sekon sejauh 60 meter dan Mobil B 15 meter per sekon sejauh 90 meter menuju pusat persimpangan"
        >
          {/* Peta Jalan Raya Berbentuk Huruf X */}
          <PropXIntersectionScene
            centerX={CENTER_X}
            centerY={CENTER_Y}
            roadAngleDeg={ROAD_ANGLE_DEG}
            pxPerMeter={PX_PER_METER}
            showDistanceMarkers={frame.showDistanceMarkers}
            intersectionState={intersectionState}
          />

          {/* Mobil B (Jalan B: kiri-atas -> kanan-bawah, coral #fb7185) */}
          <PropTopDownCar
            x={carBx}
            y={carBy}
            angle={ROAD_ANGLE_DEG}
            color="#fb7185"
            scale={0.96}
            headlightsOn
            isBraking={frame.isBraking}
            label="B · 15 m/s"
            labelOffsetX={labelBOffsetX}
            labelOffsetY={labelBOffsetY}
          />

          {/* Mobil A (Jalan A: kiri-bawah -> kanan-atas, biru #38bdf8) */}
          <PropTopDownCar
            x={carAx}
            y={carAy}
            angle={-ROAD_ANGLE_DEG}
            color="#38bdf8"
            scale={0.96}
            headlightsOn
            isBraking={frame.isBraking}
            label="A · 10 m/s"
            labelOffsetX={labelAOffsetX}
            labelOffsetY={labelAOffsetY}
          />

          {/* Banner Status Hasil Uji Reaktif (hanya tampil dalam tampilan penuh 640x340) */}
          {isTestMode ? (
            <g>
              <rect
                x="18"
                y="12"
                width="102"
                height="24"
                rx="6"
                fill="#0d1017"
                fillOpacity="0.92"
                stroke="#334155"
                strokeWidth="1"
              />
              <text x="69" y="27.5" textAnchor="middle" fill="#f4f3ef" fontSize="10.5" fontWeight="700">
                t = {frame.carTimeSec.toFixed(1)} s
              </text>

              {isExactMeet ? (
                <g>
                  <rect
                    x="138"
                    y="12"
                    width="364"
                    height="24"
                    rx="6"
                    fill="#0f2419"
                    stroke="#4ade80"
                    strokeWidth="1.2"
                  />
                  <text x="320" y="27.5" textAnchor="middle" fill="#86efac" fontSize="10.4" fontWeight="700">
                    Bertemu bersamaan persis di Pusat X pada t = 6 s ✓
                  </text>
                </g>
              ) : isTooEarly ? (
                <g>
                  <rect
                    x="130"
                    y="12"
                    width="486"
                    height="24"
                    rx="6"
                    fill="#261417"
                    stroke="#f2726f"
                    strokeWidth="1.2"
                  />
                  <text x="373" y="27.5" textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="700">
                    Belum sampai Pusat X! Sisa jarak: Mobil A {Math.abs(signedDistA).toFixed(1)} m lagi · Mobil B {Math.abs(signedDistB).toFixed(1)} m lagi
                  </text>
                </g>
              ) : isTooLate ? (
                <g>
                  <rect
                    x="130"
                    y="12"
                    width="486"
                    height="24"
                    rx="6"
                    fill="#261417"
                    stroke="#f2726f"
                    strokeWidth="1.2"
                  />
                  <text x="373" y="27.5" textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="700">
                    Sudah melewati Pusat X &amp; terpisah! Mobil A lewat {signedDistA.toFixed(1)} m · Mobil B lewat {signedDistB.toFixed(1)} m
                  </text>
                </g>
              ) : null}
            </g>
          ) : null}

          {/* Live Target Preview & Overflow pada Persimpangan X */}
          {previewNumber !== null &&
          (mode !== 'test' || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001) &&
          frame.vw > 560 ? (
            previewNumber > (visualRange?.max ?? 12) ? (
              <g data-overflow-indicator="right">
                <rect x="338" y="12" width="286" height="22" rx="6" fill="#261417" stroke="#f2726f" strokeWidth="1.1" />
                <text x="481" y="26.5" textAnchor="middle" fill="#fca5a5" fontSize="9.5" fontWeight="700">
                  {previewNumber} s ⟶ (di luar batas arena {visualRange?.max ?? 12} s)
                </text>
              </g>
            ) : (
              <g data-live-preview="true">
                <rect x="466" y="12" width="158" height="22" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
                <text x="545" y="26.5" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="700">
                  Pratinjau uji: t = {previewNumber} s
                </text>
              </g>
            )
          ) : null}

          {/* Visual Nudge: 2 Batang Progres Terpisah Menuju Pusat X (tanpa bocorkan angka 6 s) */}
          {nudgeActive && outcome === 'wrong' && frame.vw > 580 ? (
            <g>
              <rect
                x="18"
                y="278"
                width="604"
                height="52"
                rx="8"
                fill="#141310"
                fillOpacity="0.94"
                stroke="#facc15"
                strokeOpacity="0.7"
                strokeWidth="1.1"
              />
              <text x="320" y="294" textAnchor="middle" fill="#fde047" fontSize="9.6" fontWeight="700">
                Petunjuk Visual: Keduanya hanya bisa bertemu di Pusat X → hitung waktu masing-masing menuju Pusat X!
              </text>

              {/* Bar Progres Jalan A */}
              <text x="32" y="310" fill="#7dd3fc" fontSize="9.2" fontWeight="700">
                Jalan A (60 m, 10 m/s):
              </text>
              <rect x="158" y="302" width="140" height="9" rx="4.5" fill="#1e293b" />
              <rect
                x="158"
                y="302"
                width={clamp(((60 + signedDistA) / 60) * 140, 8, 140)}
                height="9"
                rx="4.5"
                fill="#38bdf8"
              />

              {/* Bar Progres Jalan B */}
              <text x="322" y="310" fill="#fda4af" fontSize="9.2" fontWeight="700">
                Jalan B (90 m, 15 m/s):
              </text>
              <rect x="448" y="302" width="156" height="9" rx="4.5" fill="#1e293b" />
              <rect
                x="448"
                y="302"
                width={clamp(((90 + signedDistB) / 90) * 156, 8, 156)}
                height="9"
                rx="4.5"
                fill="#fb7185"
              />

              <text x="320" y="324" textAnchor="middle" fill="#cbd5e1" fontSize="8.8" fontWeight="600">
                Cek tA = sA ÷ vA dan tB = sB ÷ vB — apakah keduanya tiba bersamaan?
              </text>
            </g>
          ) : null}
        </svg>
      </div>
    </div>
  )
}
