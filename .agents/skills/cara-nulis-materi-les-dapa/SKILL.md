---
name: cara-nulis-materi-les-dapa
description: >-
  Cara Nulis Materi Les Dapa: standar baku khusus workspace blankspace untuk
  menyusun materi interaktif mengikuti Cetakan 5 Babak Wajib (hook, sandbox +
  tombol mundur selangkah, spot_flaw, naming, disguise) bergaya mentor santai
  ala Alternatifa (maks 2-3 kalimat per layar) + Micro-SFX First (ChalkSfx Web
  Audio API), tata letak Ringkasan terbuka tanpa kotak dengan KaTeX terpusat,
  dan pembahasan Latihan Soal 7 bagian (formal polos, tanda '=' sejajar
  vertikal, eliminasi bersusun, dan diagram buku teks). Gunakan skill ini setiap
  kali menambah atau merevisi materi belajar, ringkasan, maupun latihan soal
  beserta pembahasannya di proyek blankspace.
---

# Skill: Cara Nulis Materi Les Dapa (Standar blankspace)

## Aturan Emas: Jangan Mengkhayal, Wajib Bertanya
1. **Baca file acuan di `references/` terlebih dahulu** sebelum menulis materi, ringkasan, diagram, atau soal baru.
2. **Dilarang mengarang atau menebak:** jika sumber materi/soal (video, PDF, foto, catatan) buram, terpotong, rancu, atau tidak cocok dengan opsi jawaban, **berhenti dan tanyakan ke pengguna**.
3. **Kasus baru belum diatur:** jika muncul tipe soal baru (di luar PG & Uraian), format media baru, atau kebutuhan tata letak yang belum tercantum di `references/`, **diskusikan dulu dengan pengguna sebelum mengeksekusi** (lihat [05-aturan-bertanya-dan-kasus-baru.md](./references/05-aturan-bertanya-dan-kasus-baru.md)).
4. **Preservasi UI eksisting:** pertahankan tema, palet warna, font, dan tata letak utama yang sudah ada. Jika ada perubahan struktur tampilan besar di luar pola yang sudah disepakati, buat pratinjau visual (FigCraft) terlebih dahulu sebelum mengubah kode React.

---

## Standar Inti Penyusunan Materi blankspace (Selaras Dokumen Obsidian `07` & `14`)

### 0. Acuan Tunggal Master Kurikulum Fisika (DIKUNCI — Obsidian `14`)
- **Sumber Kebenaran Tunggal:** `D:\secondbrain\website belajar\website\14 - Master Kurikulum Fisika (36 Modul).md` (`[[14 - Master Kurikulum Fisika (36 Modul)]]`).
- **Kewajiban Ketat:** Setiap kali membuat modul Fisika baru, memperbarui graf `/mindmap`, atau menyusun Node Boss, agen **WAJIB** menggunakan **ID modul**, **judul rasa ingin tahu**, **cakupan konsep**, **daftar prasyarat (`prerequisites`)**, dan **posisi percabangan** yang sama persis dengan Master Kurikulum tersebut (**36 Modul + 7 Node Boss W0–W6**, tanpa menyimpang).
- **Aturan Peta & Prioritas Produksi:**
  - Pertahankan *Fog-of-War* `/mindmap` (hanya tampilkan node yang sudah terbuka + maksimal 1 langkah `???` di depannya).
  - Akhiri setiap wilayah dengan **1 Node Boss** (3–4 soal penyamaran tanpa label bab yang mencampur seluruh konsep di wilayah tersebut).
  - **Prioritas aktif:** Tuntaskan **Wilayah 0** (`phy-04-vector-math` → `phy-02b-precision` → **Boss W0**) sebelum masuk ke Wilayah 1 (`phy-05-kinematics-1d` dst.). Modul selesai saat ini: `phy-01-intro`, `phy-02-measurement`, dan `phy-03-vector` (Visual + ChalkSfx + Audio Mentor).

