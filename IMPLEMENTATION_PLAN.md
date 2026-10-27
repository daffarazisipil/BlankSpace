# Rencana Implementasi Bertahap (Implementation Plan)

Pengembangan **Website Bimbel Matematika SMA** dilakukan secara bertahap dalam **6 Fase** agar setiap bagian teruji rapi sebelum melangkah ke tahap berikutnya.

---

## Hasil Audit Awal Workspace
- **Lokasi Workspace:** `d:\project\dapa tes` (awalnya kosong, siap diinisialisasi bersih).
- **Runtime Lokal:** Node.js `v24.22.0` dan npm `11.19.1` tersedia dan siap digunakan.
- **Status Git Lokal:** Perintah `git` belum terpasang di `PATH` sistem Windows saat ini. File `.gitignore` sudah disiapkan sejak Fase 1 agar file kredensial (`.env`) tidak pernah ikut terunggah. Instalasi Git / inisialisasi repositori akan dipandu saat memasuki persiapan repositori & deployment (Fase 6).

---

## Rincian Fase Pengembangan

### FASE 1 — Fondasi Proyek, UI/UX Lengkap, & Data Demonstrasi *(Selesai)*
**Tujuan:** Menyusun struktur proyek yang bersih dan membangun seluruh antarmuka pengguna (Login, seluruh halaman Siswa, dan seluruh halaman Pengajar) menggunakan data demonstrasi Matematika SMA.
- [x] Audit lingkungan kerja dan inisialisasi proyek Vite + React + TypeScript + Tailwind CSS + React Router.
- [x] Penyusunan dokumen `PROJECT_SPEC.md` dan `IMPLEMENTATION_PLAN.md`.
- [x] Penyiapan fondasi produksi awal: `.gitignore`, `.env.example` (tanpa secret key), `vercel.json`, dan `public/_redirects` (pencegah 404 saat *refresh* rute internal).
- [x] Pembuatan penanda jelas (`DemoBanner`) bahwa seluruh data pada Fase 1 masih berupa **data demonstrasi di memori sesi** dan belum tersimpan ke database.
- [x] Implementasi halaman publik: **Login** (`/login`) dengan pratinjau peran Pengajar & Siswa.
- [x] Implementasi seluruh 8 halaman Siswa: Dashboard, Materi, Detail Materi (Teks/PDF/Video), Daftar Kuis, Pengerjaan Kuis (tanpa *stopwatch* + proteksi klik ganda), Hasil & Pembahasan Kuis, Riwayat Nilai, dan Riwayat Kehadiran.
- [x] Implementasi seluruh 7 halaman Pengajar: Dashboard, Kelola Siswa, Kelola Materi, Tambah/Edit Materi, Kelola Kuis & Soal, Hasil Pengerjaan Siswa, dan Kelola Absensi Manual.
- [x] Pengujian *typecheck*, *lint*, *production build*, dan verifikasi tampilan responsif (desktop & ponsel).

---

### FASE 2 — Integrasi Supabase Authentication, Skema Database, & RLS *(Selesai)*
**Tujuan:** Menghubungkan aplikasi ke proyek Supabase nyata dengan keamanan tingkat baris (*Row Level Security*).
- [x] Panduan pembuatan proyek Supabase oleh pengguna melalui dashboard resmi (`supabase/SETUP_SUPABASE.md` — tanpa membagikan *password* atau *secret key* di percakapan).
- [x] Penyiapan template `.env.local` (diabaikan oleh `.gitignore`) beserta pendeteksi keamanan otomatis di `src/lib/supabase.ts` yang menolak `service_role` / `secret key` di frontend.
- [x] Pembuatan skrip migrasi SQL (`supabase/schema.sql`) mencakup tabel `profiles`, `materials`, `quizzes`, `quiz_questions`, `quiz_question_keys`, `quiz_attempts`, `quiz_attempt_answers`, `attendance_sessions`, dan `attendance_records`.
- [x] Penerapan kebijakan RLS ketat, trigger anti-eskalasi peran (`prevent_profile_escalation`), fungsi RPC penilaian server (`submit_quiz_attempt` & `get_quiz_attempt_detail`), serta mekanisme pembuatan akun Pengajar yang aman.
- [x] Integrasi `AuthProvider`, login nyata (`signInWithPassword`), *session persistence*, pembacaan tabel `profiles`, proteksi rute per peran (`RequireRole`), dan fungsi *logout*.

---

