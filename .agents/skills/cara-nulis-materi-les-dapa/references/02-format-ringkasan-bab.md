# 02 — Format Tata Letak Ringkasan Bab (`Intisari Bab:`)

Acuan ini mengunci tampilan **Tahap 5 (`Ringkasan Bab`)** pada `InteractiveMaterialStudio.tsx` berdasarkan preferensi langsung pengguna agar lapang, tenang, dan sangat enak dibaca.

## Prinsip Tata Letak Wajib
1. **Terbuka Langsung di Atas Kanvas (Tanpa Kotak Pembungkus):**
   - **Jangan** membungkus daftar ringkasan di dalam `ChalkboardSurface`, kartu berborder, atau kotak berwarna.
   - **Jangan** memberi garis pemisah rapat (`divide-y`) di antara tiap poin ringkasan.
   - Biarkan teks mengalir bersih langsung di atas latar halaman (`#101115` / `#ffffff`) dengan lebar baca terkendali (`max-w-[70ch]`).

2. **Ritme Spasi Lega & Tipografi Nyaman:**
   - Buka bagian dengan judul **`Intisari Bab:`** (`text-base font-bold`).
   - Jarak antar poin wajib lega (`space-y-9`, sekitar `36px`).
   - Tinggi baris teks baca longgar (`text-[15px] leading-[1.8] sm:text-base`).

3. **Pola Setiap Poin Ringkasan (`MaterialSummaryItem`):**
   - **Judul tebal segaris** di awal paragraf: **`Poin 1: [Judul Inti Singkat].`**, **`Poin 2: ...`**, dst.
   - Langsung diikuti **1 sampai 2 kalimat penjelasan jernih** yang menjelaskan inti konsep atau alasan utamanya (bukan daftar poin pendek bertumpuk).
   - Jika poin memuat rumus, identitas, atau rentang nilai penting, tampilkan **blok rumus KaTeX terpusat di tengah** (`displayMode`, `\begin{aligned} ... \end{aligned}`) tepat di bawah paragraf dengan jarak vertikal `space-y-4` dan tanda `=` sejajar vertikal.

4. **Penutup Ringkasan (Jembatan Latihan & Bab Lanjutan):**
   - Pisahkan bagian ajakan **`Uji Pemahaman Lewat Latihan Soal`** dengan 1 garis tipis atas (`border-t pt-8`, tanpa kotak kartu berat) dan 1 tombol utama **`Kerjakan Soal & Pembahasan`**.
   - Di bawahnya tampilkan bagian **`Materi ini akan dipakai di bab berikutnya`** (3 kolom di desktop dengan `text-sm` dan padding lega `py-5 sm:py-6`).

## Kontrak Data (`src/types/domain.ts` & `src/data/studentDemo.ts`)
Setiap modul wajib mengisi properti `summaryItems`:

```ts
export interface MaterialSummaryItem {
  heading: string      // Contoh: 'Poin 1: Asal rumus resultan jajar genjang.'
  body: string         // 1-2 kalimat penjelasan yang jelas dan alami (tanpa em dash)
  alignedLatex?: string // Opsional: isi di dalam \begin{aligned}...\end{aligned}
}
```

Aturan penulisan `alignedLatex`:
- Gunakan `&=` agar tanda `=` sejajar vertikal bila lebih dari 1 baris.
- Pisahkan baris dengan `\\\\` di string TypeScript.
- Contoh: `'R &= \\sqrt{a^2 + b^2 + 2ab\\cos 90^\\circ} \\\\ &= \\sqrt{a^2 + b^2}'`.
