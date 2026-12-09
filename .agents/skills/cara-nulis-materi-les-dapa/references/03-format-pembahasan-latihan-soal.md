# 03 — Format Pembahasan Latihan Soal (Standar 7 Bagian Formal Polos)

Acuan ini mengadaptasi standar pribadi pengguna (`soal-matematika-sma` dari folder `les alfil`) ke komponen `PracticeExerciseStudio.tsx` di blankspace, sekaligus menyelaraskan penempatan rumus terpusat sesuai referensi visual pengguna.

## Aturan Penempatan & Gaya Teks Pembahasan
- **Posisi:** muncul **langsung di bawah soal** setelah siswa klik `Periksa Jawaban` atau `Lihat Pembahasan` (tidak terpisah di halaman akhir).
- **100% formal hitam-putih polos:**
  - **Dilarang** memakai teks warna-warni, blok shading berwarna, atau garis tepi vertikal berwarna di kiri pada blok teks pembahasan.
  - Kata **`BENAR`** dan **`SALAH`** (pada soal pernyataan atau status jawaban) dicetak **tebal polos** saja.
- **Rata kiri sejajar & bebas bullet (`•`):**
  - Seluruh label (`Pembahasan:`, `Diketahui:`, `1)`, `Ditanya:`, `a)`, `Visualisasi Pembahasan:`, `Penyelesaian:`, `Tahap 1:`, `Jawaban:`, `Catatan:`) rata kiri sejajar.
  - **Dilarang** memakai bullet titik bulat (`•`) di mana pun dalam pembahasan.

## Struktur Wajib 7 Bagian Berurutan

1. **`Pembahasan:`**
   - Dicetak tebal, diikuti garis pemisah tipis bawah (`border-b pb-2`).

2. **`Diketahui:`**
   - Dicetak tebal, diikuti daftar bernomor kurung tutup **`1)`**, **`2)`**, **`3)`** dalam format **`simbol = nilai (keterangan singkat)`**.

3. **`Ditanya:`**
   - Dicetak tebal, diikuti 1 baris langsung (untuk pertanyaan tunggal) atau bernomor huruf **`a)`**, **`b)`** (untuk soal beranak).

4. **`Visualisasi Pembahasan:`** *(wajib untuk soal geometri, vektor, grafik, atau soal cerita yang perlu dibayangkan)*
   - Label dicetak **tebal miring**, diikuti diagram SVG standar buku teks (lihat [04-aturan-diagram-dan-papan-tulis.md](./04-aturan-diagram-dan-papan-tulis.md)) dan 1 baris keterangan singkat di bawah gambar.

5. **`Penyelesaian:`**
   - Dibagi menjadi **`Tahap 1:`**, **`Tahap 2:`**, **`Tahap 3:`**, dst., dengan jarak vertikal lega antar tahap (`space-y-7`, teks `leading-[1.8]`).
   - **Wajib menjelaskan "kenapa":** tuliskan alasan singkat di balik tiap langkah (misal alasan membalik arah panah, alasan memilih akar positif, atau menuliskan bentuk rumus dasar terlebih dahulu sebelum substitusi).
   - **Utamakan metode paling ramah siswa SMA** (misal kesebangunan segitiga, pemisalan simetris, atau penurunan definisi).
   - **Hitungan turun ke bawah dengan `=` sejajar vertikal terpusat:** gunakan KaTeX `\begin{aligned} ... &= ... \end{aligned}` terpusat di tengah kolom (`text-center` pembungkus + `inline-block text-left`). **Dilarang** menulis hitungan memanjang ke samping memakai panah `=>`.
   - **Eliminasi bersusun vertikal (`elimination`):** gunakan garis operasi mendatar dan tanda `+` / `−` / `×` di ujung kanan **khusus ketika ada variabel yang dieliminasi atau beberapa persamaan bervariabel digabungkan** (misal `F_1 + F_2 = 14` dan `F_1 - F_2 = 2`). Jangan dipakai untuk pengurangan/penjumlahan angka biasa.

6. **`Jawaban:`**
   - Dicetak tebal, langsung menyebut huruf opsi dan nilai akhir (contoh: `Jawaban: B. 10 N`, atau `Jawaban: a) 30°; b) 21,6 meter`).

7. **`Catatan:`**
   - Label **`Catatan:`** diikuti tepat **1 kalimat ringkas cetak miring** berukuran lebih kecil (`text-xs italic sm:text-[13px]`) berisi intisari anti-salah / pengingat jebakan soal, ditutup garis pemisah tipis bawah.

## Verifikasi Matematis & Batch
- **Wajib hitung & verifikasi semua soal dengan skrip Python** sebelum menulis ke kode agar 0 salah hitung dan pasti cocok dengan salah satu opsi A–E.
- Jika paket latihan > 30 soal, kerjakan bertahap maksimal **30 soal per putaran**.
- Opsi PG singkat disusun menyamping (`optionsLayout: 'horizontal'`), sedangkan opsi panjang/kalimat/pernyataan disusun vertikal ke bawah (`optionsLayout: 'vertical'`).
