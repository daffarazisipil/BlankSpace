import { useEffect, useRef, useState } from 'react'
import { chalkSfx } from '../../../lib/chalkSfx'
import { CHALK_PALETTE } from '../../../lib/chalkboard'
import type { LessonStep, LessonWidgetCallbacks } from '../../../types/lesson'
import { ChalkArrow, ChalkboardEngine } from '../ChalkboardEngine'

type PathChoice = 'A' | 'B' | 'C'

const TABLE_EDGE_X = 224
const BALL_START_Y = 98
const FLOOR_Y = 264

function getBallPosition(choice: PathChoice, t: number): { x: number; y: number } {
  if (choice === 'A') {
    // Logika kartun: lurus di udara sampai t = 0.48, berhenti sejenak, lalu jatuh lurus
    if (t < 0.48) {
      const u = t / 0.48
      return { x: TABLE_EDGE_X + u * 168, y: BALL_START_Y }
    }
    if (t < 0.6) {
      return { x: TABLE_EDGE_X + 168, y: BALL_START_Y }
    }
    const u = (t - 0.6) / 0.4
    return { x: TABLE_EDGE_X + 168, y: BALL_START_Y + u * u * (FLOOR_Y - 12 - BALL_START_Y) }
  }

  if (choice === 'B') {
    // Langsung jatuh tegak lurus tepat di pinggir meja
    return { x: TABLE_EDGE_X + 6, y: BALL_START_Y + t * t * (FLOOR_Y - 12 - BALL_START_Y) }
  }

  // C (Benar): kurva parabola mulus ke depan bawah
  return {
    x: TABLE_EDGE_X + t * 212,
    y: BALL_START_Y + t * t * (FLOOR_Y - 12 - BALL_START_Y),
  }
}

interface TableBallTrajectoryHookProps {
  step: LessonStep
  callbacks: LessonWidgetCallbacks
}

