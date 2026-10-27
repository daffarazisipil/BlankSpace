import { supabase } from '../lib/supabase'
import type { GradeLevel, UserProfile, UserRole } from '../types/domain'

interface StudentProfileRow {
  id: string
  full_name: string
  email: string
  role: UserRole
  grade_level: GradeLevel | null
  is_active: boolean
  created_at: string
}

interface ManageStudentResponse {
  ok: boolean
  error?: string
  student?: StudentProfileRow
}

const PROFILE_COLUMNS = 'id, full_name, email, role, grade_level, is_active, created_at'

function mapStudentRow(row: StudentProfileRow): UserProfile {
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

function requireSupabaseClient() {
  if (!supabase) {
    throw new Error('Koneksi Supabase belum terkonfigurasi.')
  }
  return supabase
}

export async function fetchStudents(): Promise<UserProfile[]> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('role', 'student')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Gagal memuat daftar siswa: ${error.message}`)
  }

  return ((data as StudentProfileRow[] | null) ?? []).map(mapStudentRow)
}

export async function updateStudentProfile(
  studentId: string,
  input: { fullName: string; gradeLevel: GradeLevel },
): Promise<UserProfile> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('profiles')
    .update({
      full_name: input.fullName.trim(),
      grade_level: input.gradeLevel,
    })
    .eq('id', studentId)
    .eq('role', 'student')
    .select(PROFILE_COLUMNS)
    .single<StudentProfileRow>()

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal memperbarui profil siswa.')
  }

  return mapStudentRow(data)
}

export async function setStudentActiveStatus(
  studentId: string,
  isActive: boolean,
): Promise<UserProfile> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('profiles')
    .update({ is_active: isActive })
    .eq('id', studentId)
    .eq('role', 'student')
    .select(PROFILE_COLUMNS)
    .single<StudentProfileRow>()

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal mengubah status aktif siswa.')
  }

  return mapStudentRow(data)
}

async function parseEdgeFunctionError(err: unknown): Promise<string> {
  if (err && typeof err === 'object' && 'context' in err) {
    const ctx = (err as { context?: Response }).context
    if (ctx && typeof ctx.json === 'function') {
      if (ctx.status === 404) {
        return 'Fungsi server "manage-student" belum dipasang di Supabase. Silakan pasang lewat menu Edge Functions -> Via Editor di Dashboard Supabase (lihat Langkah 6 pada supabase/SETUP_SUPABASE.md).'
      }
      try {
        const body = (await ctx.json()) as { error?: string }
        if (body?.error) return body.error
      } catch {
        // lanjut ke pesan bawaan
      }
    }
  }
  if (err instanceof Error) {
    if (
      err.message.includes('Failed to send a request to the Edge Function') ||
      err.message.includes('FunctionsFetchError')
    ) {
      return 'Fungsi server "manage-student" belum ditemukan/aktif. Pasang file supabase/functions/manage-student/index.ts melalui menu Edge Functions -> Via Editor di Dashboard Supabase (Langkah 6 pada supabase/SETUP_SUPABASE.md).'
    }
    return err.message
  }
  return 'Gagal menghubungi fungsi pengelolaan akun siswa.'
}

export async function createStudentAccount(input: {
  fullName: string
  email: string
  password: string
  gradeLevel: GradeLevel
}): Promise<UserProfile> {
  const client = requireSupabaseClient()

  const { data, error } = await client.functions.invoke<ManageStudentResponse>(
    'manage-student',
    {
      body: {
        action: 'create_student',
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
        gradeLevel: input.gradeLevel,
      },
    },
  )

  if (error) {
    throw new Error(await parseEdgeFunctionError(error))
  }

  if (!data?.ok || !data.student) {
    throw new Error(data?.error ?? 'Gagal membuat akun siswa baru.')
  }

  return mapStudentRow(data.student)
}

export async function resetStudentPassword(
  studentId: string,
  newPassword: string,
): Promise<void> {
  const client = requireSupabaseClient()

  const { data, error } = await client.functions.invoke<ManageStudentResponse>(
    'manage-student',
    {
      body: {
        action: 'reset_student_password',
        studentId,
        newPassword,
      },
    },
  )

  if (error) {
    throw new Error(await parseEdgeFunctionError(error))
  }

  if (!data?.ok) {
    throw new Error(data?.error ?? 'Gagal mereset kata sandi siswa.')
  }
}
