import { RotateCcw } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import {
  clamp01,
  easeInOutCubic,
  evaluateCameraTimeline,
  focusCameraOnPoint,
  formatViewBox,
  lerpCameraBox,
  type CameraBox,
  type CameraKeyframe,
} from '../../../lib/svgCamera'
import type { PracticeSceneId, PracticeVisualRange } from '../../../types/domain'
import { ChalkSvgFilterDefs } from '../../ui/ChalkboardSurface'
import { ChalkCargoPlane } from '../../ui/ChalkCargoPlane'
import { ChalkFlashlight } from '../../ui/ChalkFlashlight'
import { MathText } from '../../ui/MathRoot'
import { SvgSup, SvgVar } from '../../ui/SvgMathLabel'
import {
  getCannonMuzzlePoint,
  PropCannonLauncher,
  PropCliffSeaScene,
  PropDropZone,
  PropSoccerBall,
  PropWallObstacle,
} from '../../ui/props'

export interface ProjectilePracticeSceneProps {
  sceneId: PracticeSceneId
  simRunKey: number
  submittedNumber?: number | null
  previewNumber?: number | null
  visualRange?: PracticeVisualRange
  submittedChoice?: string | null
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
  solutionOpen?: boolean
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function getIntroDurationMs(sceneId: PracticeSceneId): number {
  switch (sceneId) {
    case 'proj-p1-cliff-drop':
      return 2600
    case 'proj-p2-peak-freeze':
      return 2800
    case 'proj-p3-kick-range':
      return 2700
    case 'proj-p4-cargo-drop':
      return 2700
    case 'proj-p5-free-kick-wall':
      return 2900
    case 'proj-p6-cliff-cannon':
      return 2800
    default:
      return 2700
  }
}

function getTestDurationMs(sceneId: PracticeSceneId): number {
  switch (sceneId) {
    case 'proj-p1-cliff-drop':
      return 2100
    case 'proj-p2-peak-freeze':
      return 2000
    case 'proj-p3-kick-range':
      return 2400
    case 'proj-p4-cargo-drop':
      return 2500
    case 'proj-p5-free-kick-wall':
      return 2300
    case 'proj-p6-cliff-cannon':
      return 2700
    default:
      return 2300
  }
}

function getSceneBaseTitle(sceneId: PracticeSceneId): string {
  switch (sceneId) {
    case 'proj-p1-cliff-drop':
      return 'TEBING 45 m · JATUH LURUS VS TEMBAK MENDATAR'
    case 'proj-p2-peak-freeze':
      return 'TITIK PUNCAK PARABOLA · \\(v_y = 0\\) VS \\(v_x\\)'
    case 'proj-p3-kick-range':
      return 'TENDANGAN MELAMBUNG 53° · JARAK MENDARAT'
    case 'proj-p4-cargo-drop':
      return 'PESAWAT KARGO 80 m · DROP PAKET BANTUAN'
    case 'proj-p5-free-kick-wall':
      return 'TENDANGAN BEBAS 37° · DINDING 8 m DI \\(x = 40\\text{ m}\\)'
    case 'proj-p6-cliff-cannon':
      return 'MERIAM TEBING 60 m · TEMBAKAN SUAR 53° KE LAUT'
    default:
      return 'GERAK PARABOLA'
  }
}

interface HudInfo {
  statusTone?: 'correct' | 'wrong' | 'info'
  statusText?: string
  nudgeText?: string
}

function buildBottomHud(
  sceneId: PracticeSceneId,
  mode: 'intro' | 'test',
  progress: number,
  outcome: 'idle' | 'wrong' | 'correct',
  nudgeActive: boolean,
  submittedNumber: number | null,
  visualRange?: PracticeVisualRange
): HudInfo {
  const testDone = mode === 'test' && progress > 0.85

  if (sceneId === 'proj-p3-kick-range') {
    const maxR = visualRange?.max ?? 100
    const statusText =
      testDone && submittedNumber !== null
        ? outcome === 'correct'
          ? 'Mendarat tepat di bendera 60 m ✓'
          : submittedNumber > maxR
            ? `Targetmu ${submittedNumber} m berada jauh di luar batas kanan arena (${maxR} m)!`
            : `Bendera ${submittedNumber} m meleset dari titik jatuh bola!`
        : undefined
    const nudgeText =
      nudgeActive && outcome === 'wrong'
        ? 'Petunjuk: Langkah 1 — cari waktu naik & total di udara lewat sumbu Y (\\(v_{0y}\\)) · Langkah 2 — kalikan dengan kecepatan mendatar \\(v_x\\).'
        : undefined
    return {
      statusTone: outcome === 'correct' ? 'correct' : 'wrong',
      statusText,
      nudgeText,
    }
  }

  if (sceneId === 'proj-p4-cargo-drop') {
    const maxR = visualRange?.max ?? 320
    const statusText =
      testDone && submittedNumber !== null
        ? outcome === 'correct'
          ? 'Paket mendarat tepat di tenda Posko Bantuan (dilepas 160 m sebelumnya) ✓'
          : submittedNumber > maxR
            ? `Dilepas ${submittedNumber} m sebelum Posko (di luar batas kiri arena ${maxR} m) → paket jatuh jauh di luar arena!`
            : submittedNumber < 160
              ? `Dilepas ${submittedNumber} m sebelum Posko → paket meleset MELEWATI Posko!`
              : `Dilepas ${submittedNumber} m sebelum Posko → paket jatuh KEPENDEKAN di kiri Posko!`
        : undefined
    const nudgeText =
      nudgeActive && outcome === 'wrong'
        ? 'Petunjuk: Langkah 1 — cari waktu jatuh bebas paket dari ketinggian 80 m (sumbu Y) · Langkah 2 — kalikan dengan kecepatan mendatar pesawat (\\(v_x\\)).'
        : undefined
    return {
      statusTone: outcome === 'correct' ? 'correct' : 'wrong',
      statusText,
      nudgeText,
    }
  }

  if (sceneId === 'proj-p5-free-kick-wall') {
    const maxR = visualRange?.max ?? 25
    const statusText =
      testDone && submittedNumber !== null
        ? outcome === 'correct'
          ? 'Bola melintas tepat di \\(y = 10\\text{ m}\\) — lolos aman \\(+2\\text{ m}\\) di atas tembok 8 m ✓'
          : submittedNumber <= 8
            ? `Prediksimu ${submittedNumber} m — bola menabrak badan tembok 8 m!`
            : submittedNumber > maxR
              ? `Prediksimu ${submittedNumber} m berada di atas batas arena (${maxR} m) — belum pas!`
              : `Prediksimu ${submittedNumber} m — belum pas di lintasan bola!`
        : undefined
    const nudgeText =
      nudgeActive && outcome === 'wrong'
        ? 'Petunjuk: Langkah 1 — cari waktu \\(t\\) saat bola mencapai \\(x = 40\\text{ m}\\) lewat \\(v_x\\) · Langkah 2 — masukkan \\(t\\) ke \\(\\Delta y = v_{0y}t - \\frac{1}{2}gt^2\\).'
        : undefined
    return {
      statusTone: outcome === 'correct' ? 'correct' : 'wrong',
      statusText,
      nudgeText,
    }
  }

  if (sceneId === 'proj-p6-cliff-cannon') {
    const maxR = visualRange?.max ?? 140
    const statusText =
      testDone && submittedNumber !== null
        ? outcome === 'correct'
          ? 'BYUR! Peluru suar tepat mengenai pelampung di \\(x = 90\\text{ m}\\) ✓'
          : submittedNumber > maxR
            ? `Pelampungmu (${submittedNumber} m) di luar batas kanan arena (${maxR} m) — peluru jauh meleset!`
            : `Peluru jatuh meleset dari pelampung ${submittedNumber} m — cek perpindahan bersih \\(\\Delta y = -60\\text{ m}\\)!`
        : undefined
    const nudgeText =
      nudgeActive && outcome === 'wrong'
        ? 'Petunjuk: Sumbu Y — pakai \\(\\Delta y = -60\\text{ m}\\) untuk menemukan total waktu terbang \\(t\\) · Sumbu X — hitung jarak mendatar \\(x = v_x \\cdot t\\).'
        : undefined
    return {
      statusTone: outcome === 'correct' ? 'correct' : 'wrong',
      statusText,
      nudgeText,
    }
  }

  return {}
}

export function ProjectilePracticeScene({
  sceneId,
  simRunKey,
  submittedNumber = null,
  previewNumber = null,
  visualRange,
  outcome,
  nudgeActive,
  solutionOpen = false,
}: ProjectilePracticeSceneProps) {
  const uid = useId().replace(/:/g, '')
  const chalkFilterId = `proj-chalk-${uid}`
  const chalkFilterUrl = `url(#${chalkFilterId})`

  const [mode, setMode] = useState<'intro' | 'test'>(simRunKey > 0 ? 'test' : 'intro')
  const [elapsedMs, setElapsedMs] = useState(0)
  const [replayNonce, setReplayNonce] = useState(0)

  const prevSceneRef = useRef(sceneId)
  const prevRunKeyRef = useRef(simRunKey)
  const testSnapFiredRef = useRef(false)

  // Setiap ganti soal atau setiap kali tombol "Uji Jawaban" ditekan (simRunKey naik),
  // reset 100% animasi dari t = 0 agar hasil lama tidak pernah tertinggal!
  useEffect(() => {
    const sceneChanged = prevSceneRef.current !== sceneId
    const runChanged = prevRunKeyRef.current !== simRunKey
    if (sceneChanged || runChanged) {
      prevSceneRef.current = sceneId
      prevRunKeyRef.current = simRunKey
      testSnapFiredRef.current = false
      const nextMode: 'intro' | 'test' = sceneChanged ? 'intro' : 'test'
      const id = window.requestAnimationFrame(() => {
        setMode(nextMode)
        setElapsedMs(0)
        setReplayNonce((n) => n + 1)
      })
      return () => window.cancelAnimationFrame(id)
    }
    return undefined
  }, [sceneId, simRunKey])

  // Loop 60fps requestAnimationFrame (bebas performance.now di luar callback)
  useEffect(() => {
    const durationMs = mode === 'intro' ? getIntroDurationMs(sceneId) : getTestDurationMs(sceneId)
    let rafId = 0
    let t0: number | null = null

    const tick = (now: number) => {
      if (t0 === null) t0 = now
      const nextElapsed = Math.min(now - t0, durationMs)
      setElapsedMs(nextElapsed)

      if (nextElapsed < durationMs) {
        rafId = window.requestAnimationFrame(tick)
      } else if (mode === 'test' && !testSnapFiredRef.current) {
        testSnapFiredRef.current = true
        chalkSfx.snap()
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [mode, sceneId, replayNonce])

  const handleReplayIntro = () => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    setMode('intro')
    setElapsedMs(0)
    setReplayNonce((n) => n + 1)
  }

  const durationMs = mode === 'intro' ? getIntroDurationMs(sceneId) : getTestDurationMs(sceneId)
  const progress = clamp01(elapsedMs / durationMs)
  const hud = buildBottomHud(
    sceneId,
    mode,
    progress,
    outcome,
    nudgeActive,
    submittedNumber,
    visualRange
  )

  return (
    <div
      data-practice-scene={sceneId}
      data-scene-outcome={outcome}
      data-scene-nudge={nudgeActive ? 'true' : 'false'}
      data-camera-mode={mode}
      data-sim-run={simRunKey}
      className="overflow-hidden rounded-2xl border border-[#242731] bg-[#101115]"
    >
      {/* Header Simulasi Chalk-Hybrid + Tombol Putar Ulang Intro */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f222a] bg-[#0c0d10] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              outcome === 'correct'
                ? 'bg-[#7fd1a8]'
                : outcome === 'wrong'
                  ? 'bg-[#f2726f]'
                  : 'animate-pulse bg-[#6ca6ff]'
            }`}
            aria-hidden="true"
          />
          <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
            <MathText text={getSceneBaseTitle(sceneId)} /> ·{' '}
            {mode === 'intro' ? 'KAMERA INTRO' : 'SIMULASI UJI'}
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

      {/* Kanvas SVG Chalk-Hybrid (kurva/vektor = kapur matte; prop & teks = 0 filter tajam) */}
      <div className="px-2 py-2.5 sm:px-3.5 sm:py-3">
        {sceneId === 'proj-p1-cliff-drop' ? (
          <CliffDropScene
            chalkFilterId={chalkFilterId}
            chalkFilterUrl={chalkFilterUrl}
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'proj-p2-peak-freeze' ? (
          <ParabolaPeakFreezeScene
            chalkFilterId={chalkFilterId}
            chalkFilterUrl={chalkFilterUrl}
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'proj-p3-kick-range' ? (
          <KickRangeScene
            chalkFilterId={chalkFilterId}
            chalkFilterUrl={chalkFilterUrl}
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 100}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'proj-p4-cargo-drop' ? (
          <CargoDropScene
            chalkFilterId={chalkFilterId}
            chalkFilterUrl={chalkFilterUrl}
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 320}
            outcome={outcome}
          />
        ) : sceneId === 'proj-p5-free-kick-wall' ? (
          <FreeKickWallScene
            chalkFilterId={chalkFilterId}
            chalkFilterUrl={chalkFilterUrl}
            mode={mode}
            simRunKey={simRunKey}
            elapsedMs={elapsedMs}
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 25}
            outcome={outcome}
            solutionOpen={solutionOpen}
          />
        ) : (
          <CliffCannonScene
            chalkFilterId={chalkFilterId}
            chalkFilterUrl={chalkFilterUrl}
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 140}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        )}
      </div>

      {/* Strip HUD Khusus Bawah Kanvas (Bebas 100% dari tabrakan senter, pesawat, & label SVG) */}
      {hud.statusText || hud.nudgeText ? (
        <div
          data-scene-hud="true"
          className="space-y-1.5 border-t border-[#1f222a] bg-[#0c0d10] px-3.5 py-2.5 text-xs"
        >
          {hud.statusText ? (
            <div
              data-hud-status={hud.statusTone}
              className={`rounded-lg border px-3 py-1.5 font-semibold leading-snug ${
                hud.statusTone === 'correct'
                  ? 'border-[#25543a] bg-[#0f2419] text-[#86efac]'
                  : 'border-[#5c282b] bg-[#261417] text-[#fca5a5]'
              }`}
            >
              <MathText text={hud.statusText} />
            </div>
          ) : null}
          {hud.nudgeText ? (
            <div
              data-hud-nudge="true"
              className="rounded-lg border border-[#5c4a1f] bg-[#1a160c] px-3 py-1.5 font-medium leading-snug text-[#fde047]"
            >
              <MathText text={hud.nudgeText} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 1 — TEBING 45 m: JATUH LURUS (A) VS DITEMBAK MENDATAR (B)            */
/* -------------------------------------------------------------------------- */
const P1_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 300 }
const P1_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: { x: 18, y: 12, w: 230, h: 150 } },
  { atMs: 1200, box: { x: 18, y: 12, w: 230, h: 150 }, easing: 'linear' },
  { atMs: 2550, box: P1_WORLD, easing: 'easeInOutCubic' },
]

function CliffDropScene({
  chalkFilterId,
  chalkFilterUrl,
  mode,
  elapsedMs,
  progress,
  outcome,
  nudgeActive,
}: {
  chalkFilterId: string
  chalkFilterUrl: string
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const isTest = mode === 'test'
  const cliffEdgeX = 114
  const cliffTopY = 76
  const groundY = 266
  const cannonX = cliffEdgeX - 16
  const cannonScale = 0.86
  const { muzzleX, muzzleY } = getCannonMuzzlePoint(cannonX, cliffTopY, 0, cannonScale)

  const startY = muzzleY
  const yScale = (groundY - 7 - startY) / 45
  const xScale = 4.6

  const t = isTest ? clamp01(progress / 0.88) * 3 : 0
  const fellM = 5 * t * t
  const ballY = startY + fellM * yScale
  const ballAX = cliffEdgeX + 20
  const ballBStartX = muzzleX + 7
  const ballBX = ballBStartX + 20 * t * xScale

  const curvePts = isTest
    ? Array.from({ length: 24 })
        .map((_, i) => {
          const ti = (i / 23) * t
          const xi = ballBStartX + 20 * ti * xScale
          const yi = startY + 5 * ti * ti * yScale
          return `${xi.toFixed(1)},${yi.toFixed(1)}`
        })
        .join(' ')
    : ''

  const camBox = isTest ? P1_WORLD : evaluateCameraTimeline(P1_INTRO_KEYS, elapsedMs)
  const flash = isTest && progress < 0.14 ? 1 - progress / 0.14 : 0

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi tebing 45 meter dengan Bola A jatuh bebas dan Bola B ditembak mendatar 20 meter per sekon"
    >
      <ChalkSvgFilterDefs id={chalkFilterId} />
      <rect x="0" y="0" width="460" height="300" fill="#101115" />

      {/* LAYER PROP TAJAM (0 FILTER KAPUR) */}
      <g>
        <rect x="0" y={groundY} width="460" height="34" fill="#151922" stroke="#2c3446" strokeWidth="1.2" />
        <path
          d={`M 0 ${cliffTopY} L ${cliffEdgeX} ${cliffTopY} L ${cliffEdgeX - 4} 138 L ${cliffEdgeX + 3} 206 L ${cliffEdgeX - 2} ${groundY} L 0 ${groundY} Z`}
          fill="#1a1e28"
          stroke="#475569"
          strokeWidth="1.4"
        />
        <line x1="0" y1={cliffTopY} x2={cliffEdgeX} y2={cliffTopY} stroke="#64748b" strokeWidth="2.8" />
        <line x1="8" y1="118" x2="104" y2="121" stroke="#2a3142" strokeWidth="1.1" />
        <line x1="8" y1="170" x2="106" y2="167" stroke="#2a3142" strokeWidth="1.1" />
        <line x1="8" y1="224" x2="105" y2="227" stroke="#2a3142" strokeWidth="1.1" />

        <PropCannonLauncher
          x={cannonX}
          y={cliffTopY}
          angleDeg={0}
          scale={cannonScale}
          flashIntensity={flash}
          color={CHALK_PALETTE.amber}
        />

        <line x1={ballAX} y1={startY - 16} x2={ballAX} y2={startY - 7} stroke="#94a3b8" strokeWidth="1.5" />
        <line x1={ballAX - 18} y1={startY - 16} x2={ballAX} y2={startY - 16} stroke="#64748b" strokeWidth="1.5" />

        <circle cx={ballAX} cy={ballY} r="7" fill="#6ca6ff" stroke="#e2e8f0" strokeWidth="1.2" />
        <circle cx={ballBX} cy={ballY} r="7" fill="#f6d878" stroke="#fef3c7" strokeWidth="1.2" />
      </g>

      {/* LAYER KAPUR MATTE */}
      <g filter={chalkFilterUrl}>
        <line x1="32" y1={cliffTopY} x2="32" y2={groundY} stroke={CHALK_PALETTE.blue} strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="26" y1={cliffTopY} x2="38" y2={cliffTopY} stroke={CHALK_PALETTE.blue} strokeWidth="1.6" />
        <line x1="26" y1={groundY} x2="38" y2={groundY} stroke={CHALK_PALETTE.blue} strokeWidth="1.6" />

        {!isTest ? (
          <>
            <line x1={ballBX + 10} y1={startY} x2={ballBX + 54} y2={startY} stroke={CHALK_PALETTE.amber} strokeWidth="2.4" strokeLinecap="round" />
            <polygon points={`${ballBX + 60},${startY} ${ballBX + 51},${startY - 4} ${ballBX + 51},${startY + 4}`} fill={CHALK_PALETTE.amber} />
          </>
        ) : null}

        {isTest ? (
          <>
            <line x1={ballAX} y1={startY} x2={ballAX} y2={ballY} stroke={CHALK_PALETTE.blue} strokeWidth="1.8" strokeDasharray="4 4" opacity="0.7" />
            <polyline points={curvePts} fill="none" stroke={CHALK_PALETTE.amber} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 4" />
            <line
              x1={ballAX + 8}
              y1={ballY}
              x2={ballBX - 8}
              y2={ballY}
              stroke={CHALK_PALETTE.green}
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />
          </>
        ) : null}
      </g>

      {/* LAYER TEKS TAJAM (0 FILTER KAPUR) */}
      <g>
        <rect x="10" y="160" width="44" height="18" rx="4" fill="#0d1118" stroke="#6ca6ff" strokeOpacity="0.65" strokeWidth="1" />
        <text x="32" y="172.5" textAnchor="middle" fill="#93c5fd" fontSize="9.2" fontWeight="700">
          45 m
        </text>
        <text x={ballAX} y={startY - 22} textAnchor="middle" fill="#93c5fd" fontSize="8.6" fontWeight="700">
          A (<SvgVar base="v" sub="0" after=" = 0)" />
        </text>
        <text x={ballBStartX + 48} y={startY - 12} textAnchor="middle" fill="#f6d878" fontSize="8.6" fontWeight="700">
          B (<SvgVar base="v" sub="x" after=" = 20 m/s)" />
        </text>

        {isTest && progress > 0.9 ? (
          outcome === 'correct' ? (
            <g>
              <rect x="122" y="6" width="318" height="22" rx="6" fill="#0f2419" stroke="#7fd1a8" strokeWidth="1.2" />
              <text x="281" y="20.5" textAnchor="middle" fill="#86efac" fontSize="9.2" fontWeight="700">
                Garis hijau selalu datar — A &amp; B menyentuh tanah BERSAMAAN ✓
              </text>
            </g>
          ) : nudgeActive ? (
            <g>
              <rect x="130" y="6" width="310" height="22" rx="6" fill="#1b1812" stroke="#f6d878" strokeWidth="1.1" />
              <text x="285" y="20.5" textAnchor="middle" fill="#fde047" fontSize="9" fontWeight="700">
                Lihat garis hijau putus-putus: ketinggian A &amp; B selalu sama tiap detik!
              </text>
            </g>
          ) : null
        ) : null}
      </g>
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 2 — PUNCAK PARABOLA: WIDE -> PEAK FREEZE ZOOM-IN                     */
/* -------------------------------------------------------------------------- */
const P2_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 300 }
const P2_PEAK_ZOOM: CameraBox = { x: 108, y: 18, w: 230, h: 150 }
const P2_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: P2_WORLD },
  { atMs: 950, box: P2_WORLD, easing: 'linear' },
  { atMs: 2300, box: P2_PEAK_ZOOM, easing: 'easeInOutCubic' },
  { atMs: 2800, box: P2_PEAK_ZOOM, easing: 'linear' },
]

function ParabolaPeakFreezeScene({
  chalkFilterId,
  chalkFilterUrl,
  mode,
  elapsedMs,
  progress,
  outcome,
  nudgeActive,
}: {
  chalkFilterId: string
  chalkFilterUrl: string
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const isTest = mode === 'test'
  const groundY = 264
  const startX = 64
  const xPx = (m: number) => startX + m * 5.3
  const yPx = (m: number) => groundY - 11 - m * 8.2

  const introT = clamp01(elapsedMs / 2250) * 2.0
  const curT = isTest && outcome === 'correct' ? 2.0 + progress * 2.0 : introT
  const curXM = 15 * curT
  const curYM = Math.max(0, 20 * curT - 5 * curT * curT)
  const curVy = 20 - 10 * curT

  const ballX = xPx(curXM)
  const ballY = yPx(curYM)
  const isFrozenAtPeak = !isTest && elapsedMs >= 2250

  const camBox: CameraBox = isTest
    ? outcome === 'correct'
      ? lerpCameraBox(P2_PEAK_ZOOM, P2_WORLD, easeInOutCubic(progress))
      : P2_PEAK_ZOOM
    : evaluateCameraTimeline(P2_INTRO_KEYS, elapsedMs)

  const trailPts = Array.from({ length: 28 })
    .map((_, i) => {
      const ti = (i / 27) * curT
      return `${xPx(15 * ti).toFixed(1)},${yPx(Math.max(0, 20 * ti - 5 * ti * ti)).toFixed(1)}`
    })
    .join(' ')

  const vyArrowPx = Math.abs(curVy) * 1.9

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi bola sepak melambung ke titik puncak parabola dengan kamera zoom-in"
    >
      <ChalkSvgFilterDefs id={chalkFilterId} />
      <rect x="0" y="0" width="460" height="300" fill="#101115" />

      <rect x="8" y={groundY} width="444" height="24" rx="3" fill="#131f1a" stroke="#284036" strokeWidth="1.2" />

      <g filter={chalkFilterUrl}>
        <polyline points={trailPts} fill="none" stroke={CHALK_PALETTE.blue} strokeWidth="2.2" strokeDasharray="5 4" strokeLinecap="round" />

        <line
          x1={ballX + 12}
          y1={ballY}
          x2={ballX + 58}
          y2={ballY}
          stroke={CHALK_PALETTE.amber}
          strokeWidth={nudgeActive ? '3.4' : '2.6'}
          strokeLinecap="round"
        />
        <polygon points={`${ballX + 65},${ballY} ${ballX + 56},${ballY - 4.2} ${ballX + 56},${ballY + 4.2}`} fill={CHALK_PALETTE.amber} />

        <line x1={ballX} y1={ballY + 13} x2={ballX} y2={ballY + 42} stroke={CHALK_PALETTE.coral} strokeWidth="2.4" strokeLinecap="round" />
        <polygon points={`${ballX},${ballY + 49} ${ballX - 4},${ballY + 40} ${ballX + 4},${ballY + 40}`} fill={CHALK_PALETTE.coral} />

        {vyArrowPx > 2.5 ? (
          <line
            x1={ballX}
            y1={ballY - 12}
            x2={ballX}
            y2={curVy >= 0 ? ballY - 12 - vyArrowPx : ballY + 12 + vyArrowPx}
            stroke={CHALK_PALETTE.blue}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        ) : null}
      </g>

      <PropSoccerBall x={ballX} y={ballY} r={11.5} spinDeg={curT * 180} />

      <g>
        {isFrozenAtPeak || (isTest && outcome === 'wrong') ? (
          <g transform="translate(223, 36)">
            <rect x="-56" y="-10" width="112" height="19" rx="5" fill="#171b26" stroke="#6ca6ff" strokeWidth="1.1" />
            <text x="0" y="2.8" textAnchor="middle" fill="#93c5fd" fontSize="8.6" fontWeight="700">
              ⏸ FREEZE DI PUNCAK
            </text>
          </g>
        ) : null}

        <text x={ballX + 42} y={ballY - 10} textAnchor="middle" fill="#f6d878" fontSize="8.8" fontWeight="700">
          <SvgVar base="v" sub="x" after=" = 15 m/s →" />
        </text>
        <text x={ballX + 10} y={ballY + 34} textAnchor="start" fill="#f2726f" fontSize="8.6" fontWeight="700">
          g = −10 m/s
          <SvgSup exp="2" after=" ↓" />
        </text>
        {vyArrowPx <= 2.5 ? (
          <g transform={`translate(${ballX - 38}, ${ballY})`}>
            <rect x="-24" y="-9" width="48" height="17" rx="4" fill="#111827" stroke="#6ca6ff" strokeOpacity="0.65" strokeWidth="1" />
            <text x="0" y="2.5" textAnchor="middle" fill="#93c5fd" fontSize="8.4" fontWeight="700">
              <SvgVar base="v" sub="y" after=" = 0" />
            </text>
          </g>
        ) : null}

        {nudgeActive && outcome === 'wrong' ? (
          <g transform="translate(223, 152)">
            <rect x="-104" y="-10" width="208" height="19" rx="5" fill="#101115" fillOpacity="0.92" stroke="#f6d878" strokeWidth="1" />
            <text x="0" y="2.5" textAnchor="middle" fill="#fde047" fontSize="8.1" fontWeight="700">
              Lihat panah kuning <SvgVar base="v" sub="x" after=" = 15 m/s: apakah v total = 0?" />
            </text>
          </g>
        ) : null}

        {isTest && outcome === 'correct' && progress > 0.85 ? (
          <g>
            <rect x="66" y="18" width="328" height="24" rx="6" fill="#0f2419" stroke="#7fd1a8" strokeWidth="1.2" />
            <text x="230" y="33.5" textAnchor="middle" fill="#86efac" fontSize="9.3" fontWeight="700">
              Di puncak hanya <SvgVar base="v" sub="y" after=" = 0, sedangkan " />
              <SvgVar base="v" sub="x" after=" = 15 m/s tetap maju ✓" />
            </text>
          </g>
        ) : null}
      </g>
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 3 — TENDANGAN MELAMBUNG 53° (0–100 m) + LIVE PREVIEW + OVERFLOW      */
/* -------------------------------------------------------------------------- */
const P3_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 300 }
const P3_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: { x: 4, y: 128, w: 230, h: 150 } },
  { atMs: 1100, box: { x: 4, y: 128, w: 230, h: 150 }, easing: 'linear' },
  { atMs: 2600, box: P3_WORLD, easing: 'easeInOutCubic' },
]

function KickRangeScene({
  chalkFilterId,
  chalkFilterUrl,
  mode,
  elapsedMs,
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  nudgeActive,
}: {
  chalkFilterId: string
  chalkFilterUrl: string
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const groundY = 258
  // Skala horizontal jujur 0..100 m (44 -> 428)
  const xPx = (m: number) => 44 + clamp(m, 0, maxRange) * (384 / maxRange)
  const yPx = (m: number) => groundY - 10 - m * 6.4

  const isTest = mode === 'test' && submittedNumber !== null
  const isOverflowSubmitted = isTest && submittedNumber > maxRange
  const isOverflowPreview = previewNumber !== null && previewNumber > maxRange

  const curT = isTest ? clamp01(progress / 0.78) * 4.0 : 0
  const curXM = 15 * curT
  const curYM = Math.max(0, 20 * curT - 5 * curT * curT)
  const ballX = xPx(curXM)
  const ballY = yPx(curYM)

  const flagX = isTest && !isOverflowSubmitted ? xPx(submittedNumber) : null
  const showGhost =
    previewNumber !== null &&
    (!isTest || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const ghostX = showGhost && !isOverflowPreview ? xPx(previewNumber) : null

  const impactZoom = focusCameraOnPoint(xPx(60), groundY - 36, 250, 163, P3_WORLD)
  const camBox: CameraBox = isTest
    ? outcome === 'correct' && progress > 0.72
      ? lerpCameraBox(P3_WORLD, impactZoom, easeInOutCubic((progress - 0.72) / 0.28))
      : P3_WORLD
    : evaluateCameraTimeline(P3_INTRO_KEYS, elapsedMs)

  const curvePts = isTest
    ? Array.from({ length: 30 })
        .map((_, i) => {
          const ti = (i / 29) * curT
          return `${xPx(15 * ti).toFixed(1)},${yPx(Math.max(0, 20 * ti - 5 * ti * ti)).toFixed(1)}`
        })
        .join(' ')
    : ''

  const overflowVal = isOverflowSubmitted
    ? submittedNumber
    : showGhost && isOverflowPreview
      ? previewNumber
      : null

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi tendangan bola sepak 25 meter per sekon pada sudut 53 derajat"
    >
      <ChalkSvgFilterDefs id={chalkFilterId} />
      <rect x="0" y="0" width="460" height="300" fill="#101115" />

      {/* Lapangan berpatok 0..100 m */}
      <rect x="8" y={groundY} width="444" height="26" rx="3" fill="#131f1a" stroke="#284036" strokeWidth="1.2" />

      {/* Visual Nudge: 2 Senter Bayangan X & Y (100% bebas dari banner/teks karena HUD di bawah kanvas!) */}
      {nudgeActive && outcome === 'wrong' ? (
        <g>
          <ChalkFlashlight x={xPx(30)} y={30} direction="down" beamLength={118} beamSpread={44} color="#f6d878" scale={0.76} />
          <ChalkFlashlight x={428} y={yPx(10)} direction="left" beamLength={110} beamSpread={34} color="#6ca6ff" scale={0.76} />
        </g>
      ) : null}

      {/* LAYER KAPUR MATTE */}
      <g filter={chalkFilterUrl}>
        <path d={`M ${xPx(0) + 34} ${groundY - 10} A 34 34 0 0 0 ${xPx(0) + 21} ${groundY - 37}`} fill="none" stroke={CHALK_PALETTE.amber} strokeWidth="1.8" />
        <line x1={xPx(0)} y1={groundY - 10} x2={xPx(0) + 42} y2={groundY - 66} stroke={CHALK_PALETTE.amber} strokeWidth="2.4" strokeLinecap="round" />
        <polygon points={`${xPx(0) + 46},${groundY - 71} ${xPx(0) + 36},${groundY - 66} ${xPx(0) + 43},${groundY - 60}`} fill={CHALK_PALETTE.amber} />

        {curvePts ? (
          <polyline points={curvePts} fill="none" stroke={CHALK_PALETTE.blue} strokeWidth="2.4" strokeDasharray="5 4" strokeLinecap="round" />
        ) : null}
      </g>

      {/* LAYER PROP TAJAM: Live Ghost Target + Bendera Uji + Bola Sepak */}
      <g>
        {ghostX !== null ? (
          <g data-live-preview="true" opacity="0.82">
            <line
              x1={ghostX}
              y1={groundY - 46}
              x2={ghostX}
              y2={groundY}
              stroke="#7dd3fc"
              strokeWidth="1.5"
              strokeDasharray="3 2.5"
            />
            <polygon
              points={`${ghostX},${groundY - 44} ${ghostX + 15},${groundY - 39} ${ghostX},${groundY - 34}`}
              fill="#38bdf8"
              fillOpacity="0.45"
              stroke="#7dd3fc"
              strokeWidth="1"
            />
            <rect
              x={clamp(ghostX - 24, 14, 398)}
              y={groundY - 62}
              width="48"
              height="15"
              rx="4"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="0.9"
            />
            <text
              x={clamp(ghostX, 38, 422)}
              y={groundY - 51.8}
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="7.8"
              fontWeight="700"
            >
              {previewNumber} m
            </text>
          </g>
        ) : null}

        {flagX !== null ? (
          <g>
            <line
              x1={flagX}
              y1={groundY - 38}
              x2={flagX}
              y2={groundY}
              stroke={outcome === 'correct' ? '#7fd1a8' : '#f2726f'}
              strokeWidth="1.9"
            />
            <polygon
              points={`${flagX},${groundY - 38} ${flagX + 18},${groundY - 32} ${flagX},${groundY - 26}`}
              fill={outcome === 'correct' ? '#7fd1a8' : '#f2726f'}
            />
          </g>
        ) : null}

        <PropSoccerBall x={ballX} y={ballY} r={10.5} spinDeg={curT * 180} />
      </g>

      {/* LAYER TEKS TAJAM (0 FILTER) */}
      <g>
        {[0, 20, 40, 60, 80, 100].map((m) => (
          <g key={`p3m-${m}`}>
            <line x1={xPx(m)} y1={groundY} x2={xPx(m)} y2={groundY + 6} stroke="#64748b" strokeWidth="1.2" />
            <text
              x={xPx(m)}
              y={groundY + 18}
              textAnchor="middle"
              fill={m === 60 && outcome === 'correct' ? '#7fd1a8' : '#9ea2b0'}
              fontSize="8.8"
              fontWeight={m === 60 && outcome === 'correct' ? '700' : '500'}
            >
              {m} m
            </text>
          </g>
        ))}

        <text x={xPx(0) + 48} y={groundY - 68} fill="#f6d878" fontSize="9.2" fontWeight="700">
          <SvgVar base="v" sub="0" after=" = 25 m/s (53°)" />
        </text>
        <text x={xPx(0) + 39} y={groundY - 20} fill="#f6d878" fontSize="8.6" fontWeight="700">
          53°
        </text>

        {/* Indikator Overflow Kanan saat angka > 100 m */}
        {overflowVal !== null ? (
          <g data-overflow-indicator="right">
            <rect
              x="222"
              y="14"
              width="228"
              height="22"
              rx="6"
              fill="#261417"
              fillOpacity="0.94"
              stroke="#f2726f"
              strokeWidth="1.15"
            />
            <text x="336" y="28.2" textAnchor="middle" fill="#fca5a5" fontSize="8.2" fontWeight="700">
              {overflowVal} m ⟶ (di luar batas kanan arena {maxRange} m)
            </text>
          </g>
        ) : null}
      </g>
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 4 — PESAWAT KARGO 80 m (0–320 m): SKALA JUJUR + OVERFLOW + PREVIEW   */
/* -------------------------------------------------------------------------- */
const P4_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 300 }
const P4_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: { x: 86, y: 14, w: 230, h: 150 } },
  { atMs: 1100, box: { x: 86, y: 14, w: 230, h: 150 }, easing: 'linear' },
  { atMs: 2600, box: P4_WORLD, easing: 'easeInOutCubic' },
]

function CargoDropScene({
  chalkFilterId,
  chalkFilterUrl,
  mode,
  elapsedMs,
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
}: {
  chalkFilterId: string
  chalkFilterUrl: string
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
}) {
  const groundY = 252
  const skyY = 66 // 80 m
  // Skala horizontal jujur 0..500 m (0.80 px/m), Posko di m = 330 (x = 296)!
  // Beda antara 10 m (jatuh di m = 480, x = 416), 100 m (jatuh di m = 390, x = 344),
  // 160 m (jatuh di m = 330, x = 296 = Posko), dan 300 m (jatuh di m = 190, x = 184) SANGAT JELAS!
  const poskoM = 330
  const xPx = (m: number) => 32 + (m / 500) * 400
  const yPx = (h: number) => groundY - clamp(h, 0, 80) * ((groundY - skyY) / 80)

  const isTest = mode === 'test' && submittedNumber !== null
  const isOverflowSubmitted = isTest && submittedNumber > maxRange
  const isOverflowPreview = previewNumber !== null && previewNumber > maxRange

  // Jika overflow (> 320 m), pesawat & paket tetap jatuh jauh keluar di tepi kiri arena (tidak menipu di dekat Posko!)
  const actualReleaseM = isTest
    ? isOverflowSubmitted
      ? -130
      : poskoM - submittedNumber
    : poskoM - 160 // Posisi awal visual pesawat di intro (netral, belum dijatuhkan)

  const curT = isTest ? clamp01(progress / 0.85) * 4.0 : 0
  const planeM = actualReleaseM + 40 * curT
  const crateM = planeM
  const crateH = Math.max(0, 80 - 5 * curT * curT)

  const planeX = xPx(planeM)
  const crateX = xPx(crateM)
  const crateY = yPx(crateH) - (crateH <= 0.1 ? 6 : 0)
  const poskoX = xPx(poskoM)

  // Saat test pakai wide view stabil agar perbandingan jarak jatuh (10 m vs 100 m vs 160 m vs 500 m) sangat jelas!
  const camBox: CameraBox = isTest ? P4_WORLD : evaluateCameraTimeline(P4_INTRO_KEYS, elapsedMs)

  const curvePts = isTest
    ? Array.from({ length: 24 })
        .map((_, i) => {
          const ti = (i / 23) * curT
          return `${xPx(actualReleaseM + 40 * ti).toFixed(1)},${yPx(Math.max(0, 80 - 5 * ti * ti)).toFixed(1)}`
        })
        .join(' ')
    : ''

  const showGhost =
    previewNumber !== null &&
    (!isTest || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const ghostReleaseX = showGhost && !isOverflowPreview ? xPx(poskoM - previewNumber) : null
  const overflowVal = isOverflowSubmitted
    ? submittedNumber
    : showGhost && isOverflowPreview
      ? previewNumber
      : null

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi pesawat kargo terbang mendatar 40 meter per sekon pada ketinggian 80 meter menjatuhkan paket ke Posko bantuan"
    >
      <ChalkSvgFilterDefs id={chalkFilterId} />
      <rect x="0" y="0" width="460" height="300" fill="#101115" />

      {/* Permukaan tanah */}
      <rect x="8" y={groundY} width="444" height="38" rx="3" fill="#141c1a" stroke="#293d37" strokeWidth="1.2" />

      {/* LAYER KAPUR MATTE */}
      <g filter={chalkFilterUrl}>
        {/* Garis ukur ketinggian 80 m */}
        <line x1="20" y1={skyY} x2="20" y2={groundY} stroke={CHALK_PALETTE.blue} strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="14" y1={skyY} x2="26" y2={skyY} stroke={CHALK_PALETTE.blue} strokeWidth="1.6" />
        <line x1="14" y1={groundY} x2="26" y2={groundY} stroke={CHALK_PALETTE.blue} strokeWidth="1.6" />

        {/* Panah kecepatan mendatar pesawat */}
        {planeX > -20 && planeX < 395 ? (
          <>
            <line x1={planeX + 32} y1={skyY} x2={planeX + 68} y2={skyY} stroke={CHALK_PALETTE.blue} strokeWidth="2.2" strokeLinecap="round" />
            <polygon points={`${planeX + 74},${skyY} ${planeX + 65},${skyY - 3.8} ${planeX + 65},${skyY + 3.8}`} fill={CHALK_PALETTE.blue} />
          </>
        ) : null}

        {/* Lintasan melengkung paket + garis vertikal hubung pesawat-paket */}
        {isTest ? (
          <>
            <polyline
              points={curvePts}
              fill="none"
              stroke={isOverflowSubmitted ? CHALK_PALETTE.coral : CHALK_PALETTE.amber}
              strokeWidth="2.2"
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
            {planeX >= 0 ? (
              <line x1={planeX} y1={skyY + 8} x2={crateX} y2={crateY - 6} stroke={CHALK_PALETTE.green} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.8" />
            ) : null}
          </>
        ) : null}
      </g>

      {/* LAYER PROP TAJAM (0 FILTER KAPUR) */}
      <g>
        {/* Live Target Preview: garis titik pelepasan di langit sebelum Posko */}
        {ghostReleaseX !== null ? (
          <g data-live-preview="true" opacity="0.85">
            <line
              x1={ghostReleaseX}
              y1={skyY + 12}
              x2={ghostReleaseX}
              y2={groundY}
              stroke="#7dd3fc"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <circle cx={ghostReleaseX} cy={skyY} r="4.5" fill="#38bdf8" fillOpacity="0.45" stroke="#7dd3fc" strokeWidth="1.2" />
            <rect
              x={clamp(ghostReleaseX - 38, 34, 378)}
              y={skyY - 30}
              width="76"
              height="16"
              rx="4"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="0.9"
            />
            <text
              x={clamp(ghostReleaseX, 72, 416)}
              y={skyY - 19.5}
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="7.6"
              fontWeight="700"
            >
              Lepas: {previewNumber} m
            </text>
          </g>
        ) : null}

        <PropDropZone
          x={poskoX}
          y={groundY}
          scale={0.9}
          flagPhase={elapsedMs * 0.008}
          isHit={isTest && outcome === 'correct' && progress > 0.85}
          label="Posko"
        />

        {/* Tanda titik lepas uji saat simulasi berjalan dalam arena */}
        {isTest && !isOverflowSubmitted ? (
          <g opacity="0.7">
            <line
              x1={xPx(actualReleaseM)}
              y1={skyY + 10}
              x2={xPx(actualReleaseM)}
              y2={groundY}
              stroke={outcome === 'correct' ? '#7fd1a8' : '#f2726f'}
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <text
              x={clamp(xPx(actualReleaseM), 54, 410)}
              y={groundY - 5}
              textAnchor="middle"
              fill={outcome === 'correct' ? '#86efac' : '#fca5a5'}
              fontSize="7.6"
              fontWeight="700"
            >
              Lepas {submittedNumber} m
            </text>
          </g>
        ) : null}

        <ChalkCargoPlane x={planeX} y={skyY} color="#6ca6ff" scale={1.02} />

        {/* Paket Bantuan Kuning */}
        <g transform={`translate(${crateX}, ${crateY})`}>
          <rect x="-6" y="-6" width="12" height="12" rx="2" fill="#292313" stroke="#f6d878" strokeWidth="1.4" />
          <line x1="-6" y1="0" x2="6" y2="0" stroke="#f6d878" strokeWidth="1" />
          <line x1="0" y1="-6" x2="0" y2="6" stroke="#f6d878" strokeWidth="1" />
        </g>
      </g>

      {/* LAYER TEKS TAJAM (0 FILTER KAPUR) */}
      <g>
        {/* Penggaris skala jarak relatif sebelum/sesudah Posko */}
        {[
          { m: 30, label: '300 m' },
          { m: 130, label: '200 m' },
          { m: 230, label: '100 m' },
          { m: 330, label: 'Posko (0)' },
          { m: 430, label: '+100 m' },
        ].map((tick) => (
          <g key={`p4t-${tick.m}`}>
            <line x1={xPx(tick.m)} y1={groundY} x2={xPx(tick.m)} y2={groundY + 6} stroke="#64748b" strokeWidth="1.1" />
            <text
              x={xPx(tick.m)}
              y={groundY + 18}
              textAnchor="middle"
              fill={tick.m === 330 ? '#7fd1a8' : '#9ea2b0'}
              fontSize="8.2"
              fontWeight={tick.m === 330 ? '700' : '500'}
            >
              {tick.label}
            </text>
          </g>
        ))}

        <rect x="4" y="148" width="40" height="18" rx="4" fill="#0d1118" stroke="#6ca6ff" strokeOpacity="0.65" strokeWidth="1" />
        <text x="24" y="160.5" textAnchor="middle" fill="#93c5fd" fontSize="8.8" fontWeight="700">
          80 m
        </text>

        {planeX > 20 && planeX < 380 ? (
          <text x={Math.min(planeX + 44, 412)} y={skyY - 9} textAnchor="middle" fill="#93c5fd" fontSize="8.6" fontWeight="700">
            <SvgVar base="v" sub="x" after=" = 40 m/s" />
          </text>
        ) : null}

        {/* Indikator Out-Of-Bounds Kiri saat angka > 320 m (mis. 500 m) */}
        {overflowVal !== null ? (
          <g data-overflow-indicator="left">
            <rect
              x="12"
              y="10"
              width="284"
              height="22"
              rx="6"
              fill="#261417"
              fillOpacity="0.95"
              stroke="#f2726f"
              strokeWidth="1.15"
            />
            <text x="154" y="24.2" textAnchor="middle" fill="#fca5a5" fontSize="8.2" fontWeight="700">
              ⟵ {overflowVal} m (di luar batas kiri arena {maxRange} m)
            </text>
          </g>
        ) : null}
      </g>
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 5 — TENDANGAN BEBAS 37° DI ATAS DINDING 8 m (100% PARAMETRIK!)       */
/* -------------------------------------------------------------------------- */
const P5_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 300 }
const P5_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: { x: 8, y: 132, w: 230, h: 150 } },
  { atMs: 950, box: { x: 8, y: 132, w: 230, h: 150 }, easing: 'linear' },
  { atMs: 1900, box: { x: 196, y: 132, w: 230, h: 150 }, easing: 'easeInOutCubic' },
  { atMs: 2850, box: P5_WORLD, easing: 'easeInOutCubic' },
]

function FreeKickWallScene({
  chalkFilterId,
  chalkFilterUrl,
  mode,
  simRunKey,
  elapsedMs,
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  solutionOpen,
}: {
  chalkFilterId: string
  chalkFilterUrl: string
  mode: 'intro' | 'test'
  simRunKey: number
  elapsedMs: number
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  solutionOpen: boolean
}) {
  // SATU fungsi skala vertikal seragam (0..25 m muat penuh: 0->260, 8->186.4, 10->168, 25->30)
  const groundY = 260
  const pxPerMeterY = 9.2
  const yMetersToPx = (meters: number) => groundY - meters * pxPerMeterY
  const xPx = (m: number) => 48 + m * 6.3 // 0 -> 48, 40 -> 300, 60 -> 426

  const wallX = xPx(40)
  const wallWidthPx = 18
  const wallHeightM = 8
  const wallTopY = yMetersToPx(wallHeightM)
  const wallHeightPx = groundY - wallTopY
  const ballR = 8.8

  // KUNCI FIX BUG FATAL:
  // Percobaan uji terbaru (simRunKey > 0) 100% menentukan lintasan — TIDAK PERNAH ditimpa oleh solutionOpen!
  const hasActiveTest = mode === 'test' && simRunKey > 0 && submittedNumber !== null
  const isLastAttemptWrong = hasActiveTest && outcome === 'wrong'
  const isLastAttemptCorrect = hasActiveTest && outcome === 'correct'
  const showTrueTrajectory = isLastAttemptCorrect || (!hasActiveTest && solutionOpen)

  const animFrac = clamp01(progress / 0.78)
  const rawInputM = submittedNumber ?? 0
  const isOverflowSubmitted = isLastAttemptWrong && rawInputM > maxRange
  const visualInputM = clamp(rawInputM, 0, maxRange)
  const hitsWall = isLastAttemptWrong && rawInputM <= wallHeightM

  let ballX = xPx(0)
  let ballY = yMetersToPx(0) - ballR
  let curvePts = ''
  let curT = 0

  if (showTrueTrajectory) {
    // Lintasan fisika asli melewati (40 m, 10 m) -> yMetersToPx(10) = 168 (2 m di atas tembok 8 m)
    const u = isLastAttemptCorrect ? animFrac : 1
    curT = u * 2.0
    const curXM = 20 * curT
    const curYM = Math.max(0, 15 * curT - 5 * curT * curT)
    ballX = xPx(curXM)
    ballY = yMetersToPx(curYM) - (1 - u) * ballR
    curvePts = Array.from({ length: 28 })
      .map((_, i) => {
        const ui = (i / 27) * u
        const ti = ui * 2.0
        const xi = xPx(20 * ti)
        const yi = yMetersToPx(Math.max(0, 15 * ti - 5 * ti * ti)) - (1 - ui) * ballR
        return `${xi.toFixed(1)},${yi.toFixed(1)}`
      })
      .join(' ')
  } else if (isLastAttemptWrong) {
    // 100% PARAMETRIK berdasarkan submittedNumber (mis. 5 m / 6 m menabrak tembok 8 m!)
    const u = animFrac
    curT = u * 2.0
    const targetX = hitsWall ? wallX - wallWidthPx / 2 - ballR : wallX
    // Kurva parabola alami yang mulai dari (0, 0) dan tiba PERSIS di y = visualInputM pada t = 2 s
    const vyTest = (visualInputM + 20) / 2
    const evalWrongPt = (frac: number) => {
      const ti = frac * 2.0
      const xi = xPx(0) + (targetX - xPx(0)) * frac
      const ym = Math.max(0, vyTest * ti - 5 * ti * ti)
      const yi = yMetersToPx(ym) - (1 - frac) * ballR
      return { xi, yi }
    }
    const cur = evalWrongPt(u)
    ballX = cur.xi
    ballY = cur.yi
    curvePts = Array.from({ length: 28 })
      .map((_, i) => {
        const pt = evalWrongPt((i / 27) * u)
        return `${pt.xi.toFixed(1)},${pt.yi.toFixed(1)}`
      })
      .join(' ')
  }

  const predY = isLastAttemptWrong ? yMetersToPx(visualInputM) : null
  const wrongHitDone = isLastAttemptWrong && animFrac >= 0.98
  const trueDone = showTrueTrajectory && (!isLastAttemptCorrect || progress > 0.85)

  const focusTargetY = isLastAttemptWrong && predY !== null ? clamp(predY, 92, 200) : yMetersToPx(9)
  const wallZoom = focusCameraOnPoint(wallX - 24, focusTargetY, 272, 178, P5_WORLD)
  const camBox: CameraBox =
    isLastAttemptWrong || isLastAttemptCorrect
      ? progress > 0.72
        ? lerpCameraBox(P5_WORLD, wallZoom, easeInOutCubic((progress - 0.72) / 0.28))
        : P5_WORLD
      : solutionOpen
        ? P5_WORLD
        : evaluateCameraTimeline(P5_INTRO_KEYS, elapsedMs)

  // Skala ketinggian seragam pada kolom x = 40 m (10 m HANYA tampil saat jawaban benar!)
  const rulerMarks = showTrueTrajectory ? [0, 4, 8, 10] : [0, 4, 8]
  const rulerX = wallX + wallWidthPx / 2 + 12

  // Live Target Preview (ghost crosshair real-time saat murid mengetik!)
  const showGhost =
    previewNumber !== null &&
    (!hasActiveTest || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const isOverflowPreview = showGhost && previewNumber > maxRange
  const ghostY = showGhost ? yMetersToPx(clamp(previewNumber, 0, maxRange)) : null

  const wrongBadgeText = hitsWall
    ? `Prediksimu ${rawInputM} m — menabrak tembok 8 m!`
    : isOverflowSubmitted
      ? `↑ ${rawInputM} m (di luar batas atas arena ${maxRange} m)`
      : `Prediksimu ${rawInputM} m — belum pas!`
  const wrongBadgeHalfW = hitsWall ? 114 : isOverflowSubmitted ? 116 : 86
  const wrongBadgeX = clamp(
    camBox.x + camBox.w / 2,
    camBox.x + wrongBadgeHalfW + 6,
    camBox.x + camBox.w - wrongBadgeHalfW - 6
  )
  const wrongBadgeY =
    predY !== null
      ? clamp(Math.min(wallTopY - 24, predY - 20), camBox.y + 18, groundY - 34)
      : camBox.y + 22

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi tendangan bebas 25 meter per sekon sudut 37 derajat menuju dinding penghalang 8 meter pada jarak 40 meter"
    >
      <ChalkSvgFilterDefs id={chalkFilterId} />
      <rect x="0" y="0" width="460" height="300" fill="#101115" />

      <rect x="8" y={groundY} width="444" height="28" rx="3" fill="#131f1a" stroke="#284036" strokeWidth="1.2" />

      {/* LAYER KAPUR MATTE */}
      <g filter={chalkFilterUrl}>
        <path d={`M ${xPx(0) + 36} ${groundY - 10} A 36 36 0 0 0 ${xPx(0) + 29} ${groundY - 31}`} fill="none" stroke={CHALK_PALETTE.amber} strokeWidth="1.8" />
        <line x1={xPx(0)} y1={groundY - 10} x2={xPx(0) + 52} y2={groundY - 49} stroke={CHALK_PALETTE.amber} strokeWidth="2.4" strokeLinecap="round" />
        <polygon points={`${xPx(0) + 58},${groundY - 53} ${xPx(0) + 47},${groundY - 51} ${xPx(0) + 52},${groundY - 44}`} fill={CHALK_PALETTE.amber} />

        {/* Garis referensi vertikal x = 40 m */}
        <line x1={wallX} y1="26" x2={wallX} y2={wallTopY} stroke={CHALK_PALETTE.muted} strokeWidth="1.3" strokeDasharray="4 4" opacity="0.6" />

        {/* Kurva lintasan: merah putus untuk salah, biru untuk benar */}
        {curvePts ? (
          <polyline
            points={curvePts}
            fill="none"
            stroke={isLastAttemptWrong ? CHALK_PALETTE.coral : CHALK_PALETTE.blue}
            strokeWidth="2.4"
            strokeDasharray="5 4"
            strokeLinecap="round"
          />
        ) : null}

        {/* Efek benturan kecil (bonk!) saat bola menabrak badan dinding */}
        {wrongHitDone && hitsWall && predY !== null ? (
          <g stroke={CHALK_PALETTE.amber} strokeWidth="1.9" strokeLinecap="round">
            <line x1={wallX - wallWidthPx / 2} y1={predY} x2={wallX - wallWidthPx / 2 - 11} y2={predY - 11} />
            <line x1={wallX - wallWidthPx / 2} y1={predY} x2={wallX - wallWidthPx / 2 - 14} y2={predY - 1} />
            <line x1={wallX - wallWidthPx / 2} y1={predY} x2={wallX - wallWidthPx / 2 - 10} y2={predY + 10} />
          </g>
        ) : null}

        {/* Garis celah aman hijau +2 m (HANYA saat benar!) */}
        {trueDone ? (
          <>
            <line x1={wallX} y1={yMetersToPx(10)} x2={wallX} y2={yMetersToPx(8)} stroke={CHALK_PALETTE.green} strokeWidth="2.2" />
            <line x1={wallX - 6} y1={yMetersToPx(10)} x2={wallX + 6} y2={yMetersToPx(10)} stroke={CHALK_PALETTE.green} strokeWidth="1.8" />
            <line x1={wallX - 6} y1={yMetersToPx(8)} x2={wallX + 6} y2={yMetersToPx(8)} stroke={CHALK_PALETTE.green} strokeWidth="1.8" />
          </>
        ) : null}
      </g>

      {/* LAYER PROP TAJAM: Dinding 8 m + Skala Tunggal + Ghost Preview + Bola */}
      <g>
        <PropWallObstacle x={wallX} groundY={groundY} heightPx={wallHeightPx} widthPx={wallWidthPx} />

        {/* Penggaris ketinggian seragam (memakai yMetersToPx) */}
        <line
          x1={rulerX}
          y1={yMetersToPx(showTrueTrajectory ? 10 : 8)}
          x2={rulerX}
          y2={groundY}
          stroke="#64748b"
          strokeWidth="1.15"
          strokeDasharray="3 2.5"
        />
        {rulerMarks.map((m) => (
          <g key={`p5h-${m}`}>
            <line
              x1={rulerX - 3.5}
              y1={yMetersToPx(m)}
              x2={rulerX + 3.5}
              y2={yMetersToPx(m)}
              stroke={m === 10 ? '#7fd1a8' : m === 8 ? '#f2726f' : '#94a3b8'}
              strokeWidth="1.3"
            />
            <text
              x={rulerX + 7}
              y={yMetersToPx(m) + 3}
              fill={m === 10 ? '#86efac' : m === 8 ? '#fca5a5' : '#94a3b8'}
              fontSize="8.2"
              fontWeight={m === 8 || m === 10 ? '700' : '500'}
            >
              {m} m
            </text>
          </g>
        ))}

        {/* Live Target Preview (Ghost Crosshair pada x = 40 m) */}
        {ghostY !== null ? (
          <g data-live-preview="true" opacity="0.88">
            <line
              x1={wallX - 18}
              y1={ghostY}
              x2={wallX + 18}
              y2={ghostY}
              stroke="#7dd3fc"
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
            <circle cx={wallX} cy={ghostY} r="3.6" fill="#38bdf8" fillOpacity="0.45" stroke="#7dd3fc" strokeWidth="1.2" />
            <rect
              x={wallX - 58}
              y={clamp(ghostY - 8, 12, groundY - 22)}
              width="36"
              height="15"
              rx="4"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="0.9"
            />
            <text
              x={wallX - 40}
              y={clamp(ghostY + 2.2, 22, groundY - 11.8)}
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="7.6"
              fontWeight="700"
            >
              {isOverflowPreview ? `↑${previewNumber}m` : `${previewNumber} m`}
            </text>
          </g>
        ) : null}

        {/* Penanda & garis ukur ketinggian prediksi murid saat salah */}
        {isLastAttemptWrong && predY !== null ? (
          <g>
            <line
              x1={wallX - wallWidthPx / 2 - 6}
              y1={predY}
              x2={wallX + wallWidthPx / 2 + 6}
              y2={predY}
              stroke="#f2726f"
              strokeWidth="1.7"
              strokeDasharray="3 2"
            />
            <circle cx={wallX} cy={predY} r="3.6" fill="#f2726f" />

            {wrongHitDone ? (
              <g>
                <line
                  x1={ballX - 16}
                  y1={predY}
                  x2={ballX - 16}
                  y2={groundY}
                  stroke="#f2726f"
                  strokeWidth="1.4"
                  strokeDasharray="3 2"
                />
                <line x1={ballX - 20} y1={predY} x2={ballX - 12} y2={predY} stroke="#f2726f" strokeWidth="1.4" />
                <line x1={ballX - 20} y1={groundY} x2={ballX - 12} y2={groundY} stroke="#f2726f" strokeWidth="1.4" />
                <rect
                  x={ballX - 46}
                  y={(predY + groundY) / 2 - 8}
                  width="26"
                  height="15"
                  rx="3.5"
                  fill="#261417"
                  stroke="#f2726f"
                  strokeWidth="0.9"
                />
                <text
                  x={ballX - 33}
                  y={(predY + groundY) / 2 + 2.2}
                  textAnchor="middle"
                  fill="#fca5a5"
                  fontSize="7.6"
                  fontWeight="700"
                >
                  {rawInputM} m
                </text>
              </g>
            ) : null}
          </g>
        ) : null}

        <PropSoccerBall x={ballX} y={ballY} r={ballR} spinDeg={curT * 220} />
      </g>

      {/* LAYER TEKS TAJAM (0 FILTER) */}
      <g>
        {[0, 20, 40, 60].map((m) => (
          <g key={`p5m-${m}`}>
            <line x1={xPx(m)} y1={groundY} x2={xPx(m)} y2={groundY + 6} stroke="#64748b" strokeWidth="1.2" />
            <text
              x={xPx(m)}
              y={groundY + 18}
              textAnchor="middle"
              fill={m === 40 ? '#f6d878' : '#9ea2b0'}
              fontSize="9"
              fontWeight={m === 40 ? '700' : '500'}
            >
              {m} m
            </text>
          </g>
        ))}

        {camBox.x < 90 ? (
          <>
            <text x={xPx(0) + 64} y={groundY - 54} fill="#f6d878" fontSize="9" fontWeight="700">
              <SvgVar base="v" sub="0" after=" = 25 m/s (37°)" />
            </text>
            <text x={xPx(0) + 42} y={groundY - 16} fill="#f6d878" fontSize="8.5" fontWeight="700">
              37°
            </text>
          </>
        ) : null}

        {/* Badge hijau HANYA muncul jika percobaan terakhir BENAR (atau pembahasan tanpa uji salah!) */}
        {trueDone ? (
          <g data-p5-solved-badge="true" transform={`translate(${wallX}, ${yMetersToPx(10) - 24})`}>
            <rect x="-64" y="-10" width="128" height="19" rx="5" fill="#0f2419" stroke="#7fd1a8" strokeWidth="1.1" />
            <text x="0" y="2.5" textAnchor="middle" fill="#86efac" fontSize="8.5" fontWeight="700">
              y = 10 m · Lolos +2 m ✓
            </text>
          </g>
        ) : null}

        {/* Badge merah saat percobaan terakhir SALAH */}
        {wrongHitDone && predY !== null ? (
          <g data-p5-wrong-badge="true" transform={`translate(${wrongBadgeX}, ${wrongBadgeY})`}>
            <rect
              x={-wrongBadgeHalfW}
              y="-10"
              width={wrongBadgeHalfW * 2}
              height="19"
              rx="5"
              fill="#261417"
              fillOpacity="0.95"
              stroke="#f2726f"
              strokeWidth="1.05"
            />
            <text x="0" y="2.4" textAnchor="middle" fill="#fca5a5" fontSize="7.6" fontWeight="700">
              {wrongBadgeText}
            </text>
          </g>
        ) : null}
      </g>
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 6 — BOSS: MERIAM TEBING 60 m (0–140 m) + LIVE PREVIEW + OVERFLOW     */
/* -------------------------------------------------------------------------- */
const P6_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 310 }
const P6_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: { x: 14, y: 52, w: 230, h: 155 } },
  { atMs: 1100, box: { x: 14, y: 52, w: 230, h: 155 }, easing: 'linear' },
  { atMs: 2700, box: P6_WORLD, easing: 'easeInOutCubic' },
]

function CliffCannonScene({
  chalkFilterId,
  chalkFilterUrl,
  mode,
  elapsedMs,
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  nudgeActive,
}: {
  chalkFilterId: string
  chalkFilterUrl: string
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const cliffEdgeX = 104
  const seaY = 268
  const cliffTopY = 148
  const cannonX = cliffEdgeX - 15
  const cannonScale = 0.95
  const cannonAngleDeg = 53

  const { muzzleX, muzzleY } = getCannonMuzzlePoint(
    cannonX,
    cliffTopY,
    cannonAngleDeg,
    cannonScale
  )

  const pxPerMeter = (seaY - muzzleY) / 60 // ~2.487 px/m (140 m -> ~452 px)
  const xPx = (m: number) => muzzleX + clamp(m, 0, maxRange) * pxPerMeter
  const yRelPx = (yRelMeters: number) => muzzleY - yRelMeters * pxPerMeter

  const isTest = mode === 'test' && submittedNumber !== null
  const isOverflowSubmitted = isTest && submittedNumber > maxRange
  const isOverflowPreview = previewNumber !== null && previewNumber > maxRange

  const flightFrac = clamp01(progress / 0.82)
  const curT = isTest ? flightFrac * 6.0 : 0
  const curXM = 15 * curT
  const curYRelM = Math.max(-60, 20 * curT - 5 * curT * curT)
  const flareX = xPx(curXM)
  const flareY = yRelPx(curYRelM)

  const splashProgress = isTest && progress > 0.82 ? clamp01((progress - 0.82) / 0.18) : 0
  const flash = isTest && progress < 0.12 ? 1 - progress / 0.12 : 0

  const followBox = focusCameraOnPoint(flareX, Math.min(200, flareY + 12), 316, 213, P6_WORLD)
  const camBox: CameraBox = isTest
    ? progress < 0.8
      ? followBox
      : lerpCameraBox(followBox, P6_WORLD, easeInOutCubic((progress - 0.8) / 0.2))
    : evaluateCameraTimeline(P6_INTRO_KEYS, elapsedMs)

  const curvePts = isTest
    ? Array.from({ length: 34 })
        .map((_, i) => {
          const ti = (i / 33) * curT
          const xi = xPx(15 * ti)
          const yi = yRelPx(Math.max(-60, 20 * ti - 5 * ti * ti))
          return `${xi.toFixed(1)},${yi.toFixed(1)}`
        })
        .join(' ')
    : ''

  const showGhost =
    previewNumber !== null &&
    (!isTest || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const ghostX = showGhost && !isOverflowPreview ? xPx(previewNumber) : null
  const overflowVal = isOverflowSubmitted
    ? submittedNumber
    : showGhost && isOverflowPreview
      ? previewNumber
      : null

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi meriam di atas tebing 60 meter menembakkan peluru suar 25 meter per sekon sudut 53 derajat jatuh ke laut"
    >
      <ChalkSvgFilterDefs id={chalkFilterId} />
      <rect x="0" y="0" width="460" height="310" fill="#101115" />

      {/* LAYER PROP TAJAM: Tebing + Laut + Pelampung */}
      <PropCliffSeaScene
        cliffEdgeX={cliffEdgeX}
        cliffTopY={cliffTopY}
        seaY={seaY}
        cliffLabel="60 m"
        wavePhase={elapsedMs * 0.002}
        buoyX={isTest && !isOverflowSubmitted ? xPx(submittedNumber) : undefined}
        buoyLabel={
          isTest && !isOverflowSubmitted
            ? outcome === 'correct'
              ? 'Target ✓'
              : `Pin ${submittedNumber} m`
            : undefined
        }
        buoyColor={outcome === 'correct' ? '#7fd1a8' : '#f2726f'}
        splashX={xPx(90)}
        splashProgress={splashProgress}
        splashColor={outcome === 'correct' ? '#7fd1a8' : '#f6d878'}
      />

      {/* Live Target Preview Pelampung di Permukaan Laut */}
      {ghostX !== null ? (
        <g data-live-preview="true" opacity="0.85">
          <line
            x1={ghostX}
            y1={seaY - 26}
            x2={ghostX}
            y2={seaY + 4}
            stroke="#7dd3fc"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
          <circle cx={ghostX} cy={seaY - 2} r="4.5" fill="#38bdf8" fillOpacity="0.4" stroke="#7dd3fc" strokeWidth="1.2" />
          <rect
            x={clamp(ghostX - 24, 114, 404)}
            y={seaY - 42}
            width="48"
            height="15"
            rx="4"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="0.9"
          />
          <text
            x={clamp(ghostX, 138, 428)}
            y={seaY - 31.8}
            textAnchor="middle"
            fill="#7dd3fc"
            fontSize="7.6"
            fontWeight="700"
          >
            {previewNumber} m
          </text>
        </g>
      ) : null}

      {/* LAYER KAPUR MATTE */}
      <g filter={chalkFilterUrl}>
        <line
          x1={muzzleX}
          y1={muzzleY}
          x2={xPx(72)}
          y2={muzzleY}
          stroke={CHALK_PALETTE.muted}
          strokeWidth="1.2"
          strokeDasharray="4 4"
          opacity="0.55"
        />

        {curvePts ? (
          <polyline
            points={curvePts}
            fill="none"
            stroke={CHALK_PALETTE.amber}
            strokeWidth="2.3"
            strokeDasharray="5 4"
            strokeLinecap="round"
          />
        ) : null}

        {nudgeActive && outcome === 'wrong' ? (
          <>
            <line
              x1={cliffEdgeX + 26}
              y1={muzzleY}
              x2={cliffEdgeX + 26}
              y2={seaY - 8}
              stroke={CHALK_PALETTE.amber}
              strokeWidth="2.4"
            />
            <polygon
              points={`${cliffEdgeX + 26},${seaY - 1} ${cliffEdgeX + 21.5},${seaY - 10} ${cliffEdgeX + 30.5},${seaY - 10}`}
              fill={CHALK_PALETTE.amber}
            />
          </>
        ) : null}
      </g>

      <PropCannonLauncher
        x={cannonX}
        y={cliffTopY}
        angleDeg={cannonAngleDeg}
        scale={cannonScale}
        flashIntensity={flash}
        color={CHALK_PALETTE.amber}
      />

      {!isTest || progress <= 0.86 ? (
        <g transform={`translate(${flareX}, ${flareY})`}>
          <circle cx="0" cy="0" r={isTest ? 8 : 5.5} fill="#f6d878" opacity={isTest ? 0.28 : 0.22} />
          <circle cx="0" cy="0" r={isTest ? 4.2 : 3.2} fill="#fef08a" stroke="#f59e0b" strokeWidth="1.1" />
        </g>
      ) : null}

      {/* LAYER TEKS TAJAM (0 FILTER) */}
      <g>
        <text x="58" y={cliffTopY - 40} textAnchor="middle" fill="#f6d878" fontSize="8.8" fontWeight="700">
          <SvgVar base="v" sub="0" after=" = 25 m/s (53°)" />
        </text>

        {[0, 30, 60, 90, 120].map((m) => (
          <text
            key={`p6m-${m}`}
            x={xPx(m)}
            y={seaY + 32}
            textAnchor="middle"
            fill={m === 90 && outcome === 'correct' ? '#7fd1a8' : '#9ea2b0'}
            fontSize="8.6"
            fontWeight={m === 90 && outcome === 'correct' ? '700' : '500'}
          >
            {m} m
          </text>
        ))}

        {/* Indikator Overflow Kanan saat angka > 140 m */}
        {overflowVal !== null ? (
          <g data-overflow-indicator="right">
            <rect
              x="212"
              y="14"
              width="238"
              height="22"
              rx="6"
              fill="#261417"
              fillOpacity="0.95"
              stroke="#f2726f"
              strokeWidth="1.15"
            />
            <text x="331" y="28.2" textAnchor="middle" fill="#fca5a5" fontSize="8.1" fontWeight="700">
              {overflowVal} m ⟶ (di luar batas kanan arena {maxRange} m)
            </text>
          </g>
        ) : null}
      </g>
    </svg>
  )
}
