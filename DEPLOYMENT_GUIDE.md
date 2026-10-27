# Panduan Deployment Publik & Pemeliharaan Website Bimbel Matematika SMA

Dokumen ini memandu publikasi website agar dapat diakses secara online oleh siswa kapan saja melalui internet (HTTPS), tetap aktif meskipun laptop dimatikan dan Antigravity ditutup, serta mudah diperbarui ketika Anda mengubah kode.

> **Prinsip Keamanan Kredensial:**
> - Jangan pernah membagikan *password* akun, *database password*, atau `service_role` (*secret key*) di percakapan maupun di kode frontend.
> - File `.env.local` hanya disimpan di komputer lokal dan sudah diblokir otomatis oleh `.gitignore` agar tidak pernah terunggah ke GitHub.

---

## 1. Penjelasan Layanan Gratis, Batas Kuota, Jeda Layanan, & Potensi Biaya

Sebelum memilih layanan hosting frontend (**Cloudflare Pages** atau **Vercel**), berikut rincian transparan mengenai kuota paket gratis (*Free Tier*):

### A. Backend & Database: Supabase (Free Plan — \$0/bulan)
- **Kapasitas Penyimpanan Database:** Maksimal **500 MB** PostgreSQL. Untuk teks materi, bank soal pilihan ganda, riwayat skor kuis, dan absensi puluhan hingga ratusan siswa SMA, pemakaian ruang umumnya di bawah **20–50 MB** selama bertahun-tahun (karena PDF dan video disimpan sebagai tautan Google Drive / YouTube).
- **Kuota Autentikasi & Trafik:** Hingga **50.000 pengguna aktif bulanan (MAU)**, **5 GB *bandwidth egress*/bulan**, dan **500.000 eksekusi Edge Function/bulan**.
- **Kemungkinan Jeda Layanan (*Auto-Pause*):** Pada paket gratis, proyek Supabase akan **dijeda otomatis (*paused*) apabila tidak ada aktivitas sama sekali selama 7 hari berturut-turut**.
  - *Solusi jika terjeda:* Buka Dashboard Supabase → klik **Restore project** (gratis, pulih dalam ~1–2 menit tanpa ada data yang hilang). Selama ada pengajar atau siswa yang membuka website minimal seminggu sekali, proyek tetap aktif.
- **Potensi Biaya:** **\$0/bulan** tanpa kartu kredit. Biaya baru muncul apabila Anda secara sadar meningkatkan paket ke **Pro Plan (\$25/bulan)** (misalnya jika ingin meniadakan *auto-pause* 7 hari atau membutuhkan database > 500 MB).

### B. Hosting Frontend: Perbandingan Cloudflare Pages vs Vercel (Paket Gratis)

| Aspek | Cloudflare Pages (Free — \$0/bln) **(Direkomendasikan)** | Vercel (Hobby — \$0/bln) |
| :--- | :--- | :--- |
| **URL Publik Gratis & HTTPS** | `https://<nama-proyek>.pages.dev` (SSL/HTTPS otomatis) | `https://<nama-proyek>.vercel.app` (SSL/HTTPS otomatis) |
| **Batas Bandwidth Bulanan** | **Tidak terbatas (*Unlimited*)** untuk aset statis | **100 GB / bulan** |
| **Batas Build Otomatis** | **500 build / bulan** | **100 deployment / hari** |
| **Jeda Layanan (*Sleep/Cold Start*)** | **Tidak ada jeda** (CDN global selalu aktif 24/7) | **Tidak ada jeda** untuk aplikasi React/Vite statis |
| **Anti-404 Saat Refresh Rute** | Otomatis via file `public/_redirects` (sudah disiapkan) | Otomatis via file `vercel.json` (sudah disiapkan) |
| **Ketentuan Penggunaan & Biaya** | Gratis tanpa kartu kredit; mengizinkan proyek pribadi maupun kegiatan usaha kecil. | Gratis untuk penggunaan *personal / non-commercial*; penggunaan komersial disarankan memakai paket Pro (\$20/bulan). |

---

## 2. Pemeriksaan Akhir Backend Supabase (Sebelum Online)

