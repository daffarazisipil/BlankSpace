import { supabase } from '../lib/supabase'
import type {
  AttendanceRecord,
  AttendanceSession,
  AttendanceStatus,
  GradeLevel,
} from '../types/domain'

interface AttendanceSessionRow {
  id: string
  session_date: string
  title: string
  grade_level: GradeLevel | 'Semua Kelas'
  notes: string
  created_at: string
}

interface AttendanceRecordRow {
  id: string
  session_id: string
  student_id: string
  status: AttendanceStatus
  note: string
  updated_at: string
}

const SESSION_COLUMNS = 'id, session_date, title, grade_level, notes, created_at'
const RECORD_COLUMNS = 'id, session_id, student_id, status, note, updated_at'

function requireSupabaseClient() {
  if (!supabase) {
    throw new Error('Koneksi Supabase belum terkonfigurasi.')
  }
  return supabase
}

function mapSessionRow(row: AttendanceSessionRow): AttendanceSession {
  return {
    id: row.id,
    sessionDate: row.session_date,
    title: row.title,
    gradeLevel: row.grade_level,
    notes: row.notes ?? '',
  }
}

function mapRecordRow(row: AttendanceRecordRow): AttendanceRecord {
  return {
    id: row.id,
    sessionId: row.session_id,
    studentId: row.student_id,
    status: row.status,
    note: row.note ?? '',
    updatedAt: row.updated_at ? row.updated_at.slice(0, 10) : '',
  }
}

export async function fetchAttendanceSessions(): Promise<AttendanceSession[]> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('attendance_sessions')
    .select(SESSION_COLUMNS)
    .order('session_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Gagal memuat daftar pertemuan absensi: ${error.message}`)
  }

  return ((data as AttendanceSessionRow[] | null) ?? []).map(mapSessionRow)
}

export async function createAttendanceSession(
  input: {
    sessionDate: string
    title: string
    gradeLevel: GradeLevel | 'Semua Kelas'
    notes: string
  },
  createdBy: string,
): Promise<AttendanceSession> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('attendance_sessions')
    .insert({
      session_date: input.sessionDate,
      title: input.title.trim(),
      grade_level: input.gradeLevel,
      notes: input.notes.trim(),
      created_by: createdBy,
    })
    .select(SESSION_COLUMNS)
    .single<AttendanceSessionRow>()

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal membuat sesi pertemuan baru.')
  }

  return mapSessionRow(data)
}

export async function deleteAttendanceSession(sessionId: string): Promise<void> {
  const client = requireSupabaseClient()
  const { error } = await client.from('attendance_sessions').delete().eq('id', sessionId)

  if (error) {
    throw new Error(`Gagal menghapus pertemuan absensi: ${error.message}`)
  }
}

export async function fetchAttendanceRecords(): Promise<AttendanceRecord[]> {
  const client = requireSupabaseClient()
  const { data, error } = await client.from('attendance_records').select(RECORD_COLUMNS)

  if (error) {
    throw new Error(`Gagal memuat catatan kehadiran: ${error.message}`)
  }

  return ((data as AttendanceRecordRow[] | null) ?? []).map(mapRecordRow)
}

export async function upsertAttendanceRecord(input: {
  sessionId: string
  studentId: string
  status: AttendanceStatus
  note: string
}): Promise<AttendanceRecord> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('attendance_records')
    .upsert(
      {
        session_id: input.sessionId,
        student_id: input.studentId,
        status: input.status,
        note: input.note.trim(),
      },
      { onConflict: 'session_id,student_id' },
    )
    .select(RECORD_COLUMNS)
    .single<AttendanceRecordRow>()

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal menyimpan catatan kehadiran siswa.')
  }

  return mapRecordRow(data)
}

export async function upsertBulkAttendanceRecords(
  inputs: Array<{
    sessionId: string
    studentId: string
    status: AttendanceStatus
    note: string
  }>,
): Promise<AttendanceRecord[]> {
  if (inputs.length === 0) return []
  const client = requireSupabaseClient()

  const rows = inputs.map((item) => ({
    session_id: item.sessionId,
    student_id: item.studentId,
    status: item.status,
    note: item.note.trim(),
  }))

  const { data, error } = await client
    .from('attendance_records')
    .upsert(rows, { onConflict: 'session_id,student_id' })
    .select(RECORD_COLUMNS)

  if (error) {
    throw new Error(`Gagal menyimpan kehadiran massal: ${error.message}`)
  }

  return ((data as AttendanceRecordRow[] | null) ?? []).map(mapRecordRow)
}
