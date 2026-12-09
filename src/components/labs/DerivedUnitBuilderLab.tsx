import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { useId, useState } from 'react'
import { ChalkSvgFilterDefs, ChalkboardSurface } from '../ui/ChalkboardSurface'
import { MathFormula } from '../ui/MathFormula'

export interface DerivedUnitBuilderLabProps {
  isDark: boolean
}

interface DerivedSpec {
  id: string
  tabLabel: string
  name: string
  symbol: string
  definitionText: string
  latexFormula: string
  unitStepsShort: string
  finalUnitLatex: string
  mentorLine: string
}

const DERIVED_LIST: DerivedSpec[] = [
  {
    id: 'kecepatan',
    tabLabel: 'Kecepatan',
    name: 'Kecepatan',
    symbol: 'v',
    definitionText: 'Perubahan posisi per satuan waktu',
    latexFormula: 'v = \\frac{\\Delta x}{\\Delta t}',
    unitStepsShort: 'dari meter ÷ sekon',
    finalUnitLatex: '\\mathrm{m/s}',
    mentorLine:
      'Ingat: kata “per” selalu berarti dibagi (/). Simbol v diambil dari bahasa Inggris Velocity.',
  },
  {
    id: 'percepatan',
    tabLabel: 'Percepatan',
    name: 'Percepatan',
    symbol: 'a',
    definitionText: 'Perubahan kecepatan per satuan waktu',
    latexFormula: 'a = \\frac{\\Delta v}{\\Delta t}',
    unitStepsShort: 'dari (m/s) ÷ s',
    finalUnitLatex: '\\mathrm{m/s^2}',
    mentorLine:
      'Pecahan m/s dibagi s lagi membuat penyebutnya s × s = s². Simbol a dari Acceleration.',
  },
  {
    id: 'gaya',
    tabLabel: 'Gaya',
    name: 'Gaya',
    symbol: 'F',
    definitionText: 'Berbanding lurus dengan massa & percepatan',
    latexFormula: 'F = m \\cdot a',
    unitStepsShort: 'dari kg × m/s²',
    finalUnitLatex: '\\mathrm{Newton\\ (N)}',
    mentorLine:
      'Kata “berbanding lurus” artinya dikali segaris (×). Nama Newton menghormati Isaac Newton.',
  },
  {
    id: 'usaha',
    tabLabel: 'Usaha',
    name: 'Usaha',
    symbol: 'W',
    definitionText: 'Berbanding lurus dengan gaya & perpindahan',
    latexFormula: 'W = F \\cdot s',
    unitStepsShort: 'dari N × m',
    finalUnitLatex: '\\mathrm{Joule\\ (J)}',
    mentorLine:
      'Perpindahan boleh ditulis s, d, atau Δx. Apa pun hurufnya, satuannya tetap meter (m).',
  },
  {
    id: 'volume',
    tabLabel: 'Volume',
    name: 'Volume',
    symbol: 'V',
    definitionText: 'Perkalian 3 dimensi panjang (p × l × t)',
    latexFormula: 'V = p \\cdot l \\cdot t',
    unitStepsShort: 'dari m × m × m',
    finalUnitLatex: '\\mathrm{m^3}',
    mentorLine: 'Pakai V besar untuk Volume agar tidak tertukar dengan v kecil untuk kecepatan.',
  },
  {
    id: 'massaJenis',
    tabLabel: 'Massa Jenis (ρ)',
    name: 'Massa Jenis',
    symbol: 'ρ',
    definitionText: 'Massa per satuan volume benda',
    latexFormula: '\\rho = \\frac{m}{V}',
    unitStepsShort: 'dari kg ÷ m³',
    finalUnitLatex: '\\mathrm{kg/m^3}',
    mentorLine:
      'Ingat: “per” = bagi (/), “berbanding lurus” = kali (×). Massa jenis memakai simbol Yunani ρ (rho).',
  },
  {
    id: 'daya',
    tabLabel: 'Daya',
    name: 'Daya',
    symbol: 'P',
    definitionText: 'Usaha per satuan waktu',
    latexFormula: 'P = \\frac{W}{t}',
    unitStepsShort: 'dari Joule ÷ sekon',
    finalUnitLatex: '\\mathrm{Watt\\ (W)}',
    mentorLine:
      'Simbol P dari Power. Hati-hati, di bab fluida huruf P juga dipakai untuk Pressure (tekanan).',
  },
]

interface PuzzleChallenge {
  id: string
  prompt: string
  hint: string
  options: Array<{
    id: string
    latex: string
    unitLatex: string
    isCorrect: boolean
    feedback: string
  }>
}

