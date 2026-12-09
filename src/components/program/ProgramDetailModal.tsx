import { BookOpen, Calendar, CheckCircle2, Clock, Users } from 'lucide-react'
import type { BimbelProgram } from '../../types/domain'
import { Badge, LevelBadge } from '../ui/Badge'
import { Button, ButtonLink } from '../ui/Button'
import { Modal } from '../ui/Modal'

interface ProgramDetailModalProps {
  program: BimbelProgram | null
  onClose: () => void
}

export function ProgramDetailModal({ program, onClose }: ProgramDetailModalProps) {
  if (!program) return null

  return (
    <Modal
      isOpen={Boolean(program)}
      onClose={onClose}
      title={program.title}
      subtitle={`${program.subject} • ${program.gradeRange} • ${program.category}`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Tutup
          </Button>
          <ButtonLink to="/daftar" variant="primary" size="sm" onClick={onClose}>
            Daftar Program (UI Demo)
          </ButtonLink>
        </>
      }
    >
      <div className="space-y-5 text-sm text-slate-700">
        <div className="flex flex-wrap items-center gap-2">
          <LevelBadge level={program.level} />
          <Badge variant="blue">{program.category}</Badge>
          <Badge variant="demo">Data Katalog Demo</Badge>
        </div>

        <p className="leading-relaxed text-slate-600">{program.shortDescription}</p>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-slate-500">Jadwal Kelas Live</p>
              <p className="font-semibold text-slate-900">{program.scheduleSummary}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-slate-500">Intensitas Belajar</p>
              <p className="font-semibold text-slate-900">
                {program.sessionsPerWeek} sesi/pekan ({program.sessionDurationMinutes} menit)
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-slate-500">Cakupan Materi</p>
              <p className="font-semibold text-slate-900">
                {program.totalModules} Modul Terstruktur
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-slate-500">Pengajar &amp; Kuota</p>
              <p className="font-semibold text-slate-900">
                {program.mentorName} (Maks. {program.classCapacity} siswa)
              </p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-900">Pokok Bahasan Silabus</h3>
          <ol className="mt-2.5 space-y-2">
            {program.syllabusTopics.map((topic, index) => (
              <li
                key={topic}
                className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">
                  {index + 1}
                </span>
                <span className="text-slate-700">{topic}</span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-900">Pendampingan yang Didapatkan</h3>
          <ul className="mt-2 space-y-1.5">
            {program.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <strong>Catatan Fase 1:</strong> Pendaftaran dan pembayaran program nyata belum aktif pada
          MVP Fase 1. Anda tetap dapat meninjau alur UI pendaftaran melalui tombol di bawah.
        </p>
      </div>
    </Modal>
  )
}
