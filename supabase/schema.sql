-- ============================================================================
-- BIMBEL MATEMATIKA SMA — SKEMA DATABASE, TRIGGER, RPC, & ROW LEVEL SECURITY
-- Jalankan seluruh isi file ini pada menu "SQL Editor" di Dashboard Supabase.
-- Skrip ini bersifat idempoten (aman dijalankan ulang).
-- ============================================================================

-- 1. TABEL PROFIL PENGGUNA (Terhubung 1-ke-1 dengan auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(btrim(full_name)) >= 2),
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('teacher', 'student')),
  grade_level TEXT CHECK (
    grade_level IS NULL OR grade_level IN ('Kelas X', 'Kelas XI', 'Kelas XII')
  ),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. TABEL MATERI PEMBELAJARAN
CREATE TABLE IF NOT EXISTS public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(btrim(title)) >= 3),
  grade_level TEXT NOT NULL CHECK (grade_level IN ('Kelas X', 'Kelas XI', 'Kelas XII')),
  topic TEXT NOT NULL CHECK (char_length(btrim(topic)) >= 2),
  summary TEXT NOT NULL DEFAULT '',
  content_text TEXT NOT NULL CHECK (char_length(btrim(content_text)) >= 5),
  pdf_url TEXT CHECK (pdf_url IS NULL OR pdf_url ~* '^https://'),
  video_url TEXT CHECK (video_url IS NULL OR video_url ~* '^https://'),
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. TABEL KUIS
CREATE TABLE IF NOT EXISTS public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(btrim(title)) >= 3),
  grade_level TEXT NOT NULL CHECK (grade_level IN ('Kelas X', 'Kelas XI', 'Kelas XII')),
  topic TEXT NOT NULL CHECK (char_length(btrim(topic)) >= 2),
  description TEXT NOT NULL DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. TABEL SOAL KUIS PUBLIK (TANPA KUNCI JAWABAN & PEMBAHASAN)
-- Dipisahkan secara fisik dari kunci jawaban agar siswa tidak pernah menerima
-- kunci jawaban di jaringan browser sebelum kuis selesai dinilai di server.
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question_order INTEGER NOT NULL CHECK (question_order >= 1),
  question_text TEXT NOT NULL CHECK (char_length(btrim(question_text)) >= 3),
  option_a TEXT NOT NULL CHECK (char_length(btrim(option_a)) >= 1),
  option_b TEXT NOT NULL CHECK (char_length(btrim(option_b)) >= 1),
  option_c TEXT NOT NULL CHECK (char_length(btrim(option_c)) >= 1),
  option_d TEXT NOT NULL CHECK (char_length(btrim(option_d)) >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quiz_questions_quiz_order
  ON public.quiz_questions (quiz_id, question_order);

-- 5. TABEL KUNCI JAWABAN & PEMBAHASAN (HANYA DAPAT DIAKSES PENGAJAR & RPC SERVER)
CREATE TABLE IF NOT EXISTS public.quiz_question_keys (
  question_id UUID PRIMARY KEY REFERENCES public.quiz_questions(id) ON DELETE CASCADE,
  correct_option TEXT NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
  explanation TEXT NOT NULL DEFAULT ''
);

-- 6. TABEL RIWAYAT PERCOBAAN KUIS SISWA
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  attempt_number INTEGER NOT NULL CHECK (attempt_number >= 1),
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  correct_count INTEGER NOT NULL CHECK (correct_count >= 0),
  total_questions INTEGER NOT NULL CHECK (total_questions >= 1 AND correct_count <= total_questions),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_student_submitted
  ON public.quiz_attempts (student_id, submitted_at DESC);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz_submitted
  ON public.quiz_attempts (quiz_id, submitted_at DESC);

-- 7. TABEL JAWABAN PER SOAL PADA SETIAP PERCOBAAN KUIS
CREATE TABLE IF NOT EXISTS public.quiz_attempt_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.quiz_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.quiz_questions(id) ON DELETE CASCADE,
  selected_option TEXT NOT NULL CHECK (selected_option IN ('A', 'B', 'C', 'D')),
  is_correct BOOLEAN NOT NULL,
  CONSTRAINT uq_attempt_question UNIQUE (attempt_id, question_id)
);

