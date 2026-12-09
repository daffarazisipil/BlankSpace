# 04 — Gaya Bahasa, Metode SMA, dan Notasi Word OMML

## Gaya Bahasa & Pendekatan Mengajar
- **Target pembaca:** Siswa SMA. Bahasa Indonesia rapi, formal-ramah ala guru les privat yang jelas dan mudah diikuti.
- **Jelaskan "kenapa":** Pada tiap tahap, jelaskan singkat alasan di balik langkah atau pilihan nilai (misalnya mengapa memilih beda positif saat diketahui $a < b < c$, atau mengapa menarik garis bantu tegak lurus).
- **Tunjukkan bentuk dasar / bentuk barisan dulu sebelum substitusi:** Contoh pada soal barisan, tuliskan dulu bentuk barisan suku-sukunya (seperti $(a+2), b, (c-1)$ lalu menjadi $(8-d), 6, (5+d)$) dan asal sifatnya sebelum masuk ke hitungan.
- **Pemilihan metode penyelesaian:**
  - Prioritaskan metode yang paling mudah dipahami siswa SMA (hindari rumus tingkat lanjut/kuliah jika bisa diselesaikan secara rapi dengan konsep dasar).
  - Namun, jika jalan terbaiknya memang memerlukan rumus tingkat lanjut/kuliah, boleh digunakan asalkan penjelasannya diuraikan dengan bahasa yang mudah dimengerti siswa SMA.
  - **Kesebangunan segitiga (`∼`):** Jika soal geometri memuat pasangan segitiga sebangun (seperti garis tinggi pada segitiga siku-siku atau dua segitiga siku-siku bersudut sama), prioritaskan penyelesaian memakai konsep **kesebangunan segitiga** beserta rasio sisi bersesuaiannya agar alur konsep geometrinya kuat dan minim hitung akar desimal.

## Aturan Penulisan Hitungan & Notasi Matematika (Word OMML)
- **Hitungan turun ke bawah dengan `=` sejajar:** Gunakan `sol_eq(...)` (`<m:eqArr>` dengan `&` sebelum `=`) dari `scripts/omml_helpers.py`. Jangan menulis rangkaian persamaan memanjang ke samping dengan panah `⟹`.
- **Eliminasi bersusun vertikal (`sol_elim`):** Gunakan `sol_elim(doc, top_rows, result_rows, op=...)` (garis operasi mendatar dan tanda `−` / `+` / `×` di ujung kanan garis) **khusus ketika ada variabel yang perlu dieliminasi** (misalnya SPLDV atau mencari beda barisan aritmetika dari $U_m$ dan $U_n$) **atau penggabungan beberapa persamaan bervariabel** (seperti perkalian sistem persamaan). Jangan memakai eliminasi bersusun hanya untuk pengurangan/penjumlahan angka biasa seperti $U_8 = S_8 - S_7 = 176 - 133$; untuk hitungan biasa tetap pakai `sol_eq`.
- **Logaritma basis atas Indonesia (`^a log b`):** Gunakan `m_log(base, arg)` dari `scripts/omml_helpers.py` yang mengisi `<m:sub>` dengan karakter tak terlihat `\u200b` (*zero-width space*) agar kotak titik-titik di pojok kiri bawah hilang saat dibuka di Microsoft Word.
- **Pencegahan elemen hilang:** Selalu gunakan `append_items` di `scripts/omml_helpers.py` (sudah memakai `copy.deepcopy`) saat menyisipkan objek OMML yang sama ke lebih dari satu paragraf.
- **Catatan 10 pt miring:** Gunakan `sol_tips(...)` di `scripts/omml_helpers.py` yang otomatis menata teks `Catatan:` berukuran 10 pt miring serta menskalakan rumus di dalamnya menjadi 10 pt.
