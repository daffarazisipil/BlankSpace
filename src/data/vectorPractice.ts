import type { PracticeQuestionItem } from '../types/domain'

/**
 * Standar Pembahasan Latihan Soal (Adaptasi Skill soal-matematika-sma / Les Alfil):
 * - Struktur wajib 7 bagian rata kiri sejajar tanpa bullet titik bulat
 * - Hitungan turun ke bawah dengan tanda '=' sejajar vertikal (KaTeX aligned)
 * - Eliminasi bersusun vertikal khusus saat mengeliminasi/menggabungkan persamaan bervariabel
 * - Visualisasi 2 warna teknik bebas grid penuh
 * - Catatan 1 kalimat ringkas cetak miring
 */

export const VECTOR_DRAWING_QUESTIONS: PracticeQuestionItem[] = [
  {
    id: 'vq-1',
    number: 1,
    promptText: 'Perhatikan empat besaran fisika berikut:',
    statements: [
      { indexLabel: '(1)', text: 'Perpindahan' },
      { indexLabel: '(2)', text: 'Kelajuan' },
      { indexLabel: '(3)', text: 'Gaya' },
      { indexLabel: '(4)', text: 'Massa' },
    ],
    statementsClosing: 'Besaran yang termasuk besaran vektor ditunjukkan oleh nomor ...',
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: '(1) dan (2) saja' },
      { letter: 'B', label: '(1) dan (3) saja' },
      { letter: 'C', label: '(2) dan (4) saja' },
      { letter: 'D', label: '(1), (2), dan (3)' },
      { letter: 'E', label: '(1), (3), dan (4)' },
    ],
    correctLetter: 'B',
    solution: {
      knownItems: [
        { indexLabel: '1)', text: 'Besaran vektor memiliki nilai (besar) sekaligus arah.' },
        { indexLabel: '2)', text: 'Besaran skalar hanya memiliki nilai (besar) tanpa arah.' },
      ],
      askedItems: [{ text: 'Kelompok besaran yang termasuk besaran vektor.' }],
      steps: [
        {
          stageTitle: 'Tahap 1: Uji setiap besaran apakah membutuhkan arah.',
          explanation:
            'Periksa satu per satu apakah penyebutan arah mengubah makna fisis dari besaran tersebut:',
          closingNote:
            '(1) Perpindahan: BENAR (butuh posisi awal ke posisi akhir beserta arahnya). (2) Kelajuan: SALAH (hanya membaca angka cepat/lambat seperti speedometer, termasuk skalar). (3) Gaya: BENAR (mendorong ke kanan berbeda akibatnya dengan mendorong ke kiri). (4) Massa: SALAH (cukup dinyatakan dengan angka kilogram tanpa arah, termasuk skalar).',
        },
        {
          stageTitle: 'Tahap 2: Kumpulkan nomor pernyataan yang bernilai BENAR.',
          explanation:
            'Hanya pernyataan (1) Perpindahan dan (3) Gaya yang memiliki nilai sekaligus arah.',
        },
      ],
      answerLabel: 'B. (1) dan (3) saja',
      catatan:
        'Ingat pasangan yang sering tertukar: jarak dan kelajuan adalah skalar, sedangkan perpindahan dan kecepatan adalah vektor.',
    },
  },
  {
    id: 'vq-2',
    number: 2,
    promptText:
      'Diketahui vektor a bernilai 4 satuan ke arah timur dan vektor b bernilai 3 satuan ke arah utara. Besar dan arah resultan vektor a − b adalah ...',
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: '1 satuan ke timur' },
      { letter: 'B', label: '5 satuan ke timur laut' },
      { letter: 'C', label: '5 satuan ke tenggara' },
      { letter: 'D', label: '7 satuan ke tenggara' },
      { letter: 'E', label: '7 satuan ke timur laut' },
    ],
    correctLetter: 'C',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: '|\\vec{a}| = 4\\text{ satuan}', text: '(arah ke timur / kanan)' },
        { indexLabel: '2)', latex: '|\\vec{b}| = 3\\text{ satuan}', text: '(arah ke utara / atas)' },
      ],
      askedItems: [{ latex: '\\vec{a} - \\vec{b}', text: '(besar dan arah resultan)' }],
      visualDiagramId: 'vec-minus-b',
      visualCaption:
        '(a) Vektor b dibalik arahnya menjadi -b ke selatan; (b) Metode Poligon menghasilkan resultan a - b ke tenggara.',
      steps: [
        {
          stageTitle: 'Tahap 1: Ubah pengurangan menjadi penjumlahan dengan vektor negatif.',
          explanation:
            'Pada gambar vektor, tanda minus di depan vektor b artinya arah panah b dibalik 180 derajat (dari utara menjadi selatan) dengan panjang tetap 3 satuan:',
          alignedLatex: '\\vec{a} - \\vec{b} &= \\vec{a} + (-\\vec{b})',
        },
        {
          stageTitle: 'Tahap 2: Susun dengan Metode Poligon lalu hitung panjang resultan.',
          explanation:
            'Tempelkan pangkal -b di ujung panah a. Karena arah timur dan selatan saling tegak lurus (90 derajat), resultan R merupakan sisi miring segitiga siku-siku:',
          alignedLatex:
            'R &= \\sqrt{a^2 + (-b)^2} \\\\ &= \\sqrt{4^2 + 3^2} \\\\ &= \\sqrt{16 + 9} \\\\ &= \\sqrt{25} \\\\ &= 5\\text{ satuan}',
          closingNote:
            'Panah ditarik dari pangkal a (kiri atas) ke ujung -b (kanan bawah), sehingga arahnya menuju tenggara.',
        },
      ],
      answerLabel: 'C. 5 satuan ke tenggara',
      catatan:
        'Tanda minus pada vektor hanya membalik arah panah 180 derajat, tidak pernah mengurangi panjang vektor secara langsung kecuali keduanya segaris.',
    },
  },
  {
    id: 'vq-3',
    number: 3,
    promptText:
      'Seorang siswa berjalan 6 meter ke timur, kemudian berbelok tegak lurus dan berjalan 8 meter ke utara. Jarak tempuh dan besar perpindahan siswa tersebut berturut-turut adalah ...',
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: '10 m dan 14 m' },
      { letter: 'B', label: '14 m dan 10 m' },
      { letter: 'C', label: '14 m dan 2 m' },
      { letter: 'D', label: '10 m dan 10 m' },
      { letter: 'E', label: '2 m dan 10 m' },
    ],
    correctLetter: 'B',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 's_1 = 6\\text{ m}', text: '(lintasan pertama ke timur)' },
        { indexLabel: '2)', latex: 's_2 = 8\\text{ m}', text: '(lintasan kedua ke utara, tegak lurus s_1)' },
      ],
      askedItems: [
        { indexLabel: 'a)', text: 'Jarak tempuh total (skalar)' },
        { indexLabel: 'b)', text: 'Besar perpindahan (vektor)' },
      ],
      visualDiagramId: 'vec-jarak-perpindahan',
      visualCaption:
        'Lintasan biru (6 m lalu 8 m) adalah jarak tempuh; panah merah dari pangkal awal ke titik akhir adalah perpindahan.',
      steps: [
        {
          stageTitle: 'Tahap 1: Hitung jarak tempuh total (menjawab bagian a).',
          explanation:
            'Jarak adalah besaran skalar yang menghitung seluruh panjang lintasan yang dilalui tanpa memperhatikan belokan arah:',
          alignedLatex: 's_{\\text{total}} &= s_1 + s_2 \\\\ &= 6 + 8 \\\\ &= 14\\text{ m}',
        },
        {
          stageTitle: 'Tahap 2: Hitung besar perpindahan (menjawab bagian b).',
          explanation:
            'Perpindahan adalah vektor lurus dari titik awal ke titik akhir. Karena kedua lintasan membentuk sudut 90 derajat, gunakan teorema Pythagoras:',
          alignedLatex:
            '|\\Delta \\vec{r}| &= \\sqrt{s_1^2 + s_2^2} \\\\ &= \\sqrt{6^2 + 8^2} \\\\ &= \\sqrt{36 + 64} \\\\ &= \\sqrt{100} \\\\ &= 10\\text{ m}',
        },
      ],
      answerLabel: 'B. 14 m dan 10 m',
      catatan:
        'Perhatikan urutan kata "berturut-turut" pada soal: jarak selalu dijumlahkan langsung (skalar), sedangkan perpindahan menarik garis lurus awal ke akhir (vektor).',
    },
  },
  {
    id: 'vq-4',
    number: 4,
    promptText:
      'Sebuah drone bergerak 5 km ke timur, lalu 4 km ke utara, dan terakhir berbelok 2 km ke barat. Besar perpindahan total drone dari posisi awal adalah ...',
    optionsLayout: 'horizontal',
    options: [
      { letter: 'A', label: '3 km' },
      { letter: 'B', label: '4 km' },
      { letter: 'C', label: '5 km' },
      { letter: 'D', label: '7 km' },
      { letter: 'E', label: '11 km' },
    ],
    correctLetter: 'C',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'r_1 = 5\\text{ km}', text: '(ke timur / +x)' },
        { indexLabel: '2)', latex: 'r_2 = 4\\text{ km}', text: '(ke utara / +y)' },
        { indexLabel: '3)', latex: 'r_3 = 2\\text{ km}', text: '(ke barat / -x)' },
      ],
      askedItems: [{ latex: 'R', text: '(besar perpindahan total dari posisi awal)' }],
      visualDiagramId: 'vec-poligon-3',
      visualCaption:
        '(a) Lintasan Poligon tiga tahap; (b) Proyeksi horizontal bersih 3 km dan vertikal 4 km membentuk segitiga siku-siku.',
      steps: [
        {
          stageTitle: 'Tahap 1: Tentukan perpindahan bersih pada arah mendatar (x) dan tegak (y).',
          explanation:
            'Karena timur (+x) dan barat (-x) berlawanan arah, kedua lintasan horizontal saling mengurangkan, sedangkan lintasan ke utara tetap sendiri di sumbu y:',
          alignedLatex:
            '\\Delta x &= 5 - 2 = 3\\text{ km (ke timur)} \\\\ \\Delta y &= 4\\text{ km (ke utara)}',
        },
        {
          stageTitle: 'Tahap 2: Hitung resultan perpindahan dari segitiga bantu siku-siku.',
          explanation:
            'Sumbu x dan sumbu y saling tegak lurus, sehingga panjang garis lurus dari awal ke akhir dihitung dengan Pythagoras:',
          alignedLatex:
            'R &= \\sqrt{(\\Delta x)^2 + (\\Delta y)^2} \\\\ &= \\sqrt{3^2 + 4^2} \\\\ &= \\sqrt{9 + 16} \\\\ &= \\sqrt{25} \\\\ &= 5\\text{ km}',
        },
      ],
      answerLabel: 'C. 5 km',
      catatan:
        'Untuk lintasan banyak arah mata angin, selalu gabungkan dulu timur-barat (sumbu x) dan utara-selatan (sumbu y) sebelum memakai Pythagoras.',
    },
  },
  {
    id: 'vq-5',
    number: 5,
    promptText:
      'Pada gambar metode Poligon, vektor a disambung ujung ke pangkal dengan vektor b, lalu disambung lagi ujung ke pangkal dengan vektor c. Jika vektor d digambar mulai dari pangkal a menuju ujung c, persamaan vektor yang benar adalah ...',
    optionsLayout: 'vertical',
    options: [
      { letter: 'A', label: 'a + b + c + d = 0', latex: '\\vec{a} + \\vec{b} + \\vec{c} + \\vec{d} = 0' },
      { letter: 'B', label: 'd = a + b + c', latex: '\\vec{d} = \\vec{a} + \\vec{b} + \\vec{c}' },
      { letter: 'C', label: 'c = a + b + d', latex: '\\vec{c} = \\vec{a} + \\vec{b} + \\vec{d}' },
      { letter: 'D', label: 'a = b + c + d', latex: '\\vec{a} = \\vec{b} + \\vec{c} + \\vec{d}' },
      { letter: 'E', label: 'b = a + c + d', latex: '\\vec{b} = \\vec{a} + \\vec{c} + \\vec{d}' },
    ],
    correctLetter: 'B',
    solution: {
      knownItems: [
        { indexLabel: '1)', text: 'Urutan sambung ujung ke pangkal: a -> b -> c.' },
        { indexLabel: '2)', text: 'Vektor d ditarik langsung dari pangkal a menuju ujung c.' },
      ],
      askedItems: [{ text: 'Persamaan vektor yang menyatakan hubungan a, b, c, dan d.' }],
      visualDiagramId: 'vec-poligon-tertutup',
      visualCaption:
        'Panah biru (a, b, c) berantai ujung ke pangkal; panah merah (d) menghubungkan pangkal awal ke ujung akhir.',
      steps: [
        {
          stageTitle: 'Tahap 1: Kenali definisi vektor resultan pada Metode Poligon.',
          explanation:
            'Pada Metode Poligon, panah yang ditarik langsung dari pangkal vektor pertama menuju ujung vektor terakhir selalu bertindak sebagai resultan (jumlah) dari seluruh vektor yang berantai:',
          alignedLatex: '\\vec{R} &= \\vec{a} + \\vec{b} + \\vec{c}',
        },
        {
          stageTitle: 'Tahap 2: Cocokkan vektor d dengan posisi resultan.',
          explanation:
            'Karena pangkal d berada di pangkal a dan ujung panah d bertemu ujung panah c, maka vektor d adalah resultannya (bukan poligon tertutup yang arahnya memutar penuh):',
          alignedLatex: '\\vec{d} &= \\vec{a} + \\vec{b} + \\vec{c}',
        },
      ],
      answerLabel: 'B.',
      answerLatex: '\\vec{d} = \\vec{a} + \\vec{b} + \\vec{c}',
      catatan:
        'Cek titik temu dua ujung panah: panah yang pangkalnya di awal dan ujungnya bertabrakan dengan ujung terakhir adalah resultannya.',
    },
  },
]