### 1. Larangan Keras di Antarmuka, Tangga Masalah & Kenalan Lewat Aksi (Anti-Buku Paket)
- **Dilarang menampilkan label kelas sekolah atau penomoran bab di UI website** (seperti `Fisika Kelas 10`, `Matematika SD`, `Bab 1`, `Bab 2`). Seluruh judul modul di UI wajib berupa **judul rasa ingin tahu** (contoh: *"Kenapa 4 + 3 Tidak Selalu 7?"*).
- **Dilarang membuka materi dengan definisi baku, istilah teknis IPA/MTK, rumus, atau paragraf teori panjang.** Intuisi visual dan mekanisme dunia nyata wajib hadir dulu sebelum istilah resmi ditempelkan di Babak 4 (`naming`).
- **Tangga Masalah (WAJIB):** Jangan pernah melempar rumus, alat ukur, atau konsep baru sebelum memunculkan **masalah nyata** yang membuat alat/konsep sebelumnya mentok (misal: penggaris mentok di `0,5 mm` -> munculkan jangka sorong; jangka sorong mentok di `< 0,1 mm` -> munculkan mikrometer; alat campuran -> angka penting; lupa hafalan rumus -> analisis dimensi).
- **Anti-Label Buku Paket (Kenalan Lewat Aksi — WAJIB):** Dilarang membuat layar kenalan komponen alat yang hanya berupa klik label/glosarium pasif. Saat alat ukur atau instrumen baru muncul, langsung berikan **tantangan aksi mini** di mana bagian yang salah akan mentok/gagal secara visual di papan tulis (`ChalkSfx.nudge`)—sehingga nama dan fungsi bagian alat menempel karena dipakai (`ChalkSfx.snap`), baru lanjut ke cara baca/hitung.
- **Mulai dari 0 — Nol Rumus Jatuh dari Langit (WAJIB ABSOLUT):**
  - **Dilarang memunculkan rumus tiba-tiba:** tidak boleh ada satu pun rumus, koefisien, atau identitas matematika yang muncul langsung sebagai aturan hafalan atau fakta jadi.
  - **Wajib diturunkan dari 0 secara visual:** setiap rumus wajib lahir di depan mata pengguna dari pengalaman/masalah nyata -> pola geometri/eksperimen sederhana -> langkah logika/pindah ruas interaktif (1–3 klik, bukan tembok teks). Jika penurunan memakai properti geometri/identitas (seperti $B^2\cos^2\theta + B^2\sin^2\theta = B^2$), tunjukkan bukti geometrisnya langsung di gambar (bukan melempar *"ingat identitas trigonometri..."*).
- **Format tanpa video:** seluruh materi bertumpu pada teks mikro interaktif, simulasi visual 2D berbasis SVG + Pointer Events, dan umpan balik *Micro-SFX* organik (`ChalkSfx` Web Audio API).

### 2. Cetakan 5 Babak Wajib (`LessonStage` / `LessonStep`)
Setiap modul baru di **blankspace** wajib mengikuti urutan 5 babak berikut:
1. **Babak 1 - Pancingan Konflik (`hook`):** langsung sodorkan skenario dunia nyata yang mengguncang asumsi lama tanpa istilah teknis atau rumus, dan minta pengguna langsung menebak/memilih pada detik pertama.
2. **Babak 2 - Utak-Atik Aturan (`sandbox`):** berikan 1-2 kontrol interaktif (seret panah, putar sudut, ubah angka ekstrem/nol) agar pengguna melihat mekanisme penyebabnya sendiri. **Wajib** sediakan tombol penyelamat **"Belum kebayang, mundur selangkah"** (`fallbackStepId`) menuju analogi sehari-hari yang lebih membumi pada konsep berat.
3. **Babak 3 - Cari yang Janggal (`spot_flaw`):** tampilkan dua visual berdampingan di mana salah satunya sengaja memuat kesalahan umum pemula, lalu tantang pengguna mengeklik bagian yang salah.
4. **Babak 4 - Tempelkan Nama & Jembatan Masa Depan (`naming`):** baru pada tahap ini istilah resmi ditempelkan pada intuisi yang sudah hidup, disertai jembatan singkat ke topik masa depan (node `teaser` di Progressive Mindmap).
5. **Babak 5 - Soal Penyamaran (`disguise`):** sajikan masalah baru dalam konteks berbeda jauh **tanpa kata kunci atau label bab** untuk menguji *Transfer of Learning*.

