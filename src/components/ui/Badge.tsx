import type { ReactNode } from 'react'
import type { EducationLevel } from '../../types/domain'

export type BadgeVariant = 'neutral' | 'blue' | 'navy' | 'emerald' | 'amber' | 'demo'

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  navy: 'bg-navy-900 text-white border-navy-900',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  demo: 'bg-amber-50 text-amber-900 border-amber-300',
}

export function Badge({ children, variant = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-semibold ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

interface LevelBadgeProps {
  level: EducationLevel
  className?: string
}

const LEVEL_STYLES: Record<EducationLevel, string> = {
  SD: 'bg-sky-50 text-sky-800 border-sky-200',
  SMP: 'bg-blue-50 text-blue-800 border-blue-200',
  SMA: 'bg-indigo-50 text-indigo-900 border-indigo-200',
}

export function LevelBadge({ level, className = '' }: LevelBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-bold tracking-wide ${LEVEL_STYLES[level]} ${className}`}
    >
      Jenjang {level}
    </span>
  )
}
