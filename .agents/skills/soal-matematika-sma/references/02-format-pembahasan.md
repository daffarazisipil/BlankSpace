# 02 — Format Pembahasan (`Soal dan Pembahasan [Topik].docx`)

## Posisi Pembahasan & Kunci Jawaban
- Diletakkan **langsung di bawah setiap soal** (Soal 1 → Pembahasan 1 → Soal 2 → Pembahasan 2 → dst.).
- **Tidak perlu** membuat tabel ringkasan kunci jawaban terpisah di halaman akhir—cukup langsung di bawah tiap soal saja.

## Gaya Visual & Tipografi Pembahasan: Formal Hitam-Putih + Tema ITB
- **100% hitam-putih formal polos:** tanpa teks berwarna, tanpa blok shading warna, dan tanpa garis vertikal berwarna di kiri.
- Kata `BENAR` dan `SALAH` (pada soal pernyataan) dicetak **tebal hitam** saja (tanpa warna hijau/merah).
- **Font & Ukuran:** Seragam dengan naskah soal — **Century Schoolbook `10 pt`** dan **Cambria Math `10 pt`**, spasi `1,15×`, narasi `Tahap` & kalimat penjelasan diratakan **Justified** (`jc="both"`).
- **Pemisah rapi:** gunakan garis tipis abu-abu halus (*hairline*, `bottom_border=True`) di bawah label `Pembahasan:` dan di bawah baris `Catatan:`.

## Perataan & Penanda (Alternatif 3 — Rata Kiri Sejajar, Tanpa Titik Bulat)
- Seluruh baris di dalam blok pembahasan (`Pembahasan:`, `Diketahui:`, `1)`, `2)`, `Ditanya:`, `a)`, `b)`, `Visualisasi Pembahasan:`, `Penyelesaian:`, `Tahap 1:`, `Jawaban:`, `Catatan:`) **rata kiri sejajar** pada indentasi utama `IND_MAIN = 480` twips (selaras dengan indent ringkas *enumerate* ITB), **tidak menjorok/indent ke depan**.
- **Larangan:** jangan menggunakan bullet titik bulat (`•`) di mana pun.

## Struktur Wajib Setiap Pembahasan
1. **`Pembahasan:`** (tebal, diikuti garis tipis bawah).
2. **`Diketahui:`** (tebal), dilanjutkan baris bernomor kurung tutup `1)`, `2)`, `3)` secara rata kiri dalam bentuk **simbol = nilai (keterangan singkat)**.
3. **`Ditanya:`** (tebal), dilanjutkan baris rata kiri langsung (jika 1 pertanyaan) atau bernomor huruf `a)`, `b)` (jika soal beranak).
4. **`Visualisasi Pembahasan:`** *(khusus soal geometri/visualisasi)* — cetak tebal miring, diikuti gambar pembahasan berwarna (2 warna teknik).
5. **`Penyelesaian:`** (tebal), dilanjutkan tahapan bernomor **`Tahap 1:`**, **`Tahap 2:`**, **`Tahap 3:`**, dst. (tebal, tanpa titik bulat), dengan seluruh hitungan **turun ke bawah dan tanda `=` sejajar vertikal** (`sol_eq`), serta **eliminasi/penggabungan bersusun vertikal** (`sol_elim` pada `IND_SUB = 760`) dengan garis mendatar dan operator (`−`/`+`/`×`) di ujung kanan khusus ketika ada variabel yang perlu dieliminasi atau beberapa persamaan bervariabel digabungkan.
6. **`Jawaban:`** (tebal, memuat huruf opsi + nilai akhir untuk PG, atau jawaban ringkas `a) ...; b) ...` untuk Uraian).
7. **`Catatan:`** — label **`Catatan:`** (tebal miring **9 pt**) diikuti **1 kalimat ringkas** inti anti-salah dalam huruf **9 pt cetak miring** (rumus di dalamnya juga berskala **9 pt**), diakhiri garis tipis pemisah bawah.
