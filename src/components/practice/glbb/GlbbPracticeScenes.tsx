import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import type { PracticeSceneId, PracticeVisualRange } from '../../../types/domain'
import { SvgHalf, SvgSup, SvgVar } from '../../ui/SvgMathLabel'
import {
  PropBarrierCone,
  PropCar,
  PropPoliceMoto,
  PropRoadScene,
  PropTrafficLight,
} from '../../ui/props'

export interface GlbbPracticeSceneProps {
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

function getGlbbDurationMs(sceneId: PracticeSceneId): number {
  switch (sceneId) {
    case 'glbb-p1-traffic-jump':
      return 3400
    case 'glbb-p2-negative-accel':
      return 3000
    case 'glbb-p3-trapezoid-area':
      return 3200
    case 'glbb-p4-emergency-brake':
      return 3000
    case 'glbb-p5-police-chase':
      return 3300
    case 'glbb-p6-reaction-brake':
      return 3400
    default:
      return 3200
  }
}

function getGlbbHeaderTitle(sceneId: PracticeSceneId): string {
  switch (sceneId) {
    case 'glbb-p1-traffic-jump':
      return 'SIMULASI 2-PANEL · LAMPU HIJAU + GRAFIK v-t & a-t'
    case 'glbb-p2-negative-accel':
      return 'SIMULASI JALAN RAYA · VEKTOR KECEPATAN & PERCEPATAN NEGATIF'
    case 'glbb-p3-trapezoid-area':
      return 'SIMULASI 2-PANEL · MOBIL GLBB + LUAS TRAPESIUM v-t'
    case 'glbb-p4-emergency-brake':
      return 'SIMULASI PENGEREMAN DARURAT · TANPA STOPWATCH'
    case 'glbb-p5-police-chase':
      return 'SIMULASI 2-PANEL · MOTOR POLISI (GLBB) VS PELANGGAR (GLB)'
    case 'glbb-p6-reaction-brake':
      return 'SIMULASI 2-FASE · WAKTU REAKSI (GLB) + PENGEREMAN (GLBB)'
    default:
      return 'SIMULASI GLBB'
  }
}

export function GlbbPracticeScene({
  sceneId,
  simRunKey,
  submittedNumber = null,
  previewNumber = null,
  visualRange,
  outcome,
  nudgeActive,
}: GlbbPracticeSceneProps) {
  const durationMs = getGlbbDurationMs(sceneId)
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [playNonce, setPlayNonce] = useState(0)
  const progressRef = useRef(0)
  const snappedRef = useRef(false)
  const prevRunKeyRef = useRef(simRunKey)
  const prevSceneIdRef = useRef(sceneId)

  // Reset animasi setiap ganti soal atau saat murid menekan "Uji Jawaban"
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
            {getGlbbHeaderTitle(sceneId)}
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
        {sceneId === 'glbb-p1-traffic-jump' ? (
          <TrafficJumpSceneSvg progress={progress} outcome={outcome} nudgeActive={nudgeActive} />
        ) : sceneId === 'glbb-p2-negative-accel' ? (
          <NegativeAccelSceneSvg progress={progress} outcome={outcome} nudgeActive={nudgeActive} />
        ) : sceneId === 'glbb-p3-trapezoid-area' ? (
          <TrapezoidAreaSceneSvg
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 80}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'glbb-p4-emergency-brake' ? (
          <EmergencyBrakeSceneSvg
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 100}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : sceneId === 'glbb-p5-police-chase' ? (
          <PoliceChaseSceneSvg
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 12}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        ) : (
          <ReactionBrakeSceneSvg
            progress={progress}
            submittedNumber={submittedNumber}
            previewNumber={previewNumber}
            maxRange={visualRange?.max ?? 100}
            outcome={outcome}
            nudgeActive={nudgeActive}
          />
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 1 — INTUISI VISUAL: LAMPU HIJAU + LONCATAN +3 m/s TIAP DETIK         */
/* -------------------------------------------------------------------------- */
function TrafficJumpSceneSvg({
  progress,
  outcome,
  nudgeActive,
}: {
  progress: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const activeLight: 'red' | 'yellow' | 'green' = progress < 0.08 ? 'yellow' : 'green'
  const motionFrac = clamp((progress - 0.08) / 0.92, 0, 1)
  const t = motionFrac * 3 // 0..3 s
  const v = 3 + 3 * t // 3 → 6 → 9 → 12 m/s
  const xM = 3 * t + 1.5 * t * t // 0 → 22.5 m

  const roadX = (m: number) => 78 + (m / 24) * 324

  // Grafik kiri: v-t (x: 46..210, y: 248..162)
  const vtX = (sec: number) => 46 + (sec / 3) * 154
  const vtY = (vel: number) => 248 - (vel / 14) * 82

  // Grafik kanan: a-t (x: 274..424, y: 248..162)
  const atX = (sec: number) => 274 + (sec / 3) * 144
  const atY = (acc: number) => 248 - (acc / 5) * 82

  const checkpoints = [
    { s: 0, v: 3, x: 0 },
    { s: 1, v: 6, x: 4.5 },
    { s: 2, v: 9, x: 12 },
    { s: 3, v: 12, x: 22.5 },
  ]

  return (
    <svg
      viewBox="0 0 460 286"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi lampu lalu lintas hijau dengan mobil bertambah kecepatan 3 meter per sekon setiap detik serta grafik v-t miring naik dan a-t mendatar"
    >
      <text x="72" y="16" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 1 · LAMPU HIJAU &amp; SPIDOMETER TIAP DETIK
      </text>
      <text x="444" y="16" textAnchor="end" fill="#4ade80" fontSize="9.6" fontWeight="700">
        t = {t.toFixed(1)} s · v = {v.toFixed(1)} m/s
      </text>

      <PropRoadScene
        width={460}
        roadY={74}
        roadHeight={34}
        ticks={[
          { x: roadX(0), label: '0 s' },
          { x: roadX(4.5), label: '1 s' },
          { x: roadX(12), label: '2 s' },
          { x: roadX(22.5), label: '3 s' },
        ]}
      />

      {/* Lampu lalu lintas + spidometer digital */}
      <PropTrafficLight
        x={36}
        y={75}
        activeLight={activeLight}
        scale={0.78}
        speedBadge={`${Math.round(v)} m/s`}
      />

      {/* Pill pembacaan spidometer tiap detik */}
      {checkpoints.map((cp) => {
        if (t + 0.05 < cp.s) return null
        return (
          <g key={`cp1-${cp.s}`} transform={`translate(${roadX(cp.x)}, 46)`}>
            <rect
              x="-22"
              y="-9"
              width="44"
              height="16"
              rx="4"
              fill="#111827"
              stroke={cp.s === 3 ? '#4ade80' : '#38bdf8'}
              strokeOpacity="0.65"
              strokeWidth="0.9"
            />
            <text
              x="0"
              y="2.2"
              textAnchor="middle"
              fill={cp.s === 3 ? '#86efac' : '#7dd3fc'}
              fontSize="8.6"
              fontWeight="700"
            >
              {cp.v} m/s
            </text>
          </g>
        )
      })}

      <PropCar
        x={roadX(xM)}
        y={101}
        color="#38bdf8"
        variant="sedan"
        scale={0.88}
      />

      <line x1="14" y1="130" x2="446" y2="130" stroke="#222633" strokeWidth="1" strokeDasharray="4 4" />

      {/* PANEL BAWAH KIRI: Grafik v-t (Miring Naik) */}
      <text x="20" y="144" fill="#38bdf8" fontSize="9.2" fontWeight="700">
        GRAFIK v-t (KECEPATAN NAIK TERATUR)
      </text>
      {[3, 6, 9, 12].map((vv) => (
        <g key={`p1v-${vv}`}>
          <line x1="46" y1={vtY(vv)} x2="206" y2={vtY(vv)} stroke="#1d2230" strokeWidth="1" />
          <text x="40" y={vtY(vv) + 3} textAnchor="end" fill="#7b8090" fontSize="8.5">
            {vv}
          </text>
        </g>
      ))}
      {[0, 1, 2, 3].map((sec) => (
        <text key={`p1vt-${sec}`} x={vtX(sec)} y="262" textAnchor="middle" fill="#9ea2b0" fontSize="8.5">
          {sec}
        </text>
      ))}
      <line x1="46" y1="248" x2="214" y2="248" stroke="#64748b" strokeWidth="1.3" />
      <line x1="46" y1="248" x2="46" y2="158" stroke="#64748b" strokeWidth="1.3" />
      <text x="218" y="251" fill="#9ea2b0" fontSize="8.5" fontWeight="600">
        t
      </text>
      <text x="34" y="160" textAnchor="end" fill="#38bdf8" fontSize="8.5" fontWeight="700">
        v
      </text>

      {/* Garis miring v-t */}
      <line
        x1={vtX(0)}
        y1={vtY(3)}
        x2={vtX(t)}
        y2={vtY(v)}
        stroke="#38bdf8"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx={vtX(t)} cy={vtY(v)} r="3.8" fill="#38bdf8" />

      {/* Tangga kenaikan +3 tiap detik saat nudge/correct */}
      {nudgeActive || outcome === 'correct' ? (
        <g stroke="#facc15" strokeWidth="1.2" strokeDasharray="2 2">
          {[0, 1, 2].map((sec) => (
            <g key={`stp-${sec}`}>
              <line x1={vtX(sec)} y1={vtY(3 + 3 * sec)} x2={vtX(sec + 1)} y2={vtY(3 + 3 * sec)} />
              <line x1={vtX(sec + 1)} y1={vtY(3 + 3 * sec)} x2={vtX(sec + 1)} y2={vtY(6 + 3 * sec)} />
              <text
                x={vtX(sec + 1) + 12}
                y={(vtY(3 + 3 * sec) + vtY(6 + 3 * sec)) / 2 + 3}
                textAnchor="middle"
                fill="#fde047"
                fontSize="8.2"
                fontWeight="700"
                stroke="none"
              >
                +3
              </text>
            </g>
          ))}
        </g>
      ) : null}

      {/* PANEL BAWAH KANAN: Grafik a-t (Mendatar Konstan +3 m/s²) */}
      <text x="256" y="144" fill="#4ade80" fontSize="9.2" fontWeight="700">
        GRAFIK a-t (PERCEPATAN KONSTAN)
      </text>
      {[1, 2, 3, 4].map((aa) => (
        <g key={`p1a-${aa}`}>
          <line x1="274" y1={atY(aa)} x2="424" y2={atY(aa)} stroke="#1d2230" strokeWidth="1" />
          <text
            x="268"
            y={atY(aa) + 3}
            textAnchor="end"
            fill={aa === 3 ? '#4ade80' : '#7b8090'}
            fontSize="8.5"
            fontWeight={aa === 3 ? '700' : '500'}
          >
            {aa}
          </text>
        </g>
      ))}
      {[0, 1, 2, 3].map((sec) => (
        <text key={`p1at-${sec}`} x={atX(sec)} y="262" textAnchor="middle" fill="#9ea2b0" fontSize="8.5">
          {sec}
        </text>
      ))}
      <line x1="274" y1="248" x2="432" y2="248" stroke="#64748b" strokeWidth="1.3" />
      <line x1="274" y1="248" x2="274" y2="158" stroke="#64748b" strokeWidth="1.3" />
      <text x="436" y="251" fill="#9ea2b0" fontSize="8.5" fontWeight="600">
        t
      </text>
      <text x="264" y="160" textAnchor="end" fill="#4ade80" fontSize="8.5" fontWeight="700">
        a
      </text>

      {/* Garis datar a = +3 m/s² */}
      <line
        x1={atX(0)}
        y1={atY(3)}
        x2={atX(t)}
        y2={atY(3)}
        stroke="#4ade80"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx={atX(t)} cy={atY(3)} r="3.8" fill="#4ade80" />
      <text x="348" y={atY(3) - 9} textAnchor="middle" fill="#86efac" fontSize="9.2" fontWeight="700">
        a = +3 m/s² (tetap!)
      </text>

      {nudgeActive && outcome === 'wrong' ? (
        <text x="230" y="279" textAnchor="middle" fill="#fde047" fontSize="9.2" fontWeight="700">
          Lihat kedua grafik: v terus naik (+3 tiap detik), sedangkan grafik a-t datar konstan!
        </text>
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 2 — BONGKAR MISKONSEPSI: v0 = -5 m/s & a = -3 m/s² (MAKIN CEPAT!)    */
/* -------------------------------------------------------------------------- */
function NegativeAccelSceneSvg({
  progress,
  outcome,
  nudgeActive,
}: {
  progress: number
  outcome: 'idle' | 'wrong' | 'correct'
  nudgeActive: boolean
}) {
  const t = progress * 2 // 0..2 s
  const v = -5 - 3 * t // -5 → -8 → -11 m/s
  const xM = -5 * t - 1.5 * t * t // 0 → -16 m
  const roadX = (m: number) => 394 + m * 16.5 // 0 m → 394, -16 m → 130, -20 m → 64

  const carX = roadX(xM)
  const vArrowLen = 28 + Math.abs(v) * 4.2 // memanjang saat makin ngebut ke kiri
  const aArrowLen = 46

  return (
    <svg
      viewBox="0 0 460 198"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi mobil bergerak ke arah kiri dengan kecepatan awal minus 5 meter per sekon dan percepatan minus 3 meter per sekon kuadrat sehingga makin cepat ke kiri"
    >
      {/* Kompass arah */}
      <text x="18" y="20" fill="#fca5a5" fontSize="9.6" fontWeight="700">
        ← Kiri (−)
      </text>
      <text x="442" y="20" textAnchor="end" fill="#9ea2b0" fontSize="9.6" fontWeight="600">
        Kanan (+) →
      </text>

      {/* HUD Kecepatan & Waktu */}
      <rect x="116" y="7" width="96" height="20" rx="5" fill="#151822" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1" />
      <text x="164" y="20.5" textAnchor="middle" fill="#7dd3fc" fontSize="9.6" fontWeight="700">
        v = {v.toFixed(1)} m/s
      </text>

      <rect x="220" y="7" width="128" height="20" rx="5" fill="#151822" stroke="#f2726f" strokeOpacity="0.55" strokeWidth="1" />
      <text x="284" y="20.5" textAnchor="middle" fill="#fca5a5" fontSize="9.6" fontWeight="700">
        a = −3 m/s² · t = {t.toFixed(1)} s
      </text>

      <PropRoadScene
        width={460}
        roadY={102}
        roadHeight={36}
        showFence
        ticks={[
          { x: roadX(-20), label: '−20 m' },
          { x: roadX(-15), label: '−15 m' },
          { x: roadX(-10), label: '−10 m' },
          { x: roadX(-5), label: '−5 m' },
          { x: roadX(0), label: '0 m (Start)' },
        ]}
      />

      {/* Panah Vektor Kecepatan v (biru ke kiri) */}
      <g>
        <line
          x1={carX}
          y1="52"
          x2={Math.max(22, carX - vArrowLen)}
          y2="52"
          stroke="#38bdf8"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <polygon
          points={`${Math.max(16, carX - vArrowLen - 6)},52 ${Math.max(24, carX - vArrowLen + 2)},48 ${Math.max(24, carX - vArrowLen + 2)},56`}
          fill="#38bdf8"
        />
        <text
          x={clamp(carX - vArrowLen / 2, 70, 390)}
          y="44"
          textAnchor="middle"
          fill="#7dd3fc"
          fontSize="9.2"
          fontWeight="700"
        >
          v = {v.toFixed(0)} m/s (ke kiri)
        </text>
      </g>

      {/* Panah Vektor Percepatan a (merah ke kiri — SEARAH dengan v!) */}
      <g>
        <line
          x1={carX}
          y1="72"
          x2={Math.max(22, carX - aArrowLen)}
          y2="72"
          stroke="#f2726f"
          strokeWidth={nudgeActive ? '3.2' : '2.4'}
          strokeLinecap="round"
        />
        <polygon
          points={`${Math.max(16, carX - aArrowLen - 6)},72 ${Math.max(24, carX - aArrowLen + 2)},68 ${Math.max(24, carX - aArrowLen + 2)},76`}
          fill="#f2726f"
        />
        <text
          x={clamp(carX - aArrowLen / 2, 74, 390)}
          y="66"
          textAnchor="middle"
          fill="#fca5a5"
          fontSize="9"
          fontWeight="700"
        >
          a = −3 m/s² (dorong ke kiri!)
        </text>
      </g>

      {/* Mobil menghadap & melaju ke kiri */}
      <PropCar
        x={carX}
        y={130}
        color="#38bdf8"
        direction="left"
        variant="sedan"
        scale={0.94}
      />

      {/* Pita status bawah */}
      {nudgeActive && outcome === 'wrong' ? (
        <g>
          <rect x="26" y="166" width="408" height="24" rx="6" fill="#1b1812" stroke="#facc15" strokeWidth="1.1" />
          <text x="230" y="181.5" textAnchor="middle" fill="#fde047" fontSize="9.3" fontWeight="700">
            Petunjuk Visual: Panah v dan a SAMA-SAMA ke kiri → laju naik dari 5 → 8 → 11 m/s!
          </text>
        </g>
      ) : (
        <text x="230" y="182" textAnchor="middle" fill={outcome === 'correct' ? '#4ade80' : '#9ea2b0'} fontSize="9.4" fontWeight="700">
          {outcome === 'correct'
            ? 'Tanda minus = arah kiri; karena searah dengan v, mobil justru DIPERCEPAT ✓'
            : 'Perhatikan panjang panah biru v yang terus memanjang: 5 → 8 → 11 m/s ke kiri'}
        </text>
      )}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 3 — HITUNG INTI: BELAH LUAS TRAPESIUM v-t (v0=4, a=2, t=5 → 45 m)    */
/* -------------------------------------------------------------------------- */
function TrapezoidAreaSceneSvg({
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
  const roadX = (m: number) => 56 + (clamp(m, 0, maxRange) / maxRange) * 348
  const graphX = (sec: number) => 56 + (sec / 5) * 348
  const graphY = (vel: number) => 246 - (vel / 16) * 88

  const hasSubmitted = outcome !== 'idle' && submittedNumber !== null
  const t = progress * 5
  const v = 4 + 2 * t // 4 → 14 m/s
  const realDistAtT = 4 * t + t * t // 0 → 45 m
  const scaleFactor = hasSubmitted ? clamp(submittedNumber, 0, maxRange) / 45 : 1
  const carPosM = realDistAtT * scaleFactor
  const isBraking = hasSubmitted && progress > 0.88

  const showSplit = nudgeActive || outcome === 'correct'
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
      viewBox="0 0 460 286"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi 2 panel mobil GLBB kecepatan awal 4 meter per sekon percepatan 2 meter per sekon kuadrat selama 5 detik dan luas trapesium grafik v-t"
    >
      <text x="16" y="16" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 1 · MOBIL GLBB (<SvgVar base="v" sub="0" after=" = 4 m/s, a = 2 m/s" />
        <SvgSup exp="2" after=", t = 5 s)" />
      </text>
      <text x="444" y="16" textAnchor="end" fill="#38bdf8" fontSize="9.6" fontWeight="700">
        t = {t.toFixed(1)} s · v = {v.toFixed(1)} m/s
      </text>

      <PropRoadScene
        width={460}
        roadY={58}
        roadHeight={34}
        showFence
        flagX={roadX(45)}
        flagLabel={outcome === 'correct' ? '45 m ✓' : 'Finish (t = 5 s)'}
        flagColor={outcome === 'correct' ? '#4ade80' : '#facc15'}
        ticks={
          hasSubmitted
            ? [
                { x: roadX(0), label: '0 m' },
                { x: roadX(20), label: '20 m' },
                { x: roadX(45), label: outcome === 'correct' ? '45 m' : '?', highlight: outcome === 'correct' },
                { x: roadX(70), label: '70 m' },
              ]
            : [
                { x: roadX(0), label: '0 m (Start)' },
                { x: roadX(45), label: 'Δx = ?' },
              ]
        }
      />

      {/* Live Target Preview & Overflow */}
      {showGhost && previewNumber <= maxRange ? (
        <g data-live-preview="true" opacity="0.85">
          <line x1={roadX(previewNumber)} y1={48} x2={roadX(previewNumber)} y2={94} stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x={clamp(roadX(previewNumber), 68, 408)} y={42} textAnchor="middle" fill="#7dd3fc" fontSize="8" fontWeight="700">
            Target: {previewNumber} m
          </text>
        </g>
      ) : null}
      {overflowVal !== null ? (
        <g data-overflow-indicator="right">
          <rect x="218" y="24" width="232" height="18" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="334" y="36" textAnchor="middle" fill="#fca5a5" fontSize="7.8" fontWeight="700">
            {overflowVal} m ⟶ (di luar batas kanan arena {maxRange} m)
          </text>
        </g>
      ) : null}

      {/* Penanda jarak jawaban murid bila meleset */}
      {outcome === 'wrong' && submittedNumber !== null && progress > 0.88 ? (
        <g>
          <line
            x1={roadX(submittedNumber)}
            y1={50}
            x2={roadX(submittedNumber)}
            y2={94}
            stroke="#f2726f"
            strokeWidth="1.8"
            strokeDasharray="3 2"
          />
          <text
            x={clamp(roadX(submittedNumber), 84, 392)}
            y={44}
            textAnchor="middle"
            fill="#f2726f"
            fontSize="9.2"
            fontWeight="700"
          >
            Mobilmu berhenti di {submittedNumber} m!
          </text>
        </g>
      ) : null}

      <PropCar
        x={roadX(carPosM)}
        y={85}
        color={outcome === 'wrong' && progress > 0.88 ? '#f2726f' : '#38bdf8'}
        variant="sedan"
        scale={0.92}
        isBraking={isBraking}
      />

      <line x1="14" y1="122" x2="446" y2="122" stroke="#222633" strokeWidth="1" strokeDasharray="4 4" />

      {/* PANEL BAWAH: Grafik Trapesium v-t */}
      <text x="16" y="139" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 2 · LUAS TRAPESIUM DI BAWAH GRAFIK v-t
      </text>

      {[4, 8, 12, 14].map((vv) => (
        <g key={`p3gv-${vv}`}>
          <line x1="56" y1={graphY(vv)} x2="408" y2={graphY(vv)} stroke="#1d2230" strokeWidth="1" />
          <text
            x="48"
            y={graphY(vv) + 3}
            textAnchor="end"
            fill={vv === 4 || vv === 14 ? '#7dd3fc' : '#7b8090'}
            fontSize="8.8"
            fontWeight={vv === 4 || vv === 14 ? '700' : '500'}
          >
            {vv}
          </text>
        </g>
      ))}
      {[0, 1, 2, 3, 4, 5].map((sec) => (
        <g key={`p3gt-${sec}`}>
          <line x1={graphX(sec)} y1="154" x2={graphX(sec)} y2="246" stroke="#1d2230" strokeWidth="1" />
          <text x={graphX(sec)} y="261" textAnchor="middle" fill="#9ea2b0" fontSize="8.8">
            {sec}
          </text>
        </g>
      ))}

      {/* Arsiran Trapesium (terbelah menjadi Persegi Panjang + Segitiga saat nudge/correct) */}
      {showSplit ? (
        <g>
          {/* Blok biru bawah: persegi panjang v0 * t = 20 m */}
          <rect
            x={graphX(0)}
            y={graphY(4)}
            width={Math.max(0, graphX(t) - graphX(0))}
            height={graphY(0) - graphY(4)}
            fill="#38bdf8"
            fillOpacity="0.22"
            stroke="#38bdf8"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          {/* Segitiga kuning atas: 1/2 * a * t^2 = 25 m */}
          <polygon
            points={`${graphX(0)},${graphY(4)} ${graphX(t)},${graphY(4)} ${graphX(t)},${graphY(v)}`}
            fill="#facc15"
            fillOpacity="0.22"
            stroke="#facc15"
            strokeOpacity="0.7"
            strokeWidth="1.2"
          />
          {/* Garis putus-putus horizontal pemisah di v = 4 m/s */}
          <line
            x1={graphX(0)}
            y1={graphY(4)}
            x2={graphX(5)}
            y2={graphY(4)}
            stroke="#fde047"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          {t > 2.4 ? (
            <>
              <text x={(graphX(0) + graphX(5)) / 2} y={(graphY(4) + graphY(0)) / 2 + 3.5} textAnchor="middle" fill="#7dd3fc" fontSize="9.4" fontWeight="700">
                Persegi panjang = 4 × 5 = 20 m
              </text>
              <text x={graphX(3.5)} y={graphY(7.4)} textAnchor="middle" fill="#fde047" fontSize="9.4" fontWeight="700">
                Segitiga = <SvgHalf after=" × 5 × 10 = 25 m" />
              </text>
            </>
          ) : null}
        </g>
      ) : (
        <polygon
          points={`${graphX(0)},${graphY(0)} ${graphX(0)},${graphY(4)} ${graphX(t)},${graphY(v)} ${graphX(t)},${graphY(0)}`}
          fill="#38bdf8"
          fillOpacity="0.16"
        />
      )}

      {/* Sumbu */}
      <line x1="56" y1="246" x2="416" y2="246" stroke="#64748b" strokeWidth="1.4" />
      <line x1="56" y1="246" x2="56" y2="150" stroke="#64748b" strokeWidth="1.4" />
      <text x="424" y="249" fill="#9ea2b0" fontSize="9.2" fontWeight="600">
        t (s)
      </text>
      <text x="32" y="152" textAnchor="middle" fill="#38bdf8" fontSize="9" fontWeight="700">
        v (m/s)
      </text>

      {/* Garis miring grafik v-t */}
      <line x1={graphX(0)} y1={graphY(4)} x2={graphX(t)} y2={graphY(v)} stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx={graphX(t)} cy={graphY(v)} r="4" fill="#38bdf8" stroke="#101115" strokeWidth="1.5" />

      {nudgeActive && outcome === 'wrong' ? (
        <text x="230" y="278" textAnchor="middle" fill="#fde047" fontSize="9.2" fontWeight="700">
          Petunjuk Visual: Jumlahkan blok biru bawah (20 m) + segitiga kuning atas (25 m)!
        </text>
      ) : outcome === 'correct' ? (
        <text x="230" y="278" textAnchor="middle" fill="#4ade80" fontSize="9.4" fontWeight="700">
          Luas Trapesium = 20 m + 25 m = 45 m ✓
        </text>
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 4 — HITUNG INTI: PENGEREMAN DARURAT TANPA STOPWATCH (50 m vs 55 m)   */
/* -------------------------------------------------------------------------- */
function EmergencyBrakeSceneSvg({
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
  const roadX = (m: number) => 48 + (clamp(m, 0, maxRange) / maxRange) * 364
  const hasSubmitted = outcome !== 'idle' && submittedNumber !== null

  // Perlambatan konstan: posisi mengikuti 2p - p²
  const decelEase = 2 * progress - progress * progress
  const targetStopM = hasSubmitted ? clamp(submittedNumber, 2, maxRange) : 44
  const posM = decelEase * targetStopM
  const curSpeed = 20 * (1 - progress)

  const willCrash = outcome === 'wrong' && submittedNumber !== null && submittedNumber > 55
  const isHit = willCrash && posM >= 51.5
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
      viewBox="0 0 460 212"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi mobil mengerem darurat dari kecepatan 20 meter per sekon dengan perlambatan minus 4 meter per sekon kuadrat di depan penghalang kerucut 55 meter"
    >
      <text x="16" y="18" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PENGEREMAN DARURAT · <SvgVar base="v" sub="0" after=" = 20 m/s → " />
        <SvgVar base="v" sub="t" after=" = 0 (a = −4 m/s" />
        <SvgSup exp="2" after=")" />
      </text>
      <text x="444" y="18" textAnchor="end" fill="#fca5a5" fontSize="9.6" fontWeight="700">
        v = {curSpeed.toFixed(1)} m/s
      </text>

      {/* Pita Ukur Visual Nudge tanpa stopwatch t */}
      {nudgeActive && outcome === 'wrong' ? (
        <g>
          <rect x="28" y="30" width="404" height="24" rx="6" fill="#1b1812" stroke="#facc15" strokeWidth="1.1" />
          <text x="230" y="45.5" textAnchor="middle" fill="#fde047" fontSize="9.2" fontWeight="700">
            Tanpa waktu t! Pakai <SvgVar base="v" sub="t" sup="2" after=" = " />
            <SvgVar base="v" sub="0" sup="2" after=" + 2aΔx dengan " />
            <SvgVar base="v" sub="0" after=" = 20 m/s, " />
            <SvgVar base="v" sub="t" after=" = 0, a = −4 m/s" />
            <SvgSup exp="2" />
          </text>
        </g>
      ) : null}

      <PropRoadScene
        width={460}
        roadY={94}
        roadHeight={38}
        showFence
        ticks={
          hasSubmitted
            ? [
                { x: roadX(0), label: '0 m' },
                { x: roadX(25), label: '25 m' },
                { x: roadX(50), label: '50 m', highlight: outcome === 'correct' },
              ]
            : [
                { x: roadX(0), label: '0 m (Mulai Rem)' },
                { x: roadX(55), label: '55 m' },
              ]
        }
      />

      {/* Jejak ban pengereman hitam di aspal */}
      <line
        x1={roadX(0)}
        y1="117"
        x2={roadX(posM)}
        y2="117"
        stroke="#090b10"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.85"
      />
      <line
        x1={roadX(0)}
        y1="125"
        x2={roadX(posM)}
        y2="125"
        stroke="#090b10"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Penghalang kerucut lalu lintas di 55 m */}
      <PropBarrierCone
        x={roadX(55)}
        y={124}
        isHit={isHit}
        scale={0.96}
        label="Penghalang (55 m)"
      />

      {/* Live Target Preview & Overflow */}
      {showGhost && previewNumber <= maxRange ? (
        <g data-live-preview="true" opacity="0.85">
          <line x1={roadX(previewNumber)} y1="84" x2={roadX(previewNumber)} y2="134" stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x={clamp(roadX(previewNumber), 68, 408)} y="79" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontWeight="700">
            Henti: {previewNumber} m
          </text>
        </g>
      ) : null}
      {overflowVal !== null ? (
        <g data-overflow-indicator="right">
          <rect x="218" y="60" width="232" height="18" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="334" y="72" textAnchor="middle" fill="#fca5a5" fontSize="7.8" fontWeight="700">
            {overflowVal} m ⟶ (di luar batas kanan arena {maxRange} m)
          </text>
        </g>
      ) : null}

      {/* Mobil mengerem penuh */}
      <PropCar
        x={roadX(posM)}
        y={124}
        color={isHit ? '#f2726f' : '#38bdf8'}
        variant="sedan"
        scale={0.92}
        isBraking
      />

      {/* Celah aman hijau saat jawaban benar 50 m */}
      {outcome === 'correct' && progress > 0.9 ? (
        <g>
          <line x1={roadX(50)} y1="164" x2={roadX(55)} y2="164" stroke="#4ade80" strokeWidth="2.4" />
          <rect x="116" y="172" width="228" height="24" rx="6" fill="#0f2419" stroke="#4ade80" strokeWidth="1.2" />
          <text x="230" y="187.5" textAnchor="middle" fill="#86efac" fontSize="9.8" fontWeight="700">
            Berhenti pas di 50 m · Sisa aman 5 m ✓
          </text>
        </g>
      ) : outcome === 'wrong' && progress > 0.9 ? (
        <g>
          <rect x="66" y="172" width="328" height="24" rx="6" fill="#261417" stroke="#f2726f" strokeWidth="1.2" />
          <text x="230" y="187.5" textAnchor="middle" fill="#fca5a5" fontSize="9.4" fontWeight="700">
            {willCrash
              ? `BRAK! Jarak ${submittedNumber} m menabrak penghalang di 55 m!`
              : `Mobilmu berhenti di ${submittedNumber} m — cek lagi hitungan jarak hentinya!`}
          </text>
        </g>
      ) : (
        <text x="230" y="186" textAnchor="middle" fill="#9ea2b0" fontSize="9.2" fontWeight="600">
          Lampu rem menyala &amp; ban meninggalkan jejak — hitung jarak henti hingga{' '}
          <SvgVar base="v" sub="t" after=" = 0" />
        </text>
      )}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 5 — UJI PENYAMARAN: MOTOR POLISI (GLBB) MENGEJAR PELANGGAR (GLB)     */
/* -------------------------------------------------------------------------- */
function PoliceChaseSceneSvg({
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
  const hasSubmitted = outcome !== 'idle' && submittedNumber !== null
  // Sebelum menjawab, tampilkan cuplikan 0..3.8 s agar tidak membocorkan t = 6 s
  const tMaxSim = hasSubmitted ? clamp(submittedNumber, 0.5, maxRange) : 3.8
  const t = progress * tMaxSim

  const xOffender = 12 * t
  const xPolice = 2 * t * t // 1/2 * 4 * t^2
  const gapM = xOffender - xPolice

  const roadX = (m: number) => 56 + (clamp(m, 0, 140) / 140) * 348
  const graphX = (sec: number) => 56 + (clamp(sec, 0, maxRange) / maxRange) * 348
  const graphY = (pos: number) => 256 - (clamp(pos, 0, 140) / 140) * 92
  const showGhost =
    previewNumber !== null &&
    (!hasSubmitted || Math.abs(previewNumber - (submittedNumber ?? -1)) > 0.001)
  const overflowVal =
    hasSubmitted && submittedNumber > maxRange
      ? submittedNumber
      : showGhost && previewNumber > maxRange
        ? previewNumber
        : null

  // Kurva parabola polisi (x = 2t²) untuk SVG polyline
  const parabolaPoints = Array.from({ length: 28 })
    .map((_, idx) => {
      const ti = (idx / 27) * t
      const xi = 2 * ti * ti
      return `${graphX(ti).toFixed(1)},${graphY(xi).toFixed(1)}`
    })
    .join(' ')

  return (
    <svg
      viewBox="0 0 460 292"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi 2 panel motor polisi berakselerasi 4 meter per sekon kuadrat mengejar mobil pelanggar konstan 12 meter per sekon dan grafik x-t"
    >
      <text x="16" y="16" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 1 · KEJAR-KEJARAN 2 LAJUR (POLISI GLBB VS PELANGGAR GLB)
      </text>
      <text x="444" y="16" textAnchor="end" fill="#f4f3ef" fontSize="9.8" fontWeight="700">
        t = {t.toFixed(1)} s
      </text>

      <PropRoadScene
        width={460}
        roadY={40}
        roadHeight={68}
        lanes={2}
        ticks={[
          { x: roadX(0), label: '0 m' },
          { x: roadX(36), label: '36 m' },
          { x: roadX(72), label: outcome === 'correct' ? '72 m ✓' : '72 m', highlight: outcome === 'correct' },
          { x: roadX(108), label: '108 m' },
        ]}
      />

      {/* Lajur atas: Mobil Pelanggar (GLB 12 m/s) */}
      <PropCar
        x={roadX(xOffender)}
        y={67}
        color="#facc15"
        variant="sedan"
        scale={0.78}
        label="Pelanggar (12 m/s)"
      />

      {/* Lajur bawah: Motor Polisi (GLBB v0=0, a=4 m/s²) */}
      <PropPoliceMoto
        x={roadX(xPolice)}
        y={104}
        scale={0.82}
        strobePhase={progress * 44}
        strobeOn
        label="Polisi (a = 4 m/s²)"
      />

      {/* Status hasil uji di atas jalan */}
      {hasSubmitted && progress > 0.9 ? (
        outcome === 'correct' ? (
          <g>
            <line x1={roadX(72)} y1="34" x2={roadX(72)} y2="110" stroke="#4ade80" strokeWidth="2" strokeDasharray="3 2" />
            <text x={roadX(72)} y="30" textAnchor="middle" fill="#4ade80" fontSize="9.5" fontWeight="700">
              Polisi tepat menyusul di x = 72 m (t = 6 s) ✓
            </text>
          </g>
        ) : (
          <text x="230" y="30" textAnchor="middle" fill="#f2726f" fontSize="9.3" fontWeight="700">
            {gapM > 0.5
              ? `Di t = ${submittedNumber} s, Polisi masih tertinggal ${gapM.toFixed(1)} m di belakang pelanggar!`
              : `Di t = ${submittedNumber} s, Polisi sudah menyalip ${Math.abs(gapM).toFixed(1)} m di depan pelanggar!`}
          </text>
        )
      ) : null}

      <line x1="14" y1="132" x2="446" y2="132" stroke="#222633" strokeWidth="1" strokeDasharray="4 4" />

      {/* PANEL BAWAH: Grafik x-t (Garis Lurus vs Parabola) */}
      <text x="16" y="149" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        PANEL 2 · GRAFIK x-t (GARIS LURUS GLB VS KURVA PARABOLA GLBB)
      </text>

      {[36, 72, 108].map((xx) => (
        <g key={`p5gx-${xx}`}>
          <line x1="56" y1={graphY(xx)} x2="408" y2={graphY(xx)} stroke="#1d2230" strokeWidth="1" />
          <text x="48" y={graphY(xx) + 3} textAnchor="end" fill="#7b8090" fontSize="8.6">
            {xx}
          </text>
        </g>
      ))}
      {[0, 2, 4, 6, 8].map((sec) => (
        <g key={`p5gt-${sec}`}>
          <line x1={graphX(sec)} y1="162" x2={graphX(sec)} y2="256" stroke="#1d2230" strokeWidth="1" />
          <text x={graphX(sec)} y="270" textAnchor="middle" fill="#9ea2b0" fontSize="8.6">
            {sec}
          </text>
        </g>
      ))}

      <line x1="56" y1="256" x2="416" y2="256" stroke="#64748b" strokeWidth="1.4" />
      <line x1="56" y1="256" x2="56" y2="158" stroke="#64748b" strokeWidth="1.4" />
      <text x="424" y="259" fill="#9ea2b0" fontSize="9" fontWeight="600">
        t (s)
      </text>
      <text x="32" y="160" textAnchor="middle" fill="#f4f3ef" fontSize="9" fontWeight="700">
        x (m)
      </text>

      {/* Garis lurus pelanggar x = 12t */}
      <line
        x1={graphX(0)}
        y1={graphY(0)}
        x2={graphX(t)}
        y2={graphY(xOffender)}
        stroke="#facc15"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <circle cx={graphX(t)} cy={graphY(xOffender)} r="3.5" fill="#facc15" />

      {/* Kurva parabola polisi x = 2t² */}
      <polyline
        points={parabolaPoints}
        fill="none"
        stroke="#38bdf8"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={graphX(t)} cy={graphY(xPolice)} r="3.5" fill="#38bdf8" />

      {/* Sorotan titik potong pada x-t */}
      {showGhost && previewNumber <= maxRange ? (
        <g data-live-preview="true" opacity="0.85">
          <line x1={graphX(previewNumber)} y1="160" x2={graphX(previewNumber)} y2="256" stroke="#7dd3fc" strokeWidth="1.4" strokeDasharray="3 2" />
          <text x={clamp(graphX(previewNumber), 74, 396)} y="157" textAnchor="middle" fill="#7dd3fc" fontSize="7.8" fontWeight="700">
            t = {previewNumber} s
          </text>
        </g>
      ) : null}
      {overflowVal !== null ? (
        <g data-overflow-indicator="right">
          <rect x="224" y="138" width="226" height="17" rx="4" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="337" y="149.5" textAnchor="middle" fill="#fca5a5" fontSize="7.8" fontWeight="700">
            {overflowVal} s ⟶ (di luar batas arena {maxRange} s)
          </text>
        </g>
      ) : null}
      {outcome === 'correct' && progress > 0.9 ? (
        <circle cx={graphX(6)} cy={graphY(72)} r="6.5" fill="none" stroke="#4ade80" strokeWidth="2.2" />
      ) : null}

      {nudgeActive && outcome === 'wrong' ? (
        <text x="230" y="285" textAnchor="middle" fill="#fde047" fontSize="9.2" fontWeight="700">
          Petunjuk Visual: Titik potong terjadi saat <SvgVar base="x" sub="polisi" after=" = " />
          <SvgVar base="x" sub="pelanggar" after=" → " />
          <SvgHalf after="at" />
          <SvgSup exp="2" after=" = v·t!" />
        </text>
      ) : null}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  SOAL 6 — BOSS LINTAS BAB: WAKTU REAKSI (GLB 10 m) + REM (GLBB 40 m)       */
/* -------------------------------------------------------------------------- */
function ReactionBrakeSceneSvg({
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
  const roadX = (m: number) => 48 + (clamp(m, 0, maxRange) / maxRange) * 364
  const hasSubmitted = outcome !== 'idle' && submittedNumber !== null

  const targetTotalM = hasSubmitted ? clamp(submittedNumber, 2, maxRange) : 44
  const phase1Dist = Math.min(10, targetTotalM)
  const phase2Dist = Math.max(0, targetTotalM - phase1Dist)

  const phase1Split = 0.28
  const isInReaction = progress <= phase1Split
  const posM = isInReaction
    ? (progress / phase1Split) * phase1Dist
    : phase1Dist +
      (2 * ((progress - phase1Split) / (1 - phase1Split)) -
        Math.pow((progress - phase1Split) / (1 - phase1Split), 2)) *
        phase2Dist

  const isBraking = !isInReaction
  const curV = isInReaction ? 20 : 20 * (1 - (progress - phase1Split) / (1 - phase1Split))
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
      viewBox="0 0 460 220"
      className="mx-auto block h-auto w-full max-w-[660px]"
      role="img"
      aria-label="Simulasi 2 fase mobil melaju 20 meter per sekon selama 0,5 detik waktu reaksi lalu mengerem dengan perlambatan minus 5 meter per sekon kuadrat hingga berhenti"
    >
      <text x="16" y="18" fill="#9ea2b0" fontSize="9.2" fontWeight="700">
        ZONA SEKOLAH · REAKSI (0,5 s) + REM
      </text>
      <text
        x="444"
        y="18"
        textAnchor="end"
        fill={isInReaction ? '#38bdf8' : '#fca5a5'}
        fontSize="9.4"
        fontWeight="700"
      >
        {isInReaction ? 'Fase Reaksi (GLB)' : 'Fase Rem (GLBB)'} · v = {curV.toFixed(1)} m/s
      </text>

      {/* Blok pembelah 2 babak saat Visual Nudge atau Correct */}
      {nudgeActive || outcome === 'correct' ? (
        <g>
          {/* Blok Babak 1 (Biru) */}
          <rect
            x={roadX(0)}
            y="34"
            width={roadX(10) - roadX(0)}
            height="24"
            rx="4"
            fill="#102136"
            stroke="#38bdf8"
            strokeWidth="1.2"
          />
          <text
            x={(roadX(0) + roadX(10)) / 2}
            y="49"
            textAnchor="middle"
            fill="#7dd3fc"
            fontSize="8.4"
            fontWeight="700"
          >
            {outcome === 'correct' ? '10 m' : 'GLB'}
          </text>

          {/* Blok Babak 2 (Merah/Coral) */}
          <rect
            x={roadX(10) + 2}
            y="34"
            width={roadX(50) - roadX(10) - 2}
            height="24"
            rx="4"
            fill="#281318"
            stroke="#f2726f"
            strokeWidth="1.2"
          />
          <text
            x={(roadX(10) + roadX(50)) / 2}
            y="49"
            textAnchor="middle"
            fill="#fca5a5"
            fontSize="8.8"
            fontWeight="700"
          >
            {outcome === 'correct'
              ? 'Babak 2: Pengereman GLBB = 40 m'
              : 'Babak 2: Pengereman (GLBB · a = −5 m/s²)'}
          </text>
        </g>
      ) : null}

      <PropRoadScene
        width={460}
        roadY={96}
        roadHeight={38}
        showFence
        ticks={
          hasSubmitted
            ? [
                { x: roadX(0), label: '0 m' },
                { x: roadX(10), label: '10 m' },
                { x: roadX(50), label: outcome === 'correct' ? '50 m ✓' : '?', highlight: outcome === 'correct' },
              ]
            : [
                { x: roadX(0), label: '0 m' },
                { x: roadX(10), label: 'Injak Rem' },
                { x: roadX(50), label: 'Total = ?' },
              ]
        }
      />

      {/* Rambu Zona Sekolah di 0 m */}
      <g transform={`translate(${roadX(0)}, 95)`}>
        <line x1="0" y1="0" x2="0" y2="-26" stroke="#94a3b8" strokeWidth="1.8" />
        <polygon points="0,-38 -10,-22 10,-22" fill="#facc15" stroke="#fef08a" strokeWidth="1" />
        <text x="0" y="-25" textAnchor="middle" fill="#101115" fontSize="9" fontWeight="800">
          !
        </text>
      </g>

      {/* Lapisan warna lintasan 2 fase di atas aspal */}
      {/* Fase 1: Biru (reaksi GLB) */}
      <rect
        x={roadX(0)}
        y="129"
        width={Math.max(0, roadX(Math.min(posM, phase1Dist)) - roadX(0))}
        height="4"
        rx="2"
        fill="#38bdf8"
      />
      {/* Fase 2: Merah + jejak ban (rem GLBB) */}
      {posM > phase1Dist ? (
        <rect
          x={roadX(phase1Dist)}
          y="129"
          width={Math.max(0, roadX(posM) - roadX(phase1Dist))}
          height="4"
          rx="2"
          fill="#f2726f"
        />
      ) : null}

      {/* Live Target Preview & Overflow */}
      {showGhost && previewNumber <= maxRange ? (
        <g data-live-preview="true" opacity="0.85">
          <line x1={roadX(previewNumber)} y1="86" x2={roadX(previewNumber)} y2="136" stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x={clamp(roadX(previewNumber), 68, 408)} y="81" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontWeight="700">
            Total: {previewNumber} m
          </text>
        </g>
      ) : null}
      {overflowVal !== null ? (
        <g data-overflow-indicator="right">
          <rect x="218" y="64" width="232" height="18" rx="5" fill="#261417" stroke="#f2726f" strokeWidth="1" />
          <text x="334" y="76" textAnchor="middle" fill="#fca5a5" fontSize="7.8" fontWeight="700">
            {overflowVal} m ⟶ (di luar batas kanan arena {maxRange} m)
          </text>
        </g>
      ) : null}

      <PropCar
        x={roadX(posM)}
        y={126}
        color={isBraking ? '#f2726f' : '#38bdf8'}
        variant="sedan"
        scale={0.92}
        isBraking={isBraking}
      />

      {/* Banner status bawah */}
      {outcome === 'correct' && progress > 0.9 ? (
        <g>
          <rect x="78" y="178" width="304" height="24" rx="6" fill="#0f2419" stroke="#4ade80" strokeWidth="1.2" />
          <text x="230" y="193.5" textAnchor="middle" fill="#86efac" fontSize="9.6" fontWeight="700">
            Total = 10 m (Reaksi GLB) + 40 m (Rem GLBB) = 50 m ✓
          </text>
        </g>
      ) : outcome === 'wrong' && progress > 0.9 ? (
        <g>
          <rect x="44" y="178" width="372" height="24" rx="6" fill="#1b1812" stroke="#facc15" strokeWidth="1.1" />
          <text x="230" y="193.5" textAnchor="middle" fill="#fde047" fontSize="9.3" fontWeight="700">
            Mobil berhenti di {submittedNumber} m — jumlahkan Babak 1 (Reaksi GLB) + Babak 2 (Rem GLBB)!
          </text>
        </g>
      ) : (
        <text x="230" y="192" textAnchor="middle" fill="#9ea2b0" fontSize="9.2" fontWeight="600">
          Biru = melaju konstan saat reaksi (0,5 s) · Merah = mulai mengerem hingga berhenti
        </text>
      )}
    </svg>
  )
}