const PUZZLES: PuzzleChallenge[] = [
  {
    id: 'p-percepatan',
    prompt: 'Turunkan satuan Percepatan (a) dari definisinya',
    hint: 'Perubahan kecepatan (m/s) per satuan waktu (s)',
    options: [
      {
        id: 'opt1',
        latex: '\\Delta v \\times \\Delta t',
        unitLatex: '\\mathrm{m}',
        isCorrect: false,
        feedback: 'Kata “per” artinya dibagi, bukan dikali.',
      },
      {
        id: 'opt2',
        latex: '\\frac{\\Delta v}{\\Delta t}',
        unitLatex: '\\mathrm{m/s^2}',
        isCorrect: true,
        feedback: 'Tepat! (m/s) dibagi s menghasilkan m/s² tanpa perlu menghafal.',
      },
      {
        id: 'opt3',
        latex: '\\frac{\\Delta x}{\\Delta t}',
        unitLatex: '\\mathrm{m/s}',
        isCorrect: false,
        feedback: 'Δx / Δt adalah Kecepatan (v), bukan Percepatan (a).',
      },
    ],
  },
  {
    id: 'p-massa-jenis',
    prompt: 'Turunkan satuan Massa Jenis (ρ) dari definisinya',
    hint: 'Massa (kg) per satuan volume (m³)',
    options: [
      {
        id: 'opt1',
        latex: 'm \\times V',
        unitLatex: '\\mathrm{kg \\cdot m^3}',
        isCorrect: false,
        feedback: '“Per satuan volume” berarti dibagi volume (m / V).',
      },
      {
        id: 'opt2',
        latex: '\\frac{V}{m}',
        unitLatex: '\\mathrm{m^3/kg}',
        isCorrect: false,
        feedback: 'Terbalik: massa di atas, volume di bawah.',
      },
      {
        id: 'opt3',
        latex: '\\frac{m}{V}',
        unitLatex: '\\mathrm{kg/m^3}',
        isCorrect: true,
        feedback: 'Mantap! kg dibagi m³ langsung menghasilkan kg/m³.',
      },
    ],
  },
  {
    id: 'p-daya',
    prompt: 'Turunkan satuan Daya (P) dari definisinya',
    hint: 'Usaha (Joule) per satuan waktu (sekon)',
    options: [
      {
        id: 'opt1',
        latex: '\\frac{W}{t}',
        unitLatex: '\\mathrm{J/s = Watt}',
        isCorrect: true,
        feedback: 'Tepat! Usaha (J) dibagi waktu (s) = J/s alias Watt.',
      },
      {
        id: 'opt2',
        latex: 'F \\cdot s',
        unitLatex: '\\mathrm{N \\cdot m = Joule}',
        isCorrect: false,
        feedback: 'F · s adalah Usaha (W), belum dibagi waktu.',
      },
      {
        id: 'opt3',
        latex: 'W \\cdot t',
        unitLatex: '\\mathrm{J \\cdot s}',
        isCorrect: false,
        feedback: 'Kata “per satuan waktu” artinya dibagi t.',
      },
    ],
  },
]