export function TableBallTrajectoryHook({ step, callbacks }: TableBallTrajectoryHookProps) {
  const [selected, setSelected] = useState<PathChoice | null>(null)
  const [ballPos, setBallPos] = useState<{ x: number; y: number }>({
    x: TABLE_EDGE_X,
    y: BALL_START_Y,
  })
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const runBallAnimation = (choice: PathChoice) => {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      setBallPos(getBallPosition(choice, 1))
      return
    }

    const duration = choice === 'A' ? 1050 : 820
    let startTime: number | null = null

    const tick = (now: number) => {
      if (startTime === null) startTime = now
      const t = Math.min(1, (now - startTime) / duration)
      setBallPos(getBallPosition(choice, t))
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        rafRef.current = null
      }
    }

    setBallPos({ x: TABLE_EDGE_X, y: BALL_START_Y })
    rafRef.current = window.requestAnimationFrame(tick)
  }

  const handleChoose = (choice: PathChoice) => {
    chalkSfx.unlockAudio()
    setSelected(choice)
    runBallAnimation(choice)

    if (choice === 'C') {
      chalkSfx.correct()
      const fb = step.feedback?.correct
      callbacks.onSolved(
        fb ? { tone: 'correct', text: fb.text, audioUrl: fb.audioUrl } : undefined
      )
    } else {
      chalkSfx.nudge()
      const wrongFb = step.feedback?.incorrect[choice]
      if (wrongFb) {
        callbacks.onFeedback({ tone: 'hint', text: wrongFb.text, audioUrl: wrongFb.audioUrl })
      }
    }
  }

  const choices: Array<{ id: PathChoice; label: string; color: string }> = [
    { id: 'A', label: 'A · Lurus dulu lalu jatuh', color: CHALK_PALETTE.amber },
    { id: 'B', label: 'B · Jatuh tegak lurus', color: CHALK_PALETTE.blue },
    { id: 'C', label: 'C · Melengkung mulus', color: CHALK_PALETTE.coral },
  ]

  return (
    <ChalkboardEngine
      mode="sandbox"
      insight={
        selected === 'C'
          ? 'Laju maju ke kanan dan tarikan ke bawah bekerja bersamaan, membentuk lintasan lengkung mulus.'
          : 'Klik salah satu garis lintasan (A, B, atau C) di papan tulis atau lewat tombol di bawah.'
      }
      bottomSlot={
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {choices.map((item) => {
            const isPicked = selected === item.id
            const isCorrectPick = isPicked && item.id === 'C'
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleChoose(item.id)}
                className={`min-h-11 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-transform active:scale-[0.98] cursor-pointer sm:text-sm ${
                  isCorrectPick
                    ? 'border-[#7fd1a8] bg-[#11211b] text-[#7fd1a8]'
                    : isPicked
                      ? 'border-[#f6d878]/75 bg-[#1b1912] text-[#f6d878]'
                      : 'border-[#242731] bg-[#13151b] text-[#d8dae2] hover:border-[#4b5163] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      }
    >
      {({ filterUrl }) => (
        <svg
          viewBox="0 0 640 296"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Bola melaju di atas meja tinggi dengan tiga pilihan lintasan jatuh A, B, dan C"
        >
          {/* Lantai */}
          <line
            x1="28"
            y1={FLOOR_Y}
            x2="612"
            y2={FLOOR_Y}
            stroke={CHALK_PALETTE.white}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.45"
            filter={filterUrl}
          />

          {/* Meja Tinggi di Sisi Kiri */}
          <g filter={filterUrl}>
            <line
              x1="44"
              y1="112"
              x2={TABLE_EDGE_X}
              y2="112"
              stroke={CHALK_PALETTE.white}
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <line
              x1="68"
              y1="114"
              x2="68"
              y2={FLOOR_Y}
              stroke={CHALK_PALETTE.white}
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.72"
            />
            <line
              x1={TABLE_EDGE_X - 24}
              y1="114"
              x2={TABLE_EDGE_X - 24}
              y2={FLOOR_Y}
              stroke={CHALK_PALETTE.white}
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>

          {/* Panah Laju Bola di Atas Meja */}
          <ChalkArrow
            x1={92}
            y1={BALL_START_Y}
            x2={188}
            y2={BALL_START_Y}
            color={CHALK_PALETTE.white}
            strokeWidth={2.6}
            label="Ngebut ke kanan"
            labelDx={0}
            labelDy={-14}
            filterUrl={filterUrl}
          />

          {/* Lintasan A (Kartun): Lurus mendatar lalu patah turun */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Pilih Lintasan A"
            onClick={() => handleChoose('A')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleChoose('A')
              }
            }}
            className="cursor-pointer"
          >
            <path
              d={`M ${TABLE_EDGE_X} ${BALL_START_Y} L ${TABLE_EDGE_X + 168} ${BALL_START_Y} L ${TABLE_EDGE_X + 168} ${FLOOR_Y - 8}`}
              fill="none"
              stroke="transparent"
              strokeWidth="22"
            />
            <path
              d={`M ${TABLE_EDGE_X} ${BALL_START_Y} L ${TABLE_EDGE_X + 168} ${BALL_START_Y} L ${TABLE_EDGE_X + 168} ${FLOOR_Y - 8}`}
              fill="none"
              stroke={CHALK_PALETTE.amber}
              strokeWidth={selected === 'A' ? 3.2 : 2.3}
              strokeDasharray="7 6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={selected && selected !== 'A' ? 0.32 : 0.92}
              filter={filterUrl}
            />
            <text
              x={TABLE_EDGE_X + 186}
              y={BALL_START_Y + 4}
              fontSize="14"
              fontWeight="700"
              fill={CHALK_PALETTE.amber}
              className="font-hud"
            >
              A
            </text>
          </g>

          {/* Lintasan B: Langsung jatuh tegak lurus */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Pilih Lintasan B"
            onClick={() => handleChoose('B')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleChoose('B')
              }
            }}
            className="cursor-pointer"
          >
            <line
              x1={TABLE_EDGE_X + 6}
              y1={BALL_START_Y + 8}
              x2={TABLE_EDGE_X + 6}
              y2={FLOOR_Y - 8}
              stroke="transparent"
              strokeWidth="22"
            />
            <line
              x1={TABLE_EDGE_X + 6}
              y1={BALL_START_Y + 8}
              x2={TABLE_EDGE_X + 6}
              y2={FLOOR_Y - 8}
              stroke={CHALK_PALETTE.blue}
              strokeWidth={selected === 'B' ? 3.2 : 2.3}
              strokeDasharray="7 6"
              strokeLinecap="round"
              opacity={selected && selected !== 'B' ? 0.32 : 0.92}
              filter={filterUrl}
            />
            <text
              x={TABLE_EDGE_X + 24}
              y={FLOOR_Y - 22}
              fontSize="14"
              fontWeight="700"
              fill={CHALK_PALETTE.blue}
              className="font-hud"
            >
              B
            </text>
          </g>

          {/* Lintasan C (Benar): Parabola mulus */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Pilih Lintasan C"
            onClick={() => handleChoose('C')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleChoose('C')
              }
            }}
            className="cursor-pointer"
          >
            <path
              d={`M ${TABLE_EDGE_X} ${BALL_START_Y} Q ${TABLE_EDGE_X + 124} ${BALL_START_Y} ${TABLE_EDGE_X + 212} ${FLOOR_Y - 8}`}
              fill="none"
              stroke="transparent"
              strokeWidth="22"
            />
            <path
              d={`M ${TABLE_EDGE_X} ${BALL_START_Y} Q ${TABLE_EDGE_X + 124} ${BALL_START_Y} ${TABLE_EDGE_X + 212} ${FLOOR_Y - 8}`}
              fill="none"
              stroke={selected === 'C' ? CHALK_PALETTE.green : CHALK_PALETTE.coral}
              strokeWidth={selected === 'C' ? 3.6 : 2.5}
              strokeDasharray={selected === 'C' ? undefined : '7 6'}
              strokeLinecap="round"
              opacity={selected && selected !== 'C' ? 0.35 : 0.96}
              filter={filterUrl}
            />
            <text
              x={TABLE_EDGE_X + 228}
              y={FLOOR_Y - 22}
              fontSize="14"
              fontWeight="700"
              fill={selected === 'C' ? CHALK_PALETTE.green : CHALK_PALETTE.coral}
              className="font-hud"
            >
              C
            </text>
          </g>

          {/* Bola Kapur yang Meluncur Mengikuti Pilihan */}
          <circle
            cx={ballPos.x}
            cy={ballPos.y}
            r="11"
            fill="#15171d"
            stroke={selected === 'C' ? CHALK_PALETTE.green : CHALK_PALETTE.white}
            strokeWidth="2.8"
            filter={filterUrl}
          />
          <circle
            cx={ballPos.x - 3}
            cy={ballPos.y - 3}
            r="2.4"
            fill={selected === 'C' ? CHALK_PALETTE.green : CHALK_PALETTE.white}
            opacity="0.7"
          />
        </svg>
      )}
    </ChalkboardEngine>
  )
}
