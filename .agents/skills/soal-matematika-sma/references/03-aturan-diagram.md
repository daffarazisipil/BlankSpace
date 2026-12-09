# 03 — Aturan Gambar Soal & Gambar Pembahasan

Seluruh diagram soal dan pembahasan wajib mengikuti **standar ilustrasi buku teks sains & teknik** (gaya *Schaum's Outline, Kreyszig, Hibbeler,* dan *Halliday-Resnick*) menggunakan helper vektor `../scripts/textbook_canvas.py` (PyMuPDF vektor → ekspor PNG **350 DPI**).

---

## A. Latar Belakang & Grid
- Gunakan **latar putih bersih polos (`#FFFFFF`)**.
- **Hapus grid kotak-kotak penuh (kertas grafik)**, kecuali soal memang mewajibkan pembacaan skala kotak secara eksplisit. Sebagai gantinya, gunakan *tick marks* kecil pada sumbu dan garis proyeksi putus-putus tipis hanya dari titik penting menuju sumbu $x$ dan $y$.

---

## B. Hierarki Ketebalan Garis Halus (*Thin & Sleek Line-Weight Hierarchy*)
Pertahankan garis yang ramping, ringan, dan tajam (serasi dengan ilustrasi teknik klasik):
- **Objek utama / kurva / kontur bangun terlihat:** `1,25–1,35 pt` (aksen target utama: `1,45–1,50 pt`).
- **Permukaan lantai / air / elemen sekunder:** `~1,05 pt`.
- **Rusuk tersembunyi (3D), lintasan proyeksi, & garis bantu:** garis putus-putus geometris tipis seragam `0,72 pt`.
- **Sumbu koordinat & garis ukuran (*dimension & extension lines*):** tipis tajam `0,64 pt` dengan ujung panah *stealth* runcing dan ramping gaya LaTeX/TikZ.
- **Tanda sudut, persegi siku-siku, & arsiran:** penanda sudut/siku-siku `0,65 pt`; arsiran paralel `0,44 pt`.

---

## C. Konvensi Geometri Klasik (Gaya *Schaum's Outline*)
- **Tanda sudut & kongruensi:**
  - Gunakan **busur sudut tunggal tipis saja** (`0,65 pt`) — **JANGAN** gunakan busur sudut ganda (2 garis melengkung).
  - Tandai sudut siku-siku dengan persegi kecil presisi (`6,4–7,2 pt`).
  - Tandai sisi yang sama panjang dengan *tick mark* kecil tegak lurus di tengah segmen.
- **Arsiran penampang & luas (*classic hatching*):** gunakan arsiran garis paralel miring tipis berjarak seragam (`45°` atau `-45°`, ketebalan `0,44 pt`) untuk bidang target, irisan, atau luas (opsional tinta latar sangat transparan `≤ 6%`). Hindari blok warna pekat yang menutupi garis.
- **Simbol titik sudut:** huruf titik sudut ($A, B, C, O, P$) diletakkan sedikit di luar verteks dengan jarak seragam agar tidak pernah menempel pada garis maupun *extension line*.

---

## D. Palet Warna Disiplin (Monokrom Soal vs 2 Warna Teknik Pembahasan)
- **Gambar Soal (Pembuatan Ulang dari Foto/PDF):**
  - Gunakan **hitam-putih monokrom kontras tinggi (`#000000` di atas `#FFFFFF`)**.
  - Pertahankan seluruh label angka, huruf titik, tanda siku-siku, busur sudut tunggal, dan proporsi geometris secara akurat sesuai sumber.
- **Gambar Pembahasan Terpisah:**
  - Dibuat untuk setiap soal geometri atau soal cerita yang perlu divisualisasikan (termasuk soal yang aslinya tanpa gambar seperti tangga–dinding, sketsa trigonometri, persegi dengan titik di dalam, pengamat–menara, maupun lintasan bola memantul).
  - Gunakan **arang (`#1A1A1A`)** untuk bangun dasar & sumbu, ditambah maksimal:
    - **1 warna primer teknik — Biru Baja (`#005A9C`):** sisi/informasi diketahui, garis bantu proyeksi, kurva utama, atau lintasan turun.
    - **1 warna aksen — Merah Bata (`#C83E1D`):** panjang/jarak/nilai target yang dicari, titik puncak, vektor hasil, atau lintasan naik.
  - Pada teks pembahasan di `.docx`, pastikan rujukan warna selaras dengan palet di gambar (misal *Biru*, *Merah*, *daerah arsir biru/merah* — **jangan** menyebut oranye/hijau).

---

## E. Dimensi, Tipografi, & Pemisahan Tahap
- **Garis ukuran (*dimension lines*):** beri celah kecil (`2,5–3 pt`) antara objek dan *extension line*, dengan angka ukuran memutus garis dimensi di tengah (atau sejajar rapi di luar jika segmen sempit).
- **Tipografi formal:** gunakan **Times New Roman**, variabel cetak miring ($A, B, C, x, y, h_0, t, r, \pi$), angka dan satuan tegak, resolusi minimal **300–350 DPI**.
- **Tanpa kotak legenda besar:** gunakan *direct labeling* di dekat garis/kurva (atau *leader line* tipis jika ruang sempit) agar tidak ada teks menabrak garis.
- **Gambar 2 tahap:** pisahkan rapi menjadi panel **`(a)`** dan **`(b)`** sejajar kiri–kanan dengan panah transisi tipis di tengah dan keterangan singkat di bawah masing-masing panel (misalnya: `(a) Segitiga sama kaki ADC`, `(b) Segitiga siku-siku ABD dan ABC`).

---

## F. Grafik Fungsi & Statistika
Terapkan disiplin yang sama dengan aturan garis tipis di atas:
- Latar `#FFFFFF` bersih tanpa grid penuh (kecuali soal mewajibkan pembacaan skala kotak). Gunakan *tick marks* sumbu + garis proyeksi putus-putus tipis (`0,72 pt`) menuju koordinat penting.
- Sumbu $x, y, f$ tipis tegas (`~0,85–1,0 pt`) dengan panah *stealth* ramping dan label miring *Times New Roman*.
- Kurva fungsi utama / tepi batang histogram dengan Biru Baja (`#005A9C`, `1,25–1,35 pt`), target/titik puncak/poligon utama dengan Merah Bata (`#C83E1D`), serta arsiran `45°` tipis untuk daerah target/integral.

---

## G. Verifikasi & Preview Wajib Sebelum Masuk ke `.docx`
1. Hindari karakter Unicode yang tidak didukung font (seperti `∠`, `△` jika berubah menjadi kotak `□` — periksa dukungan glif terlebih dahulu atau gambar geometris langsung).
2. Periksa ulang setiap gambar secara visual untuk memastikan tidak ada garis putus sembarangan, ujung panah tepat menyentuh titik target, dan tidak ada teks bertumpuk.
3. **Wajib tampilkan preview seluruh gambar hasil pembuatan/revisi kepada user terlebih dahulu untuk disetujui sebelum memasukkannya ke dalam dokumen `.docx`.**