-- 8. TABEL PERTEMUAN ABSENSI
CREATE TABLE IF NOT EXISTS public.attendance_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_date DATE NOT NULL,
  title TEXT NOT NULL CHECK (char_length(btrim(title)) >= 3),
  grade_level TEXT NOT NULL DEFAULT 'Semua Kelas' CHECK (
    grade_level IN ('Semua Kelas', 'Kelas X', 'Kelas XI', 'Kelas XII')
  ),
  notes TEXT NOT NULL DEFAULT '',
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attendance_sessions_date
  ON public.attendance_sessions (session_date DESC);

-- 9. TABEL CATATAN KEHADIRAN SISWA PER PERTEMUAN
-- Constraint UNIQUE (session_id, student_id) menjamin 1 siswa hanya punya 1 catatan per pertemuan.
CREATE TABLE IF NOT EXISTS public.attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.attendance_sessions(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('hadir', 'izin', 'alpa')),
  note TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_attendance_session_student UNIQUE (session_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_attendance_records_student
  ON public.attendance_records (student_id);

-- ============================================================================
-- FUNGSI KEAMANAN & TRIGGER OTOMATIS
-- ============================================================================

-- Fungsi cek apakah pengguna saat ini adalah pengajar aktif
CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'teacher'
      AND is_active = true
  );
$$;

-- Fungsi cek apakah pengguna saat ini adalah siswa aktif
CREATE OR REPLACE FUNCTION public.is_active_student()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'student'
      AND is_active = true
  );
$$;

