# CARA PAKAI — Workflow Pembuatan Soal & Pembahasan Matematika SMA

Dokumen ini adalah catatan pribadi Anda agar di sesi baru Antigravity bisa langsung menghasilkan file soal & pembahasan `.docx` yang konsisten tanpa perlu mengajari ulang.

---

## 1. Ringkasan Cara Kerja (Default Bertahap 2 Fase & Maksimal 30 Soal per Tahap)

- **Aturan Paket Besar (> 30 soal):** Jika soal lebih dari 30, agen mengerjakan bertahap **30 soal per tahap** (misal 1–30 dulu dimaksimalkan), lalu melapor *"Saya lanjutkan lagi untuk tahap 2 mengerjakan 30 soal berikutnya..."* sampai selesai agar kualitas tetap terjaga.
- **Aturan Kasus Baru:** Jika suatu saat muncul kasus/tipe soal baru yang belum diatur, agen akan bertanya dulu untuk didiskusikan dan dikembangkan bersama.

1. **Fase 1 — File Soal Bersih (`Soal [Topik].docx`):**
   - Anda siapkan folder berisi **foto/gambar soal** atau **file PDF soal** di workspace kerja Anda.
   - Agen memeriksa keterbacaan semua foto/halaman PDF (termasuk zoom-in bagian angka kecil/pangkat/coretan agar simbol matematika tidak keliru).
   - Jika semua terbaca jelas 100%, agen **langsung jalan** membuat `Soal [Topik].docx` (kertas A4, Times New Roman 12 pt, Word Equation asli tanpa kotak titik-titik, tanpa kop sekolah/coretan pensil, plus gambar soal dibuat ulang lebih jelas).
   - Jika ada bagian buram/terpotong/rancu, agen **berhenti dan bertanya** terlebih dahulu (tidak mengarang).
2. **Fase 2 — File Soal & Pembahasan (`Soal dan Pembahasan [Topik].docx`):**
   - Setelah file soal bersih selesai dan cocok, Anda minta agen melanjutkan ke pembahasannya.
   - Agen menghitung & memverifikasi semua soal, membuat gambar pembahasan berwarna terpisah untuk soal geometri/visualisasi, lalu menyusun `.docx` dengan gaya final Anda:
     - Teks formal hitam-putih polos (Opsi A), pembahasan langsung di bawah tiap soal.
     - `Diketahui:` & `Ditanya:` rata kiri sejajar bernomor `1)`, `2)`, `3)` (simbol = nilai).
     - `Penyelesaian:` memakai `Tahap 1:`, `Tahap 2:`, dst. tanpa titik bulat (`•`), hitungan turun ke bawah dengan tanda `=` sejajar.
     - `Catatan:` ringkas 1 kalimat, ukuran 10 pt, cetak miring.
     - Gambar pembahasan geometri/visualisasi tetap berwarna penuh.

---

## 2. Lokasi & Struktur Folder Skill (Khusus Workspace `les alfil`)

Skill ini disimpan secara **lokal (Workspace Skill)** di dalam folder `les alfil` ini agar **tidak membebani token (0 token)** saat Anda mengerjakan project lain di luar folder ini, sekaligus tetap aktif dengan `/soal-matematika-sma` setiap kali folder `les alfil` dibuka:

```text
C:\Users\User\OneDrive\Desktop\les alfil\.agents\skills\soal-matematika-sma\
├── SKILL.md                          # Instruksi utama & alur kerja agen
├── CARA-PAKAI.md                     # Salinan cadangan panduan ini
├── references/                       # Aturan dipecah per topik (pendek & mudah diedit)
│   ├── 01-format-soal.md             # Layout A4 gaya ITB (Century Schoolbook 10pt, sampul, header)
│   ├── 02-format-pembahasan.md       # Gaya Opsi A hitam-putih, Alternatif 3, Catatan 9pt miring
│   ├── 03-aturan-diagram.md          # Standar buku teks garis tipis, busur tunggal, 2 warna teknik
│   ├── 04-gaya-bahasa-dan-notasi.md  # Bahasa SMA, OMML eqArr, sol_elim, kesebangunan
│   └── 05-referensi-kurang.md        # Daftar hal yang belum diatur (akan ditanyakan jika muncul)
├── examples/                         # Contoh acuan lengkap dari sesi kita
│   ├── contoh-aljabar-barisan.md     # Contoh PG No. 17
│   └── contoh-geometri-visual.md     # Contoh Uraian No. 3 & PG No. 24
├── scripts/
│   ├── omml_helpers.py               # Script Python OMML Word + tema ITB + sol_elim
│   └── textbook_canvas.py            # Helper vektor PyMuPDF standar buku teks (350 DPI PNG)
└── resources/
    └── template-referensi.docx       # Template dasar Word Anda (A4, margin, styles, numbering)
```

