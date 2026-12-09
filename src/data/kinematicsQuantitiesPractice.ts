import type { PracticeQuestionItem } from '../types/domain'

/**
 * Standar Cara Nulis Materi Les Dapa:
 * - 5 soal Besaran dalam Gerak (Bab 2 Bagian 1) terverifikasi Python
 * - Pembahasan 7 bagian formal hitam-putih polos tanpa bullet
 * - Hitungan turun ke bawah dengan '=' sejajar vertikal terpusat (KaTeX aligned)
 * - Eliminasi bersusun vertikal pada Soal 5
 */
export const KINEMATICS_QUANTITIES_QUESTIONS: PracticeQuestionItem[] = [
  {
    id: 'kqq-1',
    number: 1,
    promptText: 'Perhatikan empat pernyataan berikut tentang besaran dalam kinematika gerak:',
    statements: [
      { indexLabel: '(1)', text: 'Perpindahan adalah besaran vektor sehingga arah gerak wajib diperhatikan.' },
      { indexLabel: '(2)', text: 'Jarak tempuh selalu bernilai positif dan nilainya lebih besar atau sama dengan besar perpindahan.' },
      { indexLabel: '(3)', text: 'Kelajuan merupakan besaran vektor yang dihitung dari perpindahan dibagi selang waktu.' },
      { indexLabel: '(4)', text: 'Kalimat "mobil bergerak dengan kecepatan 72 km/jam ke utara" sudah tepat secara fisika.' },
    ],
    statementsClosing: 'Pernyataan yang benar ditunjukkan oleh nomor ...',
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: '(1) dan (2) saja' },
      { letter: 'B', label: '(1), (2), dan (3)' },
      { letter: 'C', label: '(1), (2), dan (4)' },
      { letter: 'D', label: '(2), (3), dan (4)' },
      { letter: 'E', label: '(1), (3), dan (4)' },
    ],
    correctLetter: 'C',
    solution: {
      knownItems: [
        { indexLabel: '1)', text: 'Pasangan vektor: Perpindahan (Δx) dan Kecepatan (butuh arah).' },
        { indexLabel: '2)', text: 'Pasangan skalar: Jarak tempuh (s) dan Kelajuan (tanpa arah, selalu positif).' },
      ],
      askedItems: [{ text: 'Nomor pernyataan yang bernilai BENAR.' }],
      steps: [
        {
          stageTitle: 'Tahap 1: Uji setiap pernyataan sesuai definisi besaran skalar dan vektor.',
          explanation: 'Periksa kebenaran pasangan besaran dan kelengkapan arahnya satu per satu:',
          closingNote:
            '(1) BENAR: perpindahan adalah perubahan posisi (vektor) sehingga arah kanan/kiri atau timur/barat menentukan tanda positif/negatif. (2) BENAR: jarak menjumlahkan seluruh panjang lintasan sehingga selalu >= |perpindahan|. (3) SALAH: kelajuan adalah besaran skalar (jarak dibagi waktu), bukan vektor. (4) BENAR: karena menyebutkan nilai (72 km/jam) sekaligus arah (ke utara), penggunaan istilah kecepatan sudah tepat.',
        },
        {
          stageTitle: 'Tahap 2: Kumpulkan nomor pernyataan yang bernilai BENAR.',
          explanation: 'Pernyataan yang benar adalah nomor (1), (2), dan (4).',
        },
      ],
      answerLabel: 'C. (1), (2), dan (4)',
      catatan:
        'Ingat pasangan tetapnya: Jarak <-> Kelajuan (skalar, tanpa arah) dan Perpindahan <-> Kecepatan (vektor, wajib arah).',
    },
  },
  {
    id: 'kqq-2',
    number: 2,
    promptText:
      'Seorang pedagang bakso mendorong gerobaknya ke timur sejauh 80 m, lalu berbalik arah ke barat sejauh 60 m dan berhenti. Jarak tempuh dan besar perpindahan pedagang tersebut berturut-turut adalah ...',
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: '20 m dan 140 m' },
      { letter: 'B', label: '140 m dan 20 m' },
      { letter: 'C', label: '140 m dan 140 m' },
      { letter: 'D', label: '80 m dan 20 m' },
      { letter: 'E', label: '60 m dan 20 m' },
    ],
    correctLetter: 'B',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'x_1 = +80\\text{ m}', text: '(gerak pertama ke timur / kanan)' },
        { indexLabel: '2)', latex: 'x_2 = -60\\text{ m}', text: '(berbalik arah ke barat / kiri)' },
      ],
      askedItems: [
        { indexLabel: 'a)', latex: 's', text: '(jarak tempuh total)' },
        { indexLabel: 'b)', latex: '\\Delta x', text: '(besar perpindahan)' },
      ],
      visualDiagramId: 'kq-bakso-1d',
      visualCaption:
        'Lintasan biru +80 m ke timur lalu balik −60 m ke barat berakhir di posisi x = 20 m dari titik awal.',
      steps: [
        {
          stageTitle: 'Tahap 1: Hitung jarak tempuh total (menjawab bagian a).',
          explanation:
            'Karena jarak adalah besaran skalar, seluruh panjang lintasan cukup dijumlahkan positif tanpa memedulikan arah balik:',
          alignedLatex: 's &= 80 + 60 \\\\ &= 140\\text{ m}',
        },
        {
          stageTitle: 'Tahap 2: Hitung perpindahan (menjawab bagian b).',
          explanation:
            'Pada sumbu Kartesius, arah ke timur bertanda positif (+) dan ke barat bertanda negatif (−):',
          alignedLatex: '\\Delta x &= 80 - 60 \\\\ &= 20\\text{ m (ke timur)}',
        },
      ],
      answerLabel: 'B. 140 m dan 20 m',
      catatan:
        'Saat benda berbalik arah di garis lurus, jarak tetap dijumlahkan, sedangkan perpindahan saling mengurangkan sesuai tanda arahnya.',
    },
  },
  {
    id: 'kqq-3',
    number: 3,
    promptText:
      'Seekor semut berjalan ke utara sejauh 12 m, lalu berbelok tegak lurus ke timur sejauh 5 m dan berhenti. Jarak tempuh dan besar perpindahan semut tersebut berturut-turut adalah ...',
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: '13 m dan 17 m' },
      { letter: 'B', label: '17 m dan 7 m' },
      { letter: 'C', label: '17 m dan 13 m' },
      { letter: 'D', label: '12 m dan 13 m' },
      { letter: 'E', label: '17 m dan 15 m' },
    ],
    correctLetter: 'C',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'y = 12\\text{ m}', text: '(lintasan ke utara)' },
        { indexLabel: '2)', latex: 'x = 5\\text{ m}', text: '(lintasan ke timur, tegak lurus utara)' },
      ],
      askedItems: [
        { indexLabel: 'a)', latex: 's', text: '(jarak tempuh total)' },
        { indexLabel: 'b)', latex: '|\\Delta \\vec{r}|', text: '(besar perpindahan semut)' },
      ],
      visualDiagramId: 'kq-semut-pythagoras',
      visualCaption:
        'Lintasan biru 12 m utara lalu 5 m timur membentuk segitiga siku-siku dengan perpindahan merah 13 m.',
      steps: [
        {
          stageTitle: 'Tahap 1: Hitung jarak tempuh total (menjawab bagian a).',
          explanation: 'Jumlahkan seluruh panjang lintasan yang dilalui semut:',
          alignedLatex: 's &= 12 + 5 \\\\ &= 17\\text{ m}',
        },
        {
          stageTitle: 'Tahap 2: Hitung perpindahan dengan teorema Pythagoras (menjawab bagian b).',
          explanation:
            'Garis lurus dari posisi awal ke posisi akhir membentuk sisi miring segitiga siku-siku dengan sisi 12 m dan 5 m:',
          alignedLatex:
            '|\\Delta \\vec{r}| &= \\sqrt{12^2 + 5^2} \\\\ &= \\sqrt{144 + 25} \\\\ &= \\sqrt{169} \\\\ &= 13\\text{ m}',
        },
      ],
      answerLabel: 'C. 17 m dan 13 m',
      catatan:
        'Untuk lintasan yang berbelok tegak lurus, jarak adalah jumlah kedua sisi tegaknya, sedangkan perpindahan adalah sisi miring (Pythagoras).',
    },
  },
  {
    id: 'kqq-4',
    number: 4,
    promptText:
      'Sebuah mobil bergerak ke timur sejauh 90 m lalu mundur ke barat sejauh 30 m dalam selang waktu total 15 sekon. Kelajuan rata-rata dan besar kecepatan rata-rata mobil tersebut berturut-turut adalah ...',
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: '4 m/s dan 8 m/s' },
      { letter: 'B', label: '6 m/s dan 4 m/s' },
      { letter: 'C', label: '8 m/s dan 4 m/s' },
      { letter: 'D', label: '8 m/s dan 6 m/s' },
      { letter: 'E', label: '12 m/s dan 4 m/s' },
    ],
    correctLetter: 'C',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'x_1 = +90\\text{ m}', text: '(ke timur)' },
        { indexLabel: '2)', latex: 'x_2 = -30\\text{ m}', text: '(mundur ke barat)' },
        { indexLabel: '3)', latex: '\\Delta t = 15\\text{ s}', text: '(selang waktu total)' },
      ],
      askedItems: [
        { indexLabel: 'a)', latex: 'v', text: '(kelajuan rata-rata)' },
        { indexLabel: 'b)', latex: '|\\vec{v}|', text: '(besar kecepatan rata-rata)' },
      ],
      visualDiagramId: 'kq-speed-velocity',
      visualCaption:
        'Jarak tempuh total 120 m menghasilkan kelajuan 8 m/s, sedangkan perpindahan 60 m menghasilkan kecepatan 4 m/s ke timur.',
      steps: [
        {
          stageTitle: 'Tahap 1: Cari jarak tempuh dan hitung kelajuan rata-rata (bagian a).',
          explanation:
            'Kelajuan memakai total jarak tempuh s = 90 + 30 = 120 m dibagi selang waktu Δt = 15 s:',
          alignedLatex:
            'v &= \\frac{s}{\\Delta t} \\\\ &= \\frac{90 + 30}{15} \\\\ &= \\frac{120}{15} \\\\ &= 8\\text{ m/s}',
        },
        {
          stageTitle: 'Tahap 2: Cari perpindahan dan hitung kecepatan rata-rata (bagian b).',
          explanation:
            'Kecepatan memakai perpindahan Δx = 90 − 30 = 60 m ke timur dibagi selang waktu Δt = 15 s:',
          alignedLatex:
            '\\vec{v} &= \\frac{\\Delta x}{\\Delta t} \\\\ &= \\frac{90 - 30}{15} \\\\ &= \\frac{60}{15} \\\\ &= 4\\text{ m/s (ke timur)}',
        },
      ],
      answerLabel: 'C. 8 m/s dan 4 m/s',
      catatan:
        'Meskipun satuan keduanya sama (m/s), nilainya berbeda ketika benda berbalik arah: kelajuan selalu memakai jarak (s), kecepatan selalu memakai perpindahan (Δx).',
    },
  },
  {
    id: 'kqq-5',
    number: 5,
    promptText:
      'Seorang pelari berlari ke timur sejauh x₁ kemudian berbalik arah ke barat sejauh x₂ (dengan x₁ > x₂). Jika total jarak tempuhnya 180 m dan perpindahannya 40 m ke timur, nilai x₁ dan x₂ berturut-turut adalah ...',
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: '100 m dan 80 m' },
      { letter: 'B', label: '110 m dan 70 m' },
      { letter: 'C', label: '120 m dan 60 m' },
      { letter: 'D', label: '140 m dan 40 m' },
      { letter: 'E', label: '70 m dan 110 m' },
    ],
    correctLetter: 'B',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 's = x_1 + x_2 = 180\\text{ m}', text: '(total jarak tempuh)' },
        { indexLabel: '2)', latex: '\\Delta x = x_1 - x_2 = 40\\text{ m}', text: '(perpindahan ke timur, x₁ > x₂)' },
      ],
      askedItems: [
        { indexLabel: 'a)', latex: 'x_1', text: '(panjang lintasan ke timur)' },
        { indexLabel: 'b)', latex: 'x_2', text: '(panjang lintasan balik ke barat)' },
      ],
      visualDiagramId: 'kq-two-segments',
      visualCaption:
        'Lintasan maju x1 = 110 m dikurangi lintasan balik x2 = 70 m menyisakan perpindahan 40 m ke timur (total jarak 180 m).',
      steps: [
        {
          stageTitle: 'Tahap 1: Cari x₁ dengan eliminasi bersusun vertikal.',
          explanation:
            'Jumlahkan persamaan jarak dan perpindahan supaya variabel x₂ langsung tereliminasi:',
          elimination: {
            topRowsLatex: ['x_1 + x_2 &= 180', 'x_1 - x_2 &= 40'],
            operator: '+',
            resultLatex: '2x_1 &= 220',
          },
          alignedLatex: 'x_1 &= \\frac{220}{2} = 110\\text{ m}',
        },
        {
          stageTitle: 'Tahap 2: Substitusikan x₁ = 110 m untuk mencari x₂.',
          explanation: 'Masukkan x₁ = 110 m ke persamaan jarak tempuh x₁ + x₂ = 180:',
          alignedLatex:
            '110 + x_2 &= 180 \\\\ x_2 &= 180 - 110 \\\\ x_2 &= 70\\text{ m}',
        },
      ],
      answerLabel: 'B. 110 m dan 70 m',
      catatan:
        'Ketika soal memberi total jarak (x₁ + x₂) dan perpindahan balik arah (x₁ − x₂), susun keduanya dalam eliminasi bersusun agar kedua lintasan cepat ketemu.',
    },
  },
]