-- Trigger otomatis memperbarui kolom updated_at
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_materials_updated_at ON public.materials;
CREATE TRIGGER trg_materials_updated_at
  BEFORE UPDATE ON public.materials
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_quizzes_updated_at ON public.quizzes;
CREATE TRIGGER trg_quizzes_updated_at
  BEFORE UPDATE ON public.quizzes
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_attendance_records_updated_at ON public.attendance_records;
CREATE TRIGGER trg_attendance_records_updated_at
  BEFORE UPDATE ON public.attendance_records
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Trigger pembuatan baris profil otomatis saat user dibuat di auth.users.
-- PENTING: Peran SELALU dipaksa 'student' secara bawaan agar tidak ada akun publik
-- yang dapat menyuntikkan metadata role = 'teacher'. Akun pengajar dipromosikan
-- secara eksplisit melalui SQL Editor Dashboard Supabase.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_grade TEXT;
BEGIN
  v_full_name := NULLIF(btrim(COALESCE(NEW.raw_user_meta_data->>'full_name', '')), '');
  IF v_full_name IS NULL OR char_length(v_full_name) < 2 THEN
    v_full_name := COALESCE(NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''), 'Siswa Baru');
  END IF;

  v_grade := NEW.raw_user_meta_data->>'grade_level';
  IF v_grade IS NULL OR v_grade NOT IN ('Kelas X', 'Kelas XI', 'Kelas XII') THEN
    v_grade := 'Kelas X';
  END IF;

  INSERT INTO public.profiles (id, full_name, email, role, grade_level, is_active)
  VALUES (
    NEW.id,
    v_full_name,
    COALESCE(NEW.email, ''),
    'student',
    v_grade,
    true
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Trigger pelindung anti-eskalasi hak akses:
-- Mencegah pengguna non-pengajar mengubah role, status aktif, email, atau kelas.
CREATE OR REPLACE FUNCTION public.prevent_profile_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Jika dipanggil dari sesi API terautentikasi (auth.uid() tidak null) dan bukan pengajar:
  IF auth.uid() IS NOT NULL AND NOT public.is_teacher() THEN
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.is_active IS DISTINCT FROM OLD.is_active
       OR NEW.email IS DISTINCT FROM OLD.email
       OR NEW.grade_level IS DISTINCT FROM OLD.grade_level THEN
      RAISE EXCEPTION 'Akses ditolak: Anda tidak berwenang mengubah peran atau atribut akun.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_profile_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_profile_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_escalation();

-- ============================================================================
-- FUNGSI RPC PENILAIAN KUIS AMAN DI SERVER (Digunakan pada Fase 4)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.submit_quiz_attempt(
  p_quiz_id UUID,
  p_answers JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_total_questions INTEGER;
  v_correct_count INTEGER := 0;
  v_score INTEGER;
  v_attempt_number INTEGER;
  v_attempt_id UUID;
  v_q RECORD;
  v_selected TEXT;
  v_is_correct BOOLEAN;
BEGIN
  IF v_user_id IS NULL OR NOT public.is_active_student() THEN
    RAISE EXCEPTION 'Hanya siswa aktif yang dapat mengumpulkan jawaban kuis.';
  END IF;

  -- Kunci transaksi per (siswa, kuis) untuk mencegah klik ganda / permintaan paralel
  PERFORM pg_advisory_xact_lock(hashtext(v_user_id::text || ':' || p_quiz_id::text));

  IF EXISTS (
    SELECT 1
    FROM public.quiz_attempts
    WHERE student_id = v_user_id
      AND quiz_id = p_quiz_id
      AND submitted_at > now() - interval '5 seconds'
  ) THEN
    RAISE EXCEPTION 'Pengumpulan ganda terdeteksi. Silakan tunggu beberapa detik.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.quizzes WHERE id = p_quiz_id AND is_published = true
  ) THEN
    RAISE EXCEPTION 'Kuis tidak ditemukan atau belum dipublikasikan.';
  END IF;

  SELECT count(*) INTO v_total_questions
  FROM public.quiz_questions
  WHERE quiz_id = p_quiz_id;

  IF v_total_questions = 0 THEN
    RAISE EXCEPTION 'Kuis ini belum memiliki butir soal.';
  END IF;

  IF p_answers IS NULL OR jsonb_typeof(p_answers) <> 'object' THEN
    RAISE EXCEPTION 'Format jawaban tidak valid.';
  END IF;

  -- Hitung nomor percobaan berikutnya untuk siswa pada kuis ini
  SELECT COALESCE(max(attempt_number), 0) + 1
  INTO v_attempt_number
  FROM public.quiz_attempts
  WHERE quiz_id = p_quiz_id
    AND student_id = v_user_id;

  -- Buat entri percobaan sementara dengan skor 0, lalu perbarui setelah seluruh soal diperiksa
  INSERT INTO public.quiz_attempts (
    quiz_id, student_id, attempt_number, score, correct_count, total_questions
  ) VALUES (
    p_quiz_id, v_user_id, v_attempt_number, 0, 0, v_total_questions
  )
  RETURNING id INTO v_attempt_id;

  FOR v_q IN
    SELECT q.id AS question_id, k.correct_option
    FROM public.quiz_questions q
    JOIN public.quiz_question_keys k ON k.question_id = q.id
    WHERE q.quiz_id = p_quiz_id
    ORDER BY q.question_order ASC
  LOOP
    v_selected := upper(btrim(COALESCE(p_answers->>v_q.question_id::text, '')));
    IF v_selected NOT IN ('A', 'B', 'C', 'D') THEN
      RAISE EXCEPTION 'Seluruh soal wajib dijawab dengan pilihan A, B, C, atau D.';
    END IF;

    v_is_correct := (v_selected = v_q.correct_option);
    IF v_is_correct THEN
      v_correct_count := v_correct_count + 1;
    END IF;

    INSERT INTO public.quiz_attempt_answers (
      attempt_id, question_id, selected_option, is_correct
    ) VALUES (
      v_attempt_id, v_q.question_id, v_selected, v_is_correct
    );
  END LOOP;

  v_score := round((v_correct_count::numeric / v_total_questions::numeric) * 100)::integer;

  UPDATE public.quiz_attempts
  SET score = v_score,
      correct_count = v_correct_count
  WHERE id = v_attempt_id;

  RETURN v_attempt_id;
END;
$$;

-- Fungsi RPC membaca hasil & pembahasan SETELAH percobaan berhasil disimpan
CREATE OR REPLACE FUNCTION public.get_quiz_attempt_detail(p_attempt_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt RECORD;
  v_answers JSONB;
BEGIN
  SELECT
    a.id,
    a.quiz_id,
    q.title AS quiz_title,
    q.grade_level,
    a.student_id,
    p.full_name AS student_name,
    a.attempt_number,
    a.score,
    a.correct_count,
    a.total_questions,
    a.submitted_at
  INTO v_attempt
  FROM public.quiz_attempts a
  JOIN public.quizzes q ON q.id = a.quiz_id
  JOIN public.profiles p ON p.id = a.student_id
  WHERE a.id = p_attempt_id;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  IF NOT (
    public.is_teacher()
    OR (public.is_active_student() AND v_attempt.student_id = auth.uid())
  ) THEN
    RAISE EXCEPTION 'Anda tidak memiliki akses untuk melihat hasil pengerjaan ini.';
  END IF;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'questionId', qq.id,
        'questionOrder', qq.question_order,
        'questionText', qq.question_text,
        'options', jsonb_build_object(
          'A', qq.option_a,
          'B', qq.option_b,
          'C', qq.option_c,
          'D', qq.option_d
        ),
        'selectedOption', aa.selected_option,
        'correctOption', qk.correct_option,
        'isCorrect', aa.is_correct,
        'explanation', qk.explanation
      )
      ORDER BY qq.question_order ASC
    ),
    '[]'::jsonb
  )
  INTO v_answers
  FROM public.quiz_attempt_answers aa
  JOIN public.quiz_questions qq ON qq.id = aa.question_id
  JOIN public.quiz_question_keys qk ON qk.question_id = qq.id
  WHERE aa.attempt_id = p_attempt_id;

  RETURN jsonb_build_object(
    'id', v_attempt.id,
    'quizId', v_attempt.quiz_id,
    'quizTitle', v_attempt.quiz_title,
    'gradeLevel', v_attempt.grade_level,
    'studentId', v_attempt.student_id,
    'studentName', v_attempt.student_name,
    'attemptNumber', v_attempt.attempt_number,
    'score', v_attempt.score,
    'correctCount', v_attempt.correct_count,
    'totalQuestions', v_attempt.total_questions,
    'submittedAt', to_char(v_attempt.submitted_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD HH24:MI'),
    'answers', v_answers
  );
END;
$$;

REVOKE ALL ON FUNCTION public.is_teacher() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_teacher() TO authenticated;

REVOKE ALL ON FUNCTION public.is_active_student() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_student() TO authenticated;

REVOKE ALL ON FUNCTION public.submit_quiz_attempt(UUID, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_quiz_attempt(UUID, JSONB) TO authenticated;

REVOKE ALL ON FUNCTION public.get_quiz_attempt_detail(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_quiz_attempt_detail(UUID) TO authenticated;

-- ============================================================================
-- KEBIJAKAN ROW LEVEL SECURITY (RLS) UNTUK SELURUH TABEL
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_question_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempt_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;

-- 1. Kebijakan RLS: profiles
DROP POLICY IF EXISTS "profiles_select_self_or_teacher" ON public.profiles;
CREATE POLICY "profiles_select_self_or_teacher"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_teacher());

DROP POLICY IF EXISTS "profiles_insert_teacher_only" ON public.profiles;
CREATE POLICY "profiles_insert_teacher_only"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_teacher());

DROP POLICY IF EXISTS "profiles_update_teacher_only" ON public.profiles;
CREATE POLICY "profiles_update_teacher_only"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

DROP POLICY IF EXISTS "profiles_delete_teacher_only" ON public.profiles;
CREATE POLICY "profiles_delete_teacher_only"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.is_teacher());