### 3. Anatomi 4 Elemen Layar, Gaya Mentor & Standar *Micro-SFX First* (`ChalkSfx`)
- **Satu layar, satu fokus (maks 4 elemen):** (1) Visual/Simulasi SVG di tengah, (2) Teks Mentor ringkas, (3) 1 aksi interaktif, dan (4) Reaksi empatik + tombol lanjut (plus tombol *"Belum kebayang, mundur selangkah"* bila perlu).
- **Persona mentor santai ala Alternatifa:** teman pintar yang hangat di papan tulis, pakai sapaan *kamu/kita* dengan jeda obrolan natural (*"nah"*, *"coba lihat deh"*, *"eh tunggu dulu"*), hindari bahasa kaku (*"dapat didefinisikan sebagai"*, *"berdasarkan persamaan berikut"*), dan **maksimal 2-3 kalimat pendek per layar**.
- **Standar Audio *Micro-SFX First* (`ChalkSfx`, Pure Web Audio API):** Narasi suara AI mentor diparkir untuk fase lanjutan (`audioUrl?: string` tetap opsional pada `LessonStep`, **jangan** menampilkan tombol *Dengar Ulang* kosong atau indikator denyut narasi di `LessonShell`). Seluruh modul baru **wajib** memasang `chalkSfx` (`src/lib/chalkSfx.ts` — tanpa berkas MP3 eksternal, tanpa gelombang *square/sawtooth* kasar, auto-resume aman saat interaksi pertama, patuh 1 tombol ikon SFX On/Mute):
  - `chalkStroke()` (goresan kapur halus pada kontrol sekuensial `ChalkboardEngine` & panah `/mindmap`), `tick()` (ketukan ringan *throttle* ~40ms saat seret slider/grid), `snap()` (*thock* magnetik saat pas target $0^\circ/90^\circ/180^\circ$), `switchClick(on)` (saklar senter/vakum/alat ukur), `correct()` (2 nada marimba hangat), `nudge()` (ketukan kayu empuk, bukan buzzer), dan `unlock()` (3 nada naik saat node `/mindmap` terbuka).
- **Angka simulasi dinamis** wajib menggunakan `font-variant-numeric: tabular-nums`.

