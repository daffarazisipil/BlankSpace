# 01 — Format File Soal (`Soal [Topik].docx`) — Gaya *Creative Design* ITB Engineering Olympiad Insight

Acuan ini berasal dari kombinasi struktur soal resmi user (`template-referensi.docx`) dan *creative design* tipografi/layout naskah **ITB Engineering Olympiad Insight 2026** (LaTeX `article` + `fancyhdr` + *Computer Modern*).

## Pola Penamaan File Output
- Versi soal bersih: `Soal [Topik].docx` (misalnya `Soal Matematika.docx` atau `Soal Trigonometri.docx`).
- Versi soal + pembahasan: `Soal dan Pembahasan [Topik].docx`.

## Tata Letak Halaman, Sampul, & Header (`setup_itb_document`)
- **Kertas:** A4 (`21 cm × 29,7 cm` / `11906 × 16838` twips).
- **Margin:** `2,54 cm` (`1440` twips / 1 inci) di semua sisi (`header=720`, `footer=720`).
- **Halaman Sampul Minimalis (Halaman 0):**
  - Judul paket rata tengah (`17 pt Bold`, *uppercase*), subjudul bidang (`13 pt Regular`), dan ringkasan isi paket (`10 pt Regular`), diratakan vertikal di tengah halaman (`vAlign="center"`).
  - **Tanpa** header dan footer di halaman sampul.
- **Header & Footer Halaman Isi (dimulai dari `Halaman 1`):**
  - **Header (`fancyhdr`):** Judul dokumen rata kiri + `Halaman <PAGE>` rata kanan (tab stop `9026` twips), dipisahkan garis tipis `0,5 pt` (`sz="4"`) di bagian bawah header, menggunakan *Century Schoolbook* `10 pt`.
  - **Footer:** Kosong (tanpa teks footer).

## Tipografi, Spasi, & Indentasi
- **Font teks utama:** **`Century Schoolbook 10 pt`** (bentuk serif bulat-ramping setara *Computer Modern* LaTeX, lengkap 4 variasi Regular/Bold/Italic/Bold Italic).
- **Font rumus:** **Cambria Math `10 pt`** melalui Word Equation asli (OMML).
- **Spasi baris:** `1,15×` (`line="276"`), perataan narasi **Justified** (`jc="both"`) pada teks soal, pernyataan bernomor `(1)–(4)`, dan anak soal uraian (`a., b.`). Pilihan opsi A–E, blok rumus `sol_eq` / `sol_elim`, dan gambar tidak di-*justify*.
- **Indentasi ringkas ala LaTeX `enumerate`:**
  - Nomor soal utama (`1., 2., ...` pada `numId=2` / `numId=4`, `ilvl=0`): `left="480"`, `hanging="300"`.
  - Kolom konten utama (`ind_left=IND_MAIN = 480`), sub-pernyataan `(1)–(4)` (`ind_left=IND_SUB = 760`), dan anak soal uraian `a., b.` (`left="780"`, `hanging="280"`).

## Struktur Bagian & Penomoran
- **Sub-bagian (`add_itb_section_heading`):** Rata kiri di margin (`ind_left=0`), **`Century Schoolbook 14 pt Bold`**, bernomor gaya LaTeX `\section` tanpa tanda `-` (contoh: `1   Pilihan Ganda` dan `2   Uraian`).
- **Penomoran soal:** penomoran otomatis Word (`numId=2` untuk Pilihan Ganda; `numId=4` untuk Uraian, dengan anak soal `a., b.` pada `ilvl=1`).
- **Anti-terpotong:** aktifkan `keepLines` dan `keepWithNext` pada batang soal agar tidak terbelah canggung di batas halaman.

## Aturan Opsi Pilihan Ganda (A–E) *(Tidak Diubah)*
- Tetap memakai format `A. ... B. ... C. ... D. ... E. ...` (bukan `(a)..(e)`):
  - **Opsi singkat:** susun **menyamping dalam 1 baris** (`A. ...     B. ...     C. ...     D. ...     E. ...`).
  - **Opsi panjang** (`Benar - Salah`, pilihan pernyataan `(1), (2), dan (3)`, atau sudut derajat-menit-detik yang berpotensi *wrap*): susun **vertikal ke bawah** (A sampai E per baris).
- **Kebersihan:** jangan salin tanda silang/coretan pensil jawaban dari foto soal.
