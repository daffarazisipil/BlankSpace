# 05 — Aturan Wajib Bertanya & Daftar Kasus yang Belum Ditetapkan

Aturan ini melindungi keakuratan materi dan kesesuaian desain agar agen **tidak pernah mengkhayal, menebak, atau mengarang isi pelajaran maupun soal**.

## Kapan Agen WAJIB Berhenti dan Bertanya ke Pengguna
1. **Sumber tidak terbaca 100%:** angka, pangkat, tanda minus, sudut, gambar, atau transkrip video/PDF/foto terpotong, buram, atau rancu.
2. **Ketidakcocokan matematis:** hasil perhitungan Python tidak cocok dengan opsi A–E yang tersedia pada sumber soal.
3. **Konteks kurikulum / jenjang ambigu:** belum jelas apakah topik baru ditujukan untuk SD, SMP, atau SMA (karena kedalaman penurunan rumus dan gaya penjelasan berbeda).
4. **Tipe soal atau format interaksi baru yang belum ditetapkan:** lihat daftar di bawah.
5. **Perombakan struktur UI besar:** sebelum mengubah tata letak halaman utama, buat dulu pratinjau visual (FigCraft) untuk dibahas bersama pengguna.

## Daftar Kasus yang Belum Ditetapkan (Diskusikan Dulu Jika Muncul)
1. **Tipe soal selain Pilihan Ganda (A–E) dan Uraian:** misal Isian Singkat, Menjodohkan, Benar/Salah interaktif per baris, atau Pilihan Ganda Kompleks berbentuk tabel centang.
2. **Materi non-eksakta (Bahasa Indonesia / Bahasa Inggris / Sejarah) pada Format Ringkasan:** belum ditetapkan apakah `summaryItems` perlu blok kutipan/pola kalimat terpusat menggantikan `alignedLatex`.
3. **Sistem penilaian/penyimpanan skor permanen (Fase 2 Supabase):** selama Fase 1, semua progres dan skor latihan tetap diberi keterangan transparan sebagai `Data Demo Fase 1`.
4. **Integrasi video/audio tertanam langsung di halaman materi:** belum diaktifkan di MVP Fase 1; tanyakan jika pengguna ingin mulai memasang pemutar video.

## Cara Bertanya yang Baik
- Sebutkan secara spesifik bagian mana yang tidak jelas atau belum diatur.
- Berikan 2 sampai 3 opsi rekomendasi singkat yang langsung bisa dipilih pengguna.
- Jangan menebak diam-diam lalu langsung mengubah kode.