export function DerivedUnitBuilderLab({ isDark }: DerivedUnitBuilderLabProps) {
  const filterId = useId().replace(/:/g, '')
  const [selectedId, setSelectedId] = useState<string>('massaJenis')
  const [replayCount, setReplayCount] = useState<number>(1)

  const [puzzleIdx, setPuzzleIdx] = useState<number>(0)
  const [chosenOptId, setChosenOptId] = useState<string | null>(null)

  const isPuzzle = selectedId === 'puzzle'
  const spec = DERIVED_LIST.find((item) => item.id === selectedId) ?? DERIVED_LIST[5]
  const activePuzzle = PUZZLES[puzzleIdx] ?? PUZZLES[0]
  const chosenOpt = activePuzzle.options.find((o) => o.id === chosenOptId) ?? null

  const selectTopic = (id: string) => {
    setSelectedId(id)
    setReplayCount((c) => c + 1)
    if (id === 'puzzle') setChosenOptId(null)
  }

  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const chalkInk = isDark ? '#f4f3ef' : '#101115'
  const redChalk = isDark ? '#f2726f' : '#b91c1c'
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115]'

  return (
    <div className="min-w-0 space-y-5">
      {/* Single Clean Pill Switcher (Opsi 2 Crisp Tabs) */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Pilih besaran turunan">
        {DERIVED_LIST.map((item) => {
          const active = selectedId === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-derived-pill={item.id}
              onClick={() => selectTopic(item.id)}
              className={`min-h-10 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer sm:text-[13px] ${focusRing} ${
                active
                  ? isDark
                    ? 'border-[#f4f3ef] bg-[#f4f3ef] font-bold text-[#101115]'
                    : 'border-[#101115] bg-[#101115] font-bold text-white'
                  : isDark
                    ? 'border-[#262933] bg-transparent text-[#a8acb9] hover:border-[#3c4150] hover:text-[#f4f3ef]'
                    : 'border-[#e6e4dd] bg-transparent text-[#52555f] hover:border-slate-400 hover:text-[#101115]'
              }`}
            >
              {item.tabLabel}
            </button>
          )
        })}

        <button
          type="button"
          role="tab"
          aria-selected={isPuzzle}
          data-derived-pill="puzzle"
          onClick={() => selectTopic('puzzle')}
          className={`min-h-10 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer sm:text-[13px] ${focusRing} ${
            isPuzzle
              ? isDark
                ? 'border-[#f4f3ef] bg-[#f4f3ef] font-bold text-[#101115]'
                : 'border-[#101115] bg-[#101115] font-bold text-white'
              : isDark
                ? 'border-[#262933] bg-transparent text-[#f2726f] hover:border-[#f2726f]/50'
                : 'border-[#e6e4dd] bg-transparent text-[#b91c1c] hover:border-rose-300'
          }`}
        >
          Uji Rakit Sendiri
        </button>
      </div>

      {/* MAIN CRISP BOARD WITH PIXEL-LOCKED CHALK STROKES */}
      {!isPuzzle ? (
        <div className="space-y-4">
          <ChalkboardSurface
            isDark={isDark}
            triggerKey={`${spec.id}-${replayCount}`}
            className="px-6 py-8 sm:px-9 sm:py-10"
          >
            <div
              key={`${spec.id}-${replayCount}`}
              className="grid grid-cols-1 items-center gap-8 md:grid-cols-3 md:gap-0"
            >
              {/* Col 1: 1 · Definisi */}
              <div className="md:pr-7">
                <p className={`text-xs font-semibold ${mutedCls}`}>
                  1 · Definisi
                </p>
                <p
                  data-chalk-reveal="true"
                  data-chalk-tip="false"
                  data-chalk-delay="100"
                  data-chalk-dur="950"
                  className="mt-2.5 font-serif text-xl font-bold leading-snug sm:text-[22px]"
                >
                  {spec.definitionText}
                </p>
                {/* Pixel-locked Rough Chalk Underline */}
                <svg viewBox="0 0 210 14" className="mt-2.5 h-3.5 w-44 max-w-full" aria-hidden="true">
                  <ChalkSvgFilterDefs id={`u1-${filterId}`} />
                  <path
                    d="M 2 8 Q 98 3 206 7"
                    fill="none"
                    stroke={chalkInk}
                    strokeOpacity={isDark ? 0.65 : 0.4}
                    strokeWidth={2.8}
                    strokeLinecap="round"
                    filter={isDark ? `url(#u1-${filterId})` : undefined}
                    data-chalk-draw="true"
                    data-chalk-delay="220"
                    data-chalk-dur="900"
                    data-chalk-color={chalkInk}
                  />
                </svg>
              </div>

              {/* Col 2: 2 · Rumus (Hand-sketched rough chalk box + KaTeX) */}
              <div
                className={`md:border-l md:px-7 ${
                  isDark ? 'md:border-[#242731]' : 'md:border-[#e6e4dd]'
                }`}
              >
                <p className={`text-xs font-semibold ${mutedCls}`}>2 · Rumus</p>
                <div className="relative mt-3 inline-flex min-h-[76px] min-w-[184px] items-center justify-center px-6 py-3">
                  {/* Pixel-locked Hand-sketched Rough Chalk Box SVG */}
                  <svg
                    viewBox="0 0 220 84"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <ChalkSvgFilterDefs id={`box-${filterId}`} />
                    <path
                      d="M 8 6 Q 110 2 212 6 Q 216 42 211 78 Q 110 82 7 77 Q 3 42 8 6 Z"
                      fill="none"
                      stroke={chalkInk}
                      strokeOpacity={isDark ? 0.72 : 0.45}
                      strokeWidth={isDark ? 2.8 : 1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter={isDark ? `url(#box-${filterId})` : undefined}
                      data-chalk-draw="true"
                      data-chalk-delay="1180"
                      data-chalk-dur="1500"
                      data-chalk-color={chalkInk}
                    />
                  </svg>

                  <div
                    data-chalk-reveal="true"
                    data-chalk-tip="false"
                    data-chalk-delay="1380"
                    data-chalk-dur="980"
                    className="relative z-10 text-xl font-bold sm:text-2xl"
                    style={{ color: chalkInk }}
                  >
                    <MathFormula latex={spec.latexFormula} />
                  </div>
                </div>
              </div>

              {/* Col 3: 3 · Satuan SI */}
              <div
                className={`md:border-l md:pl-7 ${
                  isDark ? 'md:border-[#242731]' : 'md:border-[#e6e4dd]'
                }`}
              >
                <p className="text-xs font-semibold" style={{ color: redChalk }}>
                  3 · Satuan SI
                </p>
                <div
                  data-chalk-reveal="true"
                  data-chalk-tip="false"
                  data-chalk-delay="2720"
                  data-chalk-dur="800"
                  className="mt-2 text-2xl font-bold sm:text-3xl"
                >
                  <MathFormula latex={spec.finalUnitLatex} />
                </div>

                {/* Pixel-locked Rough Coral Chalk Double-Underline */}
                <svg viewBox="0 0 160 18" className="mt-1.5 h-4 w-36 max-w-full" aria-hidden="true">
                  <ChalkSvgFilterDefs id={`u3-${filterId}`} />
                  <path
                    d="M 2 5 Q 78 2 156 6"
                    fill="none"
                    stroke={redChalk}
                    strokeWidth={3.1}
                    strokeLinecap="round"
                    filter={isDark ? `url(#u3-${filterId})` : undefined}
                    data-chalk-draw="true"
                    data-chalk-delay="2860"
                    data-chalk-dur="640"
                    data-chalk-color={redChalk}
                  />
                  <path
                    d="M 6 13 Q 80 10 150 14"
                    fill="none"
                    stroke={redChalk}
                    strokeWidth={2.6}
                    strokeLinecap="round"
                    filter={isDark ? `url(#u3-${filterId})` : undefined}
                    data-chalk-draw="true"
                    data-chalk-delay="3520"
                    data-chalk-dur="560"
                    data-chalk-color={redChalk}
                  />
                </svg>

                <p className={`mt-1.5 text-xs ${mutedCls}`}>{spec.unitStepsShort}</p>
              </div>
            </div>

            {/* Quiet Replay Chalk Writing Button */}
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setReplayCount((c) => c + 1)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  isDark
                    ? 'text-[#9ea2b0] hover:bg-white/10 hover:text-[#f4f3ef]'
                    : 'text-[#64748b] hover:bg-black/5 hover:text-[#141518]'
                }`}
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Tulis ulang di papan</span>
              </button>
            </div>
          </ChalkboardSurface>

          {/* 1 Quiet Plain-Text Mentor Line (Zero Box Clutter!) */}
          <p className={`text-sm leading-relaxed ${mutedCls}`}>{spec.mentorLine}</p>
        </div>
      ) : (
        /* UJI RAKIT SENDIRI ON ROUGH CHALKBOARD */
        <ChalkboardSurface isDark={isDark} className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#f6e27f]">
              Uji Rakit Satuan ({puzzleIdx + 1} dari {PUZZLES.length})
            </span>
            <div className="flex gap-1.5">
              {PUZZLES.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPuzzleIdx(idx)
                    setChosenOptId(null)
                  }}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    puzzleIdx === idx
                      ? isDark
                        ? 'border-[#f4f3ef] bg-[#f4f3ef] text-[#121316]'
                        : 'border-[#141518] bg-[#141518] text-white'
                      : isDark
                        ? 'border-white/15 text-[#c7cad4] hover:border-white/30'
                        : 'border-slate-300 text-slate-700'
                  }`}
                >
                  Soal {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <h3 className="mt-4 text-lg font-bold">{activePuzzle.prompt}</h3>
          <p className={`mt-1 text-sm ${mutedCls}`}>{activePuzzle.hint}</p>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            {activePuzzle.options.map((opt) => {
              const active = chosenOptId === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setChosenOptId(opt.id)}
                  className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    active
                      ? opt.isCorrect
                        ? 'border-emerald-400 bg-emerald-500/15'
                        : 'border-rose-400 bg-rose-500/15'
                      : isDark
                        ? 'border-white/15 bg-white/[0.03] hover:border-white/35'
                        : 'border-[#e5dfd0] bg-white hover:border-slate-400'
                  }`}
                >
                  <div className="text-lg font-bold">
                    <MathFormula latex={opt.latex} />
                  </div>
                  <p className={`mt-2 text-xs ${mutedCls}`}>
                    Satuan: <MathFormula latex={opt.unitLatex} />
                  </p>
                </button>
              )
            })}
          </div>

          {chosenOpt ? (
            <div
              role="status"
              className={`mt-4 flex items-start gap-2.5 text-sm ${
                chosenOpt.isCorrect ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {chosenOpt.isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{chosenOpt.feedback}</span>
            </div>
          ) : null}
        </ChalkboardSurface>
      )}
    </div>
  )
}
