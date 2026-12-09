# Contoh Acuan — Pembahasan Latihan Soal 7 Bagian (Dengan Eliminasi Bersusun & KaTeX Terpusat)

Contoh ini menunjukkan tata letak resmi **Pembahasan Latihan Soal** pada `PracticeExerciseStudio.tsx`:
- 100% formal hitam-putih polos (tanpa teks/blok/garis warna-warni), rata kiri sejajar, tanpa bullet `•`.
- Memuat lengkap 7 bagian berurutan langsung di bawah soal.
- Hitungan turun ke bawah dengan tanda `=` sejajar vertikal **terpusat di tengah**, serta eliminasi bersusun vertikal khusus saat mengeliminasi variabel.
- Ditutup `Catatan:` tepat 1 kalimat cetak miring.

---

## Soal
4. Dua buah vektor gaya memiliki resultan maksimum $14\text{ N}$ (saat searah) dan resultan minimum $2\text{ N}$ (saat berlawanan arah). Jika kedua vektor gaya tersebut disusun saling tegak lurus ($\theta = 90^\circ$), besar resultannya adalah ...
   A. 8 N     B. 10 N     C. 12 N     D. 14 N     E. 16 N

## Pembahasan:
---

**Diketahui:**
1) $R_{\text{maks}} = F_1 + F_2 = 14\text{ N}$ (saat searah, sudut $0^\circ$)
2) $R_{\text{min}} = F_1 - F_2 = 2\text{ N}$ (saat berlawanan arah, sudut $180^\circ$)
3) $\theta = 90^\circ,\; \cos 90^\circ = 0$ (kondisi tegak lurus yang ditanyakan)

**Ditanya:**
$R_{90^\circ}$ (besar resultan saat kedua gaya tegak lurus)

***Visualisasi Pembahasan:***
*(Diagram SVG buku teks bebas grid penuh: $F_1 = 8\text{ N}$ mendatar biru, $F_2 = 6\text{ N}$ tegak biru, tanda persegi siku-siku presisi di pangkal, garis proyeksi putus-putus tipis, dan diagonal resultan merah $R = 10\text{ N}$.)*

**Penyelesaian:**

**Tahap 1: Cari besar $F_1$ dan $F_2$ dengan eliminasi bersusun vertikal.** Jumlahkan persamaan resultan maksimum dan minimum supaya variabel $F_2$ langsung tereliminasi:

$$\begin{array}{r@{\;}l}
F_1 + F_2 &= 14 \\
F_1 - F_2 &= 2 \\ \hline
2F_1 &= 16
\end{array} \; (+)$$

$$\begin{aligned}
F_1 &= \frac{16}{2} = 8\text{ N}
\end{aligned}$$

Substitusikan $F_1 = 8\text{ N}$ ke persamaan pertama: $8 + F_2 = 14$, sehingga $F_2 = 6\text{ N}$.

**Tahap 2: Hitung resultan saat keduanya tegak lurus ($\theta = 90^\circ$).** Karena $\cos 90^\circ = 0$, suku $2F_1F_2\cos 90^\circ$ bernilai nol sehingga rumus jajar genjang menyederhana menjadi Pythagoras murni:

$$\begin{aligned}
R_{90^\circ} &= \sqrt{F_1^2 + F_2^2} \\
&= \sqrt{8^2 + 6^2} \\
&= \sqrt{64 + 36} \\
&= \sqrt{100} \\
&= 10\text{ N}
\end{aligned}$$

**Jawaban: B. 10 N**

*Catatan: Ingat tiga sudut batas utama: searah ($0^\circ$) menghasilkan $F_1 + F_2$, berlawanan ($180^\circ$) menghasilkan $|F_1 - F_2|$, dan tegak lurus ($90^\circ$) kembali ke Pythagoras.*
