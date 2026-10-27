import { supabase } from '../lib/supabase'
import type { GradeLevel, Material } from '../types/domain'

export interface MaterialPayload {
  title: string
  gradeLevel: GradeLevel
  topic: string
  summary: string
  contentText: string
  pdfUrl: string | null
  videoUrl: string | null
  isPublished: boolean
}

interface MaterialRow {
  id: string
  title: string
  grade_level: GradeLevel
  topic: string
  summary: string
  content_text: string
  pdf_url: string | null
  video_url: string | null
  is_published: boolean
  updated_at: string
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const MATERIAL_COLUMNS =
  'id, title, grade_level, topic, summary, content_text, pdf_url, video_url, is_published, updated_at'

function mapMaterialRow(row: MaterialRow): Material {
  return {
    id: row.id,
    title: row.title,
    gradeLevel: row.grade_level,
    topic: row.topic,
    summary: row.summary,
    contentText: row.content_text,
    pdfUrl: row.pdf_url,
    videoUrl: row.video_url,
    isPublished: row.is_published,
    updatedAt: row.updated_at ? row.updated_at.slice(0, 10) : '',
  }
}

function requireSupabaseClient() {
  if (!supabase) {
    throw new Error('Koneksi Supabase belum terkonfigurasi.')
  }
  return supabase
}

export async function fetchMaterials(): Promise<Material[]> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('materials')
    .select(MATERIAL_COLUMNS)
    .order('updated_at', { ascending: false })

  if (error) {
    throw new Error(`Gagal memuat daftar materi: ${error.message}`)
  }

  return ((data as MaterialRow[] | null) ?? []).map(mapMaterialRow)
}

export async function fetchMaterialById(id: string): Promise<Material | null> {
  if (!UUID_REGEX.test(id)) {
    return null
  }

  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('materials')
    .select(MATERIAL_COLUMNS)
    .eq('id', id)
    .maybeSingle<MaterialRow>()

  if (error) {
    throw new Error(`Gagal memuat detail materi: ${error.message}`)
  }

  return data ? mapMaterialRow(data) : null
}

export async function createMaterial(
  payload: MaterialPayload,
  createdBy: string,
): Promise<Material> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('materials')
    .insert({
      title: payload.title.trim(),
      grade_level: payload.gradeLevel,
      topic: payload.topic.trim(),
      summary: payload.summary.trim() || payload.title.trim(),
      content_text: payload.contentText.trim(),
      pdf_url: payload.pdfUrl?.trim() ? payload.pdfUrl.trim() : null,
      video_url: payload.videoUrl?.trim() ? payload.videoUrl.trim() : null,
      is_published: payload.isPublished,
      created_by: createdBy,
    })
    .select(MATERIAL_COLUMNS)
    .single<MaterialRow>()

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal menyimpan materi baru ke database.')
  }

  return mapMaterialRow(data)
}

export async function updateMaterial(id: string, payload: MaterialPayload): Promise<Material> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('materials')
    .update({
      title: payload.title.trim(),
      grade_level: payload.gradeLevel,
      topic: payload.topic.trim(),
      summary: payload.summary.trim() || payload.title.trim(),
      content_text: payload.contentText.trim(),
      pdf_url: payload.pdfUrl?.trim() ? payload.pdfUrl.trim() : null,
      video_url: payload.videoUrl?.trim() ? payload.videoUrl.trim() : null,
      is_published: payload.isPublished,
    })
    .eq('id', id)
    .select(MATERIAL_COLUMNS)
    .single<MaterialRow>()

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal memperbarui materi di database.')
  }

  return mapMaterialRow(data)
}

export async function setMaterialPublished(
  id: string,
  isPublished: boolean,
): Promise<Material> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('materials')
    .update({ is_published: isPublished })
    .eq('id', id)
    .select(MATERIAL_COLUMNS)
    .single<MaterialRow>()

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal memperbarui status publikasi materi.')
  }

  return mapMaterialRow(data)
}

export async function deleteMaterial(id: string): Promise<void> {
  const client = requireSupabaseClient()
  const { error } = await client.from('materials').delete().eq('id', id)

  if (error) {
    throw new Error(`Gagal menghapus materi: ${error.message}`)
  }
}