-- 2. Kebijakan RLS: materials
DROP POLICY IF EXISTS "materials_select_published_or_teacher" ON public.materials;
CREATE POLICY "materials_select_published_or_teacher"
  ON public.materials FOR SELECT
  TO authenticated
  USING (public.is_teacher() OR (public.is_active_student() AND is_published = true));

DROP POLICY IF EXISTS "materials_write_teacher_only" ON public.materials;
CREATE POLICY "materials_write_teacher_only"
  ON public.materials FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 3. Kebijakan RLS: quizzes
DROP POLICY IF EXISTS "quizzes_select_published_or_teacher" ON public.quizzes;
CREATE POLICY "quizzes_select_published_or_teacher"
  ON public.quizzes FOR SELECT
  TO authenticated
  USING (public.is_teacher() OR (public.is_active_student() AND is_published = true));

DROP POLICY IF EXISTS "quizzes_write_teacher_only" ON public.quizzes;
CREATE POLICY "quizzes_write_teacher_only"
  ON public.quizzes FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 4. Kebijakan RLS: quiz_questions (Tanpa Kunci Jawaban)
DROP POLICY IF EXISTS "quiz_questions_select_published_or_teacher" ON public.quiz_questions;
CREATE POLICY "quiz_questions_select_published_or_teacher"
  ON public.quiz_questions FOR SELECT
  TO authenticated
  USING (
    public.is_teacher()
    OR (
      public.is_active_student()
      AND EXISTS (
        SELECT 1 FROM public.quizzes q
        WHERE q.id = quiz_questions.quiz_id AND q.is_published = true
      )
    )
  );

