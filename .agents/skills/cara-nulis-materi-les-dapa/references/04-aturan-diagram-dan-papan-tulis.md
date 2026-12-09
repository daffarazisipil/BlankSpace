# 04 - Standar Visual Final Papan Tulis Kapur, `/mindmap`, & Diagram Pembahasan Buku Teks

## A. Papan Tulis Materi Interaktif (*Reusable Chalkboard Engine* - Tema Gelap Matte)
Berlaku wajib untuk seluruh modul masa depan (Fisika, Matematika, Kimia, Biologi, dan IPA lainnya):
1. **Kanvas Papan Tulis Gelap Matte (*Blackboard*):**
   - Kotak gelap matte (`rounded-2xl border border-[#262a34] bg-[#15171d]` di atas latar `#101115`) dengan border tipis halus.
   - **Dilarang** memasang *neon glow*, gradasi biru-ungu, shadow generik, bingkai SVG bergerigi, grid kotak-kotak latar yang tidak fungsional, tekstur noise kotor, ataupun bercak kapur permanen setelah menulis selesai.
2. **Estetika Goresan Kapur (*Chalk Style*) Warna-Warni Matte Fleksibel:**
   - Seluruh garis, panah, grafik, bentuk geometri, dan label wajib berasa seperti gambar kapur tulis di papan tulis gelap (`strokeLinecap="round"`, `strokeLinejoin="round"`, tekstur kapur kasar `ChalkSvgFilterDefs` dengan `filterUnits="userSpaceOnUse"` hanya pada goresan utama, nuansa matte nyaman di mata).
   - **Warna bebas menyesuaikan kebutuhan tiap materi:** boleh warna-warni saat materi memiliki banyak variabel, kurva, gaya, atau komponen (misalnya putih kapur `#f4f3ef`, kuning/amber kapur, merah koral kapur `#f2726f`, biru kapur `#60a5fa`, hijau kapur, ungu/lavender kapur, oranye kapur).
   - **Batasan warna:** wajib *tone* kapur lembut/matte dengan kontras terbaca jelas di papan gelap; **dilarang** warna neon menyala tajam atau gradasi glossy. Gunakan abu-abu tipis putus-putus (`#6f7485`) untuk garis bantu/proyeksi.
3. **Animasi Menggambar Sekuensial (*Step-by-Step SVG*) & Sinkron Piksel Tunggal:**
   - Setiap konsep visual wajib tergambar bertahap dari pangkal ke ujung seolah sedang digambar mentor di papan tulis (tidak muncul sekaligus).
   - Setiap elemen SVG yang digambar bertahap memakai atribut `data-chalk-draw="true"`, `data-chalk-delay`, `data-chalk-dur`, dan `data-chalk-color` (dan `data-chalk-tip="false"` untuk kepala panah kecil) agar **1 loop `requestAnimationFrame` tunggal** di `ChalkboardSurface.tsx` menggerakkan `strokeDashoffset` sekaligus menempelkan ujung batang kapur tepat pada `getPointAtLength()` + `getScreenCTM()`.
   - Elemen teks/rumus KaTeX yang disapu bertahap memakai `data-chalk-reveal="true"` (tambahkan `data-chalk-tip="true"` bila ujung kapur ikut menyapu rumus).
   - **Jangan** menggabungkan kelas CSS animasi (`rb-chalk-stroke`/`rb-chalk-reveal`) pada elemen yang sudah dikendalikan oleh `data-chalk-draw`/`data-chalk-reveal`.
   - Kecepatan goresan dijaga tenang (~`750-1200 ms` per goresan utama), dan setelah selesai serbuk kapur sementara dibersihkan total.
4. **Bar Kontrol Pemutar Wajib di Bawah Kanvas & Komponen *Reusable*:**
   - Sediakan bar kontrol seragam di bawah kanvas: **`Mundur`**, indikator **`Langkah (x/n)`**, **`Lanjut`**, **`Buka/Tutup Semua`**, dan **`Putar Ulang`**, diikuti **maksimal 1 kalimat *insight* ringkas** di bawah kanvas.
   - Kerangka papan tulis gelap + bar kontrol langkah wajib dijadikan komponen *reusable* (**Reusable Chalkboard Engine**) supaya setiap modul baru langsung seragam.

---

## A2. Standar Visual Final Roadmap / Progressive Mindmap (`/mindmap`)
- **Kanvas:** gelap (`#101115`) berpola *dot-grid* halus, tanpa *neon glow* atau shadow generik.
- **Status Kartu (DIKUNCI):**
  - `FOKUS SAAT INI` (`current`): ring/border biru ganda tipis (`#60a5fa` + *soft pulse*), label monospace kapital, ikon panah `→`, judul putih tegas.
  - `LANGKAH BERIKUTNYA` (`unlocked`): border gelap tipis (`#2a2e3a`), label monospace muted, ikon gembok, judul putih jelas.
  - `TERHUBUNG NANTI` (`teaser`): border putus-putus halus, ikon `?`, badge `???`, judul tersamar efek *blur* (tooltip `teaserHint` di atas kartu).
  - `TUNTAS` (`completed`): kartu solid biru gelap halus + ikon centang.
- **Konektor:** kurva organik bergelombang halus (*wavy SVG curve*) dengan ujung panah terbuka — putih solid untuk koneksi langsung dan abu-abu putus-putus untuk koneksi `TERHUBUNG NANTI`.

---

## B. Diagram Pembahasan Latihan Soal (`VectorPracticeDiagrams.tsx` — Standar Buku Teks)
Mengikuti standar ilustrasi buku teks sains & teknik (*Schaum's Outline, Hibbeler, Halliday-Resnick*):
1. **Latar & Grid:** latar bersih tanpa grid kotak-kotak penuh (kecuali soal secara eksplisit meminta baca jumlah kotak). Gunakan garis proyeksi putus-putus tipis saja.
2. **Hierarki Garis Tipis Tajam:**
   - Vektor/objek diketahui & utama: `1.6–1.9 px`, target/resultan: `2.2–2.3 px`.
   - Garis bantu proyeksi / sisi sejajar jajar genjang: putus-putus tipis `0.95–1.2 px` (`strokeDasharray="4.5 3.5"`).
   - Penanda sudut & persegi siku-siku: tipis presisi `0.9 px`.
   - Ujung panah memakai bentuk *stealth* runcing ramping.
3. **Konvensi Geometri:**
   - Busur sudut **tunggal tipis saja** (dilarang busur sudut ganda).
   - Sudut siku-siku ditandai persegi kecil presisi.
   - Label memakai *direct labeling* dengan font serif (`Georgia, "Times New Roman", serif`), variabel miring, angka/satuan tegak, tanpa kotak legenda besar, dan tidak pernah menabrak garis.
4. **Palet 2 Warna Teknik (Ramah Mode Gelap & Mode Putih):**
   - Dasar/sumbu: `#d8dae2` (gelap) / `#1a1a1a` (putih).
   - **Biru Teknik** (`#7ba4ff` gelap / `#005A9C` putih): vektor/sisi yang diketahui dan garis proyeksi utama.
   - **Merah Bata / Koral** (`#f2726f` gelap / `#C83E1D` putih): panjang/nilai/resultan target yang dicari.
5. **Diagram 2 Tahap:** pisahkan menjadi panel **`(a)`** dan **`(b)`** sejajar kiri-kanan dengan garis pemisah tipis di tengah serta keterangan singkat di bawah tiap panel.
