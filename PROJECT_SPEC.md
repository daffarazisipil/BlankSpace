# Spesifikasi Proyek — Website Bimbel Matematika SMA

## 1. Ringkasan Produk
**Ruang Matematika SMA** adalah aplikasi web bimbingan belajar Matematika jenjang SMA (Kelas X, XI, dan XII) yang dirancang sederhana, ringan, mudah digunakan, dan mudah dipelihara oleh **satu pengajar tunggal** bersama para siswanya.

Aplikasi ini sengaja dibatasi pada **tiga fitur inti** tanpa kompleksitas LMS besar:
1. **Materi Pembelajaran** — Teks penjelasan terstruktur, dokumen PDF, dan/atau tautan video pembelajaran.
2. **Kuis Pilihan Ganda Tanpa Batas Waktu** — Tanpa *stopwatch*, dapat diulang, setiap percobaan tercatat terpisah, serta menampilkan skor dan pembahasan segera setelah jawaban berhasil dikumpulkan.
3. **Absensi Manual oleh Pengajar** — Pencatatan status kehadiran (*Hadir*, *Izin*, *Alpa*) per pertemuan oleh pengajar tanpa pelacakan lokasi/GPS.

---

## 2. Peran dan Hak Akses Pengguna

### A. Pengajar (1 Pengelola Utama)
- Masuk ke dashboard pengajar.
- Melihat ringkasan jumlah siswa, materi, kuis, daftar siswa, dan pintasan kelola.
- Mengelola akun siswa (menambah, memperbarui data kelas/nama, mengaktifkan/menonaktifkan akses).
- Membuat, mengedit, memublikasikan/menyimpan draf, dan menghapus materi pembelajaran.
- Membuat dan mengedit kuis beserta soal pilihan ganda, kunci jawaban benar, serta pembahasan tiap soal.
- Melihat seluruh riwayat hasil pengerjaan kuis setiap siswa.
- Membuat catatan pertemuan dan mengisi/mengoreksi status kehadiran siswa (*Hadir*, *Izin*, *Alpa*).
- Melihat rekap dan riwayat kehadiran setiap siswa.

### B. Siswa
- Masuk ke dashboard siswa.
- Melihat sapaan nama siswa, materi terbaru, kuis yang tersedia, hasil kuis terbaru, dan ringkasan kehadiran.
- Membaca materi yang berstatus **Dipublikasikan** (teks, PDF, atau tautan video).
- Melihat daftar kuis aktif dan mengerjakan soal pilihan ganda tanpa batas waktu.
- Menekan tombol **Selesaikan Kuis** (dilindungi dari klik ganda) dan langsung melihat skor serta pembahasan setelah pengumpulan berhasil.
- Mengulang kuis (setiap percobaan disimpan sebagai entri riwayat tersendiri).
- Melihat riwayat nilai kuis milik sendiri dan riwayat kehadiran milik sendiri.
- **Pembatasan ketat:** Siswa tidak memiliki akses mengubah materi, membuat/mengedit soal, membaca kunci jawaban sebelum penilaian selesai, mengubah nilai, mengubah absensi, atau menaikkan perannya menjadi pengajar.

---

## 3. Peta Halaman dan Rute Aplikasi

### Halaman Publik
| Rute | Halaman | Keterangan |
| :--- | :--- | :--- |
| `/login` (dan `/`) | Login | Formulir masuk akun pengajar/siswa. Pada Fase 1 dilengkapi tombol pratinjau Mode Demonstrasi. |

### Halaman Siswa
| Rute | Halaman | Keterangan |
| :--- | :--- | :--- |
| `/siswa/dashboard` | Dashboard Siswa | Sapaan siswa, materi terbaru, kuis tersedia, ringkasan nilai terbaru, ringkasan kehadiran. |
| `/siswa/materi` | Daftar Materi | Daftar materi Matematika SMA yang telah dipublikasikan dengan filter kelas. |
| `/siswa/materi/:id` | Detail Materi | Isi materi teks, tombol/tautan dokumen PDF, dan tautan video pembelajaran. |
| `/siswa/kuis` | Daftar Kuis | Daftar kuis aktif tanpa batas waktu beserta informasi jumlah soal dan riwayat singkat. |
| `/siswa/kuis/:id/kerjakan` | Pengerjaan Kuis | Lembar soal pilihan ganda tanpa *stopwatch* dan tombol **Selesaikan Kuis** anti-klik ganda. |
| `/siswa/kuis/hasil/:attemptId` | Hasil Kuis | Skor akhir, rekap jawaban benar, jawaban yang dipilih siswa, kunci jawaban, dan pembahasan. |
| `/siswa/nilai` | Riwayat Nilai | Seluruh percobaan kuis milik siswa secara kronologis. |
| `/siswa/kehadiran` | Riwayat Kehadiran | Ringkasan total Hadir/Izin/Alpa dan daftar kehadiran per pertemuan milik siswa. |

