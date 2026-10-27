import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/authContextStore'
import type { UserRole } from '../../types/domain'

interface RequireRoleProps {
  allowedRole: UserRole
  children: ReactNode
}

export function RequireRole({ allowedRole, children }: RequireRoleProps) {
  const { isConfigured, isLoading, profile } = useAuth()
  const location = useLocation()

  if (!isConfigured) {
    return <Navigate to="/login" replace />
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-5 text-center shadow-xs">
          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700" />
          <p className="mt-3 text-sm font-medium text-slate-700">Memeriksa sesi akun...</p>
        </div>
      </div>
    )
  }

  if (!profile || !profile.isActive) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (profile.role !== allowedRole) {
    const fallback = profile.role === 'teacher' ? '/pengajar/dashboard' : '/siswa/dashboard'
    return <Navigate to={fallback} replace />
  }

  return <>{children}</>
}
