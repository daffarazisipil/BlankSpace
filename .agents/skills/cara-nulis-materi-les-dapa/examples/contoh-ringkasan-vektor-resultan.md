# Contoh Acuan — Ringkasan Bab (Model Terbuka + KaTeX Terpusat)

Contoh ini menunjukkan tata letak resmi **Tahap 5 (`Ringkasan Bab`)** pada `InteractiveMaterialStudio.tsx`:
- Langsung di atas kanvas halaman (tanpa kotak pembungkus dan tanpa garis pemisah rapat).
- Judul tebal segaris (`Poin 1: ...`) + kalimat penjelasan nyaman (`leading-[1.8]`).
- Jarak lega antar poin (`space-y-9`) dan rumus KaTeX **terpusat di tengah** dengan `=` sejajar vertikal.

---

## Intisari Bab:

**Poin 1: Asal rumus resultan jajar genjang.** Rumus resultan jajar genjang bukan hafalan terpisah, melainkan lahir langsung dari Teorema Pythagoras pada segitiga siku-siku besar $OCB$:

$$\begin{aligned}
OB^2 &= OC^2 + BC^2
\end{aligned}$$

**Poin 2: Dua modal dari garis bantu tegak lurus ke titik $C$.** Dengan menarik garis proyeksi tegak lurus dari ujung vektor $b$ ke perpanjangan alas $a$, diperoleh dua komponen pada segitiga siku-siku kecil $ACB$:

$$\begin{aligned}
AC &= b\cos\theta \\
BC &= b\sin\theta
\end{aligned}$$

**Poin 3: Penyederhanaan lewat identitas trigonometri.** Saat menguraikan $(OA + AB\cos\theta)^2 + (AB\sin\theta)^2$, identitas $\cos^2\theta + \sin^2\theta = 1$ menyusutkan persamaan menjadi rumus resultan jajar genjang:

$$\begin{aligned}
R &= \sqrt{a^2 + b^2 + 2ab\cos\theta}
\end{aligned}$$

**Poin 4: Saat kedua vektor saling tegak lurus ($\theta = 90^\circ$).** Karena $\cos 90^\circ = 0$, suku $+2ab\cos\theta$ otomatis hilang sehingga rumus kembali menjadi Pythagoras biasa:

$$\begin{aligned}
R &= \sqrt{a^2 + b^2 + 2ab\cos 90^\circ} \\
  &= \sqrt{a^2 + b^2}
\end{aligned}$$

**Poin 5: Rentang batas minimum hingga maksimum.** Besar resultan dua vektor selalu berada di antara kondisi berlawanan arah ($\theta = 180^\circ$) hingga searah penuh ($\theta = 0^\circ$):

$$\begin{aligned}
|a - b| \le R \le a + b
\end{aligned}$$