### 4. Standar Visual Final (DIKUNCI: *Dark Blackboard* + *Chalk Style* + `/mindmap`)
Berlaku wajib untuk seluruh modul masa depan (Fisika, Matematika, Kimia, Biologi, dan IPA lainnya). Jangan kembali ke palet terang generik (*off-white* / *sage green*).
1. **Kanvas Papan Tulis Gelap Matte (*Blackboard*):** kotak gelap matte (`#15171d` di atas `#101115`) dengan border tipis halus (`#262a34`), tanpa *neon glow*, tanpa gradasi biru-ungu, tanpa shadow generik.
2. **Estetika Goresan Kapur (*Chalk Style*) Warna-Warni Fleksibel & Teks SVG Tajam (*Crisp*):** seluruh garis, panah, grafik, dan bentuk geometri berasa seperti kapur di papan tulis gelap (`strokeLinecap="round"`, `strokeLinejoin="round"`, nuansa matte lembut). Warna kapur bebas menyesuaikan jumlah variabel/kurva/komponen materi (putih kapur, kuning/amber kapur, merah koral kapur, biru kapur, hijau kapur, ungu/lavender kapur, oranye kapur). **Dilarang** warna neon menyala tajam atau gradasi glossy; garis bantu/proyeksi wajib abu-abu tipis putus-putus (`#6f7485`). **Dilarang keras menerapkan filter displacement/tekstur kapur SVG (`filter="url(#...)"`) pada elemen `<text>` atau `<tspan>`, baik secara langsung maupun lewat induk `<g filter="...">`. Seluruh teks, satuan, dan angka SVG wajib dirender di layer terpisah tanpa filter agar selalu tajam dan mudah dibaca.**
3. **Animasi Menggambar Sekuensial (*Step-by-Step SVG*):** setiap konsep visual tergambar bertahap dari pangkal ke ujung seolah sedang digambar mentor di papan tulis (tidak muncul sekaligus).
4. **Bar Kontrol Pemutar Wajib di Bawah Kanvas:** `Mundur`, indikator `Langkah (x/n)`, `Lanjut`, `Buka/Tutup Semua`, dan `Putar Ulang`, diikuti **maksimal 1 kalimat *insight* ringkas** di bawah kanvas. Wajib memakai **Reusable Chalkboard Engine** agar seluruh modul seragam.
5. **Tipografi Akar Penuh Ber-Vinculum & Standar Penulisan Hitungan Matematika (DIKUNCI — Berlaku untuk Vektor & SELURUH Bab Hitungan Berikutnya):**
   Aturan ini berlaku wajib pada seluruh jenis layar (`hook`, `sandbox`, `fallback`, `spot_flaw`, dan `disguise`) di Kinematika, Dinamika, Usaha-Energi, Fluida, Listrik-Magnet, dan seluruh modul hitungan berikutnya:
   - **Kartu Hitungan, Penurunan Rumus, & Panel Analisis (HTML/JSX + `<MathFormula>`):** **WAJIB** memakai `<MathFormula>` (`KaTeX`, `src/components/ui/MathFormula.tsx`) di panel HTML/JSX di samping ilustrasi SVG — **DILARANG** memaksa blok langkah hitungan masuk ke dalam `<text>` `<svg>`.
   - **Turun ke Bawah dengan `=` Sejajar Vertikal (WAJIB):** Semua langkah hitungan > 1 tahap **WAJIB** disusun turun ke bawah dengan tanda `=` sejajar vertikal memakai `\begin{aligned} ... &= ... \\ &= ... \end{aligned}` (1 operasi per baris).
   - **Notasi KaTeX Asli untuk Variabel & Operasi:** Gunakan notasi KaTeX (`v_x`, `F_x`, `\Sigma F_x`, `\Sigma v_x`, `\theta`, `\alpha`, `\frac{a}{b}`, `\sqrt{...}`) untuk seluruh persamaan dan variabel bersubskrip.
   - **DILARANG KERAS:**
     * Menulis hitungan berantai memanjang ke samping dalam satu baris (*SALAH*: `vx = 10 × cos 53° = 10 × 0,6 = +6 m/s` atau `R = √(3² + 4²) = √25 = 5 m/s` -> *BENAR*: `\begin{aligned} v_x &= v \cos 53^\circ \\ &= 10 \times 0{,}6 \\ &= +6\text{ m/s} \end{aligned}`).
     * Memakai panah `→` antar langkah aljabar.
     * Menulis pecahan rumus memakai `/` sebaris (kecuali satuan pendek di prosa seperti `m/s` dan indikator layar `2/7`).
     * Menulis simbol akar mentah `√(...)` dengan tanda kurung pada UI maupun SVG (wajib `\sqrt{...}` di `<MathFormula>`, `<MathRoot>`/`<MathText>` di tombol/prosa non-KaTeX, dan `<SvgRadical>` di SVG).
   - **Pecahan di Dalam Kanvas SVG (`ChalkboardEngine`):** **WAJIB** memakai `<SvgFraction>` (`src/components/ui/SvgFraction.tsx`) dan `<SvgRadical>` (`src/components/ui/SvgRadical.tsx`) — dilarang merakit 2 `<text>` + `<line>` secara manual berulang-ulang. Seluruh `<text>`/`<tspan>` di dalamnya wajib polos tanpa filter kapur.