Pastikan 2 hal berikut sudah aktif di [Dashboard Supabase](https://supabase.com/dashboard):

### A. Pastikan Edge Function `manage-student` Sudah Terpasang
Fungsi ini diperlukan agar tombol **Tambah Siswa** dan **Reset Sandi** di halaman `/pengajar/siswa` berjalan aman di server:
1. Buka proyek Anda di Dashboard Supabase → menu kiri **Edge Functions**.
2. Klik **Deploy a new function** → pilih **Via Editor**.
3. Isi nama fungsi persis: `manage-student`
4. Salin seluruh isi file `supabase/functions/manage-student/index.ts`, tempel ke editor, lalu klik **Deploy function**.
5. Buka tab **Details / Settings** fungsi `manage-student`, lalu pastikan opsi **Verify JWT with legacy secret** dalam posisi **OFF** (karena verifikasi JWT dan peran `teacher` sudah dijalankan langsung di dalam kode fungsi menggunakan Supabase Auth).

### B. Pastikan Pendaftaran Publik Mandiri Dimatikan (Opsional namun Disarankan)
1. Buka **Authentication** → **Sign In / Providers** (atau **User Signups**).
2. Matikan **Allow new users to sign up** apabila Anda hanya ingin akun siswa dibuat resmi oleh Pengajar melalui menu **Kelola Siswa** (`manage-student` menggunakan hak admin server sehingga tetap bisa membuat akun siswa meskipun pendaftaran publik dimatikan).

---

## 3. Menyiapkan Git Lokal & Repositori GitHub

### Langkah 3.1 — Pasang Git (Otomatis Terpasang)
Jika suatu saat menyiapkan di laptop Windows lain tanpa izin Administrator, gunakan paket resmi `Git.MinGit`:
```powershell
winget install --id Git.MinGit -e --source winget
```

### Langkah 3.2 — Inisialisasi Git & Pastikan `.env.local` Aman
Di folder proyek `d:\project\dapa tes`:
```powershell
git init -b main
git status
```
> **Wajib diperiksa:** Pastikan `.env.local` **TIDAK MUNCUL** pada daftar `git status`. File `.gitignore` sudah dikonfigurasi untuk menolak `.env`, `.env.local`, dan `*.local`.

Simpan komit pertama:
```powershell
git add .
git commit -m "Rilis awal MVP Website Bimbel Matematika SMA"
```

### Langkah 3.3 — Hubungkan ke Repositori GitHub Pribadi
1. Masuk ke [https://github.com/new](https://github.com/new).
2. Isi **Repository name**: misalnya `bimbel-matematika-sma`.
3. Pilih **Private** (disarankan agar kode proyek hanya diakses oleh Anda).
4. **Jangan** centang *Add a README file* atau *.gitignore* (karena sudah ada di proyek lokal), lalu klik **Create repository**.
5. Salin perintah yang ditampilkan GitHub pada bagian *"…or push an existing repository from the command line"*:
```powershell
git remote add origin https://github.com/<USERNAME-ANDA>/bimbel-matematika-sma.git
git push -u origin main
```

---

## 4. Publikasi ke Hosting Publik (Pilih Salah Satu)

### OPSI A — Deploy Menggunakan Cloudflare Pages (Direkomendasikan)
1. Masuk ke [https://dash.cloudflare.com](https://dash.cloudflare.com) → menu kiri **Compute (Workers & Pages)** → **Workers & Pages**.
2. Klik tombol **Create** → pilih tab **Pages** → klik **Import an existing Git repository** (**Connect to Git**).
3. Hubungkan akun GitHub Anda dan pilih repositori `bimbel-matematika-sma`, lalu klik **Begin setup**.
4. Isi konfigurasi build persis seperti berikut:
   - **Project name:** `bimbel-matematika-sma` (atau nama pilihan Anda)
   - **Production branch:** `main`
   - **Framework preset:** `None` *(atau `React (Vite)` jika muncul — preset hanya mengisi otomatis 2 kolom di bawah)*
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Pada bagian **Environment variables (advanced)**, klik **Add variable** untuk menambahkan variabel berikut (salin nilainya dari file `.env.local` Anda):
   - `VITE_SUPABASE_URL` = *(URL proyek Supabase Anda, mis. `https://xxxx.supabase.co`)*
   - `VITE_SUPABASE_ANON_KEY` = *(Anon / Publishable key Supabase Anda — **JANGAN** isi `service_role` / `secret` key)*
   - `NODE_VERSION` = `22` *(memastikan server build memakai Node.js 22 sesuai `.node-version`)*
6. Klik **Save and Deploy**. Tunggu ~1 menit hingga proses build selesai dan muncul URL publik `https://<nama-proyek>.pages.dev`.

### OPSI B — Deploy Menggunakan Vercel
1. Masuk ke [https://vercel.com/new](https://vercel.com/new) menggunakan akun GitHub Anda.
2. Pada daftar **Import Git Repository**, klik **Import** di samping repositori `bimbel-matematika-sma`.
3. Pastikan pengaturan terdeteksi otomatis:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Buka bagian **Environment Variables**, lalu tambahkan **2 variabel publik** berikut (untuk lingkungan *Production*, *Preview*, dan *Development*):
   - `VITE_SUPABASE_URL` = *(URL proyek Supabase Anda)*
   - `VITE_SUPABASE_ANON_KEY` = *(Anon / Publishable key Supabase Anda)*
5. Klik **Deploy**. Tunggu ~1 menit hingga muncul URL publik `https://<nama-proyek>.vercel.app`.

---

## 5. Sinkronisasi URL Publik di Supabase Auth
Setelah mendapatkan URL publik (`https://....pages.dev` atau `https://....vercel.app`):
1. Buka Dashboard Supabase → **Authentication** → **URL Configuration**.
2. Isi **Site URL** dengan URL publik website Anda (contoh: `https://bimbel-matematika-sma.pages.dev`).
3. Klik **Save changes**.

---

## 6. Daftar Uji Wajib Setelah Website Online
Uji langsung melalui URL publik (bukan `localhost`):
1. **HTTPS & Anti-404:** Buka `https://<url-publik>/login`, lalu tekan `F5` (*refresh*). Pastikan halaman tampil normal tanpa error `404 Not Found`.
2. **Alur Pengajar:**
   - Login menggunakan akun Pengajar → masuk ke `/pengajar`.
   - Buat 1 akun uji Siswa di `/pengajar/siswa`.
   - Buat & publikasikan 1 materi di `/pengajar/materi/baru`.
   - Buat & publikasikan 1 kuis beserta minimal 2 soal + kunci jawaban + pembahasan di `/pengajar/kuis`.
   - Buat 1 sesi pertemuan dan catat status kehadiran (*Hadir* / *Izin* / *Alpa*) di `/pengajar/absensi`.
3. **Alur Siswa:**
   - Buka jendela *Incognito / Private* atau gunakan ponsel → buka URL publik → login dengan akun Siswa.
   - Baca materi yang dipublikasikan di `/siswa/materi`.
   - Kerjakan kuis tanpa batas waktu di `/siswa/kuis` → klik **Selesaikan Kuis** → pastikan skor dan pembahasan langsung tampil dan tersimpan di `/siswa/nilai`.
   - Buka `/siswa/absensi` → pastikan catatan kehadiran tampil sesuai yang diinput Pengajar.
4. **Uji Kemandirian Server:** Tutup Antigravity atau matikan laptop, lalu akses URL publik dari ponsel menggunakan data seluler. Website dan seluruh database tetap berjalan 24/7 di cloud.

---

## 7. Cara Memperbarui Website Setelah Mengubah Kode
Setiap kali Anda mengubah tampilan atau fitur kode di folder `d:\project\dapa tes`:

1. Uji terlebih dahulu di komputer lokal agar bebas *error*:
   ```powershell
   npm run build
   ```
2. Simpan dan unggah perubahan ke GitHub:
   ```powershell
   git status
   git add .
   git commit -m "Deskripsi singkat perubahan fitur/tampilan"
   git push
   ```
3. **Selesai!** Cloudflare Pages atau Vercel akan otomatis mendeteksi *push* terbaru di *branch* `main`, menjalankan `npm run build` di server mereka, dan memperbarui website publik secara otomatis dalam waktu **30–60 detik** tanpa mengganggu data di database Supabase.
