import { supabase } from '../lib/supabase'
import type {
  GradeLevel,
  OptionKey,
  Quiz,
  QuizAttempt,
  QuizQuestionPublic,
  QuizQuestionWithKey,
  StudentQuizView,
} from '../types/domain'

export interface QuizSummary {
  id: string
  title: string
  gradeLevel: GradeLevel
  topic: string
  description: string
  isPublished: boolean
  updatedAt: string
  questionCount: number
}

export interface AttemptSummary {
  id: string
  quizId: string
  quizTitle: string
  gradeLevel: GradeLevel
  studentId: string
  studentName: string
  attemptNumber: number
  score: number
  correctCount: number
  totalQuestions: number
  submittedAt: string
}

interface QuizRowWithCount {
  id: string
  title: string
  grade_level: GradeLevel
  topic: string
  description: string
  is_published: boolean
  updated_at: string
  quiz_questions?: Array<{ id: string }> | null
}

interface QuizQuestionRow {
  id: string
  quiz_id: string
  question_order: number
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
}

interface QuizQuestionKeyRow {
  question_id: string
  correct_option: OptionKey
  explanation: string
}

interface AttemptSummaryRow {
  id: string
  quiz_id: string
  student_id: string
  attempt_number: number
  score: number
  correct_count: number
  total_questions: number
  submitted_at: string
  quizzes?: { title?: string; grade_level?: GradeLevel } | Array<{ title?: string; grade_level?: GradeLevel }> | null
  profiles?: { full_name?: string } | Array<{ full_name?: string }> | null
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function requireSupabaseClient() {
  if (!supabase) {
    throw new Error('Koneksi Supabase belum terkonfigurasi.')
  }
  return supabase
}

function formatJakartaDateTime(iso: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso.slice(0, 16)
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return formatter.format(date)
}

function mapQuizSummaryRow(row: QuizRowWithCount): QuizSummary {
  return {
    id: row.id,
    title: row.title,
    gradeLevel: row.grade_level,
    topic: row.topic,
    description: row.description,
    isPublished: row.is_published,
    updatedAt: row.updated_at ? row.updated_at.slice(0, 10) : '',
    questionCount: Array.isArray(row.quiz_questions) ? row.quiz_questions.length : 0,
  }
}

export async function fetchQuizSummaries(): Promise<QuizSummary[]> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('quizzes')
    .select('id, title, grade_level, topic, description, is_published, updated_at, quiz_questions(id)')
    .order('updated_at', { ascending: false })

  if (error) {
    throw new Error(`Gagal memuat daftar kuis: ${error.message}`)
  }

  return ((data as QuizRowWithCount[] | null) ?? []).map(mapQuizSummaryRow)
}

export async function fetchStudentQuizForAttempt(quizId: string): Promise<StudentQuizView | null> {
  if (!UUID_REGEX.test(quizId)) {
    return null
  }

  const client = requireSupabaseClient()
  const { data: quizRow, error: quizErr } = await client
    .from('quizzes')
    .select('id, title, grade_level, topic, description, is_published, updated_at')
    .eq('id', quizId)
    .eq('is_published', true)
    .maybeSingle<QuizRowWithCount>()

  if (quizErr) {
    throw new Error(`Gagal memuat informasi kuis: ${quizErr.message}`)
  }
  if (!quizRow) {
    return null
  }

  // PENTING: Hanya mengambil dari tabel quiz_questions (tanpa kunci jawaban & pembahasan)
  const { data: questionRows, error: qErr } = await client
    .from('quiz_questions')
    .select('id, quiz_id, question_order, question_text, option_a, option_b, option_c, option_d')
    .eq('quiz_id', quizId)
    .order('question_order', { ascending: true })

  if (qErr) {
    throw new Error(`Gagal memuat soal kuis: ${qErr.message}`)
  }

  const questions: QuizQuestionPublic[] = ((questionRows as QuizQuestionRow[] | null) ?? []).map(
    (q) => ({
      id: q.id,
      quizId: q.quiz_id,
      order: q.question_order,
      questionText: q.question_text,
      options: {
        A: q.option_a,
        B: q.option_b,
        C: q.option_c,
        D: q.option_d,
      },
    }),
  )

  return {
    id: quizRow.id,
    title: quizRow.title,
    gradeLevel: quizRow.grade_level,
    topic: quizRow.topic,
    description: quizRow.description,
    updatedAt: quizRow.updated_at ? quizRow.updated_at.slice(0, 10) : '',
    questions,
  }
}

