import { ArrowRight, BookOpen, Calendar, Clock, User } from 'lucide-react'
import type { BimbelProgram } from '../../types/domain'
import { Badge, LevelBadge } from '../ui/Badge'
import { Button, ButtonLink } from '../ui/Button'
import { Card } from '../ui/Card'

interface ProgramCardProps {
  program: BimbelProgram
  onSelectDetail?: (program: BimbelProgram) => void
}

export function ProgramCard({ program, onSelectDetail }: ProgramCardProps) {
  return (
    <Card padding="md" interactive className="flex h-full flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <LevelBadge level={program.level} />
            <Badge variant="neutral">{program.gradeRange}</Badge>
          </div>
          <span className="text-xs font-medium text-slate-500">{program.category}</span>
        </div>

        <h3 className="mt-3.5 text-lg font-bold leading-snug text-slate-900">
          {program.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {program.shortDescription}
        </p>

        <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <User className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
            <dt className="sr-only">Pengajar</dt>
            <dd className="font-medium text-slate-700">{program.mentorName}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
            <dt className="sr-only">Jadwal Rutin</dt>
            <dd>{program.scheduleSummary}</dd>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {program.sessionsPerWeek}x/pekan ({program.sessionDurationMinutes} menit)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {program.totalModules} modul
            </span>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
        {onSelectDetail ? (
          <Button
            variant="subtle"
            size="sm"
            fullWidth
            onClick={() => onSelectDetail(program)}
          >
            <span>Lihat Silabus &amp; Jadwal</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        ) : (
          <ButtonLink
            to={`/program?jenjang=${program.level}`}
            variant="subtle"
            size="sm"
            fullWidth
          >
            <span>Lihat di Katalog</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </ButtonLink>
        )}
      </div>
    </Card>
  )
}
