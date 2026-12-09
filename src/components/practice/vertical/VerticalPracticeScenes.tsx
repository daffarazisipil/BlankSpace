import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import {
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  evaluateCameraTimeline,
  focusCameraOnPoint,
  formatViewBox,
  lerpCameraBox,
  type CameraBox,
  type CameraKeyframe,
} from '../../../lib/svgCamera'
import type { PracticeSceneId, PracticeVisualRange } from '../../../types/domain'
import { SvgHalf, SvgSup, SvgVar } from '../../ui/SvgMathLabel'
import {
  PropBasketball,
  PropBuilding,
  PropVacuumChamber,
  PropWellScene,
} from '../../ui/props'

export interface VerticalPracticeSceneProps {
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

function getIntroDurationMs(sceneId: PracticeSceneId): number {
  switch (sceneId) {
    case 'vert-p1-vacuum':
      return 2500
    case 'vert-p2-peak-freeze':
      return 2700
    case 'vert-p3-roof-drop':
      return 2900
    case 'vert-p4-deep-well':
      return 3200
    case 'vert-p5-balcony-down':
      return 2600
    case 'vert-p6-roof-throw-up':
      return 3000
    default:
      return 2800
  }
}

function getTestDurationMs(sceneId: PracticeSceneId): number {
  switch (sceneId) {
    case 'vert-p1-vacuum':
      return 2000
    case 'vert-p2-peak-freeze':
      return 1800
    case 'vert-p3-roof-drop':
      return 2300
    case 'vert-p4-deep-well':
      return 2400
    case 'vert-p5-balcony-down':
      return 2100
    case 'vert-p6-roof-throw-up':
      return 2500
    default:
      return 2200
  }
}

function getSceneBaseTitle(sceneId: PracticeSceneId): string {
  switch (sceneId) {
    case 'vert-p1-vacuum':
      return 'TABUNG VAKUM · BESI VS BULU'
    case 'vert-p2-peak-freeze':
      return 'TITIK PUNCAK BOLA BASKET'
    case 'vert-p3-roof-drop':
      return 'JATUH BEBAS ATAP 45 m'
    case 'vert-p4-deep-well':
      return 'KEDALAMAN SUMUR TUA'
    case 'vert-p5-balcony-down':
      return 'LEMPAR KE BAWAH BALKON 40 m'
    case 'vert-p6-roof-throw-up':
      return 'LEMPAR KE ATAS ATAP 25 m'
    default:
      return 'GERAK VERTIKAL'
  }
}

export function VerticalPracticeScene({
  sceneId,
  simRunKey,
  submittedNumber = null,
  previewNumber = null,
  visualRange,
  outcome,
  nudgeActive,
}: VerticalPracticeSceneProps) {
  const [mode, setMode] = useState<'intro' | 'test'>(simRunKey > 0 ? 'test' : 'intro')
  const [elapsedMs, setElapsedMs] = useState(0)
  const [replayNonce, setReplayNonce] = useState(0)

  const prevSceneRef = useRef(sceneId)
  const prevRunKeyRef = useRef(simRunKey)
  const introCueFiredRef = useRef(false)
  const testSnapFiredRef = useRef(false)

  // Reset animasi setiap ganti soal atau saat murid menekan "Uji Jawaban"
  useEffect(() => {
    const sceneChanged = prevSceneRef.current !== sceneId
    const runChanged = prevRunKeyRef.current !== simRunKey
    if (sceneChanged || runChanged) {
      prevSceneRef.current = sceneId
      prevRunKeyRef.current = simRunKey
      introCueFiredRef.current = false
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

      // SFX halus saat intro mencapai momen kunci (mis. riak air sumur Soal 4)
      if (mode === 'intro' && sceneId === 'vert-p4-deep-well' && nextElapsed >= 2100 && !introCueFiredRef.current) {
        introCueFiredRef.current = true
        chalkSfx.snap()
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
  }, [mode, sceneId, replayNonce])

  const handleReplayIntro = () => {
    chalkSfx.unlockAudio()
    chalkSfx.chalkStroke({ fromGesture: true })
    introCueFiredRef.current = false
    setMode('intro')
    setElapsedMs(0)
    setReplayNonce((n) => n + 1)
  }

  const durationMs = mode === 'intro' ? getIntroDurationMs(sceneId) : getTestDurationMs(sceneId)
  const progress = clamp01(elapsedMs / durationMs)

  return (
    <div
      data-practice-scene={sceneId}
      data-scene-outcome={outcome}
      data-scene-nudge={nudgeActive ? 'true' : 'false'}
      data-camera-mode={mode}
      className="overflow-hidden rounded-2xl border border-[#242731] bg-[#101115]"
    >
      {/* Header Simulasi Sinematik + Tombol Putar Ulang Intro */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f222a] bg-[#0c0d10] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              outcome === 'correct'
                ? 'bg-[#4ade80]'
                : outcome === 'wrong'
                  ? 'bg-[#f2726f]'
                  : 'animate-pulse bg-[#60a5fa]'
            }`}
            aria-hidden="true"
          />
          <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ea2b0]">
            {getSceneBaseTitle(sceneId)} · {mode === 'intro' ? 'KAMERA INTRO' : 'SIMULASI UJI'}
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

      {/* Kanvas SVG Kamera Dinamis (0 filter kapur agar close-up ekstrem tetap tajam) */}
      <div className="px-2 py-2.5 sm:px-3.5 sm:py-3">
        {sceneId === 'vert-p1-vacuum' ? (
          <VacuumChamberScene
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'vert-p2-peak-freeze' ? (
          <PeakFreezeScene
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'vert-p3-roof-drop' ? (
          <RoofDropScene
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 8}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'vert-p4-deep-well' ? (
          <DeepWellScene
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 160}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'vert-p5-balcony-down' ? (
          <BalconyDownScene
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 60}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : (
          <RoofThrowUpScene
            mode={mode}
            elapsedMs={elapsedMs}
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 10}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 1 — TABUNG VAKUM: CLOSE-UP KLEP -> ZOOM-OUT 0 ATM -> JATUH SEREMPAK  */
/* -------------------------------------------------------------------------- */
const VACUUM_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 300 }
const VACUUM_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: { x: 112, y: 20, w: 230, h: 150 } },
  { atMs: 1100, box: { x: 112, y: 20, w: 230, h: 150 }, easing: 'linear' },
  { atMs: 2400, box: VACUUM_WORLD, easing: 'easeInOutCubic' },
]

function VacuumChamberScene({
  mode,
  elapsedMs,
  progress,
  outcome,
  nudgeActive,
}: {
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const isTest = mode === 'test'
  // Intro: tekanan turun 1 atm -> 0 atm selama zoom-out (1.1s..2.3s)
  const pressureAtm = isTest
    ? 0
    : elapsedMs < 1100
      ? 1
      : clamp01(1 - (elapsedMs - 1100) / 1200)

  // Saat diuji, kedua benda jatuh bersamaan dengan percepatan gravitasi konstan (t^2)
  const fallFrac = isTest ? Math.pow(clamp01(progress / 0.85), 2) : 0

  // Follow-pan ringan saat jatuh di mode uji lalu kembali ke full view saat mendarat
  const camBox: CameraBox = isTest
    ? progress < 0.85
      ? lerpCameraBox(
          { x: 56, y: 0, w: 348, h: 227 },
          { x: 56, y: 73, w: 348, h: 227 },
          easeInOutCubic(progress / 0.85)
        )
      : lerpCameraBox(
          { x: 56, y: 73, w: 348, h: 227 },
          VACUUM_WORLD,
          easeOutCubic((progress - 0.85) / 0.15)
        )
    : evaluateCameraTimeline(VACUUM_INTRO_KEYS, elapsedMs)

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi tabung kaca vakum berisi bola besi 5 kg dan bulu ayam pada tekanan 0 atm"
    >
      <rect x="0" y="0" width="460" height="300" fill="#101218" />

      {/* Konvensi tanda vertikal rapi di sisi kiri */}
      <text x="18" y="26" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        Atas (+) ↑ · Bawah (−) ↓
      </text>
      <text x="18" y="40" fill="#fca5a5" fontSize="9" fontWeight="700">
        g = −10 m/s² (hampa udara)
      </text>

      <PropVacuumChamber
        cx={218}
        topY={46}
        chamberHeight={214}
        chamberWidth={154}
        pressureAtm={pressureAtm}
        isReleased={isTest}
        ballFallFraction={fallFrac}
        featherFallFraction={fallFrac}
      />

      {/* Anti-spoiler: hasil hanya tampil SETELAH diuji */}
      {isTest && progress > 0.88 ? (
        outcome === 'correct' ? (
          <g>
            <rect x="78" y="272" width="304" height="22" rx="6" fill="#0f2419" stroke="#4ade80" strokeWidth="1.2" />
            <text x="230" y="286.5" textAnchor="middle" fill="#86efac" fontSize="9.4" fontWeight="700">
              Menyentuh dasar BERSAMAAN! Tanpa udara, g sama untuk semua massa ✓
            </text>
          </g>
        ) : nudgeActive ? (
          <g>
            <rect x="64" y="272" width="332" height="22" rx="6" fill="#1b1812" stroke="#facc15" strokeWidth="1.1" />
            <text x="230" y="286.5" textAnchor="middle" fill="#fde047" fontSize="9.2" fontWeight="700">
              Amati jatuhnya di tabung 0 atm: tidak ada hambatan udara yang menahan bulu!
            </text>
          </g>
        ) : null
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 2 — TITIK PUNCAK BOLA BASKET: WIDE -> PEAK FREEZE ZOOM-IN            */
/* -------------------------------------------------------------------------- */
const PEAK_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 300 }
const PEAK_ZOOM: CameraBox = { x: 115, y: 16, w: 230, h: 150 }
const PEAK_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: PEAK_WORLD },
  { atMs: 900, box: PEAK_WORLD, easing: 'linear' },
  { atMs: 2250, box: PEAK_ZOOM, easing: 'easeInOutCubic' },
  { atMs: 2700, box: PEAK_ZOOM, easing: 'linear' },
]

function PeakFreezeScene({
  mode,
  elapsedMs,
  progress,
  outcome,
  nudgeActive,
}: {
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const isTest = mode === 'test'
  const groundY = 266
  const peakY = 82

  // Di intro: bola meluncur naik dengan perlambatan gravitasi (2f - f^2) lalu FREEZE tepat di puncak!
  const introUpFrac = clamp01(elapsedMs / 2150)
  const introHeightFrac = 2 * introUpFrac - introUpFrac * introUpFrac

  // Di mode uji (benar): bola jatuh kembali dari puncak ke tanah sambil kamera zoom-out
  const testFallFrac = isTest && outcome === 'correct' ? Math.pow(progress, 2) : 0
  const heightFrac = isTest && outcome === 'correct' ? 1 - testFallFrac : introHeightFrac
  const ballY = groundY - 14 - heightFrac * (groundY - 14 - peakY)
  const vNow = isTest && outcome === 'correct' ? -20 * progress : 20 * (1 - introUpFrac)
  const isFrozenAtPeak = !isTest && elapsedMs >= 2150

  const camBox: CameraBox = isTest
    ? outcome === 'correct'
      ? lerpCameraBox(PEAK_ZOOM, PEAK_WORLD, easeInOutCubic(progress))
      : PEAK_ZOOM
    : evaluateCameraTimeline(PEAK_INTRO_KEYS, elapsedMs)

  const vArrowPx = Math.abs(vNow) * 2.4

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi bola basket dilempar lurus ke atas dengan kamera zoom-in tepat di titik puncak"
    >
      <rect x="0" y="0" width="460" height="300" fill="#101218" />

      {/* Garis lapangan basket tipis di bawah */}
      <rect x="14" y={groundY} width="432" height="22" rx="3" fill="#1b1815" stroke="#473c32" strokeWidth="1.2" />
      <line x1="22" y1={groundY + 10} x2="438" y2={groundY + 10} stroke="#785a3d" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="8 6" />

      {/* Jejak lintasan vertikal putus-putus */}
      <line x1="230" y1={groundY - 14} x2="230" y2={peakY} stroke="#334155" strokeWidth="1.4" strokeDasharray="4 4" />
      <line x1="176" y1={peakY} x2="284" y2={peakY} stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />

      {/* Badge FREEZE DI PUNCAK (tanpa teks bocoran jawaban!) */}
      {isFrozenAtPeak || (isTest && outcome === 'wrong') ? (
        <g transform="translate(230, 36)">
          <rect x="-56" y="-10" width="112" height="19" rx="5" fill="#171b26" stroke="#60a5fa" strokeWidth="1.1" />
          <text x="0" y="2.8" textAnchor="middle" fill="#93c5fd" fontSize="8.6" fontWeight="700">
            ⏸ FREEZE DI PUNCAK
          </text>
        </g>
      ) : null}

      {/* Panah biru kecepatan v_y (menyusut hilang jadi 0 di puncak) */}
      {vArrowPx > 2 ? (
        <g>
          <line
            x1="210"
            y1={ballY}
            x2="210"
            y2={vNow >= 0 ? ballY - vArrowPx : ballY + vArrowPx}
            stroke="#38bdf8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <polygon
            points={
              vNow >= 0
                ? `210,${ballY - vArrowPx - 6} 206,${ballY - vArrowPx + 1} 214,${ballY - vArrowPx + 1}`
                : `210,${ballY + vArrowPx + 6} 206,${ballY + vArrowPx - 1} 214,${ballY + vArrowPx - 1}`
            }
            fill="#38bdf8"
          />
          <text x="202" y={ballY - 6} textAnchor="end" fill="#7dd3fc" fontSize="8.6" fontWeight="700">
            <SvgVar
              base="v"
              sub="y"
              after={` = ${vNow >= 0 ? `+${vNow.toFixed(0)}` : vNow.toFixed(0)} m/s`}
            />
          </text>
        </g>
      ) : (
        <g transform={`translate(186, ${ballY})`}>
          <rect x="-26" y="-9" width="52" height="17" rx="4" fill="#111827" stroke="#38bdf8" strokeOpacity="0.65" strokeWidth="1" />
          <text x="0" y="2.5" textAnchor="middle" fill="#7dd3fc" fontSize="8.4" fontWeight="700">
            <SvgVar base="v" sub="y" after=" = 0" />
          </text>
        </g>
      )}

      {/* Panah merah gravitasi g = -10 m/s² (SELALU menyala ke bawah!) */}
      <g>
        <line
          x1="252"
          y1={ballY - 10}
          x2="252"
          y2={ballY + 34}
          stroke="#f2726f"
          strokeWidth={nudgeActive ? '3.2' : '2.4'}
          strokeLinecap="round"
        />
        <polygon points={`252,${ballY + 41} 247.5,${ballY + 32} 256.5,${ballY + 32}`} fill="#f2726f" />
        <text x="260" y={ballY + 14} textAnchor="start" fill="#fca5a5" fontSize="8.8" fontWeight="700">
          a = −10 m/s²
        </text>
      </g>

      {/* Prop Bola Basket Tajam */}
      <PropBasketball x={230} y={ballY} r={12.5} spinDeg={heightFrac * 220} />

      {/* Nudge / Solved status (hanya sesudah murid menjawab!) */}
      {nudgeActive && outcome === 'wrong' ? (
        <g transform="translate(230, 148)">
          <rect x="-98" y="-10" width="196" height="19" rx="5" fill="#1b1812" stroke="#facc15" strokeWidth="1" />
          <text x="0" y="2.5" textAnchor="middle" fill="#fde047" fontSize="8.2" fontWeight="700">
            Cek panah merah: apakah gravitasi ikut hilang?
          </text>
        </g>
      ) : null}

      {isTest && outcome === 'correct' && progress > 0.85 ? (
        <g>
          <rect x="64" y="24" width="332" height="22" rx="6" fill="#0f2419" stroke="#4ade80" strokeWidth="1.2" />
          <text x="230" y="38.5" textAnchor="middle" fill="#86efac" fontSize="9.4" fontWeight="700">
            Di puncak <SvgVar base="v" sub="y" after=" = 0, tetapi a = −10 m/s" />
            <SvgSup exp="2" after=" tetap menarik bola turun ✓" />
          </text>
        </g>
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 3 — JATUH BEBAS ATAP 45 m: CLOSE-UP ATAP -> PAN TURUN -> ZOOM-OUT    */
/* -------------------------------------------------------------------------- */
const ROOF_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 300 }
const ROOF_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: { x: 100, y: 12, w: 230, h: 150 } },
  { atMs: 850, box: { x: 100, y: 12, w: 230, h: 150 }, easing: 'linear' },
  { atMs: 1850, box: { x: 100, y: 142, w: 230, h: 150 }, easing: 'easeInOutCubic' },
  { atMs: 2800, box: ROOF_WORLD, easing: 'easeInOutCubic' },
]

function RoofDropScene({
  mode,
  elapsedMs,
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  nudgeActive,
}: {
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const roofY = 58
  const groundY = 264
  const pxPerMeter = (groundY - roofY) / 45 // 4.58 px/m
  const dropX = 236

  const isTest = mode === 'test' && submittedNumber !== null
  const tTarget = isTest ? clamp(submittedNumber, 0.4, maxRange) : 0
  const tCur = isTest ? progress * tTarget : 0
  const showGhost =
    previewNumber !== null &&
    (!isTest || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const overflowVal =
    isTest && submittedNumber > maxRange
      ? submittedNumber
      : showGhost && previewNumber > maxRange
        ? previewNumber
        : null

  // Fisika jatuh bebas asli: jatuh 5 t² m (berhenti di tanah 45 m saat t >= 3 s)
  const fellMeters = Math.min(45, 5 * tCur * tCur)
  const heightAboveGround = Math.max(0, 45 - fellMeters)
  const ballY = roofY + fellMeters * pxPerMeter - (fellMeters >= 45 ? 7 : 0)

  const isTooShort = isTest && outcome === 'wrong' && submittedNumber < 3
  const isTooLong = isTest && outcome === 'wrong' && submittedNumber > 3

  // Kamera reaktif: jika < 3s zoom ke bola yang masih menggantung di udara di akhir simulasi!
  const hangZoomBox = focusCameraOnPoint(dropX, ballY, 240, 156, ROOF_WORLD)
  const camBox: CameraBox = isTest
    ? isTooShort && progress > 0.65
      ? lerpCameraBox(ROOF_WORLD, hangZoomBox, easeInOutCubic((progress - 0.65) / 0.35))
      : ROOF_WORLD
    : evaluateCameraTimeline(ROOF_INTRO_KEYS, elapsedMs)

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi batu jatuh bebas dari atap gedung 45 meter menuju tanah"
    >
      <rect x="0" y="0" width="460" height="300" fill="#101218" />

      <PropBuilding
        x={100}
        width={116}
        roofY={roofY}
        groundY={groundY}
        floors={5}
        rulerLabel="45 m"
        rulerColor="#60a5fa"
      />

      {/* Jalur jatuh vertikal putus-putus */}
      <line x1={dropX} y1={roofY} x2={dropX} y2={groundY} stroke="#334155" strokeWidth="1.4" strokeDasharray="4 4" />

      {/* Label data awal di tepi atap */}
      <text x={dropX + 16} y={roofY + 4} fill="#7dd3fc" fontSize="9.2" fontWeight="700">
        <SvgVar base="v" sub="0y" after=" = 0 (dilepas)" />
      </text>

      {/* Visual Nudge: titik strobe tiap detik (5 m, 15 m, 25 m) + Δy = -45 m */}
      {nudgeActive && outcome === 'wrong' ? (
        <g>
          {[
            { yM: 5, label: 't = 1 s · turun 5 m' },
            { yM: 20, label: 't = 2 s · turun +15 m (20 m)' },
            { yM: 45, label: 'Δy = −45 m (tanah)' },
          ].map((st) => (
            <g key={`str-${st.yM}`}>
              <circle cx={dropX} cy={roofY + st.yM * pxPerMeter} r="3.4" fill="#facc15" />
              <text
                x={dropX + 14}
                y={roofY + st.yM * pxPerMeter + 3}
                fill="#fde047"
                fontSize="8.6"
                fontWeight="700"
              >
                {st.label}
              </text>
            </g>
          ))}
        </g>
      ) : null}

      {/* Batu jatuh */}
      {showGhost && previewNumber <= maxRange && camBox.w > 340 ? (
        <g data-live-preview="true">
          <rect x="314" y="46" width="132" height="19" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.95" />
          <text x="380" y="58.5" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontWeight="700">
            Pratinjau uji: t = {previewNumber} s
          </text>
        </g>
      ) : null}
      {overflowVal !== null && camBox.w > 340 ? (
        <g data-overflow-indicator="right">
          <rect x="228" y="46" width="218" height="19" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="337" y="58.5" textAnchor="middle" fill="#fca5a5" fontSize="7.8" fontWeight="700">
            {overflowVal} s ⟶ (di luar batas arena {maxRange} s)
          </text>
        </g>
      ) : null}
      <g transform={`translate(${dropX}, ${ballY})`}>
        <circle cx="0" cy="0" r="8" fill="#64748b" stroke="#e2e8f0" strokeWidth="1.3" />
        <circle cx="-2.5" cy="-2.5" r="2.2" fill="#cbd5e1" opacity="0.6" />
      </g>

      {/* HUD Stopwatch & status reaktif */}
      {isTest ? (
        <g>
          <rect x="330" y="14" width="114" height="24" rx="6" fill="#0d1118" stroke="#334155" strokeWidth="1" />
          <text x="387" y="29.5" textAnchor="middle" fill="#f4f3ef" fontSize="10" fontWeight="700">
            t = {tCur.toFixed(1)} s
          </text>

          {progress > 0.92 && outcome === 'correct' ? (
            <g>
              <rect x="116" y="14" width="204" height="24" rx="6" fill="#0f2419" stroke="#4ade80" strokeWidth="1.2" />
              <text x="218" y="29.5" textAnchor="middle" fill="#86efac" fontSize="9.6" fontWeight="700">
                Tepat menyentuh tanah di t = 3 s ✓
              </text>
            </g>
          ) : null}

          {progress > 0.92 && isTooShort ? (
            <g transform={`translate(${dropX + 14}, ${ballY - 16})`}>
              <rect x="-4" y="-11" width="144" height="20" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1.1" />
              <text x="68" y="2" textAnchor="middle" fill="#fca5a5" fontSize="8.4" fontWeight="700">
                Masih menggantung {heightAboveGround.toFixed(0)} m!
              </text>
            </g>
          ) : null}

          {progress > 0.92 && isTooLong ? (
            <g>
              <rect x="64" y="14" width="256" height="24" rx="6" fill="#261417" stroke="#f2726f" strokeWidth="1.2" />
              <text x="192" y="29.5" textAnchor="middle" fill="#fca5a5" fontSize="9" fontWeight="700">
                Batu sudah menghantam tanah duluan sebelum {submittedNumber} s!
              </text>
            </g>
          ) : null}
        </g>
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 4 — SUMUR TUA: CLOSE-UP MULUT -> TRACKING PAN LORONG -> ZOOM-OUT     */
/* -------------------------------------------------------------------------- */
const WELL_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 320 }

function DeepWellScene({
  mode,
  elapsedMs,
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  nudgeActive,
}: {
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const rimY = 66
  const bottomY = 306
  const wellCx = 196

  const isTest = mode === 'test' && submittedNumber !== null
  // Skala dinamis di mode uji agar input 40 m maupun 160 m keduanya terlihat jelas!
  const maxDepthMeters = isTest ? Math.max(100, Math.min(maxRange, submittedNumber + 20)) : maxRange
  const depthToY = (m: number) => rimY + (clamp(m, 0, maxDepthMeters) / maxDepthMeters) * (bottomY - rimY - 22)
  const showGhost =
    previewNumber !== null &&
    (!isTest || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const overflowVal =
    isTest && submittedNumber > maxRange
      ? submittedNumber
      : showGhost && previewNumber > maxRange
        ? previewNumber
        : null

  const trueWaterY = depthToY(80)
  const displayWaterY = isTest ? depthToY(submittedNumber) : trueWaterY

  // Intro timeline (0..3200 ms):
  // 0..600 ms: close-up mulut sumur
  // 600..2150 ms: kerikil jatuh (t = 0..4 s) + kamera tracking pan turun mengikuti kerikil!
  // 2150..3200 ms: riak air di dasar + zoom-out penuh menampilkan seluruh sumur!
  const introDropFrac = clamp01((elapsedMs - 550) / 1550)
  const introPebbleDepthM = 80 * introDropFrac * introDropFrac
  const introPebbleY = depthToY(introPebbleDepthM)
  const introRipple = elapsedMs > 2100 ? clamp01((elapsedMs - 2100) / 850) : 0

  const testDropFrac = clamp01(progress / 0.78)
  const testPebbleDepthM = 80 * testDropFrac * testDropFrac // 4 s jatuh asli = 80 m
  const testPebbleY = depthToY(testPebbleDepthM)
  const testRipple =
    isTest && outcome === 'correct' && progress > 0.78
      ? clamp01((progress - 0.78) / 0.22)
      : 0

  const pebbleY = isTest ? testPebbleY : introPebbleY
  const rippleProgress = isTest ? testRipple : introRipple

  // Kamera intro: Close-Up -> Tracking Pan ikut kerikil -> Zoom-Out penuh
  let camBox: CameraBox = WELL_WORLD
  if (!isTest) {
    if (elapsedMs < 550) {
      camBox = { x: 82, y: 10, w: 230, h: 160 }
    } else if (elapsedMs < 2200) {
      camBox = focusCameraOnPoint(wellCx, introPebbleY, 230, 160, WELL_WORLD)
    } else {
      const fromBox = focusCameraOnPoint(wellCx, trueWaterY, 230, 160, WELL_WORLD)
      camBox = lerpCameraBox(fromBox, WELL_WORLD, easeInOutCubic((elapsedMs - 2200) / 950))
    }
  }

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Penampang vertikal sumur batu bata gelap dengan kerikil jatuh selama 4 detik sampai menyentuh permukaan air"
    >
      <rect x="0" y="0" width="460" height="320" fill="#101218" />

      <PropWellScene
        cx={wellCx}
        rimY={rimY}
        bottomY={bottomY}
        shaftWidth={86}
        waterY={displayWaterY}
        rippleProgress={rippleProgress}
        waterAccent={outcome === 'correct' ? '#4ade80' : '#38bdf8'}
      />

      {/* Garis ukur kedalaman di kanan sumur (tampil saat kamera melebar agar tidak terpotong saat tracking pan) */}
      {camBox.w > 340 ? (
        <g>
          <line x1="286" y1={rimY} x2="286" y2={displayWaterY} stroke="#60a5fa" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="280" y1={rimY} x2="292" y2={rimY} stroke="#60a5fa" strokeWidth="1.4" />
          <line x1="280" y1={displayWaterY} x2="292" y2={displayWaterY} stroke="#60a5fa" strokeWidth="1.4" />
          <text x="298" y={(rimY + displayWaterY) / 2 - 4} fill="#93c5fd" fontSize="9.8" fontWeight="700">
            {outcome === 'correct' ? 'Kedalaman = 80 m ✓' : isTest ? `Targetmu: ${submittedNumber} m` : 'Kedalaman = ? m'}
          </text>
          <text x="298" y={(rimY + displayWaterY) / 2 + 10} fill="#9ea2b0" fontSize="8.8" fontWeight="600">
            t jatuh = 4,0 s · <SvgVar base="v" sub="0y" after=" = 0" />
          </text>
        </g>
      ) : null}

      {/* Kerikil jatuh di tengah lorong sumur */}
      {showGhost && previewNumber <= maxRange && camBox.w > 340 ? (
        <g data-live-preview="true" opacity="0.88">
          <line
            x1={wellCx - 42}
            y1={depthToY(previewNumber)}
            x2={wellCx + 42}
            y2={depthToY(previewNumber)}
            stroke="#7dd3fc"
            strokeWidth="1.6"
            strokeDasharray="4 2.5"
          />
          <text x={wellCx + 48} y={depthToY(previewNumber) + 3} fill="#7dd3fc" fontSize="8" fontWeight="700">
            Target: {previewNumber} m
          </text>
        </g>
      ) : null}
      {overflowVal !== null && camBox.w > 340 ? (
        <g data-overflow-indicator="bottom">
          <rect x="234" y="294" width="214" height="19" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="341" y="306.5" textAnchor="middle" fill="#fca5a5" fontSize="7.7" fontWeight="700">
            ↓ {overflowVal} m (di luar batas sumur {maxRange} m)
          </text>
        </g>
      ) : null}
      <circle cx={wellCx} cy={pebbleY} r="5.5" fill="#e2e8f0" stroke="#60a5fa" strokeWidth="1.3" />

      {/* Visual Nudge di dinding kanan sumur */}
      {nudgeActive && outcome === 'wrong' ? (
        <g transform="translate(292, 232)">
          <rect x="0" y="0" width="154" height="58" rx="6" fill="#1b1812" stroke="#facc15" strokeWidth="1.1" />
          <text x="77" y="16" textAnchor="middle" fill="#fde047" fontSize="8.6" fontWeight="700">
            Data Jatuh Bebas:
          </text>
          <text x="77" y="30" textAnchor="middle" fill="#fef3c7" fontSize="8.4">
            <SvgVar base="v" sub="0y" after=" = 0 · t = 4 s · g = 10 m/s" />
            <SvgSup exp="2" />
          </text>
          <text x="77" y="45" textAnchor="middle" fill="#fde047" fontSize="8.6" fontWeight="700">
            Δy = −<SvgHalf after=" g t" />
            <SvgSup exp="2" />
          </text>
        </g>
      ) : null}

      {/* Pesan reaktif di puncak sumur saat uji */}
      {isTest && progress > 0.8 ? (
        outcome === 'correct' ? (
          <g>
            <rect x="108" y="10" width="268" height="22" rx="6" fill="#0f2419" stroke="#4ade80" strokeWidth="1.2" />
            <text x="242" y="24.5" textAnchor="middle" fill="#86efac" fontSize="9.4" fontWeight="700">
              BYUR! Kerikil tepat menyentuh air di kedalaman 80 m ✓
            </text>
          </g>
        ) : (
          <g>
            <rect x="64" y="10" width="356" height="22" rx="6" fill="#261417" stroke="#f2726f" strokeWidth="1.2" />
            <text x="242" y="24.5" textAnchor="middle" fill="#fca5a5" fontSize="9" fontWeight="700">
              {submittedNumber < 80
                ? `Dalam 4 s kerikil jatuh menembus jauh melewati garis ${submittedNumber} m!`
                : `Dalam 4 s kerikil baru berhenti jauh di atas garis ${submittedNumber} m!`}
            </text>
          </g>
        )
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 5 — LEMPAR KE BAWAH BALKON 40 m: CLOSE-UP -> ZOOM-OUT -> IMPACT      */
/* -------------------------------------------------------------------------- */
const BALCONY_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 300 }
const BALCONY_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: { x: 118, y: 14, w: 230, h: 150 } },
  { atMs: 1100, box: { x: 118, y: 14, w: 230, h: 150 }, easing: 'linear' },
  { atMs: 2450, box: BALCONY_WORLD, easing: 'easeInOutCubic' },
]

function BalconyDownScene({
  mode,
  elapsedMs,
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  nudgeActive,
}: {
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const roofY = 66
  const groundY = 264
  const pxPerMeter = (groundY - roofY) / 40
  const dropX = 248

  const isTest = mode === 'test' && submittedNumber !== null
  const showGhost =
    previewNumber !== null &&
    (!isTest || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const overflowVal =
    isTest && submittedNumber > maxRange
      ? submittedNumber
      : showGhost && previewNumber > maxRange
        ? previewNumber
        : null
  // Fisika nyata: v0 = 10 m/s ke bawah, g = 10 m/s², 40 m ditempuh dalam t = 2.0 s (v_akhir = 30 m/s)
  const fallT = isTest ? clamp01(progress / 0.8) * 2.0 : 0
  const fellM = Math.min(40, 10 * fallT + 5 * fallT * fallT)
  const ballY = roofY + fellM * pxPerMeter - (fellM >= 40 ? 11 : 0)
  const liveSpeed = 10 + 10 * fallT

  // Impact Focus kamera saat bola menghantam tanah di mode uji
  const impactBox: CameraBox = { x: 128, y: 138, w: 244, h: 159 }
  const camBox: CameraBox = isTest
    ? progress > 0.6
      ? lerpCameraBox(BALCONY_WORLD, impactBox, easeInOutCubic((progress - 0.6) / 0.4))
      : BALCONY_WORLD
    : evaluateCameraTimeline(BALCONY_INTRO_KEYS, elapsedMs)

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi bola basket dilempar lurus ke bawah dari balkon 40 meter dengan kecepatan awal 10 meter per sekon"
    >
      <rect x="0" y="0" width="460" height="300" fill="#101218" />

      <PropBuilding
        x={96}
        width={112}
        roofY={roofY}
        groundY={groundY}
        floors={5}
        showBalcony
        rulerLabel="40 m"
        rulerColor="#60a5fa"
      />

      <line x1={dropX} y1={roofY} x2={dropX} y2={groundY} stroke="#334155" strokeWidth="1.4" strokeDasharray="4 4" />

      {/* Panah kecepatan awal ke bawah v0y = -10 m/s */}
      <g>
        <line x1={dropX} y1={roofY + 12} x2={dropX} y2={roofY + 42} stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points={`${dropX},${roofY + 49} ${dropX - 4.5},${roofY + 40} ${dropX + 4.5},${roofY + 40}`} fill="#38bdf8" />
        <text x={dropX + 14} y={roofY + 26} fill="#7dd3fc" fontSize="9.2" fontWeight="700">
          <SvgVar base="v" sub="0y" after=" = −10 m/s ↓" />
        </text>
      </g>

      {/* Prop Bola Basket */}
      {showGhost && previewNumber <= maxRange && camBox.w > 340 ? (
        <g data-live-preview="true">
          <rect x="304" y="16" width="142" height="20" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.95" />
          <text x="375" y="29" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontWeight="700">
            Prediksi laju: {previewNumber} m/s
          </text>
        </g>
      ) : null}
      {overflowVal !== null && camBox.w > 340 ? (
        <g data-overflow-indicator="right">
          <rect x="220" y="16" width="228" height="20" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="334" y="29" textAnchor="middle" fill="#fca5a5" fontSize="7.7" fontWeight="700">
            {overflowVal} m/s ⟶ (di luar rentang {maxRange} m/s)
          </text>
        </g>
      ) : null}
      <PropBasketball x={dropX} y={ballY} r={11.5} spinDeg={fellM * 10} />

      {/* Visual Nudge tanpa stopwatch t */}
      {nudgeActive && outcome === 'wrong' ? (
        <g transform="translate(274, 108)">
          <rect x="0" y="0" width="174" height="50" rx="6" fill="#1b1812" stroke="#facc15" strokeWidth="1.1" />
          <text x="87" y="16" textAnchor="middle" fill="#fde047" fontSize="8.4" fontWeight="700">
            Tanpa stopwatch t!
          </text>
          <text x="87" y="30" textAnchor="middle" fill="#fef3c7" fontSize="8.2">
            <SvgVar base="v" sub="y" sup="2" after=" = " />
            <SvgVar base="v" sub="0y" sup="2" after=" − 2gΔy" />
          </text>
          <text x="87" y="43" textAnchor="middle" fill="#fde047" fontSize="8.2" fontWeight="700">
            <SvgVar base="v" sub="0y" after=" = −10 · Δy = −40 m" />
          </text>
        </g>
      ) : null}

      {/* Impact HUD di dasar tanah */}
      {isTest && progress > 0.78 ? (
        outcome === 'correct' ? (
          <g transform={`translate(${dropX + 18}, ${groundY - 24})`}>
            <rect x="0" y="-12" width="160" height="24" rx="6" fill="#0f2419" stroke="#4ade80" strokeWidth="1.2" />
            <text x="80" y="3.5" textAnchor="middle" fill="#86efac" fontSize="9.2" fontWeight="700">
              Laju hantam = 30 m/s ✓
            </text>
          </g>
        ) : (
          <g transform={`translate(${dropX + 14}, ${groundY - 24})`}>
            <rect x="0" y="-12" width="166" height="24" rx="6" fill="#261417" stroke="#f2726f" strokeWidth="1.2" />
            <text x="83" y="3.5" textAnchor="middle" fill="#fca5a5" fontSize="8.6" fontWeight="700">
              Prediksimu {submittedNumber} m/s belum tepat!
            </text>
          </g>
        )
      ) : isTest ? (
        <g transform="translate(332, 16)">
          <rect x="0" y="0" width="112" height="24" rx="6" fill="#0d1118" stroke="#334155" strokeWidth="1" />
          <text x="56" y="15.5" textAnchor="middle" fill="#7dd3fc" fontSize="9.4" fontWeight="700">
            Laju: {outcome === 'correct' ? `${liveSpeed.toFixed(0)} m/s` : 'Melesat...'}
          </text>
        </g>
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 6 — BOSS: LEMPAR KE ATAS ATAP 25 m -> PUNCAK 45 m -> TANAH 0 m       */
/* -------------------------------------------------------------------------- */
const THROW_WORLD: CameraBox = { x: 0, y: 0, w: 460, h: 310 }
const THROW_INTRO_KEYS: CameraKeyframe[] = [
  { atMs: 0, box: { x: 108, y: 90, w: 230, h: 155 } },
  { atMs: 950, box: { x: 108, y: 90, w: 230, h: 155 }, easing: 'linear' },
  { atMs: 1850, box: { x: 108, y: 18, w: 230, h: 155 }, easing: 'easeInOutCubic' },
  { atMs: 2950, box: THROW_WORLD, easing: 'easeInOutCubic' },
]

function RoofThrowUpScene({
  mode,
  elapsedMs,
  progress,
  submittedNumber,
  previewNumber,
  maxRange,
  outcome,
  nudgeActive,
}: {
  mode: 'intro' | 'test'
  elapsedMs: number
  progress: number
  submittedNumber: number | null
  previewNumber: number | null
  maxRange: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  // Skala vertikal 0..50 m -> groundY = 276 (0 m), roofY = 166 (25 m), peakY = 78 (45 m)
  const groundY = 276
  const pxPerMeter = 4.4
  const heightToY = (h: number) => groundY - h * pxPerMeter
  const roofY = heightToY(25) // 166
  const peakY = heightToY(45) // 78
  const launchX = 232

  const isTest = mode === 'test' && submittedNumber !== null
  const tTarget = isTest ? clamp(submittedNumber, 0.5, maxRange) : 0
  const tCur = isTest ? progress * tTarget : 0
  const showGhost =
    previewNumber !== null &&
    (!isTest || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const overflowVal =
    isTest && submittedNumber > maxRange
      ? submittedNumber
      : showGhost && previewNumber > maxRange
        ? previewNumber
        : null

  // Fisika nyata: y(t) = 25 + 20t - 5t², menyentuh tanah (0 m) tepat di t = 5 s
  const rawHeightM = 25 + 20 * tCur - 5 * tCur * tCur
  const clampedHeightM = Math.max(0, rawHeightM)
  // Geser sedikit ke kanan saat turun agar lintasan naik & turun tidak tumpang tindih
  const ballX = isTest ? launchX + (tCur <= 2 ? tCur * 6 : 12 + (tCur - 2) * 8) : launchX
  const ballY = heightToY(clampedHeightM) - (clampedHeightM <= 0.1 ? 10 : 0)

  const isUnderFive = isTest && outcome === 'wrong' && submittedNumber < 5
  const isOverFive = isTest && outcome === 'wrong' && submittedNumber > 5

  // Kamera reaktif: jika input < 5 (mis. 2 s di puncak atau 4 s sejajar atap!), zoom fokus ke bola + area nudge!
  const focusBox = focusCameraOnPoint(ballX + 36, Math.min(208, ballY + 20), 296, 200, THROW_WORLD)
  const camBox: CameraBox = isTest
    ? isUnderFive && progress > 0.7
      ? lerpCameraBox(THROW_WORLD, focusBox, easeInOutCubic((progress - 0.7) / 0.3))
      : THROW_WORLD
    : evaluateCameraTimeline(THROW_INTRO_KEYS, elapsedMs)

  // Kurva jejak lintasan naik-turun
  const trailPoints = isTest
    ? Array.from({ length: 30 })
        .map((_, idx) => {
          const ti = (idx / 29) * Math.min(tCur, 5)
          const hi = Math.max(0, 25 + 20 * ti - 5 * ti * ti)
          const xi = launchX + (ti <= 2 ? ti * 6 : 12 + (ti - 2) * 8)
          return `${xi.toFixed(1)},${heightToY(hi).toFixed(1)}`
        })
        .join(' ')
    : ''

  return (
    <svg
      viewBox={formatViewBox(camBox)}
      className="mx-auto block h-auto w-full max-w-[660px] rounded-xl border border-[#1d2230]"
      role="img"
      aria-label="Simulasi bola dilempar ke atas 20 meter per sekon dari atap gedung 25 meter hingga mencapai puncak dan jatuh ke tanah"
    >
      <rect x="0" y="0" width="460" height="310" fill="#101218" />

      {/* Garis referensi ketinggian langit puncak (45 m) & atap (25 m) */}
      <line x1="208" y1={peakY} x2="368" y2={peakY} stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
      <text x="372" y={peakY + 3} fill="#9ea2b0" fontSize="8.6" fontWeight="600">
        Puncak (45 m)
      </text>
      <line x1="208" y1={roofY} x2="368" y2={roofY} stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
      <text x="372" y={roofY + 3} fill="#93c5fd" fontSize="8.6" fontWeight="600">
        Tepi Atap (25 m)
      </text>

      <PropBuilding
        x={92}
        width={116}
        roofY={roofY}
        groundY={groundY}
        floors={3}
        rulerLabel="25 m"
        rulerColor="#60a5fa"
      />

      {/* Panah kecepatan awal ke atas v0y = +20 m/s */}
      {!isTest ? (
        <g>
          <line x1={launchX} y1={roofY - 16} x2={launchX} y2={roofY - 54} stroke="#4ade80" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points={`${launchX},${roofY - 61} ${launchX - 4.5},${roofY - 52} ${launchX + 4.5},${roofY - 52}`} fill="#4ade80" />
          <text x={launchX + 14} y={roofY - 34} fill="#86efac" fontSize="9.2" fontWeight="700">
            <SvgVar base="v" sub="0y" after=" = +20 m/s ↑" />
          </text>
        </g>
      ) : null}

      {/* Jejak lintasan naik-turun saat diuji */}
      {trailPoints ? (
        <polyline
          points={trailPoints}
          fill="none"
          stroke="#fb923c"
          strokeOpacity="0.65"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
      ) : null}

      {/* Visual Nudge: Panah perpindahan bersih vertikal Δy = -25 m */}
      {nudgeActive && outcome === 'wrong' ? (
        <g>
          <line x1="318" y1={roofY} x2="318" y2={groundY - 8} stroke="#facc15" strokeWidth="2.4" />
          <polygon points={`318,${groundY - 1} 313.5,${groundY - 10} 322.5,${groundY - 10}`} fill="#facc15" />
          <rect x="328" y={(roofY + groundY) / 2 - 20} width="122" height="40" rx="6" fill="#1b1812" stroke="#facc15" strokeWidth="1" />
          <text x="389" y={(roofY + groundY) / 2 - 5} textAnchor="middle" fill="#fde047" fontSize="8.6" fontWeight="700">
            Δy = 0 − 25 = −25 m
          </text>
          <text x="389" y={(roofY + groundY) / 2 + 10} textAnchor="middle" fill="#fef3c7" fontSize="8">
            Δy = <SvgVar base="v" sub="0y" after="·t − " />
            <SvgHalf after="gt" />
            <SvgSup exp="2" />
          </text>
        </g>
      ) : null}

      {/* Prop Bola Basket */}
      {showGhost && previewNumber <= maxRange && camBox.w > 340 ? (
        <g data-live-preview="true">
          <rect x="308" y="42" width="136" height="19" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.95" />
          <text x="376" y="54.5" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontWeight="700">
            Pratinjau uji: t = {previewNumber} s
          </text>
        </g>
      ) : null}
      {overflowVal !== null && camBox.w > 340 ? (
        <g data-overflow-indicator="right">
          <rect x="228" y="42" width="218" height="19" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="337" y="54.5" textAnchor="middle" fill="#fca5a5" fontSize="7.8" fontWeight="700">
            {overflowVal} s ⟶ (di luar batas arena {maxRange} s)
          </text>
        </g>
      ) : null}
      <PropBasketball x={ballX} y={ballY} r={10.5} spinDeg={tCur * 140} />

      {/* HUD Stopwatch & status reaktif */}
      {isTest ? (
        <g>
          <rect x="334" y="12" width="110" height="24" rx="6" fill="#0d1118" stroke="#334155" strokeWidth="1" />
          <text x="389" y="27.5" textAnchor="middle" fill="#f4f3ef" fontSize="9.8" fontWeight="700">
            t = {tCur.toFixed(1)} s
          </text>

          {progress > 0.92 && outcome === 'correct' ? (
            <g>
              <rect x="78" y="12" width="244" height="24" rx="6" fill="#0f2419" stroke="#4ade80" strokeWidth="1.2" />
              <text x="200" y="27.5" textAnchor="middle" fill="#86efac" fontSize="9.4" fontWeight="700">
                Bola tepat menghantam tanah di t = 5 s ✓
              </text>
            </g>
          ) : null}

          {progress > 0.92 && isUnderFive ? (
            <g transform={`translate(${clamp(ballX, 110, 320)}, ${Math.max(44, ballY - 22)})`}>
              <rect x="-88" y="-11" width="176" height="20" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1.1" />
              <text x="0" y="2.2" textAnchor="middle" fill="#fca5a5" fontSize="8.3" fontWeight="700">
                {Math.abs(submittedNumber - 2) < 0.1
                  ? 'Baru sampai puncak (45 m)!'
                  : Math.abs(submittedNumber - 4) < 0.1
                    ? 'Baru sejajar atap (25 m), belum tanah!'
                    : `Masih di ketinggian ${clampedHeightM.toFixed(0)} m!`}
              </text>
            </g>
          ) : null}

          {progress > 0.92 && isOverFive ? (
            <g>
              <rect x="44" y="12" width="278" height="24" rx="6" fill="#261417" stroke="#f2726f" strokeWidth="1.2" />
              <text x="183" y="27.5" textAnchor="middle" fill="#fca5a5" fontSize="9" fontWeight="700">
                Bola sudah menghantam tanah duluan sebelum {submittedNumber} s!
              </text>
            </g>
          ) : null}
        </g>
      ) : null}
    </svg>
  )
}