export async function fetchTeacherQuizWithQuestions(quizId: string): Promise<Quiz | null> {
  if (!UUID_REGEX.test(quizId)) {
    return null
  }

  const client = requireSupabaseClient()
  const { data: quizRow, error: quizErr } = await client
    .from('quizzes')
    .select('id, title, grade_level, topic, description, is_published, updated_at')
    .eq('id', quizId)
    .maybeSingle<QuizRowWithCount>()

  if (quizErr) {
    throw new Error(`Gagal memuat data kuis: ${quizErr.message}`)
  }
  if (!quizRow) {
    return null
  }

  const { data: questionRows, error: qErr } = await client
    .from('quiz_questions')
    .select('id, quiz_id, question_order, question_text, option_a, option_b, option_c, option_d')
    .eq('quiz_id', quizId)
    .order('question_order', { ascending: true })

  if (qErr) {
    throw new Error(`Gagal memuat daftar soal: ${qErr.message}`)
  }

  const typedQuestions = (questionRows as QuizQuestionRow[] | null) ?? []
  const questionIds = typedQuestions.map((q) => q.id)

  const keyMap = new Map<string, QuizQuestionKeyRow>()
  if (questionIds.length > 0) {
    const { data: keyRows, error: keyErr } = await client
      .from('quiz_question_keys')
      .select('question_id, correct_option, explanation')
      .in('question_id', questionIds)

    if (keyErr) {
      throw new Error(`Gagal memuat kunci jawaban soal: ${keyErr.message}`)
    }

    for (const kr of (keyRows as QuizQuestionKeyRow[] | null) ?? []) {
      keyMap.set(kr.question_id, kr)
    }
  }

  const questions: QuizQuestionWithKey[] = typedQuestions.map((q) => {
    const keyRow = keyMap.get(q.id)
    return {
      id: q.id,
      quizId: q.quiz_id,
      order: q.question_order,
      questionText: q.question_text,
      options: {
        A: q.option_a,
        B: q.option_b,
        C: q.option_c,
        D: q.option_d,
      },
      correctOption: keyRow?.correct_option ?? 'A',
      explanation: keyRow?.explanation ?? '',
    }
  })

  return {
    id: quizRow.id,
    title: quizRow.title,
    gradeLevel: quizRow.grade_level,
    topic: quizRow.topic,
    description: quizRow.description,
    isPublished: quizRow.is_published,
    updatedAt: quizRow.updated_at ? quizRow.updated_at.slice(0, 10) : '',
    questions,
  }
}

export async function createQuizMeta(
  input: {
    title: string
    gradeLevel: GradeLevel
    topic: string
    description: string
    isPublished: boolean
  },
  createdBy: string,
): Promise<QuizSummary> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('quizzes')
    .insert({
      title: input.title.trim(),
      grade_level: input.gradeLevel,
      topic: input.topic.trim(),
      description: input.description.trim(),
      is_published: input.isPublished,
      created_by: createdBy,
    })
    .select('id, title, grade_level, topic, description, is_published, updated_at')
    .single<QuizRowWithCount>()

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal membuat kuis baru.')
  }

  return mapQuizSummaryRow(data)
}

