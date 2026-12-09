import { ArrowLeft, Compass } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PracticeExerciseStudio } from '../components/practice/PracticeExerciseStudio'
import { getPracticeByLessonId, getPracticeQuestionCount } from '../data/practiceRegistry'
import { audioController } from '../lib/audioController'
import { chalkSfx } from '../lib/chalkSfx'

export function PracticePage() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const navigate = useNavigate()
  const [isDark, setIsDark] = useState(true)

  const exercise = getPracticeByLessonId(lessonId)

  if (!exercise) {
    return (
      <div
        data-dashboard-theme="dark"
        className="flex min-h-screen flex-col items-center justify-center bg-[#101115] px-6 text-center text-[#f4f3ef]"
      >
        <p className="font-hud text-[11px] font-semibold uppercase tracking-[0.16em] text-[#60a5fa]">
          Studio Latihan · blankspace
        </p>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
          Paket latihan untuk bab ini sedang disiapkan
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#9ea2b0]">
          Saat ini paket latihan interaktif perdana sudah tersedia penuh untuk{' '}
          <strong className="text-[#f4f3ef]">Gerak Lurus &amp; Bahasa Grafik</strong>.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/practice/phy-05-motion-1d"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#f4f3ef] px-5 text-sm font-bold text-[#101115] transition-opacity hover:opacity-90"
          >
            <span>
              Buka Latihan Gerak Lurus ({getPracticeQuestionCount('phy-05-motion-1d')} Soal)
            </span>
          </Link>
          <Link
            to="/mindmap"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#2a2e3a] px-4 text-sm font-semibold text-[#d8dae2] transition-colors hover:border-[#4b5163] hover:text-white"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Mindmap</span>
          </Link>
        </div>
        {lessonId ? (
          <Link
            to={`/lesson/${lessonId}`}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9ea2b0] hover:text-[#f4f3ef]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Modul</span>
          </Link>
        ) : null}
      </div>
    )
  }

  return (
    <PracticeExerciseStudio
      exercise={exercise}
      isDark={isDark}
      onToggleTheme={() => {
        chalkSfx.unlockAudio()
        chalkSfx.switchClick(!isDark)
        setIsDark((prev) => !prev)
      }}
      backLabel="Mindmap"
      onBack={() => {
        audioController.stop()
        chalkSfx.unlockAudio()
        chalkSfx.tick()
        navigate('/mindmap')
      }}
      lessonBackLabel="Ulas Kembali Modul"
      onBackToLesson={
        exercise.lessonId
          ? () => {
              audioController.stop()
              chalkSfx.unlockAudio()
              chalkSfx.tick()
              navigate(`/lesson/${exercise.lessonId}`)
            }
          : undefined
      }
    />
  )
}