6. **Standar Roadmap `/mindmap`:** pertahankan 100% kanvas gelap berpola *dot-grid* halus, 3 status kartu (`FOKUS SAAT INI` ring biru ganda tipis + label monospace kapital + `→` + judul putih tegas; `LANGKAH BERIKUTNYA` border gelap tipis + label monospace muted + gembok + judul putih jelas; `TERHUBUNG NANTI` border putus-putus halus + `?` + badge `???` + judul blur; plus `TUNTAS` untuk node selesai), serta kurva *wavy SVG* ujung panah terbuka (putih solid untuk koneksi langsung, abu-abu putus-putus untuk `TERHUBUNG NANTI`).
7. **Aturan Anti-Diagram-Statis (Animasi Real-Time `requestAnimationFrame`):** Setiap modul Kinematika, Dinamika, atau topik fisika apa pun yang mendeskripsikan gerak benda, lintasan, jatuh, lemparan, tabrakan, maupun perputaran **WAJIB** memiliki animasi gerak real-time frame-by-frame berbasis `requestAnimationFrame` (dibersihkan dengan `cancelAnimationFrame` saat unmount/pindah layar) beserta tombol kontrol eksplisit **`▶ Putar` / `⏸ Jeda` / `↺ Ulang`**. Dilarang menyajikan ilustrasi gerak hanya sebagai gambar statis atau sekadar slider manual tanpa tombol putar animasi; gunakan `ChalkSfx` proporsional selama gerak (`chalkStroke` saat peluncuran, `tick` di checkpoint detik penting, `snap` saat mendarat/mencapai target).
8. **Standar Visual Adegan Realistis & Pustaka Prop Tajam (DIKUNCI — Berlaku Wajib untuk `PracticeExerciseStudio` & Seluruh Modul Wilayah 2–6):**
   - **Dilarang Soal Grafik Polos (*No Graph-Only Visuals*):** Setiap soal latihan maupun layar materi kinematika/dinamika **WAJIB** menggambarkan kondisi fisik dunia nyata secara utuh dan rapi (bukan sekadar grafik koordinat melayang atau kotak/titik abstrak berlabel *"Benda A"*). Jika soal membutuhkan grafik (`x-t`, `v-t`, `a-t`), **WAJIB** gunakan **layout 2-panel sinkron**: panel atas menampilkan **simulasi adegan realistis** (jalan/rel/gedung/langit + objek bergerak), panel bawah menampilkan **grafik yang tergambar real-time** mengikuti gerakan objek di atasnya.
   - **Standar Kualitas Gambar Objek Realistis (Anti Ikon Penyok & Anti AI Slop):** Seluruh objek fisik realistis (kendaraan, drone, pesawat, gedung, bola, ring, alat ukur, rintangan, posko) **WAJIB** dirender di **layer SVG tajam dengan 0 filter displacement/tekstur kapur**. Filter kapur hanya boleh dipakai untuk garis lintasan, arsiran luas, panah vektor, atau garis bantu papan tulis—bukan badan objek realistis. Gunakan estetika *technical illustration on dark blackboard*: siluet proporsional, *fill* gelap bertingkat (`#181c26`, `#1f2533`, `#283042`), *stroke* aksen bersih (`1.2–1.5px`), detail fungsional realistis (jendela, roda, lampu depan/rem menyala saat mengerem, kaca kokpit, baling-baling drone berputar, bayangan kontak tanah, marka jalan, garis ukur skala), dan ruang `viewBox` lega agar tidak terpotong tepi.
   - **Wajib Pakai & Kembangkan Pustaka Prop Reusable (`src/components/ui/props/`):** Dilarang menggambar ulang bentuk kendaraan/bangunan kasar secara ad-hoc di tiap file soal. Setiap prop realistis baru yang dibuat (`PropCar`, `PropTrain`, `PropDrone`, `PropBuilding`, `PropDropZone`, `PropWallObstacle`, `PropBasketballHoop`, `PropCrate`, dll.) **WAJIB** dijadikan komponen SVG reusable di `src/components/ui/props/` dengan standar ketajaman minimal setara `src/components/ui/ChalkFlashlight.tsx` dan `src/components/ui/ChalkCargoPlane.tsx`.
   - **Simulasi Reaktif pada Studio Latihan (`PracticeExerciseStudio`):** Pada soal latihan hitungan/simulasi, adegan realistis **WAJIB** memutar animasi `requestAnimationFrame` sesuai **nilai jawaban murid** (misalnya paket jatuh meleset sebelum/melewati posko, mobil menabrak penghalang atau berhenti aman dengan lampu rem menyala) agar murid melihat langsung konsekuensi fisis dari jawabannya.
