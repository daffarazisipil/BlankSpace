import { AlertTriangle, Info } from 'lucide-react'
import { useAuth } from '../../context/authContextStore'

export function DemoBanner() {
  const { isConfigured, configError } = useAuth()

  if (configError) {
    return (
      <div
        role="alert"
        className="border-b border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-900 sm:px-6"
      >
        <div className="mx-auto flex max-w-6xl items-start gap-2 sm:items-center">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700 sm:mt-0" />
          <p className="font-medium">{configError}</p>
        </div>
      </div>
    )
  }

  if (isConfigured) {
    return null
  }

  return (
    <div
      role="status"
      className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:px-6"
    >
      <div className="mx-auto flex max-w-6xl items-start gap-2 sm:items-center">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 sm:mt-0" />
        <p>
          <span className="font-semibold">Konfigurasi Environment Diperlukan:</span> Atur{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">VITE_SUPABASE_URL</code> dan{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">VITE_SUPABASE_ANON_KEY</code>{' '}
          pada environment variables atau file <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">.env.local</code>.
        </p>
      </div>
    </div>
  )
}