export async function updateQuizMeta(
  quizId: string,
  input: {
    title: string
    gradeLevel: GradeLevel
    topic: string
    description: string
    isPublished: boolean
  },
): Promise<void> {
  const client = requireSupabaseClient()
  const { error } = await client
    .from('quizzes')
    .update({
      title: input.title.trim(),
      grade_level: input.gradeLevel,
      topic: input.topic.trim(),
      description: input.description.trim(),
      is_published: input.isPublished,
    })
    .eq('id', quizId)

  if (error) {
    throw new Error(`Gagal menyimpan pengaturan kuis: ${error.message}`)
  }
}

export async function setQuizPublished(quizId: string, isPublished: boolean): Promise<void> {
  const client = requireSupabaseClient()
  const { error } = await client
    .from('quizzes')
    .update({ is_published: isPublished })
    .eq('id', quizId)

  if (error) {
    throw new Error(`Gagal mengubah status publikasi kuis: ${error.message}`)
  }
}

export async function deleteQuiz(quizId: string): Promise<void> {
  const client = requireSupabaseClient()
  const { error } = await client.from('quizzes').delete().eq('id', quizId)

  if (error) {
    throw new Error(`Gagal menghapus kuis: ${error.message}`)
  }
}

export async function saveTeacherQuizQuestion(input: {
  id?: string
  quizId: string
  questionText: string
  options: Record<OptionKey, string>
  correctOption: OptionKey
  explanation: string
}): Promise<QuizQuestionWithKey> {
  const client = requireSupabaseClient()

  if (input.id) {
    const { data: qRow, error: qErr } = await client
      .from('quiz_questions')
      .update({
        question_text: input.questionText.trim(),
        option_a: input.options.A.trim(),
        option_b: input.options.B.trim(),
        option_c: input.options.C.trim(),
        option_d: input.options.D.trim(),
      })
      .eq('id', input.id)
      .eq('quiz_id', input.quizId)
      .select('id, quiz_id, question_order, question_text, option_a, option_b, option_c, option_d')
      .single<QuizQuestionRow>()

    if (qErr || !qRow) {
      throw new Error(qErr?.message ?? 'Gagal memperbarui teks soal.')
    }

    const { error: keyErr } = await client.from('quiz_question_keys').upsert(
      {
        question_id: qRow.id,
        correct_option: input.correctOption,
        explanation: input.explanation.trim(),
      },
      { onConflict: 'question_id' },
    )

    if (keyErr) {
      throw new Error(`Gagal menyimpan kunci jawaban: ${keyErr.message}`)
    }

    return {
      id: qRow.id,
      quizId: qRow.quiz_id,
      order: qRow.question_order,
      questionText: qRow.question_text,
      options: {
        A: qRow.option_a,
        B: qRow.option_b,
        C: qRow.option_c,
        D: qRow.option_d,
      },
      correctOption: input.correctOption,
      explanation: input.explanation.trim(),
    }
  }

  // Hitung urutan soal berikutnya
  const { data: existingOrders } = await client
    .from('quiz_questions')
    .select('question_order')
    .eq('quiz_id', input.quizId)
    .order('question_order', { ascending: false })
    .limit(1)

  const maxOrder =
    existingOrders && existingOrders.length > 0
      ? Number((existingOrders[0] as { question_order: number }).question_order)
      : 0
  const nextOrder = maxOrder + 1

  const { data: insertedQ, error: insertQErr } = await client
    .from('quiz_questions')
    .insert({
      quiz_id: input.quizId,
      question_order: nextOrder,
      question_text: input.questionText.trim(),
      option_a: input.options.A.trim(),
      option_b: input.options.B.trim(),
      option_c: input.options.C.trim(),
      option_d: input.options.D.trim(),
    })
    .select('id, quiz_id, question_order, question_text, option_a, option_b, option_c, option_d')
    .single<QuizQuestionRow>()

  if (insertQErr || !insertedQ) {
    throw new Error(insertQErr?.message ?? 'Gagal menambahkan butir soal baru.')
  }

  const { error: insertKeyErr } = await client.from('quiz_question_keys').insert({
    question_id: insertedQ.id,
    correct_option: input.correctOption,
    explanation: input.explanation.trim(),
  })

  if (insertKeyErr) {
    await client.from('quiz_questions').delete().eq('id', insertedQ.id)
    throw new Error(`Gagal menyimpan kunci jawaban soal baru: ${insertKeyErr.message}`)
  }

  return {
    id: insertedQ.id,
    quizId: insertedQ.quiz_id,
    order: insertedQ.question_order,
    questionText: insertedQ.question_text,
    options: {
      A: insertedQ.option_a,
      B: insertedQ.option_b,
      C: insertedQ.option_c,
      D: insertedQ.option_d,
    },
    correctOption: input.correctOption,
    explanation: input.explanation.trim(),
  }
}