### FASE 3 — CRUD Materi Pembelajaran & Pengelolaan Akun Siswa *(Selesai)*
**Tujuan:** Mengaktifkan pengelolaan materi dan akun siswa secara nyata di database.
- [x] Layanan database `src/services/materialsService.ts` dan CRUD materi pembelajaran oleh Pengajar (simpan draf, publikasikan, edit teks/tautan PDF/tautan video, hapus) langsung ke tabel `materials`.
- [x] Pembacaan daftar dan detail materi terpublikasi oleh Siswa langsung dari tabel `materials` (termasuk di Dashboard Siswa & Dashboard Pengajar).
- [x] Penyediaan Supabase Edge Function khusus Pengajar (`supabase/functions/manage-student/index.ts`) serta `src/services/studentsService.ts` untuk membuat akun login siswa, mereset kata sandi siswa, memperbarui kelas/nama, dan mengaktifkan/menonaktifkan akun siswa secara aman tanpa mengekspos `service_role` key ke frontend.

---

### FASE 4 — Bank Soal, Pengerjaan Kuis, Penilaian Aman di Server, & Riwayat Nilai *(Selesai)*
**Tujuan:** Mengaktifkan siklus kuis pilihan ganda yang aman dari kebocoran kunci jawaban.
- [x] Layanan database `src/services/quizzesService.ts` dan CRUD kuis beserta butir soal pilihan ganda (`quiz_questions`) dan kunci jawaban + pembahasan (`quiz_question_keys`) oleh Pengajar.
- [x] Pemuatan soal kuis bagi Siswa (`fetchStudentQuizForAttempt`) hanya membaca tabel `quiz_questions` tanpa menyertakan kunci jawaban maupun pembahasan di jaringan browser sebelum pengumpulan.
- [x] Integrasi fungsi RPC PostgreSQL `submit_quiz_attempt` (dengan `pg_advisory_xact_lock` anti-pengiriman ganda) dan `get_quiz_attempt_detail` untuk menilai jawaban di server, menyimpan setiap percobaan secara terpisah, lalu mengembalikan skor dan pembahasan.
- [x] Halaman Daftar Kuis, Hasil Kuis, Riwayat Nilai Siswa, serta Halaman Hasil Pengerjaan Siswa untuk Pengajar terhubung penuh ke database.

---

### FASE 5 — Pencatatan Absensi Manual & Riwayat Kehadiran *(Selesai)*
**Tujuan:** Mengaktifkan pencatatan kehadiran manual per pertemuan oleh Pengajar dan pembacaan riwayat oleh Siswa.
- [x] Layanan database `src/services/attendanceService.ts` serta pembuatan dan pengelolaan sesi pertemuan (`attendance_sessions`) oleh Pengajar.
- [x] Pengisian dan koreksi status kehadiran (*Hadir*, *Izin*, *Alpa*) beserta catatan opsional dengan operasi `UPSERT` pada `attendance_records` (1 catatan per siswa per pertemuan, plus tombol cepat tandai hadir massal).
- [x] Tampilan rekap kehadiran per siswa bagi Pengajar (`TeacherAttendancePage`) dan tampilan riwayat kehadiran pribadi bagi Siswa (`StudentAttendancePage` & `StudentDashboardPage`).
- [x] Penghapusan seluruh sisa data demonstrasi statis (`DemoAppContext`, `demoContextStore`, `demoData`) sehingga 100% fitur aplikasi bersumber nyata dari Supabase.

---

### FASE 6 — Pengujian Menyeluruh, Persiapan Produksi, & Deployment Publik *(Selesai — Online)*
**Tujuan:** Memastikan aplikasi bebas *bug*, teruji ujung-ke-ujung, dan terpublikasi secara online.
- [x] Pengujian menyeluruh alur Pengajar & Siswa secara lokal, verifikasi keamanan RLS & RPC di Supabase, serta uji *production preview* 17 rute SPA (bebas error 404).
- [x] Penyiapan konfigurasi produksi lengkap (`vercel.json`, `public/_redirects`, `public/_headers`, `.node-version`, `.gitignore`, serta panduan lengkap di `DEPLOYMENT_GUIDE.md`).
- [x] Instalasi Git lokal (`Git.MinGit` v2.56.0), inisialisasi repositori Git (`branch main`), dan pengunggahan bersih ke GitHub (`daffarazisipil/bimbel-matematika-sma`) tanpa `.env.local`.
- [x] Penghubungan repositori ke **Cloudflare Pages** beserta pengaturan *Environment Variables* produksi (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `NODE_VERSION=22`).
- [x] Verifikasi URL publik utama (`https://bimbel-matematika-sma.pages.dev`): HTTPS aktif, *security headers* aktif, variabel Supabase terinjeksi tanpa kebocoran kunci rahasia, *refresh* pada seluruh 13 rute internal mengembalikan `HTTP 200 OK` (bebas error 404), dan tetap berjalan mandiri saat server lokal dimatikan.
- [x] Panduan pengujian akhir oleh pengguna di URL publik (login, materi, kuis, hasil & pembahasan, absensi) serta instruksi pembaruan kode otomatis (`git commit` & `git push`).
