import { Info } from 'lucide-react'
import type { ReactNode } from 'react'

interface DemoBannerProps {
  title: string
  description: string
  actions?: ReactNode
  compact?: boolean
  dark?: boolean
}

export function DemoBanner({
  title,
  description,
  actions,
  compact = false,
  dark = false,
}: DemoBannerProps) {
  return (
    <div
      role="status"
      aria-label="Informasi mode demonstrasi"
      className={`rounded-xl border ${
        dark
          ? 'border-amber-400/30 bg-amber-400/10 text-amber-100'
          : 'border-amber-300 bg-amber-50/90 text-amber-950'
      } ${compact ? 'px-4 py-3' : 'p-4 sm:px-5 sm:py-4'}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
              dark
                ? 'bg-amber-400/15 text-amber-300'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="text-sm">
            <p className={`font-semibold ${dark ? 'text-amber-200' : 'text-amber-950'}`}>
              {title}
            </p>
            <p
              className={`mt-0.5 leading-relaxed ${
                dark ? 'text-amber-100/80' : 'text-amber-900/90'
              }`}
            >
              {description}
            </p>
          </div>
        </div>
        {actions ? <div className="shrink-0 pl-10 sm:pl-0">{actions}</div> : null}
      </div>
    </div>
  )
}
