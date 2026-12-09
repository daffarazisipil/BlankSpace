import type { PracticeQuestionItem } from '../types/domain'

/**
 * Standar Cara Nulis Materi Les Dapa:
 * - 5 soal GLB & GLBB terverifikasi Python
 * - Pembahasan 7 bagian formal hitam-putih polos tanpa bullet
 * - Hitungan turun ke bawah dengan tanda '=' sejajar vertikal terpusat (KaTeX aligned)
 * - Eliminasi bersusun vertikal pada Soal 5
 */
export const KINEMATICS_GLB_GLBB_QUESTIONS: PracticeQuestionItem[] = [
  {
    id: 'kq-1',
    number: 1,
    promptText: 'Perhatikan empat pernyataan berikut tentang kinematika gerak lurus:',
    statements: [
      { indexLabel: '(1)', text: 'Kinematika mempelajari gerak benda tanpa memperhitungkan gaya penyebabnya.' },
      { indexLabel: '(2)', text: 'Pada GLB, kecepatan benda selalu konstan sehingga percepatannya nol.' },
      { indexLabel: '(3)', text: 'Pada GLBB, kecepatan benda berubah secara beraturan karena percepatannya konstan.' },
      { indexLabel: '(4)', text: 'Garis miring lurus pada grafik kecepatan terhadap waktu (v–t) menandakan benda mengalami GLB.' },
    ],
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: '(1) dan (2) saja' },
      { letter: 'B', label: '(2) dan (3) saja' },
      { letter: 'C', label: '(1), (2), dan (3)' },
      { letter: 'D', label: '(1), (3), dan (4)' },
      { letter: 'E', label: '(2), (3), dan (4)' },
    ],
    correctLetter: 'C',
    solution: {
      knownItems: [
        { indexLabel: '1)', text: 'GLB: gerak lintasan lurus dengan kecepatan tetap (v konstan, a = 0).' },
        { indexLabel: '2)', text: 'GLBB: gerak lintasan lurus dengan percepatan tetap (a konstan, v berubah teratur).' },
      ],
      askedItems: [{ text: 'Nomor pernyataan yang bernilai BENAR tentang GLB dan GLBB.' }],
      steps: [
        {
          stageTitle: 'Tahap 1: Uji kebenaran masing-masing pernyataan.',
          explanation:
            'Periksa definisi kinematika, GLB, GLBB, serta jenis sumbu grafik pada tiap pernyataan:',
          closingNote:
            '(1) BENAR: kinematika fokus pada posisi, waktu, kecepatan, dan percepatan tanpa menghitung gaya dorong/tarik. (2) BENAR: pada GLB nilai v tidak berubah sehingga perubahan kecepatan per detik nol (a = 0). (3) BENAR: perubahan kecepatan tiap detik yang selalu sama menghasilkan percepatan tetap. (4) SALAH: garis miring lurus pada grafik v–t menunjukkan kecepatan berubah teratur (GLBB), bukan GLB.',
        },
        {
          stageTitle: 'Tahap 2: Kumpulkan nomor pernyataan yang bernilai BENAR.',
          explanation: 'Pernyataan yang benar adalah nomor (1), (2), dan (3).',
        },
      ],
      answerLabel: 'C. (1), (2), dan (3)',
      catatan:
        'Selalu periksa sumbu vertikal grafik sebelum menyimpulkan: garis miring lurus di x–t berarti GLB, sedangkan di v–t berarti GLBB.',
    },
  },
  {
    id: 'kq-2',
    number: 2,
    promptText:
      'Sebuah benda bergerak lurus beraturan (GLB). Pada detik ke-2 posisinya berada di x = 6 m dan pada detik ke-6 posisinya berada di x = 18 m. Besar kecepatan tetap benda tersebut adalah ...',
    optionsLayout: 'horizontal',
    options: [
      { letter: 'A', label: '2 m/s' },
      { letter: 'B', label: '3 m/s' },
      { letter: 'C', label: '4 m/s' },
      { letter: 'D', label: '6 m/s' },
      { letter: 'E', label: '12 m/s' },
    ],
    correctLetter: 'B',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 't_1 = 2\\text{ s},\\; x_1 = 6\\text{ m}', text: '(posisi awal pengamatan)' },
        { indexLabel: '2)', latex: 't_2 = 6\\text{ s},\\; x_2 = 18\\text{ m}', text: '(posisi akhir pengamatan)' },
      ],
      askedItems: [{ latex: 'v', text: '(kecepatan konstan benda pada GLB)' }],
      visualDiagramId: 'kin-glb-xt',
      visualCaption:
        'Grafik posisi x terhadap waktu t membentuk garis lurus miring melalui titik (2, 6) dan (6, 18).',
      steps: [
        {
          stageTitle: 'Tahap 1: Tuliskan rumus kecepatan dari perubahan posisi terhadap waktu.',
          explanation:
            'Pada GLB kecepatan selalu sama di setiap selang waktu, sehingga dapat dihitung langsung dari kemiringan (perubahan posisi dibagi perubahan waktu):',
          alignedLatex: 'v &= \\frac{\\Delta x}{\\Delta t} = \\frac{x_2 - x_1}{t_2 - t_1}',
        },
        {
          stageTitle: 'Tahap 2: Substitusikan pasangan data posisi dan waktu yang bersesuaian.',
          explanation:
            'Pastikan posisi akhir x₂ = 18 m berpasangan dengan waktunya t₂ = 6 s, dan x₁ = 6 m berpasangan dengan t₁ = 2 s:',
          alignedLatex:
            'v &= \\frac{18 - 6}{6 - 2} \\\\ &= \\frac{12}{4} \\\\ &= 3\\text{ m/s}',
        },
      ],
      answerLabel: 'B. 3 m/s',
      catatan:
        'Saat menghitung Δx / Δt dari tabel atau grafik, selalu pasangkan nilai posisi dengan waktu yang tepat pada titik yang sama.',
    },
  },
  {
    id: 'kq-3',
    number: 3,
    promptText:
      'Sebuah sepeda bergerak lurus berubah beraturan (GLBB) dengan kecepatan awal v₀ = 2 m/s pada t = 0 s. Setelah bergerak selama 4 detik (t = 4 s), kecepatannya naik teratur menjadi 10 m/s. Besar percepatan sepeda tersebut adalah ...',
    optionsLayout: 'horizontal',
    options: [
      { letter: 'A', label: '1,5 m/s²' },
      { letter: 'B', label: '2 m/s²' },
      { letter: 'C', label: '2,5 m/s²' },
      { letter: 'D', label: '3 m/s²' },
      { letter: 'E', label: '4 m/s²' },
    ],
    correctLetter: 'B',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_0 = 2\\text{ m/s}', text: '(kecepatan awal saat t₀ = 0 s)' },
        { indexLabel: '2)', latex: 'v = 10\\text{ m/s}', text: '(kecepatan akhir saat t = 4 s)' },
        { indexLabel: '3)', latex: '\\Delta t = 4 - 0 = 4\\text{ s}', text: '(selang waktu pengukuran)' },
      ],
      askedItems: [{ latex: 'a', text: '(percepatan konstan sepeda)' }],
      visualDiagramId: 'kin-glbb-vt',
      visualCaption:
        'Grafik v–t naik lurus dari v₀ = 2 m/s hingga 10 m/s dalam 4 sekon (bertambah 2 m/s tiap detik).',
      steps: [
        {
          stageTitle: 'Tahap 1: Gunakan definisi percepatan sebagai laju perubahan kecepatan.',
          explanation:
            'Percepatan menunjukkan berapa besar pertambahan kecepatan benda di setiap 1 detik:',
          alignedLatex: 'a &= \\frac{\\Delta v}{\\Delta t} = \\frac{v - v_0}{t - t_0}',
        },
        {
          stageTitle: 'Tahap 2: Masukkan nilai kecepatan awal, kecepatan akhir, dan selang waktunya.',
          explanation: 'Substitusikan v = 10 m/s, v₀ = 2 m/s, t = 4 s, dan t₀ = 0 s:',
          alignedLatex:
            'a &= \\frac{10 - 2}{4 - 0} \\\\ &= \\frac{8}{4} \\\\ &= 2\\text{ m/s}^2',
        },
      ],
      answerLabel: 'B. 2 m/s²',
      catatan:
        'Jangan lupa mengurangi dengan kecepatan awal v₀ (10 − 2 = 8), bukan langsung membagi 10 dengan 4.',
    },
  },
  {
    id: 'kq-4',
    number: 4,
    promptText:
      'Sebuah benda bergerak GLBB dari keadaan diam (v₀ = 0 m/s). Pada t = 1 s kecepatannya 1,5 m/s dan pada t = 3 s kecepatannya 4,5 m/s. Jika percepatannya tetap, kecepatan benda pada t = 6 s adalah ...',
    optionsLayout: 'horizontal',
    options: [
      { letter: 'A', label: '6 m/s' },
      { letter: 'B', label: '7,5 m/s' },
      { letter: 'C', label: '9 m/s' },
      { letter: 'D', label: '10,5 m/s' },
      { letter: 'E', label: '12 m/s' },
    ],
    correctLetter: 'C',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_0 = 0\\text{ m/s}', text: '(benda mulai dari diam saat t = 0 s)' },
        { indexLabel: '2)', latex: 't_1 = 1\\text{ s},\\; v_1 = 1{,}5\\text{ m/s}', text: '(data pengukuran pertama)' },
        { indexLabel: '3)', latex: 't_2 = 3\\text{ s},\\; v_2 = 4{,}5\\text{ m/s}', text: '(data pengukuran kedua)' },
      ],
      askedItems: [{ latex: 'v(6)', text: '(kecepatan benda saat t = 6 s)' }],
      visualDiagramId: 'kin-glbb-predict',
      visualCaption:
        '(a) Grafik v–t naik teratur +1,5 m/s tiap detik hingga 9 m/s pada t = 6 s; (b) Grafik percepatan a–t mendatar di 1,5 m/s².',
      steps: [
        {
          stageTitle: 'Tahap 1: Hitung percepatan konstan benda dari dua titik data.',
          explanation:
            'Cari besar kenaikan kecepatan per detik memakai data t = 1 s dan t = 3 s:',
          alignedLatex:
            'a &= \\frac{v_2 - v_1}{t_2 - t_1} \\\\ &= \\frac{4{,}5 - 1{,}5}{3 - 1} \\\\ &= \\frac{3}{2} \\\\ &= 1{,}5\\text{ m/s}^2',
        },
        {
          stageTitle: 'Tahap 2: Hitung kecepatan pada t = 6 s dengan pola kenaikan beraturan.',
          explanation:
            'Karena benda mulai dari diam (v₀ = 0) dan tiap 1 detik kecepatannya bertambah 1,5 m/s:',
          alignedLatex:
            'v(6) &= v_0 + a \\cdot t \\\\ &= 0 + 1{,}5 \\times 6 \\\\ &= 9\\text{ m/s}',
        },
      ],
      answerLabel: 'C. 9 m/s',
      catatan:
        'Pada GLBB dengan a tetap, nilai kecepatan selalu membentuk barisan naik/turun beraturan: 0 -> 1,5 -> 3 -> 4,5 -> 6 -> 7,5 -> 9 m/s.',
    },
  },
  {
    id: 'kq-5',
    number: 5,
    promptText:
      'Suatu mobil mengalami GLBB. Saat t = 2 s kecepatannya tercatat 8 m/s, dan saat t = 6 s kecepatannya menjadi 20 m/s. Kecepatan awal (v₀) dan percepatan (a) mobil tersebut berturut-turut adalah ...',
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: '2 m/s dan 3 m/s²' },
      { letter: 'B', label: '3 m/s dan 2 m/s²' },
      { letter: 'C', label: '4 m/s dan 3 m/s²' },
      { letter: 'D', label: '2 m/s dan 4 m/s²' },
      { letter: 'E', label: '4 m/s dan 2 m/s²' },
    ],
    correctLetter: 'A',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 't_1 = 2\\text{ s} \\Rightarrow v_1 = 8\\text{ m/s}', text: '(kecepatan pada detik ke-2)' },
        { indexLabel: '2)', latex: 't_2 = 6\\text{ s} \\Rightarrow v_2 = 20\\text{ m/s}', text: '(kecepatan pada detik ke-6)' },
      ],
      askedItems: [
        { indexLabel: 'a)', latex: 'v_0', text: '(kecepatan awal saat t = 0 s)' },
        { indexLabel: 'b)', latex: 'a', text: '(percepatan tetap mobil)' },
      ],
      visualDiagramId: 'kin-glbb-two-points',
      visualCaption:
        'Garis lurus grafik v–t melewati (2, 8) dan (6, 20), memotong sumbu vertikal tepat di v₀ = 2 m/s.',
      steps: [
        {
          stageTitle: 'Tahap 1: Susun dua persamaan dari hubungan v = v₀ + a·t lalu eliminasi v₀.',
          explanation:
            'Substitusikan kedua titik data ke v = v₀ + a·t, lalu kurangkan secara bersusun agar variabel v₀ langsung tereliminasi:',
          elimination: {
            topRowsLatex: ['v_0 + 6a &= 20', 'v_0 + 2a &= 8'],
            operator: '−',
            resultLatex: '4a &= 12',
          },
          alignedLatex: 'a &= \\frac{12}{4} = 3\\text{ m/s}^2',
        },
        {
          stageTitle: 'Tahap 2: Substitusikan a = 3 m/s² untuk mencari kecepatan awal v₀.',
          explanation: 'Masukkan nilai a = 3 m/s² ke persamaan pertama (v₀ + 2a = 8):',
          alignedLatex:
            'v_0 + 2(3) &= 8 \\\\ v_0 + 6 &= 8 \\\\ v_0 &= 8 - 6 \\\\ v_0 &= 2\\text{ m/s}',
        },
      ],
      answerLabel: 'A. 2 m/s dan 3 m/s²',
      catatan:
        'Jika kecepatan awal v₀ belum diketahui, susun dua persamaan v = v₀ + a·t lalu gunakan eliminasi bersusun untuk menemukan percepatan a terlebih dahulu.',
    },
  },
]