9. **Standar Permainan Kamera Sinematik (*Cinematic SVG Camera* — `src/lib/svgCamera.ts`):**
   - Setiap soal latihan baru dianjurkan memakai koreografi kamera `viewBox` SVG yang bermakna melalui helper reusable `src/lib/svgCamera.ts` (`CameraBox`, `evaluateCameraTimeline`, `formatViewBox`, `focusCameraOnPoint`) dengan kurva *easing* mulus (`easeInOutCubic` / `easeOutCubic`) pada 60fps:
     * ***Reveal Pull-Back*:** mulai dari *close-up* objek & besaran awal $\rightarrow$ *zoom-out* membuka konteks ruang penuh (gedung, persimpangan, tabung).
     * ***Follow-Cam Tracking Pan*:** kamera menyusuri dinding/lorong mengikuti benda jatuh atau meluncur.
     * ***Peak Freeze Zoom-In*:** memperlambat dan mendekat tepat ke momen kritis (mis. titik puncak gerak vertikal saat $v_y = 0$).
     * ***Impact Focus*:** memfokuskan kamera pada momen benturan/mendarat atau posisi menggantung akibat jawaban murid.
   - Sediakan tombol kecil **`↺ Putar Ulang Intro`** di pojok header kanvas agar murid bisa memutar ulang animasi pembuka kamera kapan saja.
   - **Anti Spoiler Visual & 0 Filter Kapur:** dilarang menampilkan teks kesimpulan/jawaban di kanvas sebelum murid menjawab (baru tampil saat benar, *visual nudge*, atau pembahasan terbuka), dan seluruh prop maupun teks wajib memiliki **0 filter kapur** agar tetap setajam pisau saat *close-up* ekstrem.

---

## Daftar File Acuan
- [01-alur-penjelasan-materi-5-tahap.md](./references/01-alur-penjelasan-materi-5-tahap.md) : Cetakan 5 Babak Wajib blankspace, harmonisasi dengan arsip 5 tahap studio Fase 1, palet Opsi 2, dan aturan tipografi/simbol.
- [02-format-ringkasan-bab.md](./references/02-format-ringkasan-bab.md) : Tata letak Ringkasan terbuka tanpa kotak (`Intisari:`, `Poin 1/2/3` tebal segaris, spasi lega, dan rumus KaTeX terpusat di tengah).
- [03-format-pembahasan-latihan-soal.md](./references/03-format-pembahasan-latihan-soal.md) : Pembahasan Latihan Soal 7 bagian formal hitam-putih polos tanpa bullet `•`, hitungan turun ke bawah `=` sejajar vertikal terpusat, eliminasi bersusun, dan `Catatan:` 1 kalimat miring.
- [04-aturan-diagram-dan-papan-tulis.md](./references/04-aturan-diagram-dan-papan-tulis.md) : Standar Papan Tulis Opsi 2 (bingkai tajam tanpa grid/bercak, sinkronisasi kapur `getPointAtLength`) dan diagram pembahasan buku teks 2 warna teknik.
- [05-aturan-bertanya-dan-kasus-baru.md](./references/05-aturan-bertanya-dan-kasus-baru.md) : Batas kondisi wajib berhenti untuk bertanya dan daftar hal yang belum ditetapkan.
- [contoh-ringkasan-vektor-resultan.md](./examples/contoh-ringkasan-vektor-resultan.md) : Contoh acuan jadi untuk Ringkasan.
- [contoh-pembahasan-soal-vektor.md](./examples/contoh-pembahasan-soal-vektor.md) : Contoh acuan jadi untuk Pembahasan Soal 7 bagian (termasuk eliminasi bersusun).

---

## Alur Kerja Standar Saat Menambah Materi / Ringkasan / Latihan Soal

