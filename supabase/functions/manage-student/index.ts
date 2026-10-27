// ============================================================================
// SUPABASE EDGE FUNCTION: manage-student
// Digunakan khusus oleh Pengajar untuk membuat akun login siswa dan mereset
// kata sandi siswa secara aman di sisi server tanpa mengekspos service_role key
// ke browser dan tanpa mengeluarkan (logout) sesi pengajar yang sedang aktif.
//
// Cara pasang mudah (tanpa CLI):
// 1. Buka Dashboard Supabase -> menu "Edge Functions" -> "Deploy a new function" -> "Via Editor"
// 2. Beri nama fungsi persis: manage-student
// 3. Tempel seluruh kode file ini, lalu klik "Deploy function".
// ============================================================================

import { createClient } from 'jsr:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })
}

const VALID_GRADES = new Set(['Kelas X', 'Kelas XI', 'Kelas XII'])

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Metode HTTP tidak didukung.' }, 405)
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return jsonResponse({ ok: false, error: 'Sesi otorisasi tidak ditemukan.' }, 401)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
      return jsonResponse(
        { ok: false, error: 'Konfigurasi server Edge Function belum lengkap.' },
        500,
      )
    }

    // 1. Verifikasi token JWT pemanggil dan pastikan pemanggil adalah pengajar aktif
    const callerClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const {
      data: { user: callerUser },
      error: callerAuthError,
    } = await callerClient.auth.getUser()

    if (callerAuthError || !callerUser) {
      return jsonResponse({ ok: false, error: 'Sesi login tidak valid atau telah berakhir.' }, 401)
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const { data: callerProfile, error: callerProfileErr } = await adminClient
      .from('profiles')
      .select('id, role, is_active')
      .eq('id', callerUser.id)
      .maybeSingle()

    if (
      callerProfileErr ||
      !callerProfile ||
      callerProfile.role !== 'teacher' ||
      !callerProfile.is_active
    ) {
      return jsonResponse(
        { ok: false, error: 'Akses ditolak: Hanya pengajar aktif yang dapat mengelola akun siswa.' },
        403,
      )
    }

    const payload = await req.json()
    const action = String(payload?.action ?? '')

    // AKSI 1: Buat akun siswa baru
    if (action === 'create_student') {
      const fullName = String(payload?.fullName ?? '').trim()
      const email = String(payload?.email ?? '').trim().toLowerCase()
      const password = String(payload?.password ?? '')
      const gradeLevel = String(payload?.gradeLevel ?? '').trim()

      if (fullName.length < 2) {
        return jsonResponse({ ok: false, error: 'Nama lengkap siswa minimal 2 karakter.' })
      }
      if (!email.includes('@') || email.length < 5) {
        return jsonResponse({ ok: false, error: 'Format alamat email siswa tidak valid.' })
      }
      if (password.length < 6) {
        return jsonResponse({ ok: false, error: 'Kata sandi awal minimal 6 karakter.' })
      }
      if (!VALID_GRADES.has(gradeLevel)) {
        return jsonResponse({ ok: false, error: 'Pilih jenjang Kelas X, Kelas XI, atau Kelas XII.' })
      }

      const { data: createdAuth, error: createError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
          grade_level: gradeLevel,
        },
      })

      if (createError || !createdAuth.user) {
        const msg = createError?.message?.toLowerCase() ?? ''
        if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
          return jsonResponse({
            ok: false,
            error: 'Alamat email tersebut sudah terdaftar pada akun lain.',
          })
        }
        return jsonResponse({
          ok: false,
          error: createError?.message ?? 'Gagal membuat akun autentikasi siswa.',
        })
      }

      // Pastikan baris public.profiles tersinkronisasi lengkap
      const { data: profileRow, error: upsertErr } = await adminClient
        .from('profiles')
        .upsert(
          {
            id: createdAuth.user.id,
            full_name: fullName,
            email,
            role: 'student',
            grade_level: gradeLevel,
            is_active: true,
          },
          { onConflict: 'id' },
        )
        .select('id, full_name, email, role, grade_level, is_active, created_at')
        .single()

      if (upsertErr || !profileRow) {
        return jsonResponse({
          ok: false,
          error: 'Akun dibuat, tetapi gagal memperbarui detail profil siswa.',
        })
      }

      return jsonResponse({ ok: true, student: profileRow })
    }

    // AKSI 2: Reset kata sandi siswa
    if (action === 'reset_student_password') {
      const studentId = String(payload?.studentId ?? '').trim()
      const newPassword = String(payload?.newPassword ?? '')

      if (!studentId) {
        return jsonResponse({ ok: false, error: 'ID siswa wajib diisi.' })
      }
      if (newPassword.length < 6) {
        return jsonResponse({ ok: false, error: 'Kata sandi baru minimal 6 karakter.' })
      }

      const { data: targetProfile } = await adminClient
        .from('profiles')
        .select('id, role')
        .eq('id', studentId)
        .maybeSingle()

      if (!targetProfile || targetProfile.role !== 'student') {
        return jsonResponse({ ok: false, error: 'Akun siswa tidak ditemukan.' })
      }

      const { error: resetErr } = await adminClient.auth.admin.updateUserById(studentId, {
        password: newPassword,
      })

      if (resetErr) {
        return jsonResponse({
          ok: false,
          error: resetErr.message ?? 'Gagal memperbarui kata sandi siswa.',
        })
      }

      return jsonResponse({ ok: true })
    }

    return jsonResponse({ ok: false, error: 'Aksi pengelolaan siswa tidak dikenali.' })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan internal server.'
    return jsonResponse({ ok: false, error: message }, 500)
  }
})