DROP POLICY IF EXISTS "quiz_questions_write_teacher_only" ON public.quiz_questions;
CREATE POLICY "quiz_questions_write_teacher_only"
  ON public.quiz_questions FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 5. Kebijakan RLS: quiz_question_keys (RAHASIA — HANYA PENGAJAR SECARA LANGSUNG)
DROP POLICY IF EXISTS "quiz_question_keys_teacher_only" ON public.quiz_question_keys;
CREATE POLICY "quiz_question_keys_teacher_only"
  ON public.quiz_question_keys FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 6. Kebijakan RLS: quiz_attempts
-- Siswa hanya boleh membaca miliknya sendiri; INSERT dilakukan lewat RPC submit_quiz_attempt
DROP POLICY IF EXISTS "quiz_attempts_select_own_or_teacher" ON public.quiz_attempts;
CREATE POLICY "quiz_attempts_select_own_or_teacher"
  ON public.quiz_attempts FOR SELECT
  TO authenticated
  USING (public.is_teacher() OR (public.is_active_student() AND student_id = auth.uid()));

DROP POLICY IF EXISTS "quiz_attempts_manage_teacher_only" ON public.quiz_attempts;
CREATE POLICY "quiz_attempts_manage_teacher_only"
  ON public.quiz_attempts FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 7. Kebijakan RLS: quiz_attempt_answers
DROP POLICY IF EXISTS "quiz_attempt_answers_select_own_or_teacher" ON public.quiz_attempt_answers;
CREATE POLICY "quiz_attempt_answers_select_own_or_teacher"
  ON public.quiz_attempt_answers FOR SELECT
  TO authenticated
  USING (
    public.is_teacher()
    OR (
      public.is_active_student()
      AND EXISTS (
        SELECT 1 FROM public.quiz_attempts a
        WHERE a.id = quiz_attempt_answers.attempt_id AND a.student_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "quiz_attempt_answers_manage_teacher_only" ON public.quiz_attempt_answers;
CREATE POLICY "quiz_attempt_answers_manage_teacher_only"
  ON public.quiz_attempt_answers FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 8. Kebijakan RLS: attendance_sessions
DROP POLICY IF EXISTS "attendance_sessions_select_authenticated" ON public.attendance_sessions;
CREATE POLICY "attendance_sessions_select_authenticated"
  ON public.attendance_sessions FOR SELECT
  TO authenticated
  USING (public.is_teacher() OR public.is_active_student());

DROP POLICY IF EXISTS "attendance_sessions_write_teacher_only" ON public.attendance_sessions;
CREATE POLICY "attendance_sessions_write_teacher_only"
  ON public.attendance_sessions FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 9. Kebijakan RLS: attendance_records
DROP POLICY IF EXISTS "attendance_records_select_own_or_teacher" ON public.attendance_records;
CREATE POLICY "attendance_records_select_own_or_teacher"
  ON public.attendance_records FOR SELECT
  TO authenticated
  USING (public.is_teacher() OR (public.is_active_student() AND student_id = auth.uid()));

DROP POLICY IF EXISTS "attendance_records_write_teacher_only" ON public.attendance_records;
CREATE POLICY "attendance_records_write_teacher_only"
  ON public.attendance_records FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());