### 1. Jika Menyusun Materi Baru (Standar blankspace)
1. **Cek Master Kurikulum terlebih dahulu:** Baca `website belajar/website/14 - Master Kurikulum Fisika (36 Modul).md` di Obsidian Secondbrain untuk mengambil **ID modul**, **judul rasa ingin tahu**, **cakupan konsep**, **prasyarat (`prerequisites`)**, dan **posisi percabangan `/mindmap`** yang persis sama.
2. Pahami urutan logika sumber secara utuh (jangan lompat langsung ke rumus akhir). Jika ada bagian sumber yang rancu atau kurang jelas, **tanyakan dulu ke pengguna**.
3. Susun modul ke dalam struktur `LessonStep[]` mengikuti **Cetakan 5 Babak Wajib** (`hook` -> `sandbox` + `fallbackStepId` -> `spot_flaw` -> `naming` -> `disguise`) dan hubungkan ke graf `MapNode` / `MapEdge` di Progressive Mindmap (acuan benchmark: modul `phy-03-vector` di Obsidian `08`).
4. Jika merevisi modul arsip Fase 1 di `src/data/studentDemo.ts`, susun **`summaryItems`** mengikuti [02-format-ringkasan-bab.md](./references/02-format-ringkasan-bab.md) dan jaga standar papan Opsi 2 pada [04-aturan-diagram-dan-papan-tulis.md](./references/04-aturan-diagram-dan-papan-tulis.md).

### 2. Jika Menyusun Latihan Soal & Pembahasan (Pasca-Materi)
1. **Verifikasi matematis wajib lewat Python terlebih dahulu** untuk memastikan 100% angka, pecahan, akar, sudut, dan kunci opsi PG cocok. Jika ada soal rancu, berhenti dan tanyakan.
2. Buat data soal mengikuti kontrak `PracticeQuestionItem` di `src/types/domain.ts` dan aturan 7 bagian formal polos di [03-format-pembahasan-latihan-soal.md](./references/03-format-pembahasan-latihan-soal.md).
3. Untuk setiap soal geometri, vektor, grafik, atau soal cerita yang perlu dibayangkan, buat diagram SVG terpisah sesuai [04-aturan-diagram-dan-papan-tulis.md](./references/04-aturan-diagram-dan-papan-tulis.md).
4. Pastikan judul paket latihan di UI tidak memuat label kelas sekolah atau `Bab 1/Bab 2`.

