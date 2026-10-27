import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { isSupabaseConfigured, supabase, supabaseConfigError } from '../lib/supabase'
import type { GradeLevel, UserProfile, UserRole } from '../types/domain'
import { AuthContext, type SignInResult } from './authContextStore'

interface ProfileRow {
  id: string
  full_name: string
  email: string
  role: UserRole
  grade_level: GradeLevel | null
  is_active: boolean
  created_at: string
}

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    gradeLevel: row.grade_level,
    isActive: row.is_active,
    joinedAt: row.created_at ? row.created_at.slice(0, 10) : '',
  }
}

async function fetchUserProfileById(userId: string): Promise<{
  profile: UserProfile | null
  error: string | null
}> {
  if (!supabase) {
    return { profile: null, error: null }
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, grade_level, is_active, created_at')
    .eq('id', userId)
    .maybeSingle<ProfileRow>()

  if (error) {
    return {
      profile: null,
      error:
        'Gagal memuat profil pengguna dari database. Pastikan skrip supabase/schema.sql sudah dijalankan di SQL Editor Supabase.',
    }
  }

  if (!data) {
    return {
      profile: null,
      error:
        'Profil akun belum ditemukan pada tabel public.profiles. Pastikan trigger schema.sql sudah aktif.',
    }
  }

  return { profile: mapProfileRow(data), error: null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessionUserId, setSessionUserId] = useState<string | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured)
  const [authError, setAuthError] = useState<string | null>(null)

  const syncProfileForUser = useCallback(async (uid: string) => {
    const { profile: fetchedProfile, error } = await fetchUserProfileById(uid)

    if (error || !fetchedProfile) {
      setProfile(null)
      setAuthError(error)
      setIsLoading(false)
      return
    }

    if (!fetchedProfile.isActive) {
      await supabase?.auth.signOut()
      setProfile(null)
      setSessionUserId(null)
      setAuthError('Akun Anda sedang dinonaktifkan oleh pengajar.')
      setIsLoading(false)
      return
    }

    setAuthError(null)
    setProfile(fetchedProfile)
    setIsLoading(false)
  }, [])

  useEffect(() => {
    if (!supabase) {
      return
    }

    let mounted = true

    void supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      const uid = data.session?.user?.id ?? null
      setSessionUserId(uid)
      if (!uid) {
        setProfile(null)
        setIsLoading(false)
        return
      }
      await syncProfileForUser(uid)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      const uid = session?.user?.id ?? null
      setSessionUserId(uid)
      if (!uid) {
        setProfile(null)
        setIsLoading(false)
        return
      }
      // Defer ke macrotask berikutnya agar tidak memblokir lock internal Supabase Auth
      setTimeout(() => {
        if (mounted) {
          void syncProfileForUser(uid)
        }
      }, 0)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [syncProfileForUser])

  const refreshProfile = useCallback(async () => {
    if (!sessionUserId) return
    setIsLoading(true)
    await syncProfileForUser(sessionUserId)
  }, [sessionUserId, syncProfileForUser])

  const signIn = async (email: string, password: string): Promise<SignInResult> => {
    if (!supabase) {
      return {
        ok: false,
        error: 'Konfigurasi Supabase belum diisi pada file .env.local.',
      }
    }

    setAuthError(null)
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error || !data.user) {
      return {
        ok: false,
        error: 'Email atau kata sandi tidak sesuai, atau akun belum terdaftar.',
      }
    }

    const { profile: fetchedProfile, error: profileErr } = await fetchUserProfileById(data.user.id)

    if (profileErr || !fetchedProfile) {
      await supabase.auth.signOut()
      return {
        ok: false,
        error:
          profileErr ??
          'Data profil pengguna tidak ditemukan. Jalankan supabase/schema.sql terlebih dahulu.',
      }
    }

    if (!fetchedProfile.isActive) {
      await supabase.auth.signOut()
      return {
        ok: false,
        error: 'Akun siswa ini sedang dinonaktifkan oleh pengajar.',
      }
    }

    setSessionUserId(data.user.id)
    setProfile(fetchedProfile)
    setIsLoading(false)
    return { ok: true, role: fetchedProfile.role }
  }

  const signOut = async () => {
    setAuthError(null)
    if (supabase) {
      await supabase.auth.signOut()
    }
    setProfile(null)
    setSessionUserId(null)
  }

  return (
    <AuthContext.Provider
      value={{
        isConfigured: isSupabaseConfigured,
        configError: supabaseConfigError,
        isLoading,
        profile,
        authError,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
