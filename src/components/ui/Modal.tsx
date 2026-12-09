import { X } from 'lucide-react'
import { useEffect, useId, type ReactNode } from 'react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  dark?: boolean
}

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  dark = false,
}: ModalProps) {
  const titleId = useId()

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
          dark
            ? 'border-white/15 bg-[#15161b] text-[#f2f1ee]'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div
          className={`flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-6 ${
            dark ? 'border-white/12' : 'border-slate-200'
          }`}
        >
          <div>
            <h2
              id={titleId}
              className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}
            >
              {title}
            </h2>
            {subtitle ? (
              <p className={`mt-0.5 text-xs ${dark ? 'text-white/55' : 'text-slate-500'}`}>
                {subtitle}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela dialog"
            className={`rounded-lg p-1.5 cursor-pointer ${
              dark
                ? 'text-white/60 hover:bg-white/10 hover:text-white'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
            }`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

        {footer ? (
          <div
            className={`flex flex-wrap items-center justify-end gap-3 border-t px-5 py-3.5 sm:px-6 ${
              dark ? 'border-white/12 bg-[#111216]' : 'border-slate-200 bg-slate-50'
            }`}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}
