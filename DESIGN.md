# DESIGN.md - blankspace Interactive Learning System

> Dokumen ini mengunci sistem desain antarmuka **blankspace** (Mode Putih & Mode Hitam) yang dirancang melalui **FigCraft** (`design/ruangbimbel-studio.figcraft`) dan diterapkan ke React + Tailwind CSS v4 + KaTeX. Seluruh palet warna, tipografi, dan tata letak dasar ini dipertahankan untuk seluruh fitur baru.

---

## 1. Filosofi Visual Final (*Dark Blackboard / Drafting Board*) & Anti-Slop Rules
- **Dark Blackboard / Drafting Board (Tema Utama Final):** Seluruh ruang belajar, diagram papan tulis kapur, dan `/mindmap` mengunci tema gelap matte (`#101115` kanvas, `#15171d` papan tulis, `#0c0d10` rail/header, garis hairline `#242731`/`#262a34`, tinta putih kapur `#f4f3ef`, teks sekunder `#9ea2b0`). Jangan kembali ke tema terang generik (*off-white* / *sage green*).
- **Estetika Goresan Kapur (*Chalk Style*) Warna-Warni Matte:** Semua diagram/simulasi materi memakai goresan kapur matte (`round`), animasi menggambar sekuensial *step-by-step*, warna kapur matte fleksibel sesuai jumlah variabel/kurva materi (putih, kuning/amber, merah koral, biru, hijau, ungu/lavender, oranye kapur — dilarang neon tajam/glossy; garis bantu abu-abu tipis putus-putus `#6f7485`), dan bar kontrol seragam (`Mundur`, `Langkah (x/n)`, `Lanjut`, `Buka/Tutup Semua`, `Putar Ulang`) + maks 1 kalimat *insight* lewat **Reusable Chalkboard Engine**.
- **Standar `/mindmap`:** Kanvas gelap *dot-grid* halus, 3 status kartu (`FOKUS SAAT INI` ring biru ganda + `→`, `LANGKAH BERIKUTNYA` border gelap + gembok, `TERHUBUNG NANTI` border putus-putus + `?` + badge `???` + blur; plus `TUNTAS`), dan kurva *wavy SVG* ujung panah terbuka (putih solid / abu putus-putus).
- **Bebas *Cardception*:** Maksimal **1 tingkat permukaan berbingkai** per area kerja. Di dalam papan belajar, pisahkan langkah dengan **garis pemisah halus (`divide-y`) dan ruang kosong (`space-y-5`)**, bukan kotak-di-dalam-kotak.
- **Tipografi Rumus Asli (`KaTeX`):** Seluruh rumus matematika/fisika ($\rho = \frac{m}{V}$, $R = \sqrt{a^2 + b^2 + 2ab\cos\theta}$) wajib dirender melalui komponen `<MathFormula />` berbasis KaTeX. **Dilarang** memakai `uppercase` pada teks yang mengandung simbol fisika/huruf Yunani (`ρ`, `Δ`, `α`, `θ`, `v` vs `V`, `t` vs `T`).
- **Zero Overflow di Semua Lebar Layar:**
  - Kontainer utama `DashboardLayout` wajib memiliki `min-w-0 overflow-x-clip`.
  - Split dua kolom (*Kanvas Interaktif* + *Panel Mentor*) hanya aktif mulai `xl:` (`≥ 1280px`) saat sidebar desktop terbuka, sehingga di layar laptop ringkas (`1024px–1279px`) kanvas belajar mendapat lebar penuh dan tidak pernah terpotong.

---

## 2. Token Warna (Mode Putih & Mode Hitam)

| Peran | Mode Putih (*Light*) | Mode Hitam (*Dark*) | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Canvas Halaman** | `#f7f6f2` | `#0b0c0f` | Latar belakang utama dashboard |
| **Permukaan Utama** | `#ffffff` | `#13151b` | Sidebar, kartu modul, panel mentor |
| **Papan Belajar (*Studio Paper*)** | `#fdfaf2` | `#101218` | Papan kotak-kotak & kanvas penurunan rumus |
| **Garis Hairline** | `#e5e2da` / `#e7decb` (paper) | `rgba(255,255,255,0.10)` | Pemisah halus antar-langkah & tepi papan |
| **Tinta Primer** | `#141518` | `#f3f2ee` | Judul, definisi inti, vektor input |
| **Tinta Sekunder** | `#52555f` | `rgba(243,242,238,0.65)` | Narasi mentor, deskripsi pendukung |
| **Aksen Biru (Judul/Navigasi)** | `#1d4ed8` | `#60a5fa` | Judul bab papan tulis & indikator aktif |
| **Stabilo Kuning (Target/Rumus)** | `#fef08a` (tinta `#141518`) | `rgba(250,204,21,0.18)` (tinta `#fef08a`) | Ekspresi target & blok rumus inti KaTeX |
| **Aksen Merah (Fokus/Resultan)** | `#dc2626` | `#f87171` | Panah resultan, garis bantu, satuan SI akhir |

---

## 3. Skala Tipografi & Irama Spasi
- **Sans UI:** `Plus Jakarta Sans` (utama, mudah dipindai)
- **Rumus Matematika/Fisika:** `KaTeX_Main` / `KaTeX_Math` (otomatis dari `katex/dist/katex.min.css`)
- **Label Langkah & Metrik:** `Space Grotesk` / `font-hud` dengan ukuran `11px`, **tanpa `uppercase` bila memuat simbol fisika**.
- **Radius Terkendali:** `12px` (`rounded-xl`) untuk papan/kartu utama, `8px` (`rounded-lg`) untuk tombol/tab/kontrol. Tidak menggunakan *pill* seragam di semua elemen.
- **Target Sentuh:** Semua tombol navigasi dan kontrol langkah memiliki tinggi minimum `36px–44px` dengan jarak antar-tombol minimal `8px`.

---

## 4. Arsitektur Layar Studio Materi Interaktif (5 Tahap)
1. **Header Ringkas:** Tombol kembali + judul bab + **Stepper 5 Tahap terpadu** (kompak di 1 baris desktop, `2–3` kolom rapi di mobile).
2. **Kanvas Kerja (Kiri, 8 kolom di `xl:`):**
   - Baris pemilih Level (`grid-cols-2 xl:grid-cols-4`, setiap kartu `min-w-0`).
   - Papan Belajar tunggal (`#fdfaf2` / `#101218`) dengan pemisah *hairline* vertikal untuk tiap langkah (Definisi → Rumus KaTeX tersorot kuning → Substitusi Satuan & Hasil Merah).
   - Dock kontrol langkah di bagian bawah (`Mundur`, indikator langkah, `Lanjut`, `Ulangi`).
3. **Panel Mentor & Kunci Kata (Kanan, 4 kolom di `xl:`, menumpuk rapi di bawah pada `< xl`):**
   - Catatan mentor kontekstual yang berubah sesuai langkah aktif.
   - Kartu ringkas aturan bahasa/simbol fisika.

---

## 5. Berkas Desain FigCraft
- **Dokumen Master FigCraft:** `design/ruangbimbel-studio.figcraft` (dapat dibuka dan diedit langsung di aplikasi **FigCraft**).
- **Pratinjau Render:** `design/ruangbimbel-studio.png` (dihasilkan oleh `figcraft-cli render`).