### 3. Checklist Verifikasi Wajib Sebelum Selesai
- [ ] **Cocok 100% dengan Master Kurikulum (Obsidian `14`):** ID modul, judul rasa ingin tahu, prasyarat, percabangan `/mindmap`, dan struktur Node Boss wilayah persis sama dengan `website belajar/website/14 - Master Kurikulum Fisika (36 Modul).md`.
- [ ] **Tangga Masalah & Kenalan Lewat Aksi terpenuhi:** setiap alat/rumus/konsep baru dipicu oleh masalah yang membuat alat/konsep sebelumnya mentok, dan komponen alat dikenalkan lewat tantangan aksi mini dengan kegagalan visual (bukan glosarium klik-label pasif).
- [ ] **Mulai dari 0 (Nol Rumus Jatuh dari Langit):** 0 rumus, koefisien, atau identitas matematika yang muncul tiba-tiba sebagai hafalan; seluruh rumus diturunkan secara visual dari pengalaman/geometri sederhana lewat 1–3 langkah klik interaktif (termasuk bukti geometris langsung di gambar, bukan melempar *"ingat identitas..."*).
- [ ] **Bebas label kelas/bab di UI** (`SD/SMP/SMA`, `Kelas 10`, `Bab 1`) dan memakai **judul rasa ingin tahu**.
- [ ] **Cetakan 5 Babak terpenuhi:** tidak ada definisi/rumus di Babak 1 (`hook`), ada tombol *"Belum kebayang, mundur selangkah"* (`fallbackStepId`) di `sandbox`, ada `spot_flaw`, istilah resmi baru muncul di `naming`, dan ditutup soal penyamaran `disguise`.
- [ ] **Naskah mentor & *Micro-SFX First* (`ChalkSfx`):** gaya santai ala Alternatifa, **maksimal 2-3 kalimat pendek per layar**, bebas em dash (`—`), reaksi balik empatik, seluruh interaksi memakai `chalkSfx` (`chalkStroke`, `tick`, `snap`, `switchClick`, `correct`, `nudge`, `unlock`), tanpa tombol *replay* narasi kosong, dan 0 peringatan `AudioContext` di console.
- [ ] **Standar Visual Final (*Dark Blackboard* + *Chalk Style*):** papan tulis gelap matte tanpa neon/gradasi biru-ungu/shadow generik, goresan kapur warna-warni matte fleksibel (`round`) + abu-abu tipis putus-putus untuk garis bantu, **0 elemen `<text>`/`<tspan>` terkena filter kapur SVG** (teks selalu di layer tajam tanpa filter), animasi *step-by-step* sekuensial, bar kontrol (`Mundur`, `Langkah (x/n)`, `Lanjut`, `Buka/Tutup Semua`, `Putar Ulang`) + maks 1 kalimat *insight*, dan `/mindmap` gelap *dot-grid* tetap terjaga.
- [ ] **Bebas `\u20D7`**, **bebas `uppercase`** pada label yang mengandung simbol fisika/Yunani (`ρ`, `Δ`, `v`/`V`, `t`/`T`), **bebas simbol akar mentah `√(...)`**, dan **audit 100% standar penulisan hitungan matematika (semua layar `hook`, `sandbox`, `fallback`, `spot_flaw`, `disguise`):** 0 hitungan berantai `= ... =` ke samping, seluruh langkah > 1 tahap disusun turun ke bawah `=` sejajar vertikal lewat `<MathFormula>` (`\begin{aligned}`), variabel/pecahan/akar memakai notasi KaTeX asli di panel HTML/JSX, dan pecahan di dalam SVG memakai `<SvgFraction>`.
- [ ] **Ringkasan terbuka (jika dipakai):** tanpa kotak pembungkus, jarak lega (`space-y-9`), judul tebal segaris (`Poin 1: ...`), dan rumus KaTeX terpusat di tengah (`displayMode`).
- [ ] **Pembahasan Soal (pasca-materi):** memuat 7 bagian lengkap, tanpa bullet `•`, teks formal polos tanpa blok/teks warna-warni, seluruh `=` sejajar vertikal terpusat (`\begin{aligned}`), dan `Catatan:` tepat 1 kalimat cetak miring.
- [ ] **Anti-Diagram-Statis (Animasi Real-Time `requestAnimationFrame`):** seluruh layar gerak benda memiliki animasi frame-by-frame mulus berbasis `requestAnimationFrame` (dengan pembersihan `cancelAnimationFrame` pada unmount), tombol **`▶ Putar` / `↺ Ulang`** (tidak cuma slider manual), dan efek `ChalkSfx` proporsional di titik peluncuran/checkpoint/pendaratan.
- [ ] **Visual Adegan Realistis & Pustaka Prop Tajam (`src/components/ui/props/`):** tidak ada soal/layar gerak berupa grafik polos tanpa adegan dunia nyata (pakai layout 2-panel sinkron jika ada grafik), seluruh objek fisik realistis tajam dengan **0 filter kapur** memakai komponen reusable di `src/components/ui/props/` (setara `ChalkFlashlight` & `ChalkCargoPlane`), dan simulasi latihan bereaksi terhadap nilai jawaban murid.
- [ ] **Permainan Kamera Sinematik (`src/lib/svgCamera.ts`) & Anti Spoiler:** soal latihan baru memakai koreografi kamera `viewBox` mulus 60fps (*Reveal Pull-Back*, *Follow-Cam Pan*, *Peak Freeze*, atau *Impact Focus*) dengan tombol **`↺ Putar Ulang Intro`**, dan tidak membocorkan teks kesimpulan/jawaban di papan tulis sebelum murid mencoba.
- [ ] **Verifikasi hitungan & kode:** skrip Python cocok 100%, lalu `npm run lint`, `npm run typecheck`, dan `npm run build` lulus tanpa error.