export async function deleteTeacherQuizQuestion(
  quizId: string,
  questionId: string,
): Promise<void> {
  const client = requireSupabaseClient()
  const { error } = await client
    .from('quiz_questions')
    .delete()
    .eq('id', questionId)
    .eq('quiz_id', quizId)

  if (error) {
    throw new Error(`Gagal menghapus butir soal: ${error.message}`)
  }

  // Rapikan kembali nomor urut soal yang tersisa
  const { data: remaining } = await client
    .from('quiz_questions')
    .select('id, question_order')
    .eq('quiz_id', quizId)
    .order('question_order', { ascending: true })

  const rows = (remaining as Array<{ id: string; question_order: number }> | null) ?? []
  for (let i = 0; i < rows.length; i++) {
    const desiredOrder = i + 1
    if (rows[i].question_order !== desiredOrder) {
      await client
        .from('quiz_questions')
        .update({ question_order: desiredOrder })
        .eq('id', rows[i].id)
    }
  }
}

export async function submitStudentQuizAttempt(
  quizId: string,
  selectedAnswers: Record<string, OptionKey>,
): Promise<string> {
  const client = requireSupabaseClient()
  const { data, error } = await client.rpc('submit_quiz_attempt', {
    p_quiz_id: quizId,
    p_answers: selectedAnswers,
  })

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal menilai dan menyimpan jawaban kuis di server.')
  }

  return String(data)
}

export async function fetchAttemptDetail(attemptId: string): Promise<QuizAttempt | null> {
  if (!UUID_REGEX.test(attemptId)) {
    return null
  }

  const client = requireSupabaseClient()
  const { data, error } = await client.rpc('get_quiz_attempt_detail', {
    p_attempt_id: attemptId,
  })

  if (error) {
    throw new Error(`Gagal memuat pembahasan hasil kuis: ${error.message}`)
  }

  return (data as QuizAttempt | null) ?? null
}

export async function fetchAttemptSummaries(): Promise<AttemptSummary[]> {
  const client = requireSupabaseClient()
  const { data, error } = await client
    .from('quiz_attempts')
    .select(
      'id, quiz_id, student_id, attempt_number, score, correct_count, total_questions, submitted_at, quizzes(title, grade_level), profiles(full_name)',
    )
    .order('submitted_at', { ascending: false })

  if (error) {
    throw new Error(`Gagal memuat riwayat pengerjaan kuis: ${error.message}`)
  }

  return ((data as AttemptSummaryRow[] | null) ?? []).map((row) => {
    const quizRel = Array.isArray(row.quizzes) ? row.quizzes[0] : row.quizzes
    const profileRel = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles

    return {
      id: row.id,
      quizId: row.quiz_id,
      quizTitle: quizRel?.title ?? 'Kuis Matematika',
      gradeLevel: quizRel?.grade_level ?? 'Kelas X',
      studentId: row.student_id,
      studentName: profileRel?.full_name ?? 'Siswa',
      attemptNumber: row.attempt_number,
      score: row.score,
      correctCount: row.correct_count,
      totalQuestions: row.total_questions,
      submittedAt: formatJakartaDateTime(row.submitted_at),
    }
  })
}
