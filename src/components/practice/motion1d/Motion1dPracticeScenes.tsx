import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import type { PracticeSceneId, PracticeVisualRange } from '../../../types/domain'
import { SvgVar } from '../../ui/SvgMathLabel'
import { PropBoatRiver, PropCar, PropCourier, PropDrone, PropRoadScene } from '../../ui/props'
import { XIntersectionPracticeScene } from './XIntersectionPracticeScene'

export interface PracticeSceneProps {
  sceneId: PracticeSceneId
  simRunKey: number
  submittedNumber?: number | null
  previewNumber?: number | null
  visualRange?: PracticeVisualRange
  submittedChoice?: string | null
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function getSceneDurationMs(sceneId: PracticeSceneId): number {
  switch (sceneId) {
    case 'm1d-p1-courier':
      return 3400
    case 'm1d-p2-flat-vt':
      return 3200
    case 'm1d-p3-pickup-area':
      return 3000
    case 'm1d-p4-drone-steps':
      return 3400
    case 'm1d-p5-two-cars-chase':
      return 3200
    case 'm1d-p6-river-boat':
      return 3200
    case 'm1d-p7-x-intersection':
      return 3000
    default:
      return 3200
  }
}

function getSceneHeaderTitle(sceneId: PracticeSceneId): string {
  switch (sceneId) {
    case 'm1d-p1-courier':
      return 'SIMULASI JALAN KOMPLEK · JARAK VS PERPINDAHAN'
    case 'm1d-p2-flat-vt':
      return 'SIMULASI 2-PANEL · JALAN TOL + GRAFIK v-t'
    case 'm1d-p3-pickup-area':
      return 'SIMULASI 2-PANEL · PIKAP + LUAS GRAFIK v-t'
    case 'm1d-p4-drone-steps':
      return 'SIMULASI 2-PANEL · DRONE + GRAFIK v-t BERTANGGA'
    case 'm1d-p5-two-cars-chase':
      return 'SIMULASI 2-PANEL · 2 LAJUR + GRAFIK x-t'
    case 'm1d-p6-river-boat':
      return 'SIMULASI SUNGAI 2D · PERAHU KURIR + ARUS HILIR'
    case 'm1d-p7-x-intersection':
      return 'SIMULASI KAMERA · PERSIMPANGAN JALAN X'
    default:
      return 'SIMULASI GERAK LURUS'
  }
}

export function Motion1dPracticeScene(props: PracticeSceneProps) {
  if (props.sceneId === 'm1d-p7-x-intersection') {
    return (
      <XIntersectionPracticeScene
        simRunKey={props.simRunKey}
        submittedNumber={props.submittedNumber ?? null}
        previewNumber={props.previewNumber ?? null}
        visualRange={props.visualRange}
        outcome={props.outcome}
        nudgeActive={props.nudgeActive}
      />
    )
  }

  return <StandardMotion1dPracticeScene {...props} />
}

function StandardMotion1dPracticeScene({
  sceneId,
  simRunKey,
  submittedNumber = null,
  previewNumber = null,
  visualRange,
  outcome,
  nudgeActive,
}: PracticeSceneProps) {
  const durationMs = getSceneDurationMs(sceneId)
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [playNonce, setPlayNonce] = useState(0)
  const progressRef = useRef(0)
  const snappedRef = useRef(false)
  const prevRunKeyRef = useRef(simRunKey)
  const prevSceneIdRef = useRef(sceneId)

  // Reset animasi setiap kali berpindah soal atau murid menekan "Uji Jawaban"
  useEffect(() => {
    const sceneChanged = prevSceneIdRef.current !== sceneId
    const runChanged = prevRunKeyRef.current !== simRunKey
    if (sceneChanged || runChanged) {
      prevSceneIdRef.current = sceneId
      prevRunKeyRef.current = simRunKey
      progressRef.current = 0
      snappedRef.current = false
      const id = window.requestAnimationFrame(() => {
        setProgress(0)
        setIsPlaying(true)
        setPlayNonce((n) => n + 1)
      })
      return () => window.cancelAnimationFrame(id)
    }
    return undefined
  }, [sceneId, simRunKey])

  // Loop 60fps requestAnimationFrame (bebas performance.now di luar callback)
  useEffect(() => {
    if (!isPlaying) return undefined
    let rafId = 0
    let t0: number | null = null
    const startOffset = progressRef.current >= 0.999 ? 0 : progressRef.current * durationMs

    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const elapsed = startOffset + (now - t0)
      const nextP = clamp(elapsed / durationMs, 0, 1)
      progressRef.current = nextP
      setProgress(nextP)

      if (nextP < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        setIsPlaying(false)
        if (!snappedRef.current && simRunKey > 0) {
          snappedRef.current = true
          chalkSfx.snap()
        }
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [isPlaying, durationMs, playNonce, simRunKey])

  const handleTogglePlay = () => {
    chalkSfx.unlockAudio()
    if (isPlaying) {
      chalkSfx.tick()
      setIsPlaying(false)
      return
    }
    if (progressRef.current >= 0.995) {
      progressRef.current = 0
      snappedRef.current = false
      setProgress(0)
    }
    chalkSfx.chalkStroke({ fromGesture: true })
    setIsPlaying(true)
    setPlayNonce((n) => n + 1)
  }

  const handleRestart = () => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    progressRef.current = 0
    snappedRef.current = false
    setProgress(0)
    setIsPlaying(true)
    setPlayNonce((n) => n + 1)
  }

  return (
    <div
      data-practice-scene={sceneId}
      data-scene-outcome={outcome}
      data-scene-nudge={nudgeActive ? 'true' : 'false'}
      className="overflow-hidden rounded-2xl border border-[#242731] bg-[#101115]"
    >
      {/* Header Simulasi Papan Tulis Gelap + Kontrol Putar/Jeda/Ulang */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f222a] bg-[#0c0d10] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              outcome === 'correct'
                ? 'bg-[#4ade80]'
                : outcome === 'wrong'
                  ? 'bg-[#f2726f]'
                  : isPlaying
                    ? 'animate-pulse bg-[#60a5fa]'
                    : 'bg-[#9ea2b0]'
            }`}
            aria-hidden="true"
          />
          <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
            {getSceneHeaderTitle(sceneId)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            data-scene-action="toggle-play"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#282c38] bg-[#151821] px-2.5 text-[11px] font-semibold text-[#e2e4ec] transition-colors hover:border-[#4b5163] hover:text-white cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>Jeda</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>Putar</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleRestart}
            data-scene-action="restart"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#282c38] bg-[#151821] px-2.5 text-[11px] font-semibold text-[#9ea2b0] transition-colors hover:border-[#4b5163] hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Ulang</span>
          </button>
        </div>
      </div>

      {/* Kanvas SVG Realistis (0 filter kapur agar seluruh prop & teks 100% tajam) */}
      <div className="px-2 py-2.5 sm:px-3.5 sm:py-3">
        {sceneId === 'm1d-p1-courier' ? (
          <CourierSceneSvg progress={progress} outcome={outcome} nudgeActive={nudgeActive} />
        ) : sceneId === 'm1d-p2-flat-vt' ? (
          <FlatVtSceneSvg progress={progress} outcome={outcome} nudgeActive={nudgeActive} />
        ) : sceneId === 'm1d-p3-pickup-area' ? (
          <PickupAreaSceneSvg
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 60}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'm1d-p4-drone-steps' ? (
          <DroneStepsSceneSvg
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 40}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'm1d-p5-two-cars-chase' ? (
          <TwoCarsChaseSceneSvg
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 10}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : (
          <RiverBoatSceneSvg
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 60}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 1 — KURIR KOMPLEK: +30 m TIMUR LALU -20 m BARAT                      */
/* -------------------------------------------------------------------------- */
function CourierSceneSvg({
  progress,
  outcome,
  nudgeActive,
}: {
  progress: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const xPx = (m: number) => 60 + m * 11
  const leg1Frac = 0.58

  const isFirstLeg = progress <= leg1Frac
  const posM = isFirstLeg
    ? (progress / leg1Frac) * 30
    : 30 - ((progress - leg1Frac) / (1 - leg1Frac)) * 20
  const distM = isFirstLeg
    ? (progress / leg1Frac) * 30
    : 30 + ((progress - leg1Frac) / (1 - leg1Frac)) * 20
  const dir: 'right' | 'left' = isFirstLeg ? 'right' : 'left'

  const stridePhase = progress < 0.995 ? progress * 34 : 0
  const showBackLeg = progress > leg1Frac

  // Jejak langkah kuning di aspal
  const eastSteps = Math.floor((Math.min(progress, leg1Frac) / leg1Frac) * 10)
  const westSteps = showBackLeg
    ? Math.floor(((progress - leg1Frac) / (1 - leg1Frac)) * 7)
    : 0

  return (
    <svg
      viewBox="0 0 460 176"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi kurir berjalan 30 meter ke Timur lalu berbalik 20 meter ke Barat"
    >
      {/* Kompass arah */}
      <text x="20" y="20" fill="#9ea2b0" fontSize="9.5" fontWeight="600">
        ← Barat (−)
      </text>
      <text x="440" y="20" textAnchor="end" fill="#9ea2b0" fontSize="9.5" fontWeight="600">
        Timur (+) →
      </text>

      {/* HUD pembacaan langsung */}
      <rect x="112" y="8" width="114" height="20" rx="5" fill="#151822" stroke="#facc15" strokeOpacity="0.45" strokeWidth="1" />
      <text x="169" y="21.5" textAnchor="middle" fill="#facc15" fontSize="9.8" fontWeight="700">
        Jarak: {Math.round(distM)} m
      </text>

      <rect x="234" y="8" width="118" height="20" rx="5" fill="#151822" stroke="#4ade80" strokeOpacity="0.45" strokeWidth="1" />
      <text x="293" y="21.5" textAnchor="middle" fill="#4ade80" fontSize="9.8" fontWeight="700">
        Posisi x: +{Math.round(posM)} m
      </text>

      {/* Jalan komplek berpagar */}
      <PropRoadScene
        width={460}
        roadY={94}
        roadHeight={36}
        showFence
        ticks={[
          { x: xPx(0), label: '0 m (Start)', highlight: nudgeActive || outcome === 'correct' },
          { x: xPx(10), label: '+10 m', highlight: progress > 0.92 || nudgeActive || outcome === 'correct' },
          { x: xPx(20), label: '+20 m' },
          { x: xPx(30), label: '+30 m (Putar)' },
        ]}
      />

      {/* Jejak kaki kuning pergi (+30 m) */}
      {Array.from({ length: eastSteps }).map((_, i) => (
        <circle
          key={`ef-${i}`}
          cx={xPx(3 + i * 2.9)}
          cy={106}
          r="2.2"
          fill="#facc15"
          opacity="0.72"
        />
      ))}
      {/* Jejak kaki kuning balik (-20 m) */}
      {Array.from({ length: westSteps }).map((_, i) => (
        <circle
          key={`wf-${i}`}
          cx={xPx(28.5 - i * 2.8)}
          cy={119}
          r="2.2"
          fill="#fbbf24"
          opacity="0.88"
        />
      ))}

      {/* Busur jejak pergi (+30 m) */}
      <line
        x1={xPx(0)}
        y1={46}
        x2={xPx(Math.min(posM, 30) + (showBackLeg ? 30 - posM : 0))}
        y2={46}
        stroke="#facc15"
        strokeWidth="1.7"
        strokeDasharray="4 3"
      />
      <text x={xPx(15)} y={41} textAnchor="middle" fill="#facc15" fontSize="9.2" fontWeight="600">
        Pergi: +30 m ke Timur
      </text>

      {/* Busur balik (-20 m) */}
      {showBackLeg ? (
        <g>
          <line
            x1={xPx(30)}
            y1={58}
            x2={xPx(posM)}
            y2={58}
            stroke="#fb923c"
            strokeWidth="1.7"
            strokeDasharray="4 3"
          />
          <text x={xPx(20)} y={54} textAnchor="middle" fill="#fb923c" fontSize="9" fontWeight="600">
            Balik: −20 m ke Barat
          </text>
        </g>
      ) : null}

      {/* Panah hijau perpindahan (Start → Akhir) saat kembali atau nudge aktif */}
      {progress > 0.72 || nudgeActive || outcome === 'correct' ? (
        <g>
          <line
            x1={xPx(0)}
            y1={157}
            x2={xPx(10) - 6}
            y2={157}
            stroke="#4ade80"
            strokeWidth={nudgeActive || outcome === 'correct' ? '2.8' : '2'}
          />
          <polygon points={`${xPx(10)},157 ${xPx(10) - 8},153 ${xPx(10) - 8},161`} fill="#4ade80" />
          <text x={(xPx(0) + xPx(10)) / 2} y={170} textAnchor="middle" fill="#4ade80" fontSize="9.5" fontWeight="700">
            {nudgeActive && outcome === 'wrong'
              ? 'Perpindahan = Start → Akhir saja!'
              : 'Perpindahan Δx = +10 m (Timur)'}
          </text>
        </g>
      ) : null}

      {/* Pin Start & Akhir saat nudge aktif */}
      {nudgeActive ? (
        <g>
          <circle cx={xPx(0)} cy={112} r="7" fill="none" stroke="#4ade80" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx={xPx(10)} cy={112} r="7" fill="none" stroke="#4ade80" strokeWidth="1.8" strokeDasharray="3 2" />
        </g>
      ) : null}

      {/* Prop Kurir Berjalan */}
      <PropCourier
        x={xPx(posM)}
        y={114}
        color="#facc15"
        direction={dir}
        stridePhase={stridePhase}
        scale={0.95}
      />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 2 — BONGKAR MISKONSEPSI: MOBIL 15 m/s + GRAFIK v-t DATAR             */
/* -------------------------------------------------------------------------- */
function FlatVtSceneSvg({
  progress,
  outcome,
  nudgeActive,
}: {
  progress: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const t = progress * 4 // 0..4 s
  const posM = 15 * t // 0..60 m
  const roadX = (m: number) => 62 + (m / 60) * 340
  const graphX = (sec: number) => 62 + (sec / 4) * 340
  const graphY = (vel: number) => 240 - (vel / 20) * 86

  return (
    <svg
      viewBox="0 0 460 272"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi 2 panel mobil melaju konstan 15 meter per sekon dan grafik kecepatan terhadap waktu mendatar"
    >
      {/* PANEL ATAS: Adegan Jalan Tol */}
      <text x="16" y="16" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 1 · KONDISI NYATA DI JALAN TOL
      </text>
      <text x="444" y="16" textAnchor="end" fill="#60a5fa" fontSize="9.8" fontWeight="700">
        t = {t.toFixed(1)} s · x = {Math.round(posM)} m
      </text>

      <PropRoadScene
        width={460}
        roadY={56}
        roadHeight={34}
        ticks={[
          { x: roadX(0), label: '0 m' },
          { x: roadX(15), label: '15 m' },
          { x: roadX(30), label: '30 m' },
          { x: roadX(45), label: '45 m' },
          { x: roadX(60), label: '60 m' },
        ]}
      />

      <PropCar
        x={roadX(posM)}
        y={83}
        color="#60a5fa"
        variant="sedan"
        scale={0.94}
        label="v = 15 m/s"
      />

      {/* Pemisah Panel */}
      <line x1="14" y1="120" x2="446" y2="120" stroke="#222633" strokeWidth="1" strokeDasharray="4 4" />

      {/* PANEL BAWAH: Grafik v-t Real-Time */}
      <text x="16" y="137" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 2 · GRAFIK v-t TEREKAM REAL-TIME
      </text>

      {/* Grid tipis */}
      {[5, 10, 15, 20].map((vv) => (
        <g key={`vg-${vv}`}>
          <line x1="62" y1={graphY(vv)} x2="408" y2={graphY(vv)} stroke="#1d2230" strokeWidth="1" />
          <text x="54" y={graphY(vv) + 3.5} textAnchor="end" fill={vv === 15 ? '#4ade80' : '#7b8090'} fontSize="9" fontWeight={vv === 15 ? '700' : '500'}>
            {vv}
          </text>
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((sec) => (
        <g key={`tg-${sec}`}>
          <line x1={graphX(sec)} y1="150" x2={graphX(sec)} y2="240" stroke="#1d2230" strokeWidth="1" />
          <text x={graphX(sec)} y="255" textAnchor="middle" fill="#9ea2b0" fontSize="9">
            {sec}
          </text>
        </g>
      ))}

      {/* Sumbu koordinat */}
      <line x1="62" y1="240" x2="416" y2="240" stroke="#64748b" strokeWidth="1.4" />
      <line x1="62" y1="240" x2="62" y2="146" stroke={nudgeActive ? '#facc15' : '#64748b'} strokeWidth={nudgeActive ? '2.4' : '1.4'} />
      <text x="424" y="243" fill="#9ea2b0" fontSize="9.5" fontWeight="600">
        t (s)
      </text>

      {/* Label sumbu vertikal v (m/s) — menyala saat visual nudge */}
      {nudgeActive ? (
        <rect x="8" y="138" width="50" height="17" rx="4" fill="#facc15" fillOpacity="0.18" stroke="#facc15" strokeWidth="1.2" />
      ) : null}
      <text
        x="33"
        y="150"
        textAnchor="middle"
        fill={nudgeActive ? '#facc15' : '#60a5fa'}
        fontSize="9.5"
        fontWeight="700"
      >
        v (m/s)
      </text>

      {/* Garis datar v = 15 m/s tergambar real-time */}
      <line
        x1={graphX(0)}
        y1={graphY(15)}
        x2={graphX(t)}
        y2={graphY(15)}
        stroke="#4ade80"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx={graphX(t)} cy={graphY(15)} r="4.2" fill="#4ade80" stroke="#101115" strokeWidth="1.5" />

      {/* Pesan Visual Nudge jika murid sempat salah pilih */}
      {nudgeActive && outcome === 'wrong' ? (
        <g>
          <rect x="132" y="196" width="252" height="24" rx="6" fill="#1b1812" stroke="#facc15" strokeWidth="1.2" />
          <text x="258" y="211.5" textAnchor="middle" fill="#fde047" fontSize="9.4" fontWeight="700">
            Cek sumbu tegak: v = 15 m/s ≠ 0 · Mobil TERUS melaju!
          </text>
        </g>
      ) : null}

      {outcome === 'correct' ? (
        <text x="258" y="212" textAnchor="middle" fill="#4ade80" fontSize="9.8" fontWeight="700">
          Garis datar di v = 15 m/s = Kecepatan Tetap (GLB) ✓
        </text>
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 3 — HITUNG INTI: PIKAP 6 m/s SELAMA 5 s → LUAS PERSEGI PANJANG       */
/* -------------------------------------------------------------------------- */
function PickupAreaSceneSvg({
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  nudgeActive,
}: {
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const roadX = (m: number) => 56 + (clamp(m, 0, maxRange) / maxRange) * 346
  const graphX = (sec: number) => 56 + (sec / 5) * 346
  const graphY = (vel: number) => 244 - (vel / 8) * 86

  const hasSubmitted = outcome !== 'idle' && submittedNumber !== null
  const isOverflowSub = hasSubmitted && submittedNumber > maxRange
  const targetDistance = hasSubmitted ? clamp(submittedNumber, 0, maxRange) : 30
  const posM = progress * targetDistance
  const t = progress * 5
  const isBraking = hasSubmitted && progress > 0.86
  const showGhost =
    previewNumber !== null &&
    (!hasSubmitted || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const overflowVal = isOverflowSub
    ? submittedNumber
    : showGhost && previewNumber > maxRange
      ? previewNumber
      : null

  return (
    <svg
      viewBox="0 0 460 278"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi 2 panel mobil pikap 6 meter per sekon selama 5 detik dan luas persegi panjang grafik v-t"
    >
      <text x="16" y="16" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 1 · MOBIL PIKAP MELAJU KONSTAN 6 m/s
      </text>
      <text x="444" y="16" textAnchor="end" fill="#38bdf8" fontSize="9.8" fontWeight="700">
        t = {t.toFixed(1)} s · v = 6 m/s
      </text>

      <PropRoadScene
        width={460}
        roadY={58}
        roadHeight={34}
        showFence
        flagX={roadX(30)}
        flagLabel={outcome === 'correct' ? '30 m ✓' : 'Finish (t = 5 s)'}
        flagColor={outcome === 'correct' ? '#4ade80' : '#facc15'}
        ticks={
          hasSubmitted
            ? [
                { x: roadX(0), label: '0 m' },
                { x: roadX(10), label: '10 m' },
                { x: roadX(20), label: '20 m' },
                { x: roadX(30), label: outcome === 'correct' ? '30 m' : '?', highlight: outcome === 'correct' },
                { x: roadX(40), label: '40 m' },
              ]
            : [
                { x: roadX(0), label: '0 m (Start)' },
                { x: roadX(30), label: 'x = ?' },
              ]
        }
      />

      {/* Live Target Preview & Overflow */}
      {showGhost && previewNumber <= maxRange ? (
        <g data-live-preview="true" opacity="0.85">
          <line x1={roadX(previewNumber)} y1={48} x2={roadX(previewNumber)} y2={94} stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x={clamp(roadX(previewNumber), 66, 408)} y={42} textAnchor="middle" fill="#7dd3fc" fontSize="8.2" fontWeight="700">
            Target: {previewNumber} m
          </text>
        </g>
      ) : null}
      {overflowVal !== null ? (
        <g data-overflow-indicator="right">
          <rect x="218" y="24" width="232" height="19" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="334" y="36.5" textAnchor="middle" fill="#fca5a5" fontSize="8" fontWeight="700">
            {overflowVal} m ⟶ (di luar batas kanan arena {maxRange} m)
          </text>
        </g>
      ) : null}

      {/* Penanda jarak jawaban murid bila meleset */}
      {outcome === 'wrong' && submittedNumber !== null && progress > 0.88 ? (
        <g>
          <line
            x1={roadX(targetDistance)}
            y1={52}
            x2={roadX(targetDistance)}
            y2={94}
            stroke="#f2726f"
            strokeWidth="1.8"
            strokeDasharray="3 2"
          />
          <text
            x={clamp(roadX(targetDistance), 78, 396)}
            y={46}
            textAnchor="middle"
            fill="#f2726f"
            fontSize="9.2"
            fontWeight="700"
          >
            Pikapmu berhenti di {submittedNumber} m!
          </text>
        </g>
      ) : null}

      <PropCar
        x={roadX(posM)}
        y={85}
        color={outcome === 'wrong' && progress > 0.88 ? '#f2726f' : '#38bdf8'}
        variant="pickup"
        scale={0.94}
        isBraking={isBraking}
      />

      <line x1="14" y1="122" x2="446" y2="122" stroke="#222633" strokeWidth="1" strokeDasharray="4 4" />

      {/* PANEL BAWAH: Grafik v-t + 5 blok satuan visual nudge */}
      <text x="16" y="139" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 2 · LUAS DI BAWAH GRAFIK v-t = PERPINDAHAN
      </text>

      {/* Grid tipis */}
      {[2, 4, 6, 8].map((vv) => (
        <g key={`p3v-${vv}`}>
          <line x1="56" y1={graphY(vv)} x2="404" y2={graphY(vv)} stroke="#1d2230" strokeWidth="1" />
          <text x="48" y={graphY(vv) + 3.5} textAnchor="end" fill={vv === 6 ? '#38bdf8' : '#7b8090'} fontSize="9" fontWeight={vv === 6 ? '700' : '500'}>
            {vv}
          </text>
        </g>
      ))}

      {/* Blok arsiran di bawah grafik */}
      {nudgeActive || outcome === 'correct' ? (
        // 5 strip satuan (1 s × 6 m/s = 6 m per strip)
        [0, 1, 2, 3, 4].map((sec) => {
          const stripStart = graphX(sec)
          const stripW = graphX(sec + 1) - stripStart
          const visibleFrac = clamp(t - sec, 0, 1)
          if (visibleFrac <= 0) return null
          return (
            <g key={`blk-${sec}`}>
              <rect
                x={stripStart + 1.5}
                y={graphY(6)}
                width={Math.max(0, stripW * visibleFrac - 3)}
                height={graphY(0) - graphY(6)}
                fill={outcome === 'correct' ? '#4ade80' : '#facc15'}
                fillOpacity={outcome === 'correct' ? '0.18' : '0.2'}
                stroke={outcome === 'correct' ? '#4ade80' : '#facc15'}
                strokeOpacity="0.65"
                strokeWidth="1.2"
              />
              {visibleFrac > 0.7 ? (
                <text
                  x={stripStart + stripW / 2}
                  y={(graphY(6) + graphY(0)) / 2 + 3}
                  textAnchor="middle"
                  fill={outcome === 'correct' ? '#86efac' : '#fde047'}
                  fontSize="9.5"
                  fontWeight="700"
                >
                  6 m
                </text>
              ) : null}
            </g>
          )
        })
      ) : (
        <rect
          x={graphX(0)}
          y={graphY(6)}
          width={Math.max(0, graphX(t) - graphX(0))}
          height={graphY(0) - graphY(6)}
          fill="#38bdf8"
          fillOpacity="0.14"
        />
      )}

      {/* Ticks waktu */}
      {[0, 1, 2, 3, 4, 5].map((sec) => (
        <g key={`p3t-${sec}`}>
          <line x1={graphX(sec)} y1="154" x2={graphX(sec)} y2="244" stroke="#1d2230" strokeWidth="1" />
          <text x={graphX(sec)} y="259" textAnchor="middle" fill="#9ea2b0" fontSize="9">
            {sec}
          </text>
        </g>
      ))}

      {/* Sumbu */}
      <line x1="56" y1="244" x2="414" y2="244" stroke="#64748b" strokeWidth="1.4" />
      <line x1="56" y1="244" x2="56" y2="150" stroke="#64748b" strokeWidth="1.4" />
      <text x="422" y="247" fill="#9ea2b0" fontSize="9.4" fontWeight="600">
        t (s)
      </text>
      <text x="32" y="152" textAnchor="middle" fill="#38bdf8" fontSize="9.2" fontWeight="700">
        v (m/s)
      </text>

      {/* Garis grafik v = 6 m/s */}
      <line
        x1={graphX(0)}
        y1={graphY(6)}
        x2={graphX(t)}
        y2={graphY(6)}
        stroke="#38bdf8"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx={graphX(t)} cy={graphY(6)} r="4.2" fill="#38bdf8" stroke="#101115" strokeWidth="1.5" />

      {nudgeActive && outcome === 'wrong' ? (
        <text x="230" y="272" textAnchor="middle" fill="#fde047" fontSize="9.2" fontWeight="700">
          Petunjuk Visual: Ada 5 blok detik, tiap blok 6 m → kalikan alas × tinggi!
        </text>
      ) : outcome === 'correct' ? (
        <text x="230" y="272" textAnchor="middle" fill="#4ade80" fontSize="9.4" fontWeight="700">
          Luas = 6 m/s × 5 s = 30 m ✓
        </text>
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 4 — HITUNG INTI: DRONE +8 m/s (3 s) LALU -5 m/s (2 s) → +14 m        */
/* -------------------------------------------------------------------------- */
function DroneStepsSceneSvg({
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  nudgeActive,
}: {
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const t = progress * 5 // 0..5 s
  const posM = t <= 3 ? 8 * t : 24 - 5 * (t - 3)
  const tiltDeg = progress >= 0.995 ? 0 : t <= 3 ? 9 : -8

  const fieldX = (m: number) => 66 + (clamp(m, 0, maxRange) / maxRange) * 336
  const graphX = (sec: number) => 66 + (sec / 5) * 336
  const graphY = (vel: number) => 222 - vel * 6.8 // v = 0 di y=222, v=+8 di y=167.6, v=-5 di y=256

  const isMisconception34 = outcome === 'wrong' && submittedNumber !== null && Math.abs(submittedNumber - 34) < 0.2
  const hasSubmitted = outcome !== 'idle' && submittedNumber !== null
  const studentPosClamped = submittedNumber !== null ? clamp(submittedNumber, 0, maxRange) : null
  const showGhost =
    previewNumber !== null &&
    (!hasSubmitted || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const overflowVal =
    hasSubmitted && submittedNumber > maxRange
      ? submittedNumber
      : showGhost && previewNumber > maxRange
        ? previewNumber
        : null

  return (
    <svg
      viewBox="0 0 460 282"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi 2 panel drone terbang ke Utara 8 meter per sekon selama 3 detik lalu berbalik ke Selatan 5 meter per sekon selama 2 detik"
    >
      {/* PANEL ATAS: Lapangan Terbuka + Drone */}
      <text x="16" y="16" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 1 · LINTASAN DRONE DI LAPANGAN TERBUKA
      </text>
      <text x="444" y="16" textAnchor="end" fill="#60a5fa" fontSize="9.6" fontWeight="700">
        t = {t.toFixed(1)} s · {t <= 3 ? 'v = +8 m/s (Utara)' : 'v = −5 m/s (Selatan)'}
      </text>

      {/* Lantai lapangan */}
      <rect x="14" y="92" width="432" height="12" rx="3" fill="#141d1c" stroke="#263834" strokeWidth="1" />
      <text x="20" y="34" fill="#9ea2b0" fontSize="8.8">
        ← Selatan (−)
      </text>
      <text x="440" y="34" textAnchor="end" fill="#9ea2b0" fontSize="8.8">
        Utara (+) →
      </text>

      {/* Patok posisi lapangan */}
      {[
        { m: 0, label: '0 m (Start)' },
        { m: 14, label: outcome === 'correct' ? '+14 m ✓' : 'Akhir ?' },
        { m: 24, label: '+24 m (Balik)' },
        ...(isMisconception34 ? [{ m: 34, label: '34 m (Salah arah!)' }] : []),
      ].map((tk) => (
        <g key={`df-${tk.m}`}>
          <line
            x1={fieldX(tk.m)}
            y1="92"
            x2={fieldX(tk.m)}
            y2="104"
            stroke={tk.m === 14 && outcome === 'correct' ? '#4ade80' : tk.m === 34 ? '#f2726f' : '#64748b'}
            strokeWidth="1.5"
          />
          <text
            x={fieldX(tk.m)}
            y="116"
            textAnchor="middle"
            fill={tk.m === 14 && outcome === 'correct' ? '#4ade80' : tk.m === 34 ? '#f2726f' : '#9ea2b0'}
            fontSize="8.8"
            fontWeight={tk.m === 14 || tk.m === 34 ? '700' : '500'}
          >
            {tk.label}
          </text>
        </g>
      ))}

      {/* Jejak pergi (+24 m) */}
      <line
        x1={fieldX(0)}
        y1="56"
        x2={fieldX(Math.min(t, 3) * 8)}
        y2="56"
        stroke="#4ade80"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      {t > 1 ? (
        <text x={(fieldX(0) + fieldX(24)) / 2} y="49" textAnchor="middle" fill="#4ade80" fontSize="8.8" fontWeight="700">
          +24 m ke Utara
        </text>
      ) : null}

      {/* Jejak balik (-10 m) */}
      {t > 3 ? (
        <g>
          <line
            x1={fieldX(24)}
            y1="72"
            x2={fieldX(posM)}
            y2="72"
            stroke="#f2726f"
            strokeWidth="2.2"
          />
          <text x={(fieldX(24) + fieldX(14)) / 2} y="85" textAnchor="middle" fill="#f2726f" fontSize="8.8" fontWeight="700">
            −10 m balik Selatan
          </text>
        </g>
      ) : null}

      {/* Live Target Preview & Overflow */}
      {showGhost && previewNumber <= maxRange ? (
        <g data-live-preview="true" opacity="0.85">
          <line x1={fieldX(previewNumber)} y1="42" x2={fieldX(previewNumber)} y2="92" stroke="#7dd3fc" strokeWidth="1.4" strokeDasharray="3 2" />
          <text x={clamp(fieldX(previewNumber), 74, 398)} y="39" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontWeight="700">
            Target: {previewNumber} m
          </text>
        </g>
      ) : null}
      {overflowVal !== null ? (
        <g data-overflow-indicator="right">
          <rect x="216" y="22" width="234" height="18" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="333" y="34" textAnchor="middle" fill="#fca5a5" fontSize="7.9" fontWeight="700">
            {overflowVal} m ⟶ (di luar batas kanan arena {maxRange} m)
          </text>
        </g>
      ) : null}

      {/* Ilustrasi miskonsepsi 34 m (panah hantu lurus terus) */}
      {isMisconception34 && progress > 0.65 ? (
        <g>
          <line
            x1={fieldX(24)}
            y1="56"
            x2={fieldX(34)}
            y2="56"
            stroke="#f2726f"
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          <circle cx={fieldX(34)} cy="56" r="5" fill="none" stroke="#f2726f" strokeWidth="1.6" />
        </g>
      ) : outcome === 'wrong' && studentPosClamped !== null && progress > 0.88 ? (
        <g>
          <line x1={fieldX(studentPosClamped)} y1="42" x2={fieldX(studentPosClamped)} y2="92" stroke="#f2726f" strokeWidth="1.6" strokeDasharray="3 2" />
          <text x={clamp(fieldX(studentPosClamped), 74, 396)} y="39" textAnchor="middle" fill="#f2726f" fontSize="8.8" fontWeight="700">
            Jawabanmu: {submittedNumber} m
          </text>
        </g>
      ) : null}

      <PropDrone
        x={fieldX(posM)}
        y={60}
        color="#60a5fa"
        rotorPhase={progress * 90}
        tiltDeg={tiltDeg}
        scale={0.95}
      />

      <line x1="14" y1="126" x2="446" y2="126" stroke="#222633" strokeWidth="1" strokeDasharray="4 4" />

      {/* PANEL BAWAH: Grafik v-t Bertangga */}
      <text x="16" y="142" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 2 · GRAFIK v-t BERTANGGA (ATAS = +, BAWAH = −)
      </text>

      {/* Grid nilai v */}
      {[8, 4, 0, -5].map((vv) => (
        <g key={`p4v-${vv}`}>
          <line
            x1="66"
            y1={graphY(vv)}
            x2="410"
            y2={graphY(vv)}
            stroke={vv === 0 ? '#94a3b8' : '#1d2230'}
            strokeWidth={vv === 0 ? '1.5' : '1'}
          />
          <text
            x="58"
            y={graphY(vv) + 3.5}
            textAnchor="end"
            fill={vv === 8 ? '#4ade80' : vv === -5 ? '#f2726f' : '#cbd5e1'}
            fontSize="9"
            fontWeight={vv === 0 || vv === 8 || vv === -5 ? '700' : '500'}
          >
            {vv > 0 ? `+${vv}` : vv}
          </text>
        </g>
      ))}

      {/* Blok luas positif (0..3 s, +8 m/s) */}
      <rect
        x={graphX(0)}
        y={graphY(8)}
        width={Math.max(0, graphX(Math.min(t, 3)) - graphX(0))}
        height={graphY(0) - graphY(8)}
        fill="#4ade80"
        fillOpacity="0.18"
        stroke="#4ade80"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      {t > 1.2 ? (
        <text x={(graphX(0) + graphX(3)) / 2} y={(graphY(8) + graphY(0)) / 2 + 3} textAnchor="middle" fill="#86efac" fontSize="9.8" fontWeight="700">
          +24 m
        </text>
      ) : null}

      {/* Blok luas negatif (3..5 s, -5 m/s) — menyala saat nudge */}
      {t > 3 ? (
        <g>
          <rect
            x={graphX(3)}
            y={graphY(0)}
            width={Math.max(0, graphX(t) - graphX(3))}
            height={graphY(-5) - graphY(0)}
            fill="#f2726f"
            fillOpacity={nudgeActive ? '0.35' : '0.2'}
            stroke="#f2726f"
            strokeWidth={nudgeActive ? '2.2' : '1.3'}
          />
          {t > 3.6 ? (
            <text x={(graphX(3) + graphX(5)) / 2} y={(graphY(0) + graphY(-5)) / 2 + 3.5} textAnchor="middle" fill="#fca5a5" fontSize="9.8" fontWeight="700">
              −10 m
            </text>
          ) : null}
        </g>
      ) : null}

      {/* Ticks waktu */}
      {[0, 1, 2, 3, 4, 5].map((sec) => (
        <text key={`p4t-${sec}`} x={graphX(sec)} y="272" textAnchor="middle" fill="#9ea2b0" fontSize="8.8">
          {sec} s
        </text>
      ))}

      {/* Sumbu Y */}
      <line x1="66" y1="262" x2="66" y2="152" stroke="#64748b" strokeWidth="1.4" />
      <text x="424" y={graphY(0) + 3.5} fill="#cbd5e1" fontSize="9.2" fontWeight="600">
        t (s)
      </text>
      <text x="34" y="156" textAnchor="middle" fill="#60a5fa" fontSize="9" fontWeight="700">
        v (m/s)
      </text>

      {/* Garis v-t aktif */}
      <line x1={graphX(0)} y1={graphY(8)} x2={graphX(Math.min(t, 3))} y2={graphY(8)} stroke="#4ade80" strokeWidth="2.6" />
      {t > 3 ? (
        <>
          <line x1={graphX(3)} y1={graphY(8)} x2={graphX(3)} y2={graphY(-5)} stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="3 2" />
          <line x1={graphX(3)} y1={graphY(-5)} x2={graphX(t)} y2={graphY(-5)} stroke="#f2726f" strokeWidth="2.6" />
        </>
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 5 — UJI PENYAMARAN: MOBIL A (0 m, 10 m/s) MENGEJAR B (30 m, 4 m/s)   */
/* -------------------------------------------------------------------------- */
function TwoCarsChaseSceneSvg({
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  nudgeActive,
}: {
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  // Sebelum menjawab, animasikan sampai t = 3.2 s agar memperlihatkan kejar-kejaran tanpa membocorkan t = 5 s
  const hasSubmitted = outcome !== 'idle' && submittedNumber !== null
  const tMaxSim = hasSubmitted ? clamp(submittedNumber, 0.5, maxRange) : 3.2
  const t = progress * tMaxSim

  const xA = 10 * t
  const xB = 30 + 4 * t
  const gapM = xB - xA

  const roadX = (m: number) => 56 + (clamp(m, 0, 100) / 100) * 348
  const graphX = (sec: number) => 56 + (clamp(sec, 0, maxRange) / maxRange) * 348
  const graphY = (pos: number) => 250 - (clamp(pos, 0, 100) / 100) * 90
  const showGhost =
    previewNumber !== null &&
    (!hasSubmitted || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const overflowVal =
    hasSubmitted && submittedNumber > maxRange
      ? submittedNumber
      : showGhost && previewNumber > maxRange
        ? previewNumber
        : null

  return (
    <svg
      viewBox="0 0 460 284"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi 2 panel mobil A mengejar mobil B pada jalan dua lajur dan grafik posisi terhadap waktu"
    >
      <text x="16" y="16" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 1 · JALAN 2 LAJUR — KEJAR-KEJARAN MOBIL A &amp; B
      </text>
      <text x="444" y="16" textAnchor="end" fill="#f4f3ef" fontSize="9.8" fontWeight="700">
        t = {t.toFixed(1)} s
      </text>

      <PropRoadScene
        width={460}
        roadY={40}
        roadHeight={66}
        lanes={2}
        ticks={[
          { x: roadX(0), label: '0 m' },
          { x: roadX(20), label: '20 m' },
          { x: roadX(40), label: '40 m' },
          { x: roadX(60), label: '60 m' },
          { x: roadX(80), label: '80 m' },
        ]}
      />

      {/* Lajur atas: Mobil B (start 30 m, 4 m/s) */}
      <PropCar
        x={roadX(xB)}
        y={66}
        color="#facc15"
        variant="sedan"
        scale={0.8}
        label="B (4 m/s)"
      />

      {/* Lajur bawah: Mobil A (start 0 m, 10 m/s) */}
      <PropCar
        x={roadX(xA)}
        y={102}
        color="#60a5fa"
        variant="sedan"
        scale={0.8}
        label="A (10 m/s)"
      />

      {/* Status di akhir simulasi reaktif */}
      {hasSubmitted && progress > 0.9 ? (
        outcome === 'correct' ? (
          <g>
            <line x1={roadX(50)} y1="34" x2={roadX(50)} y2="108" stroke="#4ade80" strokeWidth="2" strokeDasharray="3 2" />
            <text x={roadX(50)} y="30" textAnchor="middle" fill="#4ade80" fontSize="9.5" fontWeight="700">
              Sejajar di x = 50 m (t = 5 s) ✓
            </text>
          </g>
        ) : (
          <text
            x="230"
            y="30"
            textAnchor="middle"
            fill="#f2726f"
            fontSize="9.4"
            fontWeight="700"
          >
            {gapM > 0.4
              ? `Di t = ${submittedNumber} s, Mobil A masih tertinggal ${gapM.toFixed(1)} m di belakang B!`
              : `Di t = ${submittedNumber} s, Mobil A sudah kelewatan ${Math.abs(gapM).toFixed(1)} m di depan B!`}
          </text>
        )
      ) : null}

      <line x1="14" y1="130" x2="446" y2="130" stroke="#222633" strokeWidth="1" strokeDasharray="4 4" />

      {/* PANEL BAWAH: Grafik x-t */}
      <text x="16" y="145" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 2 · GRAFIK x-t (MENYUSUL = TITIK POTONG GARIS)
      </text>

      {[20, 40, 60, 80].map((xx) => (
        <g key={`p5x-${xx}`}>
          <line x1="56" y1={graphY(xx)} x2="404" y2={graphY(xx)} stroke="#1d2230" strokeWidth="1" />
          <text x="48" y={graphY(xx) + 3.5} textAnchor="end" fill="#7b8090" fontSize="8.8">
            {xx}
          </text>
        </g>
      ))}
      {[0, 2, 4, 6, 8].map((sec) => (
        <g key={`p5t-${sec}`}>
          <line x1={graphX(sec)} y1="158" x2={graphX(sec)} y2="250" stroke="#1d2230" strokeWidth="1" />
          <text x={graphX(sec)} y="264" textAnchor="middle" fill="#9ea2b0" fontSize="8.8">
            {sec}
          </text>
        </g>
      ))}

      <line x1="56" y1="250" x2="414" y2="250" stroke="#64748b" strokeWidth="1.4" />
      <line x1="56" y1="250" x2="56" y2="154" stroke="#64748b" strokeWidth="1.4" />
      <text x="422" y="253" fill="#9ea2b0" fontSize="9.2" fontWeight="600">
        t (s)
      </text>
      <text x="32" y="156" textAnchor="middle" fill="#f4f3ef" fontSize="9" fontWeight="700">
        x (m)
      </text>

      {/* Garis x_B = 30 + 4t */}
      {showGhost && previewNumber <= maxRange ? (
        <g data-live-preview="true" opacity="0.85">
          <line x1={graphX(previewNumber)} y1="156" x2={graphX(previewNumber)} y2="250" stroke="#7dd3fc" strokeWidth="1.4" strokeDasharray="3 2" />
          <text x={clamp(graphX(previewNumber), 74, 396)} y="153" textAnchor="middle" fill="#7dd3fc" fontSize="7.8" fontWeight="700">
            t = {previewNumber} s
          </text>
        </g>
      ) : null}
      {overflowVal !== null ? (
        <g data-overflow-indicator="right">
          <rect x="224" y="134" width="226" height="17" rx="4" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="337" y="145.5" textAnchor="middle" fill="#fca5a5" fontSize="7.8" fontWeight="700">
            {overflowVal} s ⟶ (di luar batas arena {maxRange} s)
          </text>
        </g>
      ) : null}
      <line x1={graphX(0)} y1={graphY(30)} x2={graphX(t)} y2={graphY(xB)} stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx={graphX(t)} cy={graphY(xB)} r="3.6" fill="#facc15" />

      {/* Garis x_A = 10t */}
      <line x1={graphX(0)} y1={graphY(0)} x2={graphX(t)} y2={graphY(xA)} stroke="#60a5fa" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx={graphX(t)} cy={graphY(xA)} r="3.6" fill="#60a5fa" />

      {/* Titik potong saat benar */}
      {outcome === 'correct' && progress > 0.9 ? (
        <circle cx={graphX(5)} cy={graphY(50)} r="6" fill="none" stroke="#4ade80" strokeWidth="2" />
      ) : null}

      {nudgeActive && outcome === 'wrong' ? (
        <text x="230" y="278" textAnchor="middle" fill="#fde047" fontSize="9.2" fontWeight="700">
          Petunjuk: Selisih kecepatan = 10 − 4 = 6 m/s untuk menutup jarak awal 30 m!
        </text>
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 6 — BOSS LINTAS BAB (phy-04 + phy-05): PERAHU MENYEBERANGI SUNGAI    */
/* -------------------------------------------------------------------------- */
function RiverBoatSceneSvg({
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  nudgeActive,
}: {
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const riverTop = 44
  const riverBottom = 176
  const startX = 112
  const pxPerMeter = 310 / maxRange // 0..60 m -> 112..422

  const t = progress * 10 // 0..10 s
  const boatY = riverBottom - 2 - (t / 10) * (riverBottom - riverTop - 4)
  const driftActualM = 3 * t // 0..30 m
  const boatX = startX + driftActualM * pxPerMeter
  const flowOffset = progress * 120

  const hasSubmitted = outcome !== 'idle' && submittedNumber !== null
  const isOverflowSub = hasSubmitted && submittedNumber > maxRange
  const studentPinX = hasSubmitted && !isOverflowSub ? clamp(startX + submittedNumber * pxPerMeter, 92, 426) : null
  const showGhost =
    previewNumber !== null &&
    (!hasSubmitted || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const ghostPinX = showGhost && previewNumber <= maxRange ? clamp(startX + previewNumber * pxPerMeter, 92, 426) : null
  const overflowVal = isOverflowSub
    ? submittedNumber
    : showGhost && previewNumber > maxRange
      ? previewNumber
      : null

  return (
    <svg
      viewBox="0 0 460 228"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi perahu menyeberangi sungai selebar 40 meter dengan mesin 4 meter per sekon dan arus hilir 3 meter per sekon"
    >
      <PropBoatRiver
        width={460}
        riverTopY={riverTop}
        riverBottomY={riverBottom}
        boatX={boatX}
        boatY={boatY}
        headingDeg={-90}
        flowOffset={flowOffset}
        dockX={startX}
        dockLabel="Seberang Lurus (0 m)"
        boatColor="#facc15"
      />

      {/* Garis referensi tegak lurus lebar sungai 40 m */}
      <line x1={startX} y1={riverTop} x2={startX} y2={riverBottom} stroke="#60a5fa" strokeWidth="1.3" strokeDasharray="4 3" opacity="0.65" />
      <text x={startX - 10} y={(riverTop + riverBottom) / 2} textAnchor="end" fill="#93c5fd" fontSize="9.4" fontWeight="700">
        Lebar = 40 m
      </text>
      <text x={startX - 10} y={(riverTop + riverBottom) / 2 + 13} textAnchor="end" fill="#60a5fa" fontSize="8.8" fontWeight="600">
        <SvgVar base="v" sub="mesin" after=" = 4 m/s ↑" />
      </text>

      {/* Label arus ke kanan */}
      <text x="366" y="114" textAnchor="middle" fill="#38bdf8" fontSize="9.2" fontWeight="700">
        <SvgVar base="v" sub="arus" after=" = 3 m/s →" />
      </text>

      {/* Lintasan diagonal yang dilalui perahu */}
      <line
        x1={startX}
        y1={riverBottom - 2}
        x2={boatX}
        y2={boatY}
        stroke="#facc15"
        strokeWidth="1.8"
        strokeDasharray="4 3"
        opacity="0.75"
      />

      {/* Live Ghost Pin & Overflow di tepi seberang */}
      {ghostPinX !== null ? (
        <g data-live-preview="true" opacity="0.86">
          <line x1={ghostPinX} y1={riverTop - 10} x2={ghostPinX} y2={riverTop + 8} stroke="#7dd3fc" strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx={ghostPinX} cy={riverTop - 10} r="3.8" fill="#38bdf8" fillOpacity="0.45" stroke="#7dd3fc" strokeWidth="1.1" />
          <text x={clamp(ghostPinX, 148, 412)} y="31" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontWeight="700">
            Target: {previewNumber} m
          </text>
        </g>
      ) : null}
      {overflowVal !== null ? (
        <g data-overflow-indicator="right">
          <rect x="218" y="6" width="232" height="19" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="334" y="18.5" textAnchor="middle" fill="#fca5a5" fontSize="7.9" fontWeight="700">
            {overflowVal} m ⟶ (di luar batas kanan arena {maxRange} m)
          </text>
        </g>
      ) : null}

      {/* Pin prediksi murid di tepi seberang */}
      {studentPinX !== null ? (
        <g>
          <line
            x1={studentPinX}
            y1={riverTop - 10}
            x2={studentPinX}
            y2={riverTop + 8}
            stroke={outcome === 'correct' ? '#4ade80' : '#f2726f'}
            strokeWidth="2.2"
          />
          <circle
            cx={studentPinX}
            cy={riverTop - 10}
            r="4.2"
            fill={outcome === 'correct' ? '#4ade80' : '#f2726f'}
          />
          <text
            x={clamp(studentPinX, 165, 405)}
            y="22"
            textAnchor="middle"
            fill={outcome === 'correct' ? '#4ade80' : '#f2726f'}
            fontSize="9.4"
            fontWeight="700"
          >
            {outcome === 'correct'
              ? 'Mendarat pas 30 m di hilir ✓'
              : `Pin kamu: ${submittedNumber} m (perahu meleset!)`}
          </text>
        </g>
      ) : (
        <text x="275" y="22" textAnchor="middle" fill="#facc15" fontSize="9.4" fontWeight="700">
          Berapa meter perahu hanyut ke hilir saat sampai seberang?
        </text>
      )}

      {/* Visual Nudge: Pecah 2 Sumbu Saling Bebas */}
      {nudgeActive && outcome === 'wrong' ? (
        <g>
          <rect x="26" y="198" width="408" height="22" rx="6" fill="#1b1812" stroke="#facc15" strokeWidth="1.1" />
          <text x="230" y="212.5" textAnchor="middle" fill="#fde047" fontSize="9.2" fontWeight="700">
            Pecah 2 sumbu: t seberang = 40 m ÷ 4 m/s = 10 s → selama 10 s itu, arus 3 m/s menghanyutkan berapa m?
          </text>
        </g>
      ) : (
        <text x="230" y="214" textAnchor="middle" fill="#9ea2b0" fontSize="9.2" fontWeight="600">
          Waktu berjalan: t = {t.toFixed(1)} s {outcome === 'correct' ? '· Hanyut = 3 m/s × 10 s = 30 m' : ''}
        </text>
      )}
    </svg>
  )
}
