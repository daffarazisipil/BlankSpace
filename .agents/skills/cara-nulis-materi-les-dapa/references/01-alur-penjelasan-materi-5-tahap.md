# 01 - Alur Penjelasan Materi Interaktif (Cetakan 5 Babak blankspace + Gaya Alternatifa)

Acuan ini mengunci alur penyusunan materi baru di **blankspace** (selaras dengan dokumen Obsidian `07 - Standar Penyusunan Materi Interaktif`) agar setiap topik dipahami dari akar logikanya tanpa hafalan mentah dan tanpa label kelas/bab sekolah di UI.

## Cetakan 5 Babak Wajib (`LessonStep[]`)
**DILARANG** membuka materi dengan definisi baku, istilah teknis IPA/MTK, rumus, atau tembok teks panjang.
1. **Babak 1 - Pancingan Konflik (`hook`):** skenario dunia nyata yang mengguncang asumsi lama tanpa istilah/rumus, langsung meminta pilihan/tebakan pada detik pertama.
2. **Babak 2 - Utak-Atik Aturan (`sandbox`):** 1-2 kontrol interaktif (SVG + Pointer Events) agar pengguna melihat mekanisme penyebabnya sendiri. **Wajib** menyertakan tombol **"Belum kebayang, mundur selangkah"** (`fallbackStepId`) menuju analogi sehari-hari yang lebih membumi.
3. **Babak 3 - Cari yang Janggal (`spot_flaw`):** dua visual berdampingan di mana salah satunya sengaja memuat kesalahan umum pemula; pengguna mengeklik bagian yang salah.
4. **Babak 4 - Tempelkan Nama & Jembatan Masa Depan (`naming`):** baru di sini istilah resmi ditempelkan ke intuisi yang sudah terbangun, lalu disambungkan ke node `teaser` (`???`) di Progressive Mindmap.
5. **Babak 5 - Soal Penyamaran (`disguise`):** masalah baru dalam konteks berbeda tanpa label bab/kata kunci untuk menguji *Transfer of Learning*.

## Persona Mentor, Strategi Suara AI & Anatomi Layar
- **4 elemen per layar:** (1) Visual/Simulasi SVG di tengah, (2) Teks & Suara Mentor, (3) 1 aksi interaktif, (4) Reaksi empatik + tombol lanjut.
- **Gaya bahasa mentor santai ala Alternatifa:** sapaan *kamu/kita*, jeda natural (*"nah"*, *"coba lihat deh"*, *"eh tunggu dulu"*), hindari kalimat kaku (*"dapat didefinisikan sebagai"*), dan **maksimal 2-3 kalimat pendek per layar**.
- **Strategi audio AI pendek:** klip pra-render `.mp3`/`.opus` (30-80 KB) melalui Audio Controller global, **tanpa *autoplay*** + tombol *mute* permanen + teks penuh selalu tampil. Dipakai untuk pemantik, *plot twist*, dan reaksi balik empatik (bukan pembaca tembok teks, bukan Web Speech API, bukan real-time TTS).
- **Angka dinamis simulasi:** wajib `tabular-nums`, ditambah *Micro-SFX* ringan via Web Audio API saat menyentuh nilai kunci.

## Preservasi Tema Gelap (*Dark Blackboard / Drafting Board*) & Arsip Studio Fase 1
- **1 Layar = 1 Fokus:** tanpa sidebar ganda yang ramai, tanpa banner promosi besar, dan tanpa *cardception* (kotak di dalam kotak).
- **Tema Visual Final (DIKUNCI - *Dark Blackboard*):**
  - Latar utama `#101115`, rail/header `#0c0d10`, permukaan papan tulis gelap matte `#15171d`, garis batas tipis `#242731`/`#262a34`, teks utama putih kapur `#f4f3ef`, teks sekunder `#9ea2b0` (WCAG AA > 7:1). Jangan kembali ke tema terang generik (*off-white* / *sage green*).
  - **Palet Kapur Warna-Warni Matte Fleksibel (untuk Diagram Papan Tulis):** warna kapur bebas menyesuaikan jumlah variabel, kurva, gaya, atau komponen tiap materi (putih kapur, kuning/amber kapur, merah koral kapur, biru kapur, hijau kapur, ungu/lavender kapur, oranye kapur). Pilih *tone* kapur lembut/matte; **dilarang** warna neon menyala tajam atau gradasi glossy; garis bantu/proyeksi wajib abu-abu tipis putus-putus (`#6f7485`).
  - **Bar Kontrol Papan Wajib:** `Mundur`, indikator `Langkah (x/n)`, `Lanjut`, `Buka/Tutup Semua`, dan `Putar Ulang`, diikuti maksimal 1 kalimat *insight* ringkas di bawah kanvas.
- **Catatan Arsip Modul Fase 1 (`InteractiveMaterialStudio.tsx`):** modul Fase 1 lama (5 tab *Peta Konsep -> Anatomi -> Papan Interaktif -> Jebakan -> Ringkasan*) tetap dibiarkan aman selama *Lesson Engine* dan benchmark `phy-03-vector` dibangun terlebih dahulu.

## Aturan Tipografi & Teknis Wajib
- **Larangan em dash (`—`):** gunakan titik, koma, titik dua, atau tanda kurung.
- **Rumus pakai KaTeX (`MathFormula`):** jangan menulis pecahan/akar rumit sebagai teks polos di papan rumus.
- **Larangan teknis Windows & Fisika:**
  - **Jangan** memakai Unicode combining arrow `\u20D7` (`a⃗`) karena berubah menjadi `≡` di font Windows; gunakan huruf bersih atau KaTeX `\vec{a}`.
  - **Jangan** memakai kelas Tailwind `uppercase` pada judul/label yang memuat simbol fisika atau huruf Yunani (`ρ`, `Δ`, `v`/`V`, `t`/`T`) karena `ρ` berubah jadi `Ρ` (terlihat seperti `P`).
