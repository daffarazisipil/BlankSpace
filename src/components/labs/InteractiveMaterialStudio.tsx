import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Menu,
  Moon,
  Sun,
  X,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import type { StudyMaterial } from '../../types/domain'
import { ChalkboardSurface } from '../ui/ChalkboardSurface'
import { MathFormula } from '../ui/MathFormula'
import { MathText } from '../ui/MathRoot'
import { DerivedUnitBuilderLab } from './DerivedUnitBuilderLab'
import { DerivativeLab } from './DerivativeLab'
import { EquilibriumLab } from './EquilibriumLab'
import { KinematicsAnatomyBoard } from './KinematicsAnatomyBoard'
import { KinematicsGraphLab } from './KinematicsGraphLab'
import { KinematicsPitfallDiagrams } from './KinematicsPitfallDiagrams'
import { KinematicsQuantitiesAnatomyBoard } from './KinematicsQuantitiesAnatomyBoard'
import { KinematicsQuantitiesLab } from './KinematicsQuantitiesLab'
import { TextEvidenceLab } from './TextEvidenceLab'
import { ThermodynamicsLab } from './ThermodynamicsLab'
import { UnitsFoundingFathersBoard } from './UnitsFoundingFathersBoard'
import { UnitsPitfallDiagrams } from './UnitsPitfallDiagrams'
import { VectorAnatomyBoard } from './VectorAnatomyBoard'
import { VectorGridLab } from './VectorGridLab'
import { VectorPitfallDiagrams } from './VectorPitfallDiagrams'
import { VectorResultantLab } from './VectorResultantLab'
import { VectorResultantPitfalls } from './VectorResultantPitfalls'
import { VectorTriangleAnatomyBoard } from './VectorTriangleAnatomyBoard'

export interface InteractiveMaterialStudioProps {
  material: StudyMaterial
  isDark: boolean
  isCompleted: boolean
  onBack: () => void
  onToggleTheme?: () => void
  onMarkComplete?: (materialId: string) => void
  onGoToPractice?: (practiceId?: string) => void
}

type StudioStage = 1 | 2 | 3 | 4 | 5

function getStageList(material: StudyMaterial): Array<{ step: StudioStage; label: string }> {
  if (!material.guidedLesson) {
    return [
      { step: 1, label: 'Observasi Ilmuwan' },
      { step: 2, label: 'Eksperimen Lab' },
      { step: 3, label: 'Uji Hipotesis' },
      { step: 4, label: 'Ringkasan Bab' },
    ]
  }
  if (material.labType === 'units-quantities') {
    return [
      { step: 1, label: 'Peta Konsep' },
      { step: 2, label: '7 Besaran Pokok' },
      { step: 3, label: 'Turunkan Satuan' },
      { step: 4, label: 'Jebakan & Uji Cepat' },
      { step: 5, label: 'Ringkasan Bab' },
    ]
  }
  if (material.labType === 'vector-resultant') {
    return [
      { step: 1, label: 'Peta Konsep' },
      { step: 2, label: 'Segitiga Bantu' },
      { step: 3, label: 'Turunkan Rumus' },
      { step: 4, label: 'Jebakan & Uji Cepat' },
      { step: 5, label: 'Ringkasan Bab' },
    ]
  }
  if (material.labType === 'kinematics-quantities') {
    return [
      { step: 1, label: 'Peta Konsep' },
      { step: 2, label: 'Pasangan Besaran' },
      { step: 3, label: 'Papan Lintasan' },
      { step: 4, label: 'Jebakan & Uji Cepat' },
      { step: 5, label: 'Ringkasan Bab' },
    ]
  }
  if (material.labType === 'kinematics-glb-glbb') {
    return [
      { step: 1, label: 'Peta Konsep' },
      { step: 2, label: 'Tabel & Rumus' },
      { step: 3, label: 'Papan Grafik' },
      { step: 4, label: 'Jebakan & Uji Cepat' },
      { step: 5, label: 'Ringkasan Bab' },
    ]
  }
  return [
    { step: 1, label: 'Peta Konsep' },
    { step: 2, label: 'Anatomi Panah' },
    { step: 3, label: 'Papan Menggambar' },
    { step: 4, label: 'Jebakan & Uji Cepat' },
    { step: 5, label: 'Ringkasan Bab' },
  ]
}

