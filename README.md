# Website Bimbel Matematika SMA

Portal belajar sederhana, bersih, dan responsif untuk bimbingan belajar Matematika SMA (Kelas X, XI, dan XII).

- **URL Publik (Utama):** [https://bimbel-matematika-sma.pages.dev](https://bimbel-matematika-sma.pages.dev)
- **Teknologi:** React, TypeScript, Vite, Tailwind CSS, React Router, Supabase Auth & PostgreSQL (RLS), Cloudflare Pages.

## Fitur Utama
1. **Materi Pembelajaran:** Teks ringkasan konsep, tautan modul PDF, dan tautan video pembahasan.
2. **Kuis Pilihan Ganda Tanpa Batas Waktu:** Kunci jawaban tersimpan rahasia di server PostgreSQL, penilaian aman via RPC, langsung menampilkan skor & pembahasan setelah dikumpulkan, serta mendukung pengulangan kuis dengan riwayat percobaan terpisah.
3. **Absensi Siswa Manual:** Pencatatan kehadiran (*Hadir*, *Izin*, *Alpa*) per pertemuan oleh pengajar dan riwayat kehadiran pribadi untuk siswa.

## Menjalankan Secara Lokal
```powershell
npm install
npm run dev
```

## Memperbarui Website Publik Setelah Mengubah Kode
```powershell
npm run build
git add .
git commit -m "Deskripsi perubahan"
git push
```
Cloudflare Pages akan otomatis mem-build dan memperbarui website publik dalam ~30–60 detik.

## Dokumentasi Proyek
- `PROJECT_SPEC.md` — Spesifikasi produk, skema data, dan arsitektur keamanan.
- `IMPLEMENTATION_PLAN.md` — Rincian 6 fase pengembangan.
- `supabase/SETUP_SUPABASE.md` — Panduan konfigurasi database, RLS, akun pengajar, dan Edge Function `manage-student`.
- `DEPLOYMENT_GUIDE.md` — Panduan hosting produksi, batas kuota gratis, dan pemeliharaan.
