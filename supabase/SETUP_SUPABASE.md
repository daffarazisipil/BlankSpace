# Panduan Menghubungkan Supabase (Fase 2)

> **Peringatan Keamanan:** Jangan pernah mengirimkan *password* akun, *database password*, atau `service_role` (*secret key*) ke dalam percakapan chat. Seluruh pengaturan cukup dilakukan langsung melalui Dashboard resmi Supabase dan file lokal `.env.local` di komputer Anda.

---

## Langkah 1 — Buat Proyek Gratis di Dashboard Supabase
1. Buka [https://supabase.com/dashboard](https://supabase.com/dashboard) dan masuk ke akun Anda.
2. Klik **New project**, pilih organisasi Anda, pastikan paket pada **Free Plan (\$0/bulan)**.
3. Isi **Project Name** (misalnya: `bimbel-matematika-sma`), buat **Database Password** yang kuat (simpan secara pribadi), dan pilih **Region** terdekat (misalnya **Southeast Asia (Singapore)** agar akses dari Indonesia cepat).
4. Klik **Create new project** dan tunggu ~1–2 menit hingga proyek selesai disiapkan.

---

## Langkah 2 — Jalankan Skema Database & RLS (`supabase/schema.sql`)
1. Di menu kiri Dashboard Supabase, buka **SQL Editor** → klik **New query**.
2. Buka file `supabase/schema.sql` dari proyek ini, salin seluruh isinya, lalu tempel ke **SQL Editor** Supabase.
3. Klik tombol **Run** (atau `Ctrl + Enter`). Pastikan muncul pesan **Success. No rows returned**.

---

## Langkah 3 — Atur Kebijakan Pendaftaran Akun (Authentication)
Agar orang asing di internet tidak bisa mendaftar sendiri secara bebas:
1. Di menu kiri Supabase, buka **Authentication** → **Sign In / Providers** (atau **User Signups**).
2. Matikan opsi **Confirm email** jika Anda ingin akun siswa yang Anda buatkan langsung aktif tanpa perlu klik link verifikasi email, atau sesuaikan kebutuhan Anda.
3. Disarankan mematikan **Allow new users to sign up** setelah akun dibuat, karena seluruh akun siswa hanya dikelola oleh Pengajar.

---

## Langkah 4 — Buat Akun Pengajar Secara Aman & Tetapkan Peran `teacher`
1. Buka menu **Authentication** → **Users** → klik **Add user** → **Create new user**.
2. Masukkan **Email** dan **Password** Anda sebagai Pengajar, centang **Auto Confirm User**, lalu klik **Create user**.
   *(Trigger database otomatis membuat baris di tabel `public.profiles` dengan peran awal `student`).*
3. Buka kembali **SQL Editor**, lalu jalankan perintah satu baris berikut (ganti dengan email Pengajar Anda):

```sql
UPDATE public.profiles
SET role = 'teacher',
    full_name = 'Nama Lengkap Pengajar',
    grade_level = NULL
WHERE email = 'email-pengajar-anda@contoh.com';
```

4. *(Opsional untuk uji login Siswa sekarang)* Kembali ke **Authentication** → **Users** → **Add user** → **Create new user** untuk membuat 1 akun uji coba Siswa (centang **Auto Confirm User**). Akun tersebut otomatis berstatus `role = 'student'` dan `grade_level = 'Kelas X'`.

---

## Langkah 5 — Hubungkan ke Aplikasi Lokal Melalui `.env.local`
1. Di Dashboard Supabase, buka **Project Settings** (ikon roda gigi) → **API** (atau **Data API / API Keys**).
2. Salin dua nilai **publik** berikut:
   - **Project URL** (contoh: `https://abcdefghijklm.supabase.co`)
   - **anon / public key** (atau *Publishable key* — **BUKAN** `service_role` / *secret key*!)
3. Buka file `.env.local` di root proyek `d:\project\dapa tes\.env.local`, lalu isi kedua baris berikut dan simpan:

```env
VITE_SUPABASE_URL=https://ganti-dengan-project-id-anda.supabase.co
VITE_SUPABASE_ANON_KEY=ganti-dengan-anon-public-key-anda
```

4. Setelah `.env.local` disimpan, halaman `/login` di `http://localhost:5173/login` akan otomatis beralih ke **Mode Autentikasi Supabase Aktif**!

---

## Langkah 6 — Pasang Edge Function `manage-student` via Browser (Fase 3 — Kelola Akun Siswa)
Agar Anda dapat **menambah akun login siswa** dan **mereset kata sandi siswa** langsung dari halaman `/pengajar/siswa` tanpa pernah menaruh `service_role` key di frontend:

1. Buka Dashboard Supabase → klik menu **Edge Functions** di bilah kiri.
2. Klik **Deploy a new function** → pilih **Via Editor**.
3. Pada kolom nama fungsi (*Function name*), ketik persis: `manage-student`
4. Hapus kode contoh bawaan di editor browser, lalu salin dan tempel seluruh isi file `supabase/functions/manage-student/index.ts`.
5. Klik tombol **Deploy function** (variabel `SUPABASE_URL`, `SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` otomatis disediakan oleh server Supabase tanpa perlu Anda ketik manual).
6. Di tab **Details / Settings** pada fungsi `manage-student`, pastikan opsi **Verify JWT with legacy secret** dimatikan (*OFF*), karena kode `manage-student` sudah memverifikasi sesi login dan peran `teacher` secara langsung ke server Supabase Auth (kompatibel baik dengan *anon key* klasik maupun *publishable key* terbaru).
7. Selesai! Sekarang formulir **Tambah Siswa** dan **Reset Sandi** di halaman `/pengajar/siswa` langsung aktif membuat akun siswa siap pakai.
