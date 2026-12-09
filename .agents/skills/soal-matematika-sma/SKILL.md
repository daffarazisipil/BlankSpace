---
name: soal-matematika-sma
description: >-
  Menyalin soal dan menyusun pembahasan Matematika SMA dari foto atau PDF ke
  Microsoft Word (.docx) sesuai standar pribadi user.
---

# Skill: Pembuatan Soal dan Pembahasan Matematika SMA

## Tujuan & Kapan Dipakai
Gunakan skill ini saat user meminta:
1. Menyalin soal Matematika SMA dari **foto/gambar** maupun **file PDF** ke dokumen `.docx` bersih (`Soal [Topik].docx`).
2. Membuat dokumen `.docx` berisi soal beserta pembahasannya untuk siswa SMA (`Soal dan Pembahasan [Topik].docx`).

**Aturan Acuan Utama:**
Baca file di references/ yang relevan dan jadikan itu acuan utama. Jika informasi tidak ada di sana, tanyakan ke user, jangan menebak. Jika suatu saat muncul kasus baru yang belum diatur (tipe soal baru, jenis gambar baru, atau kebutuhan khusus), tanyakan dulu ke user untuk didiskusikan dan dikembangkan bersama sebelum dieksekusi.

---

## Daftar File Acuan
- [01-format-soal.md](./references/01-format-soal.md) — Layout A4, *creative design* ITB (*Century Schoolbook* 10 pt, sampul minimalis, header *fancyhdr* garis tipis `Halaman X`), penamaan file, dan aturan opsi PG/Uraian.
- [02-format-pembahasan.md](./references/02-format-pembahasan.md) — Struktur formal hitam-putih Opsi A, format `Diketahui`/`Ditanya` Alternatif 3 (`IND_MAIN=480`), `Tahap 1/2/3`, dan `Catatan:` 9 pt miring.
- [03-aturan-diagram.md](./references/03-aturan-diagram.md) — Standar ilustrasi buku teks sains & teknik (garis tipis, busur sudut tunggal, monokrom soal & 2 warna teknik pembahasan, preview wajib).
- [04-gaya-bahasa-dan-notasi.md](./references/04-gaya-bahasa-dan-notasi.md) — Gaya bahasa SMA, metode penyelesaian, penulisan OMML `eqArr`, dan logaritma tanpa kotak titik-titik.
- [05-referensi-kurang.md](./references/05-referensi-kurang.md) — Catatan acuan yang belum ditetapkan user (tanyakan jika muncul kasus terkait).
- [contoh-aljabar-barisan.md](./examples/contoh-aljabar-barisan.md) — Contoh acuan pembahasan aljabar/barisan.
- [contoh-geometri-visual.md](./examples/contoh-geometri-visual.md) — Contoh acuan pembahasan geometri/visualisasi.
- [omml_helpers.py](./scripts/omml_helpers.py) — Helper Python Word OMML teruji untuk dipakai membangun `.docx`.
- [textbook_canvas.py](./scripts/textbook_canvas.py) — Helper vektor PyMuPDF standar buku teks (garis tipis, panah *stealth*, arsiran 45°, 350 DPI PNG).
- [template-referensi.docx](./resources/template-referensi.docx) — Template dasar `.docx` (A4, margin, styles, numbering).

---

## Alur Kerja Berurutan (Default: Bertahap 1 File Dulu & Maksimal 30 Soal per Tahap)

### Aturan Batch untuk Paket Besar (> 30 Soal)
- Jika total soal **lebih dari 30 soal**, jangan dikerjakan sekaligus dalam satu putaran agar kualitas tetap maksimal dan bebas salah hitung.
- Kerjakan terlebih dahulu **soal nomor 1–30** secara maksimal (lengkap dengan verifikasi), lalu sampaikan kepada user: *"Tahap 1 (soal 1–30) sudah selesai. Saya lanjutkan lagi untuk tahap 2 mengerjakan 30 soal berikutnya..."* — dan ulangi per kelipatan 30 soal sampai seluruh soal selesai tergabung rapi.

### Fase 1 — Membuat File Soal Bersih (`Soal [Topik].docx`)
1. **Periksa keterbacaan semua sumber soal (foto/gambar maupun file PDF):**
   - Jika sumber berupa **file PDF**, baca seluruh halaman (atau render halaman ke gambar resolusi tinggi memakai `pymupdf` jika diperlukan agar rumus kecil/gambar di PDF bisa di-*zoom* dengan tajam—jangan hanya mengandalkan ekstraksi teks mentah karena simbol matematika di PDF sering rusak saat di-copy).
   - Perbesar (*crop/zoom*) bagian angka kecil, pangkat, pecahan, tanda minus, atau area yang terkena coretan pensil untuk memastikan 100% terbaca.
   - **Aturan Berhenti vs Jalan:**
     - Jika **semua halaman/foto terbaca jelas 100%** dan tidak ada kerancuan: **langsung jalankan** pembuatan file tanpa perlu berhenti meminta izin ulang.
     - Jika ada **angka/tulisan yang buram, terpotong, atau rancu**: **berhenti terlebih dahulu**, laporkan bagian mana saja yang tidak terbaca/rancu kepada user, dan tunggu konfirmasi. **Jangan pernah mengarang atau menebak isi soal.**