export const VECTOR_RESULTANT_QUESTIONS: PracticeQuestionItem[] = [
  {
    id: 'vrq-1',
    number: 1,
    promptText:
      'Dua buah vektor gaya F₁ = 5 N dan F₂ = 3 N bertitik tangkap sama dan saling mengapit sudut θ = 60°. Besar resultan kedua vektor gaya tersebut adalah ...',
    optionsLayout: 'horizontal',
    options: [
      { letter: 'A', label: '4 N' },
      { letter: 'B', label: '6 N' },
      { letter: 'C', label: '7 N' },
      { letter: 'D', label: '8 N' },
      { letter: 'E', label: '10 N' },
    ],
    correctLetter: 'C',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'F_1 = 5\\text{ N}', text: '(gaya pertama)' },
        { indexLabel: '2)', latex: 'F_2 = 3\\text{ N}', text: '(gaya kedua)' },
        { indexLabel: '3)', latex: '\\theta = 60^\\circ,\\; \\cos 60^\\circ = \\tfrac{1}{2}', text: '(sudut apit kedua vektor)' },
      ],
      askedItems: [{ latex: 'R', text: '(besar resultan kedua gaya)' }],
      visualDiagramId: 'vec-resultan-60',
      visualCaption:
        'Jajar genjang gaya F1 = 5 N dan F2 = 3 N dengan sudut apit 60 derajat serta diagonal resultan R.',
      steps: [
        {
          stageTitle: 'Tahap 1: Tuliskan rumus resultan metode Jajar Genjang.',
          explanation:
            'Karena kedua vektor bertemu pangkal ke pangkal dan mengapit sudut lancip 60 derajat, gunakan rumus resultan yang diturunkan dari Pythagoras:',
          alignedLatex: 'R &= \\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos\\theta}',
        },
        {
          stageTitle: 'Tahap 2: Substitusikan nilai yang diketahui dan hitung bertahap.',
          explanation:
            'Masukkan F₁ = 5 N, F₂ = 3 N, dan cos 60° = 1/2 sehingga faktor 2 dan 1/2 saling menyederhanakan:',
          alignedLatex:
            'R &= \\sqrt{5^2 + 3^2 + 2(5)(3)\\cos 60^\\circ} \\\\ &= \\sqrt{25 + 9 + 30 \\cdot \\tfrac{1}{2}} \\\\ &= \\sqrt{34 + 15} \\\\ &= \\sqrt{49} \\\\ &= 7\\text{ N}',
        },
      ],
      answerLabel: 'C. 7 N',
      catatan:
        'Jangan lupa menghitung suku 2F₁F₂ cos θ dan pastikan memakai tanda (+) untuk penjumlahan dua vektor.',
    },
  },
  {
    id: 'vrq-2',
    number: 2,
    promptText:
      'Dua vektor gaya sama besar F₁ = F₂ = 10 N mengapit sudut tumpul θ = 120°. Besar resultan kedua vektor tersebut adalah ...',
    optionsLayout: 'horizontal',
    options: [
      { letter: 'A', label: '5 N' },
      { letter: 'B', label: '10 N' },
      { letter: 'C', label: '10√2 N', latex: '10\\sqrt{2}\\text{ N}' },
      { letter: 'D', label: '10√3 N', latex: '10\\sqrt{3}\\text{ N}' },
      { letter: 'E', label: '20 N' },
    ],
    correctLetter: 'B',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'F_1 = 10\\text{ N}', text: '(gaya pertama)' },
        { indexLabel: '2)', latex: 'F_2 = 10\\text{ N}', text: '(gaya kedua)' },
        { indexLabel: '3)', latex: '\\theta = 120^\\circ,\\; \\cos 120^\\circ = -\\tfrac{1}{2}', text: '(sudut tumpul di kuadran II)' },
      ],
      askedItems: [{ latex: 'R', text: '(besar resultan kedua gaya)' }],
      visualDiagramId: 'vec-resultan-120',
      visualCaption:
        'Pada sudut apit 120 derajat dengan dua vektor sama panjang, diagonal resultan R tepat sama panjang dengan masing-masing gaya.',
      steps: [
        {
          stageTitle: 'Tahap 1: Pastikan tanda negatif pada cos 120°.',
          explanation:
            'Sudut 120° berada di kuadran II sehingga nilai kosinusnya bernilai negatif (-1/2).',
        },
        {
          stageTitle: 'Tahap 2: Substitusikan ke rumus resultan Jajar Genjang.',
          explanation:
            'Masukkan F₁ = 10 N, F₂ = 10 N, dan cos 120° = -1/2:',
          alignedLatex:
            'R &= \\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos 120^\\circ} \\\\ &= \\sqrt{10^2 + 10^2 + 2(10)(10)\\left(-\\tfrac{1}{2}\\right)} \\\\ &= \\sqrt{100 + 100 - 100} \\\\ &= \\sqrt{100} \\\\ &= 10\\text{ N}',
        },
      ],
      answerLabel: 'B. 10 N',
      catatan:
        'Sifat khusus yang sangat berguna di ujian: dua vektor sama besar (F) dengan sudut apit 120 derajat selalu menghasilkan resultan tepat sama dengan F.',
    },
  },
  {
    id: 'vrq-3',
    number: 3,
    promptText:
      'Dua vektor gaya masing-masing sebesar 6 N menghasilkan resultan sebesar 6√3 N. Besar sudut apit θ di antara kedua vektor tersebut adalah ...',
    optionsLayout: 'horizontal',
    options: [
      { letter: 'A', label: '30°', latex: '30^\\circ' },
      { letter: 'B', label: '45°', latex: '45^\\circ' },
      { letter: 'C', label: '60°', latex: '60^\\circ' },
      { letter: 'D', label: '90°', latex: '90^\\circ' },
      { letter: 'E', label: '120°', latex: '120^\\circ' },
    ],
    correctLetter: 'C',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'F_1 = F_2 = 6\\text{ N}', text: '(kedua vektor sama besar)' },
        { indexLabel: '2)', latex: 'R = 6\\sqrt{3}\\text{ N}', text: '(besar resultan)' },
      ],
      askedItems: [{ latex: '\\theta', text: '(sudut apit antara F_1 dan F_2)' }],
      visualDiagramId: 'vec-sudut-60',
      visualCaption:
        'Mencari sudut apit theta dari dua gaya sama besar F1 = F2 = 6 N dengan diagonal resultan R = 6√3 N.',
      steps: [
        {
          stageTitle: 'Tahap 1: Kuadratkan kedua ruas rumus resultan agar tanda akar hilang.',
          explanation:
            'Karena yang dicari berada di dalam akar (cos θ), kuadratkan persamaan R terlebih dahulu supaya lebih mudah diolah:',
          alignedLatex: 'R^2 &= F_1^2 + F_2^2 + 2F_1F_2\\cos\\theta',
        },
        {
          stageTitle: 'Tahap 2: Substitusikan nilai yang diketahui dan cari nilai cos θ.',
          explanation:
            'Hitung (6√3)² = 36 × 3 = 108, lalu selesaikan untuk cos θ:',
          alignedLatex:
            '(6\\sqrt{3})^2 &= 6^2 + 6^2 + 2(6)(6)\\cos\\theta \\\\ 108 &= 36 + 36 + 72\\cos\\theta \\\\ 108 &= 72 + 72\\cos\\theta \\\\ 36 &= 72\\cos\\theta \\\\ \\cos\\theta &= \\frac{36}{72} = \\frac{1}{2}',
        },
        {
          stageTitle: 'Tahap 3: Tentukan besar sudut θ dari nilai kosinus istimewa.',
          explanation:
            'Sudut lancip yang memiliki nilai cos θ = 1/2 adalah 60 derajat:',
          alignedLatex: '\\theta &= 60^\\circ',
        },
      ],
      answerLabel: 'C. 60°',
      answerLatex: '60^\\circ',
      catatan:
        'Saat mencari sudut apit, langsung pakai bentuk kuadrat R² = F₁² + F₂² + 2F₁F₂ cos θ agar hitungan bebas dari kerumitan akar.',
    },
  },
  {
    id: 'vrq-4',
    number: 4,
    promptText:
      'Dua buah vektor gaya memiliki resultan maksimum 14 N (saat searah) dan resultan minimum 2 N (saat berlawanan arah). Jika kedua vektor gaya tersebut disusun saling tegak lurus (θ = 90°), besar resultannya adalah ...',
    optionsLayout: 'horizontal',
    options: [
      { letter: 'A', label: '8 N' },
      { letter: 'B', label: '10 N' },
      { letter: 'C', label: '12 N' },
      { letter: 'D', label: '14 N' },
      { letter: 'E', label: '16 N' },
    ],
    correctLetter: 'B',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'R_{\\text{maks}} = F_1 + F_2 = 14\\text{ N}', text: '(saat searah, sudut 0°)' },
        { indexLabel: '2)', latex: 'R_{\\text{min}} = F_1 - F_2 = 2\\text{ N}', text: '(saat berlawanan arah, sudut 180°)' },
        { indexLabel: '3)', latex: '\\theta = 90^\\circ,\\; \\cos 90^\\circ = 0', text: '(kondisi tegak lurus yang ditanyakan)' },
      ],
      askedItems: [{ latex: 'R_{90^\\circ}', text: '(besar resultan saat kedua gaya tegak lurus)' }],
      visualDiagramId: 'vec-maks-min-90',
      visualCaption:
        'Setelah F1 = 8 N dan F2 = 6 N ditemukan, keduanya disusun saling tegak lurus membentuk persegi panjang dengan diagonal 10 N.',
      steps: [
        {
          stageTitle: 'Tahap 1: Cari besar F₁ dan F₂ dengan eliminasi bersusun vertikal.',
          explanation:
            'Jumlahkan persamaan resultan maksimum dan minimum supaya variabel F₂ langsung tereliminasi:',
          elimination: {
            topRowsLatex: ['F_1 + F_2 &= 14', 'F_1 - F_2 &= 2'],
            operator: '+',
            resultLatex: '2F_1 &= 16',
          },
          alignedLatex: 'F_1 &= \\frac{16}{2} = 8\\text{ N}',
          closingNote: 'Substitusikan F₁ = 8 N ke persamaan pertama: 8 + F₂ = 14, sehingga F₂ = 6 N.',
        },
        {
          stageTitle: 'Tahap 2: Hitung resultan saat keduanya tegak lurus (θ = 90°).',
          explanation:
            'Karena cos 90° = 0, suku 2F₁F₂ cos 90° bernilai nol sehingga rumus jajar genjang menyederhana menjadi Pythagoras murni:',
          alignedLatex:
            'R_{90^\\circ} &= \\sqrt{F_1^2 + F_2^2} \\\\ &= \\sqrt{8^2 + 6^2} \\\\ &= \\sqrt{64 + 36} \\\\ &= \\sqrt{100} \\\\ &= 10\\text{ N}',
        },
      ],
      answerLabel: 'B. 10 N',
      catatan:
        'Ingat tiga sudut batas utama: searah (0°) menghasilkan F₁ + F₂, berlawanan (180°) menghasilkan |F₁ - F₂|, dan tegak lurus (90°) kembali ke Pythagoras.',
    },
  },
  {
    id: 'vrq-5',
    number: 5,
    promptText:
      'Dua vektor gaya F₁ = 8 N dan F₂ = 5 N bertitik tangkap sama dan mengapit sudut θ = 60°. Besar selisih kedua vektor tersebut (|F₁ − F₂|) adalah ...',
    optionsLayout: 'horizontal',
    options: [
      { letter: 'A', label: '3 N' },
      { letter: 'B', label: '7 N' },
      { letter: 'C', label: '9 N' },
      { letter: 'D', label: '11 N' },
      { letter: 'E', label: '13 N' },
    ],
    correctLetter: 'B',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'F_1 = 8\\text{ N}', text: '(gaya pertama)' },
        { indexLabel: '2)', latex: 'F_2 = 5\\text{ N}', text: '(gaya kedua)' },
        { indexLabel: '3)', latex: '\\theta = 60^\\circ,\\; \\cos 60^\\circ = \\tfrac{1}{2}', text: '(sudut apit F_1 dan F_2)' },
      ],
      askedItems: [{ latex: '|\\vec{F}_1 - \\vec{F}_2|', text: '(besar selisih kedua vektor)' }],
      visualDiagramId: 'vec-selisih-60',
      visualCaption:
        '(a) Sudut apit awal F1 dan F2 adalah 60 derajat; (b) Selisih F1 - F2 memakai tanda kurang pada suku kosinus.',
      steps: [
        {
          stageTitle: 'Tahap 1: Gunakan rumus selisih dua vektor.',
          explanation:
            'Karena soal menanyakan selisih (F₁ − F₂), vektor F₂ dibalik 180° sehingga sudut apitnya menjadi 180° − θ dan cos(180° − θ) = −cos θ. Rumus selisihnya menjadi bertanda minus:',
          alignedLatex: 'R_{\\text{selisih}} &= \\sqrt{F_1^2 + F_2^2 - 2F_1F_2\\cos\\theta}',
        },
        {
          stageTitle: 'Tahap 2: Substitusikan nilai yang diketahui.',
          explanation:
            'Masukkan F₁ = 8 N, F₂ = 5 N, dan cos 60° = 1/2:',
          alignedLatex:
            'R_{\\text{selisih}} &= \\sqrt{8^2 + 5^2 - 2(8)(5)\\cos 60^\\circ} \\\\ &= \\sqrt{64 + 25 - 80 \\cdot \\tfrac{1}{2}} \\\\ &= \\sqrt{89 - 40} \\\\ &= \\sqrt{49} \\\\ &= 7\\text{ N}',
        },
      ],
      answerLabel: 'B. 7 N',
      catatan:
        'Baca perintah soal dengan teliti: "jumlah/resultan" memakai tanda +2F₁F₂ cos θ, sedangkan "selisih" memakai tanda −2F₁F₂ cos θ.',
    },
  },
]