export function InteractiveMaterialStudio({
  material,
  isDark,
  isCompleted,
  onBack,
  onToggleTheme,
  onMarkComplete,
  onGoToPractice,
}: InteractiveMaterialStudioProps) {
  const guided = material.guidedLesson
  const stages = getStageList(material)
  const totalStages = stages.length

  const [stage, setStage] = useState<StudioStage>(1)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null)
  const [selectedAnalogyId, setSelectedAnalogyId] = useState<string>(
    guided?.concreteAnalogies[0]?.id ?? ''
  )

  const selectedOption =
    material.discoveryCheck.options.find((opt) => opt.id === selectedOptionId) ?? null
  const activeAnalogy =
    guided?.concreteAnalogies.find((a) => a.id === selectedAnalogyId) ??
    guided?.concreteAnalogies[0] ??
    null

  const currentIndex = stages.findIndex((s) => s.step === stage)
  const prevStageItem = currentIndex > 0 ? stages[currentIndex - 1] : null
  const nextStageItem = currentIndex < stages.length - 1 ? stages[currentIndex + 1] : null

  const goToStage = (next: StudioStage) => {
    setStage(next)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Palette aligned 100% with Opsi 2 Clean Frame & Left Rail (#101115 / #0c0d10) + Light Mode
  const focusRing = isDark
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4f3ef]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101115]'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101115] focus-visible:ring-offset-2 focus-visible:ring-offset-white'
  const pageBg = isDark ? 'bg-[#101115] text-[#f4f3ef]' : 'bg-white text-[#101115]'
  const railBg = isDark
    ? 'border-[#1f222a] bg-[#0c0d10] text-[#f4f3ef]'
    : 'border-[#e6e4dd] bg-[#fafaf8] text-[#101115]'
  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const faintCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const primaryBtnCls = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-opacity cursor-pointer ${focusRing} ${
    isDark
      ? 'bg-[#f4f3ef] text-[#101115] hover:opacity-90'
      : 'bg-[#101115] text-white hover:bg-slate-800'
  }`
  const ghostBtnCls = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors cursor-pointer ${focusRing} ${
    isDark
      ? 'text-[#9ea2b0] hover:bg-white/[0.05] hover:text-[#f4f3ef]'
      : 'text-[#52555f] hover:bg-black/[0.04] hover:text-[#101115]'
  }`

  const renderLab = () => {
    switch (material.labType) {
      case 'units-quantities':
        return <DerivedUnitBuilderLab isDark={isDark} />
      case 'vector':
        return <VectorGridLab isDark={isDark} />
      case 'vector-resultant':
        return <VectorResultantLab isDark={isDark} />
      case 'kinematics-quantities':
        return <KinematicsQuantitiesLab isDark={isDark} />
      case 'kinematics-glb-glbb':
        return <KinematicsGraphLab isDark={isDark} />
      case 'derivative':
        return <DerivativeLab isDark={isDark} />
      case 'equilibrium':
        return <EquilibriumLab isDark={isDark} />
      case 'thermodynamics':
        return <ThermodynamicsLab isDark={isDark} />
      case 'text-evidence':
        return <TextEvidenceLab isDark={isDark} />
    }
  }

  const renderAnatomyBoard = () => {
    if (material.labType === 'units-quantities') {
      return <UnitsFoundingFathersBoard isDark={isDark} />
    }
    if (material.labType === 'vector-resultant') {
      return <VectorTriangleAnatomyBoard isDark={isDark} />
    }
    if (material.labType === 'kinematics-quantities') {
      return <KinematicsQuantitiesAnatomyBoard isDark={isDark} />
    }
    if (material.labType === 'kinematics-glb-glbb') {
      return <KinematicsAnatomyBoard isDark={isDark} />
    }
    return <VectorAnatomyBoard isDark={isDark} />
  }

  const renderPitfalls = () => {
    if (!guided) return null
    if (material.labType === 'units-quantities') {
      return <UnitsPitfallDiagrams isDark={isDark} pitfalls={guided.pitfalls} />
    }
    if (material.labType === 'vector-resultant') {
      return <VectorResultantPitfalls isDark={isDark} pitfalls={guided.pitfalls} />
    }
    if (
      material.labType === 'kinematics-glb-glbb' ||
      material.labType === 'kinematics-quantities'
    ) {
      return <KinematicsPitfallDiagrams isDark={isDark} pitfalls={guided.pitfalls} />
    }
    return <VectorPitfallDiagrams isDark={isDark} pitfalls={guided.pitfalls} />
  }

  const getStageHeadline = (): { title: string; subtitle: string } => {
    if (!guided) {
      if (stage === 1) {
        return { title: material.scientistStory.personaTitle, subtitle: material.title }
      }
      if (stage === 2) {
        return { title: 'Eksperimen interaktif', subtitle: material.scientistStory.experimentGoal }
      }
      if (stage === 3) {
        return {
          title: 'Uji hipotesis dari eksperimen',
          subtitle: 'Pilih simpulan yang paling cocok dengan hasil pengamatanmu.',
        }
      }
      return { title: `Ringkasan ${material.title}`, subtitle: material.summaryOverview }
    }

    if (stage === 1) {
      return {
        title: material.title,
        subtitle: 'Mulai dari gambaran besar dan contoh nyata dulu, baru masuk ke detailnya.',
      }
    }
    if (stage === 2) {
      if (material.labType === 'units-quantities') {
        return {
          title: '7 besaran pokok SI & fungsi satuan',
          subtitle: 'Klik tiap besaran di bawah untuk melihat trik huruf depan bahasa Inggrisnya.',
        }
      }
      if (material.labType === 'vector-resultant') {
        return {
          title: 'Trik segitiga siku-siku bantu O–A–B–C',
          subtitle: 'Kenali 3 modal geometri ini sebelum menurunkan rumus dari Pythagoras.',
        }
      }
      if (material.labType === 'kinematics-quantities') {
        return {
          title: 'Membedakan dua pasangan besaran kembar dalam gerak',
          subtitle: 'Bandingkan langsung Perpindahan vs Jarak dan Kecepatan vs Kelajuan.',
        }
      }
      if (material.labType === 'kinematics-glb-glbb') {
        return {
          title: 'Tabel data dan bukti kecepatan serta percepatan konstan',
          subtitle: 'Bandingkan tabel posisi GLB dan tabel kecepatan GLBB untuk melihat pola kenaikannya.',
        }
      }
      return {
        title: 'Mengenal 3 bagian anak panah vektor',
        subtitle: 'Klik bagian panah di papan tulis untuk melihat peran pangkal, panjang, dan arah.',
      }
    }
    if (stage === 3) {
      if (material.labType === 'units-quantities') {
        return {
          title: 'Turunkan satuan tanpa menghafal',
          subtitle: 'Cukup ingat definisinya → rumusnya muncul → satuannya langsung ketemu.',
        }
      }
      if (material.labType === 'vector-resultant') {
        return {
          title: 'Turunkan rumus resultan dari Pythagoras',
          subtitle: 'Ikuti alurnya langkah demi langkah, lalu uji sendiri sudut istimewa 0°–180°.',
        }
      }
      if (material.labType === 'kinematics-quantities') {
        return {
          title: 'Mengukur jarak, perpindahan, kelajuan, dan kecepatan di papan',
          subtitle: 'Ikuti contoh tukang bakso dan semut berbelok, lalu uji sendiri lintasan bolak-balik.',
        }
      }
      if (material.labType === 'kinematics-glb-glbb') {
        return {
          title: 'Membaca grafik GLB dan GLBB di papan tulis',
          subtitle: 'Amati bagaimana perbedaan label sumbu (x, v, a) mengubah makna garis miring dan mendatar.',
        }
      }
      return {
        title: 'Cara menggambar resultan vektor',
        subtitle:
          'Bandingkan langsung Poligon (ujung–pangkal) dan Jajar Genjang (pangkal–pangkal) di papan tulis.',
      }
    }
    if (stage === 4) {
      return {
        title: 'Jebakan umum & uji cepat',
        subtitle: 'Cek dua kesalahan yang paling sering terjadi, lalu jawab 1 pertanyaan singkat.',
      }
    }
    return {
      title: 'Ringkasan bab & langkah selanjutnya',
      subtitle: 'Intisari siap ulas dan ke mana materi ini akan dipakai di bab berikutnya.',
    }
  }

  const headline = getStageHeadline()

  const renderHypothesisBlock = () => (
    <div className="space-y-4">
      <p className="text-base font-semibold leading-relaxed">
        <MathText text={material.discoveryCheck.prompt} />
      </p>

      <div className="space-y-2.5">
        {material.discoveryCheck.options.map((opt) => {
          const isChosen = selectedOptionId === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              data-hypothesis-option={opt.id}
              onClick={() => setSelectedOptionId(opt.id)}
              className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-sm transition-colors cursor-pointer ${
                isChosen
                  ? opt.isCorrect
                    ? isDark
                      ? 'border-emerald-400/70 bg-emerald-500/12 text-emerald-100'
                      : 'border-emerald-500 bg-emerald-50 text-emerald-950'
                    : isDark
                      ? 'border-rose-400/70 bg-rose-500/12 text-rose-100'
                      : 'border-rose-400 bg-rose-50 text-rose-950'
                  : isDark
                    ? 'border-white/10 bg-[#181a20] text-[#e4e3de] hover:border-white/25'
                    : 'border-[#e5e2da] bg-[#fafaf8] text-[#141518] hover:border-slate-400'
              }`}
            >
              <span className="mt-0.5 font-mono text-xs font-bold uppercase opacity-65">
                {opt.id}.
              </span>
              <span className="font-medium leading-relaxed">
                <MathText text={opt.label} />
              </span>
            </button>
          )
        })}
      </div>

      {selectedOption ? (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed ${
            selectedOption.isCorrect
              ? isDark
                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                : 'border-emerald-200 bg-emerald-50 text-emerald-950'
              : isDark
                ? 'border-rose-400/35 bg-rose-500/10 text-rose-100'
                : 'border-rose-200 bg-rose-50 text-rose-950'
          }`}
        >
          {selectedOption.isCorrect ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          ) : (
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          )}
          <div>
            <p className="font-bold">
              {selectedOption.isCorrect
                ? 'Mantap, konsepnya sudah nempel.'
                : 'Belum tepat, cek lagi papan tulisnya.'}
            </p>
            <p className="mt-1 text-xs leading-relaxed sm:text-sm opacity-90">
              <MathText text={selectedOption.explanation} />
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )

  const renderOutlineContent = () => (
    <div className="flex h-full flex-col justify-between p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${mutedCls} hover:text-current`}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Semua Materi</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup daftar isi"
            className="rounded-lg p-1.5 lg:hidden cursor-pointer hover:bg-white/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div>
          <p className={`text-xs font-medium ${mutedCls}`}>
            {material.subject} · {material.chapterLabel}
          </p>
          <h2 className="mt-1 text-base font-bold leading-snug">{material.title}</h2>
        </div>

        <nav aria-label="Daftar isi materi" className="space-y-1">
          {stages.map((item) => {
            const isActive = stage === item.step
            const isPassed = stage > item.step
            return (
              <button
                key={item.step}
                type="button"
                data-studio-step={item.step}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => goToStage(item.step)}
                className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm transition-colors cursor-pointer ${focusRing} ${
                  isActive
                    ? isDark
                      ? 'bg-[#f4f3ef] font-bold text-[#101115]'
                      : 'bg-[#101115] font-bold text-white'
                    : isPassed
                      ? isDark
                        ? 'font-medium text-[#c7cad4] hover:bg-white/[0.05] hover:text-[#f4f3ef]'
                        : 'font-medium text-[#374151] hover:bg-black/[0.04] hover:text-[#101115]'
                      : isDark
                        ? 'font-medium text-[#9ea2b0] hover:bg-white/[0.05] hover:text-[#f4f3ef]'
                        : 'font-medium text-[#52555f] hover:bg-black/[0.04] hover:text-[#101115]'
                }`}
              >
                <span className="flex w-4 shrink-0 items-center justify-center text-xs">
                  {isPassed ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : `${item.step}.`}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {isCompleted ? (
        <div
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${
            isDark
              ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Selesai dipelajari</span>
        </div>
      ) : (
        <p className={`text-[11px] ${faintCls}`}>
          Data Demo Fase 1 · blankspace
        </p>
      )}
    </div>
  )

  const renderSummaryList = () => {
    const bodyTextCls = isDark ? 'text-[#d8dae2]' : 'text-[#262933]'
    const items =
      material.summaryItems && material.summaryItems.length > 0
        ? material.summaryItems
        : material.summaryPoints.map((pt, idx) => {
            const colonIdx = pt.indexOf(':')
            const hasLeadIn = colonIdx > 0 && colonIdx <= 62
            return {
              heading: hasLeadIn ? `Poin ${idx + 1}: ${pt.slice(0, colonIdx).trim()}.` : `Poin ${idx + 1}.`,
              body: hasLeadIn ? pt.slice(colonIdx + 1).trim() : pt,
              alignedLatex: undefined,
            }
          })

    return (
      <section aria-label="Intisari bab" className="max-w-[70ch] space-y-8">
        <h2 className="text-base font-bold">Intisari Bab:</h2>

        <div className="space-y-9">
          {items.map((item) => (
            <div key={item.heading} className="space-y-4">
              <p className={`text-[15px] leading-[1.8] sm:text-base ${bodyTextCls}`}>
                <strong className="font-bold text-current">
                  <MathText text={item.heading} />
                </strong>{' '}
                <MathText text={item.body} />
              </p>

              {item.alignedLatex ? (
                <div className="overflow-x-auto py-1 text-center">
                  <MathFormula
                    latex={`\\begin{aligned}${item.alignedLatex}\\end{aligned}`}
                    displayMode
                    className="inline-block text-left"
                  />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <div
      data-interactive-studio={material.id}
      data-dashboard-theme={isDark ? 'dark' : 'light'}
      className={`min-h-screen transition-colors duration-200 lg:flex ${pageBg}`}
    >
      {/* Left Lesson Outline Rail (Desktop) */}
      <aside className={`hidden border-r lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 ${railBg}`}>
        {renderOutlineContent()}
      </aside>

      {/* Mobile Lesson Outline Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className={`relative z-10 h-full w-72 max-w-[85vw] border-r shadow-2xl ${railBg}`}>
            {renderOutlineContent()}
          </aside>
        </div>
      ) : null}

      {/* Main Calm Reading & Chalkboard Area */}
      <main className="min-h-screen min-w-0 flex-1 overflow-x-clip lg:pl-64">
        <div className="mx-auto w-full max-w-[920px] px-5 py-8 sm:px-10 sm:py-12">
          {/* Quiet Top Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka daftar isi materi"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold lg:hidden cursor-pointer ${
                  isDark
                    ? 'border-white/15 bg-white/5 text-[#f4f3ef]'
                    : 'border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
                <span>Daftar Isi</span>
              </button>
              <span className={`text-xs font-semibold ${mutedCls}`}>
                Bagian {stage} dari {totalStages}
              </span>
            </div>

            {onToggleTheme ? (
              <button
                type="button"
                onClick={onToggleTheme}
                data-theme-toggle="true"
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${mutedCls} hover:text-current`}
              >
                {isDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mode Putih</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Papan Hitam</span>
                  </>
                )}
              </button>
            ) : null}
          </div>

          {/* Clean Title + Subtitle */}
          <header className="mt-6">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{headline.title}</h1>
            <p className={`mt-2 text-sm leading-relaxed sm:text-base ${mutedCls}`}>
              <MathText text={headline.subtitle} />
            </p>
          </header>

          {/* STAGE CONTENT */}
          <div className="mt-8 space-y-7">
            {guided ? (
              <>
                {/* STAGE 1: PETA KONSEP */}
                {stage === 1 ? (
                  <>
                    <p className={`text-sm leading-relaxed sm:text-base ${mutedCls}`}>
                      <MathText text={guided.macroContext} />
                    </p>

                    <ChalkboardSurface isDark={isDark} className="p-6 sm:p-8">
                      <div className="text-center">
                        <p className="text-base font-bold">{guided.conceptRoot.term}</p>
                        <p className={`mx-auto mt-1 max-w-lg text-sm ${mutedCls}`}>
                          {guided.conceptRoot.definition}
                        </p>
                      </div>

                      <div
                        className={`mt-6 grid grid-cols-1 divide-y border-t pt-6 md:grid-cols-2 md:divide-x md:divide-y-0 ${
                          isDark
                            ? 'divide-[#242731] border-[#242731]'
                            : 'divide-[#e6e4dd] border-[#e6e4dd]'
                        }`}
                      >
                        {guided.conceptRoot.branches.map((branch, idx) => (
                          <div
                            key={branch.id}
                            className={`text-left ${
                              idx === 0 ? 'pb-5 md:pr-6 md:pb-0' : 'pt-5 md:pt-0 md:pl-6'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold">{branch.term}</span>
                              {branch.isFocus ? (
                                <span
                                  className={`text-xs font-semibold ${
                                    isDark ? 'text-[#f2726f]' : 'text-[#b91c1c]'
                                  }`}
                                >
                                  Fokus bab ini
                                </span>
                              ) : null}
                            </div>
                            <p className={`mt-1 text-xs leading-relaxed ${mutedCls}`}>
                              {branch.tagline}
                            </p>
                            <p className="mt-3 text-xs leading-relaxed opacity-90">
                              <MathText text={branch.examples.join(' · ')} />
                            </p>
                          </div>
                        ))}
                      </div>
                    </ChalkboardSurface>

                    {/* Simple Analogies Pills */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {guided.concreteAnalogies.map((item) => {
                          const active = activeAnalogy?.id === item.id
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setSelectedAnalogyId(item.id)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? isDark
                                    ? 'border-[#f4f3ef] bg-[#f4f3ef] text-[#121316]'
                                    : 'border-[#141518] bg-[#141518] text-white'
                                  : isDark
                                    ? 'border-white/12 bg-[#181a20] text-[#c7cad4] hover:border-white/25'
                                    : 'border-[#e5e2da] bg-[#f4f3ef] text-[#52555f] hover:text-[#141518]'
                              }`}
                            >
                              {item.title}
                            </button>
                          )
                        })}
                      </div>

                      {activeAnalogy ? (
                        <p className={`text-sm leading-relaxed ${mutedCls}`}>
                          <MathText text={activeAnalogy.scenario} />{' '}
                          <strong className={isDark ? 'text-[#f4f3ef]' : 'text-[#141518]'}>
                            <MathText text={activeAnalogy.takeaway} />
                          </strong>
                        </p>
                      ) : null}
                    </div>
                  </>
                ) : null}

                {/* STAGE 2: ANATOMI & ATURAN */}
                {stage === 2 ? (
                  <>
                    {renderAnatomyBoard()}
                    <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-3">
                      {guided.notationNotes.map((note) => (
                        <div key={note.label} className="space-y-1">
                          <p className="text-xs font-bold text-[#7ba4ff]">{note.label}</p>
                          <p className={`text-xs leading-relaxed ${mutedCls}`}>
                            <MathText text={note.detail} />
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : null}

                {/* STAGE 3: PAPAN TULIS INTERAKTIF */}
                {stage === 3 ? renderLab() : null}

                {/* STAGE 4: JEBAKAN UMUM & UJI CEPAT */}
                {stage === 4 ? (
                  <>
                    {renderPitfalls()}
                    <div className="border-t border-current/10 pt-6">
                      <h2 className="mb-4 text-lg font-bold">Uji cepat pemahamanmu</h2>
                      {renderHypothesisBlock()}
                    </div>
                  </>
                ) : null}

                {/* STAGE 5: RINGKASAN & LANJUTAN */}
                {stage === 5 ? (
                  <div className="space-y-12">
                    {renderSummaryList()}

                    {onGoToPractice && material.relatedPracticeId ? (
                      <div
                        className={`flex flex-col justify-between gap-5 border-t pt-8 sm:flex-row sm:items-center ${
                          isDark ? 'border-[#242731]' : 'border-[#e6e4dd]'
                        }`}
                      >
                        <div className="min-w-0 max-w-xl space-y-1.5">
                          <p className="text-base font-bold">Uji Pemahaman Lewat Latihan Soal</p>
                          <p className={`text-sm leading-relaxed ${mutedCls}`}>
                            Kerjakan soal pilihan ganda bertingkat lengkap dengan pembahasan 7
                            bagian dan visualisasi vektor.
                          </p>
                        </div>
                        <button
                          type="button"
                          data-start-chapter-practice="true"
                          onClick={() => onGoToPractice(material.relatedPracticeId)}
                          className={`shrink-0 self-start sm:self-center ${primaryBtnCls}`}
                        >
                          Kerjakan Soal &amp; Pembahasan
                        </button>
                      </div>
                    ) : null}

                    <div className="space-y-4">
                      <p className={`text-xs font-semibold ${mutedCls}`}>
                        Materi ini akan dipakai di bab berikutnya
                      </p>
                      <div
                        className={`grid grid-cols-1 divide-y border-y md:grid-cols-3 md:divide-x md:divide-y-0 ${
                          isDark
                            ? 'divide-[#242731] border-[#242731]'
                            : 'divide-[#e6e4dd] border-[#e6e4dd]'
                        }`}
                      >
                        {guided.nextChapterBridges.map((bridge, idx) => (
                          <div
                            key={bridge.chapter}
                            className={`py-5 sm:py-6 ${
                              idx === 0
                                ? 'md:pr-6'
                                : idx === 1
                                  ? 'md:px-6'
                                  : 'md:pl-6'
                            }`}
                          >
                            <p className="text-sm font-bold">{bridge.chapter}</p>
                            <p className={`mt-2 text-sm leading-relaxed ${mutedCls}`}>
                              <MathText text={bridge.reason} />
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </>
            ) : (
              /* Classic 4-stage modules */
              <>
                {stage === 1 ? (
                  <ChalkboardSurface isDark={isDark} className="space-y-4 p-6 sm:p-8">
                    <p className="text-sm leading-relaxed opacity-90 sm:text-base">
                      {material.scientistStory.observationNarrative}
                    </p>
                    <p className="text-base font-bold text-[#f6e27f]">
                      &ldquo;{material.scientistStory.mysteryQuestion}&rdquo;
                    </p>
                  </ChalkboardSurface>
                ) : null}
                {stage === 2 ? renderLab() : null}
                {stage === 3 ? renderHypothesisBlock() : null}
                {stage === 4 ? renderSummaryList() : null}
              </>
            )}
          </div>

          {/* Clean Opsi B Bottom Navigation */}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-current/10 pt-6">
            <div>
              {prevStageItem ? (
                <button
                  type="button"
                  onClick={() => goToStage(prevStageItem.step)}
                  className={ghostBtnCls}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{prevStageItem.label}</span>
                </button>
              ) : (
                <button type="button" onClick={onBack} className={ghostBtnCls}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Kembali ke Daftar Materi</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {nextStageItem ? (
                <button
                  type="button"
                  onClick={() => goToStage(nextStageItem.step)}
                  className={primaryBtnCls}
                >
                  <span>Lanjut: {nextStageItem.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <>
                  {onMarkComplete && !isCompleted ? (
                    <button
                      type="button"
                      onClick={() => onMarkComplete(material.id)}
                      className={ghostBtnCls}
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Tandai Selesai</span>
                    </button>
                  ) : null}
                  {onGoToPractice && material.relatedPracticeId ? (
                    <button
                      type="button"
                      onClick={() => onGoToPractice(material.relatedPracticeId)}
                      className={primaryBtnCls}
                    >
                      <span>Kerjakan Latihan Bab Ini</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </>
              )}
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}