*(Salinan utama panduan ini juga tersedia di `C:\Users\User\OneDrive\Desktop\les alfil\CARA-PAKAI.md`.)*

---

## 3. Cara Menjalankan Skill di Sesi Baru

### Cara Tercepat & Paling Praktis: Gunakan Slash Command `/`
Cukup ketik tanda garis miring di kolom chat:
> `/soal-matematika-sma`

Lalu tambahkan instruksi singkat bersama lampiran file PDF atau foto soal Anda.

---

### Contoh Prompt Siap Salin untuk Sesi Baru

#### A. Memulai Fase 1 (Salin Foto/PDF Soal → File Soal Bersih)
> `/soal-matematika-sma` Tolong salin soal dari foto-foto di folder `foto soal` *(atau: dari file `nama-file.pdf`)* menjadi file `Soal [Ganti Topik].docx`. Langsung jalankan jika semua terbaca jelas; berhenti dan tanyakan ke saya hanya jika ada angka/tulisan yang buram atau rancu.

#### B. Melanjutkan ke Fase 2 (Buat File Soal & Pembahasan)
> Lanjutkan Fase 2 sesuai skill `soal-matematika-sma`. Buatkan file `Soal dan Pembahasan [Ganti Topik].docx` dari soal tadi lengkap dengan pembahasannya dan gambar pembahasan berwarna untuk soal geometri/visualisasi.

### C. Jika Paket Soal Sedikit (≤ 10 soal) dan Ingin Langsung 2 File Sekaligus
> Gunakan skill `soal-matematika-sma`. Tolong kerjakan foto di folder `foto soal` menjadi 2 file (`Soal [Topik].docx` dan `Soal dan Pembahasan [Topik].docx`). Tetap kerjakan dan verifikasi file soal dulu sebelum lanjut ke file pembahasan.

---

## 4. Cara Memperbarui Aturan di Masa Depan

- **Ingin mengubah format soal (misal opsi PG atau ukuran margin):** edit `references/01-format-soal.md`.
- **Ingin mengubah tampilan pembahasan atau ukuran `Catatan:`:** edit `references/02-format-pembahasan.md` (dan minta agen menyesuaikan `scripts/omml_helpers.py` bila menyangkut kode XML Word).
- **Ingin menambah aturan tipe soal baru (misal Isian Singkat atau grafik fungsi):** cukup bilang di chat, *"Tambahkan aturan ini ke skill `soal-matematika-sma` pada file referensi yang sesuai."*
- **Ingin mengganti template Word dasar:** timpa file `resources/template-referensi.docx` dengan `.docx` acuan baru Anda.

---

## 5. Masalah Umum & Solusinya

| Masalah yang Muncul | Penyebab Umum | Solusi Cepat |
| :--- | :--- | :--- |
| `/soal-matematika-sma` tidak muncul di chat | Workspace yang dibuka bukan folder `les alfil` | Buka folder `les alfil` sebagai workspace di Antigravity (skill disimpan lokal agar 0 token di project lain). |
| Agen lupa gaya Anda di sesi baru | Skill tidak terpanggil otomatis karena prompt terlalu umum | Mulai prompt dengan mengetik `/soal-matematika-sma` di awal pesan. |
| Muncul kotak titik-titik di pojok kiri bawah logaritma ($^2\log$) | Agen tidak memakai `m_log()` dari `scripts/omml_helpers.py` | Suruh agen: *"Gunakan `m_log` dari `scripts/omml_helpers.py` agar `<m:sub>` terisi `\u200b`."* |
| Pembahasan kembali berwarna-warni atau muncul bullet `•` | Agen membuat script baru tanpa membaca `02-format-pembahasan.md` | Suruh agen: *"Ikuti persis `references/02-format-pembahasan.md` (Opsi A hitam-putih, tanpa bullet `•`, pakai `omml_helpers.py`)."* |
| Hitungan ditulis menyamping pakai panah (`⟹`) | Tidak memakai `sol_eq` (`eqArr`) | Suruh agen: *"Ubah hitungan ke bawah dengan tanda `=` sejajar memakai `sol_eq()`."* |
| Ada rumus di soal yang mendadak hilang | Elemen OMML dipakai ulang tanpa `deepcopy` | Pastikan `append_items()` di `omml_helpers.py` tetap memakai `copy.deepcopy(item)`. |
| Foto soal agak buram dan agen ragu/menebak | Kualitas foto rendah atau terpotong | Kirim ulang foto bagian yang buram atau konfirmasi langsung angkanya di chat. |