### Halaman Pengajar
| Rute | Halaman | Keterangan |
| :--- | :--- | :--- |
| `/pengajar/dashboard` | Dashboard Pengajar | Statistik jumlah siswa, materi, kuis, daftar siswa, dan akses cepat pengelolaan. |
| `/pengajar/siswa` | Kelola Siswa | Daftar akun siswa, filter kelas, serta formulir tambah/ubah data siswa. |
| `/pengajar/materi` | Kelola Materi | Daftar seluruh materi (Dipublikasikan & Draf), aksi publikasi, edit, dan hapus. |
| `/pengajar/materi/baru` | Tambah Materi | Formulir pembuatan materi baru (teks, tautan PDF, tautan video, status publikasi). |
| `/pengajar/materi/:id/edit` | Edit Materi | Formulir pembaruan materi yang sudah ada. |
| `/pengajar/kuis` | Kelola Kuis | Daftar kuis, status publikasi, jumlah soal, serta pembuatan kuis baru. |
| `/pengajar/kuis/:id` | Kelola Soal Kuis | Editor detail kuis dan daftar soal pilihan ganda beserta kunci jawaban & pembahasan. |
| `/pengajar/hasil` | Hasil Pengerjaan Siswa | Daftar seluruh percobaan kuis siswa, filter siswa/kuis, dan rincian jawaban. |
| `/pengajar/absensi` | Kelola Absensi | Pencatatan/koreksi manual status Hadir, Izin, atau Alpa per pertemuan & rekap per siswa. |

---

## 4. Arsitektur Data & Keamanan Backend (Target Fase 2–5 di Supabase)

Seluruh data penting (**akun profil, materi, kuis, kunci jawaban, riwayat nilai, dan absensi**) disimpan di **Supabase PostgreSQL**, bukan di `localStorage` atau memori peramban.

### Rancangan Tabel Inti
1. `profiles`
   - `id` (`uuid`, PK → `auth.users.id`)
   - `full_name` (`text`), `email` (`text`), `role` (`'teacher' | 'student'`), `grade_level` (`'Kelas X' | 'Kelas XI' | 'Kelas XII' | null`), `is_active` (`boolean`), `created_at` (`timestamptz`)
2. `materials`
   - `id` (`uuid`, PK), `title` (`text`), `grade_level` (`text`), `topic` (`text`), `summary` (`text`), `content_text` (`text`), `pdf_url` (`text | null`), `video_url` (`text | null`), `is_published` (`boolean`), `created_by` (`uuid`), `updated_at` (`timestamptz`)
3. `quizzes`
   - `id` (`uuid`, PK), `title` (`text`), `grade_level` (`text`), `topic` (`text`), `description` (`text`), `is_published` (`boolean`), `created_by` (`uuid`), `updated_at` (`timestamptz`)
4. `quiz_questions` *(Tanpa kolom kunci jawaban agar aman diakses siswa saat mengerjakan)*
   - `id` (`uuid`, PK), `quiz_id` (`uuid`, FK → `quizzes.id`), `question_order` (`int`), `question_text` (`text`), `option_a` (`text`), `option_b` (`text`), `option_c` (`text`), `option_d` (`text`)
5. `quiz_question_keys` *(Terproteksi ketat RLS khusus Pengajar)*
   - `question_id` (`uuid`, PK/FK → `quiz_questions.id`), `correct_option` (`'A' | 'B' | 'C' | 'D'`), `explanation` (`text`)
6. `quiz_attempts`
   - `id` (`uuid`, PK), `quiz_id` (`uuid`, FK), `student_id` (`uuid`, FK → `profiles.id`), `score` (`int`), `correct_count` (`int`), `total_questions` (`int`), `submitted_at` (`timestamptz`)
7. `quiz_attempt_answers`
   - `id` (`uuid`, PK), `attempt_id` (`uuid`, FK → `quiz_attempts.id`), `question_id` (`uuid`, FK), `selected_option` (`'A' | 'B' | 'C' | 'D'`), `is_correct` (`boolean`), `UNIQUE (attempt_id, question_id)`
8. `attendance_sessions`
   - `id` (`uuid`, PK), `session_date` (`date`), `title` (`text`), `grade_level` (`text`), `notes` (`text | null`), `created_at` (`timestamptz`)
9. `attendance_records`
   - `id` (`uuid`, PK), `session_id` (`uuid`, FK → `attendance_sessions.id`), `student_id` (`uuid`, FK → `profiles.id`), `status` (`'hadir' | 'izin' | 'alpa'`), `note` (`text | null`), `updated_at` (`timestamptz`)
   - **Constraint wajib:** `UNIQUE (session_id, student_id)` — menjamin satu siswa hanya memiliki tepat satu catatan kehadiran per pertemuan.

