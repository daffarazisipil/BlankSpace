import { createContext, useContext } from 'react'
import type { UserProfile, UserRole } from '../types/domain'

export interface SignInResult {
  ok: boolean
  role?: UserRole
  error?: string
}

export interface AuthContextValue {
  isConfigured: boolean
  configError: string | null
  isLoading: boolean
  profile: UserProfile | null
  authError: string | null
  signIn: (email: string, password: string) => Promise<SignInResult>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider')
  }
  return ctx
}
