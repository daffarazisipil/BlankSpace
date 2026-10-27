import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? ''
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? ''

function detectConfigIssue(url: string, key: string): string | null {
  if (!url && !key) {
    return null
  }
  if (!url || !key) {
    return 'VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY harus diisi keduanya di file .env.local.'
  }
  if (url === 'https://your-project-id.supabase.co' || key === 'your-public-anon-key') {
    return null
  }
  if (!url.startsWith('https://') || !url.includes('.supabase.co')) {
    return 'Format VITE_SUPABASE_URL tidak valid. Gunakan URL https://<project-id>.supabase.co dari Dashboard Supabase.'
  }
  if (key.startsWith('sb_secret_') || key.toLowerCase().includes('service_role')) {
    return 'PERINGATAN KEAMANAN: Kunci rahasia (secret / service_role) terdeteksi di frontend! Segera ganti dengan anon / publishable key.'
  }
  return null
}

export const supabaseConfigError: string | null = detectConfigIssue(rawUrl, rawAnonKey)

export const isSupabaseConfigured: boolean =
  Boolean(rawUrl && rawAnonKey) &&
  rawUrl !== 'https://your-project-id.supabase.co' &&
  rawAnonKey !== 'your-public-anon-key' &&
  supabaseConfigError === null

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