### Kebijakan Keamanan (RLS & Penilaian Server)
- **Row Level Security (RLS)** aktif pada seluruh tabel `public`.
- Fungsi pembantu `public.is_teacher()` memeriksa peran pengguna langsung dari tabel `profiles` di server.
- Siswa **tidak dapat** mengubah kolom `role` miliknya sendiri (dicegah melalui RLS dan trigger database).
- **Proteksi Kunci Jawaban:** Tabel `quiz_question_keys` tidak dapat di-*SELECT* oleh siswa secara langsung. Saat siswa menekan **Selesaikan Kuis**, aplikasi memanggil fungsi PostgreSQL RPC `submit_quiz_attempt(p_quiz_id, p_answers)` (`SECURITY DEFINER`) yang memvalidasi jawaban di server, menghitung skor, menyimpan riwayat percobaan, dan baru mengembalikan skor beserta pembahasan setelah data tersimpan.
- **Tanpa Secret Key di Frontend:** Frontend hanya menggunakan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (kunci publik yang dirancang bekerja bersama RLS). `SUPABASE_SERVICE_ROLE_KEY` dilarang keras ditaruh di kode frontend; pengelolaan akun siswa oleh pengajar dilakukan melalui Supabase Edge Function yang memverifikasi token JWT pengajar di sisi server.

---

## 5. Arsitektur Hosting Publik, Batas Layanan Gratis, & Potensi Biaya

Aplikasi disiapkan agar berjalan **online 24/7 di internet** dengan HTTPS otomatis dan tetap dapat diakses kapan saja walaupun laptop pengajar dimatikan dan Antigravity ditutup.

### Perbandingan Layanan Gratis & Batas Kuota

| Komponen | Layanan Gratis | Kuota & Penyimpanan Gratis | Kemungkinan Jeda Layanan | Catatan Lisensi & Potensi Biaya |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Hosting (Opsi A — Direkomendasikan untuk penggunaan komersial/umum)** | **Cloudflare Pages (Free Plan)** | • Bandwidth statis **tidak terbatas** (*unlimited*)<br>• Maks. 500 *build*/bulan<br>• URL `*.pages.dev` + HTTPS gratis | **Tidak ada jeda/tidur** (aktif 24/7 penuh). | **Rp0/bulan.** Mengizinkan penggunaan personal maupun komersial (bimbel berbayar) pada paket gratis. |
| **Frontend Hosting (Opsi B — Sangat sederhana untuk proyek personal/non-komersial)** | **Vercel (Hobby Plan)** | • Bandwidth **100 GB/bulan**<br>• 6.000 menit *build*/bulan<br>• URL `*.vercel.app` + HTTPS gratis | **Tidak ada jeda/tidur** untuk aset SPA statis (aktif 24/7). | **Rp0/bulan** khusus penggunaan personal/non-komersial. Jika digunakan untuk bisnis komersial resmi, ketentuan Vercel mewajibkan paket Pro (**\$20/bulan**). |
| **Backend, Auth, & Database** | **Supabase (Free Plan)** | • **500 MB** database PostgreSQL<br>• **1 GB** File Storage<br>• **50.000 MAU** (pengguna aktif bulanan Auth)<br>• **5 GB** *egress* database + **5 GB** *cached egress*/bulan<br>• **500.000** eksekusi Edge Function/bulan<br>• Maks. 2 proyek gratis aktif per akun | **Auto-Pause setelah 7 hari tanpa aktivitas database.** Jika tidak ada siswa/pengajar yang mengakses database selama 7 hari penuh (misal libur panjang), proyek akan dijeda otomatis. Data **tetap aman/tidak terhapus** dan dapat diaktifkan kembali (*Restore*) dari Dashboard Supabase dalam ~1–2 menit. | **Rp0/bulan** tanpa wajib kartu kredit untuk kelas bimbel skala kecil–menengah (puluhan s.d. ratusan siswa), selama video disimpan via tautan YouTube/Google Drive (bukan unggah video mentah ke database). Jika nanti membutuhkan tanpa *auto-pause* dan *daily backup* otomatis, paket **Supabase Pro** mulai **\$25/bulan**. |

### Penanganan Refresh & Navigasi URL Internal (Anti-404)
Karena aplikasi menggunakan React Router (*Single Page Application*), proyek ini menyertakan konfigurasi *rewrite* untuk kedua platform sekaligus:
- `vercel.json` → mengarahkan seluruh rute internal ke `/index.html` di Vercel.
- `public/_redirects` → mengarahkan `/* /index.html 200` di Cloudflare Pages.
Dengan demikian, me-*refresh* halaman seperti `/siswa/kuis` atau `/pengajar/absensi` di URL publik tidak akan menghasilkan error `404 Not Found`.