2. **Bersihkan elemen non-soal:**
   - Hilangkan kop sekolah, header/footer asal, dan coretan pensil jawaban yang ada di foto.
3. **Buat ulang gambar soal (jika ada gambar pada foto):**
   - Ikuti [03-aturan-diagram.md](./references/03-aturan-diagram.md) dan gunakan [textbook_canvas.py](./scripts/textbook_canvas.py). Inspeksi visual & **tampilkan preview gambar ke user untuk disetujui** sebelum dimasukkan ke `.docx`.
4. **Susun `Soal [Topik].docx`:**
   - Gunakan [template-referensi.docx](./resources/template-referensi.docx) dan [omml_helpers.py](./scripts/omml_helpers.py) sesuai [01-format-soal.md](./references/01-format-soal.md).
5. **Verifikasi Fase 1:** Lakukan cek XML & ekspor PDF via Microsoft Word untuk inspeksi visual sebelum menyerahkan file.

### Fase 2 — Membuat File Soal & Pembahasan (`Soal dan Pembahasan [Topik].docx`)
*(Dikerjakan setelah Fase 1 selesai atau saat user meminta pembahasannya. Jika suatu saat user meminta 2 file sekaligus untuk paket pendek, tetap kerjakan dan verifikasi Fase 1 dulu sebelum Fase 2.)*
1. **Hitung & verifikasi matematis seluruh soal terlebih dahulu** (gunakan script Python untuk memastikan akurasi hitungan dan kecocokan dengan pilihan jawaban).
   - Jika ditemukan soal rancu atau tidak ada opsi jawaban yang cocok, **berhenti dan tanyakan ke user** sebelum melanjutkan.
2. **Buat gambar pembahasan terpisah (2 warna teknik)** untuk setiap soal geometri atau soal cerita yang perlu dibayangkan, sesuai [03-aturan-diagram.md](./references/03-aturan-diagram.md) menggunakan [textbook_canvas.py](./scripts/textbook_canvas.py). Inspeksi visual & **tampilkan preview seluruh gambar kepada user untuk disetujui** sebelum dimasukkan ke `.docx`.
3. **Susun `Soal dan Pembahasan [Topik].docx`:**
   - Letakkan pembahasan **langsung di bawah setiap soal** mengikuti [02-format-pembahasan.md](./references/02-format-pembahasan.md) dan [04-gaya-bahasa-dan-notasi.md](./references/04-gaya-bahasa-dan-notasi.md).
4. **Verifikasi Fase 2:** Lakukan checklist verifikasi di bawah sebelum menyerahkan hasil.

---

## Aturan Wajib & Larangan
- **WAJIB** menggunakan Word Equation asli (OMML / Cambria Math) dari [omml_helpers.py](./scripts/omml_helpers.py), termasuk `\u200b` pada `<m:sub>` notasi logaritma basis atas (`^a log b`) agar kotak titik-titik di pojok kiri tidak muncul.
- **WAJIB** menyusun hitungan penyelesaian **turun ke bawah dengan tanda `=` sejajar** (`m_eq_arr`), bukan memanjang ke samping memakai panah.
- **WAJIB** menggunakan `copy.deepcopy` saat menyisipkan elemen OMML agar rumus tidak hilang/berpindah paragraf.
- **WAJIB** menjaga tampilan teks pembahasan **formal hitam-putih polos (Opsi A)**, **rata kiri sejajar tanpa indent tambahan**, **tanpa titik bulat (`•`)**, dan **`Catatan:` ringkas 9 pt cetak miring**.
- **WAJIB** mempertahankan **gambar pembahasan berwarna** untuk soal geometri/visualisasi.
- **DILARANG** mengarang/menebak angka atau teks soal yang buram/tidak terbaca.
- **DILARANG** memakai teks warna-warni, shading blok warna-warni, atau garis tepi warna-warni pada teks pembahasan.
- **DILARANG** memakai bullet titik bulat (`•`) pada `Diketahui`, `Ditanya`, maupun tahapan `Penyelesaian`.

---

## Checklist Verifikasi Sebelum Diserahkan
- [ ] Seluruh nomor soal, teks, angka, pangkat, pecahan, dan opsi cocok 100% dengan foto/sumber (tanpa coretan pensil & tanpa kop sekolah).
- [ ] Seluruh hitungan jawaban sudah diverifikasi kebenarannya (termasuk mencocokkan opsi PG).
- [ ] XML check pada `.docx`: jumlah `<m:sub/>` kosong = `0`; pada file pembahasan, jumlah `•` = `0`, jumlah `<w:shd` = `0`, jumlah `<w:color` = `0`.
- [ ] Semua gambar soal dan gambar pembahasan sudah diperiksa secara visual (tidak ada teks bertumpuk, terpotong, atau simbol rusak `□`).
- [ ] File `.docx` sudah dibuka/diekspor ke PDF melalui Microsoft Word (tanpa error) dan dicek tampilannya secara visual: rumus di soal tidak hilang, tanda `=` sejajar vertikal, `Catatan:` tampil 10 pt miring, serta pergantian halaman rapi.
