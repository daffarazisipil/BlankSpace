# Contoh Acuan 1 — Soal Aljabar / Barisan (PG No. 17)

Contoh ini berasal langsung dari percakapan kita dan menunjukkan standar:
- Formal hitam-putih polos (Opsi A), rata kiri sejajar tanpa titik bulat (`•`).
- `Diketahui:` bernomor `1)`, `2)`, `3)` berbentuk simbol = nilai.
- Menunjukkan **bentuk barisan suku-sukunya terlebih dahulu** sebelum substitusi.
- Hitungan **turun ke bawah dengan tanda `=` sejajar**.
- `Catatan:` ringkas 1 kalimat (10 pt miring di `.docx`).

---

## Soal
17. Diketahui $a, b, c$ membentuk barisan aritmetika dengan $a + b + c = 18$. Jika $a$ ditambah $2$, $b$ tetap, dan $c$ dikurangi $1$, ketiga bilangan tersebut membentuk barisan geometri. Jika $a < b < c$, nilai dari $a^2 + b^2 + c^2$ adalah ...
    A. 108     B. 126     C. 140     D. 152     E. 164

## Pembahasan:
---
**Diketahui:**
1) Barisan aritmetika: $a, b, c$ dengan $a < b < c$
2) $a + b + c = 18$ (jumlah tiga suku awal)
3) Barisan geometri: $(a + 2), b, (c - 1)$

**Ditanya:**
Nilai dari $a^2 + b^2 + c^2$

**Penyelesaian:**
**Tahap 1: Cari nilai suku tengah ($b$) dengan pemisalan simetris.** Bentuk 3 suku barisan aritmetika dengan beda $d$ dapat ditulis $(b - d), b, (b + d)$ supaya saat dijumlahkan huruf $d$ saling menghilangkan:
$$\begin{aligned}
a + b + c &= 18 \\
(b - d) + b + (b + d) &= 18 \\
3b &= 18 \\
b &= 6
\end{aligned}$$
Jadi bentuk barisan aritmetika awalnya adalah $(6 - d), 6, (6 + d)$.

**Tahap 2: Tuliskan bentuk barisan geometrinya dan gunakan syarat rasio.** Setelah $a$ ditambah $2$, $b$ tetap, dan $c$ dikurangi $1$, bentuk barisan geometri 3 sukunya adalah $(a + 2), b, (c - 1)$. Substitusikan $a = 6 - d$, $b = 6$, dan $c = 6 + d$:
$$\begin{aligned}
U_1 &= a + 2 = (6 - d) + 2 = 8 - d \\
U_2 &= b = 6 \\
U_3 &= c - 1 = (6 + d) - 1 = 5 + d
\end{aligned}$$
Jadi bentuk barisan geometrinya adalah $(8 - d), 6, (5 + d)$. Karena rasio barisan geometri selalu sama ($\frac{U_2}{U_1} = \frac{U_3}{U_2}$), dikali silang diperoleh $U_2^2 = U_1 \cdot U_3$:
$$\begin{aligned}
U_2^2 &= U_1 \cdot U_3 \\
6^2 &= (8 - d)(5 + d) \\
36 &= 40 + 8d - 5d - d^2 \\
36 &= 40 + 3d - d^2 \\
d^2 - 3d - 4 &= 0 \\
(d - 4)(d + 1) &= 0
\end{aligned}$$
Diperoleh $d = 4$ atau $d = -1$.

**Tahap 3: Pilih nilai $d$ yang sesuai syarat soal dan cari $a, b, c$.** Karena $a < b < c$ (barisan naik), diambil beda positif $d = 4$:
$$\begin{aligned}
a &= 6 - 4 = 2 \\
b &= 6 \\
c &= 6 + 4 = 10
\end{aligned}$$

**Tahap 4: Hitung nilai $a^2 + b^2 + c^2$.**
$$\begin{aligned}
a^2 + b^2 + c^2 &= 2^2 + 6^2 + 10^2 \\
&= 4 + 36 + 100 \\
&= 140
\end{aligned}$$

**Jawaban: C. 140**

*Catatan: Gunakan pemisalan simetris $(b - d), b, (b + d)$ agar suku tengah langsung ketemu, lalu cek syarat urutan $a < b < c$ saat memilih akar persamaan.*
