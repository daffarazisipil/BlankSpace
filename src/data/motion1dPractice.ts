import type { PracticeExercise, PracticeQuestionItem } from '../types/domain'

export const MOTION_1D_PRACTICE_QUESTIONS: PracticeQuestionItem[] = [
  {
    id: 'm1d-q1',
    number: 1,
    roleBadge: '1 · Intuisi Visual',
    questionType: 'concept_mcq',
    sceneId: 'm1d-p1-courier',
    sceneCaption:
      'Amati jejak langkah kuning (total lintasan) dibandingkan panah hijau dari titik start ke posisi akhir.',
    promptText:
      'Seorang kurir berjalan lurus sejauh 30 m ke arah Timur, lalu berbalik arah sejauh 20 m ke arah Barat karena nomor rumahnya terlewat. Manakah pasangan nilai jarak tempuh dan perpindahan kurir yang tepat?',
    options: [
      {
        letter: 'A',
        label: 'Jarak tempuh 50 m, perpindahan 50 m ke Timur',
        diagnostic:
          'Total jaraknya memang 50 m, tetapi perpindahan TIDAK menghitung jalur pulang-pergi — cek posisi akhir kurir dibanding titik start 0 m pada animasi.',
      },
      {
        letter: 'B',
        label: 'Jarak tempuh 50 m, perpindahan +10 m ke Timur',
        diagnostic:
          'Tepat! Jejak langkah kurir berjumlah 30 + 20 = 50 m, sedangkan posisi akhirnya hanya bergeser +10 m ke Timur dari titik awal.',
      },
      {
        letter: 'C',
        label: 'Jarak tempuh 10 m, perpindahan 50 m ke Timur',
        diagnostic:
          'Terbalik nih! Jarak tempuh selalu menjumlahkan seluruh langkah kakimu (skalar), sedangkan perpindahan hanya melihat selisih posisi awal dan akhir.',
      },
      {
        letter: 'D',
        label: 'Jarak tempuh 10 m, perpindahan +10 m ke Timur',
        diagnostic:
          'Perpindahannya benar +10 m, tetapi odometer / jumlah langkah kaki kurir tetap bertambah saat berbalik arah — tidak pernah berkurang!',
      },
    ],
    correctLetter: 'B',
    correctFeedback:
      'Mantap! Kamu berhasil membedakan total jejak langkah (jarak = 50 m) dari perubahan posisi bersih (perpindahan = +10 m ke Timur).',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: '\\Delta x_1 = +30\\text{ m}', text: '(ke arah Timur, sumbu positif).' },
        { indexLabel: '2)', latex: '\\Delta x_2 = -20\\text{ m}', text: '(berbalik ke arah Barat, sumbu negatif).' },
      ],
      askedItems: [
        { indexLabel: 'a)', latex: 's = \\dots?', text: '(jarak tempuh total kurir).' },
        { indexLabel: 'b)', latex: '\\Delta x = \\dots?', text: '(perpindahan bersih kurir).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menghitung jarak tempuh total:',
          explanation:
            'Jarak tempuh adalah besaran skalar sehingga seluruh panjang lintasan yang dijalani dijumlahkan tanpa memedulikan arah.',
          alignedLatex: 's &= |\\Delta x_1| + |\\Delta x_2| \\\\ &= 30 + 20 \\\\ &= 50\\text{ m}',
        },
        {
          stageTitle: 'Tahap 2 — Menghitung perpindahan bersih:',
          explanation:
            'Perpindahan adalah besaran vektor yang hanya bergantung pada posisi akhir dikurangi posisi awal (Timur bertanda positif, Barat bertanda negatif).',
          alignedLatex: '\\Delta x &= \\Delta x_1 + \\Delta x_2 \\\\ &= 30 + (-20) \\\\ &= +10\\text{ m}',
          closingNote: 'Tanda positif berarti posisi akhir berada 10 m di sebelah Timur titik start.',
        },
      ],
      answerLabel: 'B.',
      answerLatex: 's = 50\\text{ m}, \\quad \\Delta x = +10\\text{ m ke Timur}',
      catatan:
        'Jarak tidak pernah berkurang saat berbalik arah, sedangkan perpindahan selalu mengikuti tanda arah gerak.',
    },
  },
  {
    id: 'm1d-q2',
    number: 2,
    roleBadge: '2 · Bongkar Miskonsepsi',
    questionType: 'spot_flaw_line',
    sceneId: 'm1d-p2-flat-vt',
    sceneCaption:
      'Bandingkan mobil yang melaju di panel atas dengan garis datar pada grafik v-t di panel bawah.',
    promptText:
      'Sebuah mobil melaju di jalan tol dengan grafik kecepatan terhadap waktu (v-t) mendatar tepat pada v = 15 m/s selama 4 detik. Seorang teman menuliskan 3 kesimpulan di papan tulis — klik satu kalimat yang keliru!',
    flawCards: [
      {
        id: 'card-1',
        stepLabel: 'Catatan Murid #1',
        studentQuote:
          'Dari t = 0 s sampai t = 4 s, nilai sumbu tegak selalu berada tepat di angka v = 15 m/s.',
        isFlawed: false,
        diagnostic:
          'Catatan #1 ini sudah benar secara bacaan grafik! Coba periksa lagi sumbu tegak grafik pada panel bawah dan baca ulang Catatan #2.',
      },
      {
        id: 'card-2',
        stepLabel: 'Catatan Murid #2',
        studentQuote:
          'Karena garis grafiknya datar dan tidak menanjak, mobil pasti sedang berhenti mogok di bahu jalan.',
        isFlawed: true,
        diagnostic:
          'Tepat kena tangkap! Garis datar pada grafik v-t di v = 15 m/s berarti kecepatannya konstan 15 m/s (terus melaju), bukan berhenti!',
      },
      {
        id: 'card-3',
        stepLabel: 'Catatan Murid #3',
        studentQuote:
          'Karena kecepatannya konstan dan tidak berubah tiap detik, mobil melakukan Gerak Lurus Beraturan (GLB).',
        isFlawed: false,
        diagnostic:
          'Catatan #3 sudah tepat — kecepatan tetap memang definisi GLB. Cari kalimat yang salah mengartikan bentuk garis datar grafik v-t.',
      },
    ],
    correctFeedback:
      'Jeli banget! Jebakan klasik garis datar di grafik v-t vs x-t berhasil kamu bongkar.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v(t) = 15\\text{ m/s}', text: '(konstan untuk 0 ≤ t ≤ 4 s).' },
        { indexLabel: '2)', text: 'Sumbu vertikal grafik adalah kecepatan v, bukan posisi x.' },
      ],
      askedItems: [
        { text: 'Menemukan dan meluruskan kesimpulan murid yang keliru.' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Membaca arti garis datar pada grafik v-t:',
          explanation:
            'Garis mendatar menunjukkan nilai besaran pada sumbu vertikal tidak berubah. Karena sumbu vertikalnya adalah kecepatan v, artinya kecepatan mobil konstan sebesar 15 m/s (tidak nol).',
          alignedLatex: 'v &= 15\\text{ m/s} \\neq 0',
        },
        {
          stageTitle: 'Tahap 2 — Membuktikan perpindahan mobil selama 4 detik:',
          explanation:
            'Mobil tetap bergerak maju menempuh jarak yang sama setiap detik sebesar luas di bawah grafik v-t.',
          alignedLatex: '\\Delta x &= v \\cdot t \\\\ &= 15 \\cdot 4 \\\\ &= 60\\text{ m}',
          closingNote:
            'Benda hanya berhenti jika garis datar grafik v-t berada tepat di v = 0 (berimpit dengan sumbu waktu).',
        },
      ],
      answerLabel: 'Catatan Murid #2 keliru:',
      answerLatex: '\\text{Garis datar di } v = 15\\text{ m/s berarti GLB, bukan diam.}',
      catatan:
        'Selalu cek label sumbu tegak terlebih dahulu sebelum menafsirkan bentuk garis grafik.',
    },
  },
  {
    id: 'm1d-q3',
    number: 3,
    roleBadge: '3 · Hitung Inti',
    questionType: 'numeric_input',
    sceneId: 'm1d-p3-pickup-area',
    sceneCaption:
      'Ketik jawabanmu lalu klik "Uji Jawaban" — mobil pikap di atas akan mengerem tepat pada jarak yang kamu masukkan!',
    promptText:
      'Sebuah mobil pikap melaju lurus dengan kecepatan konstan 6 m/s selama 5 detik seperti pada grafik v-t di bawah. Berapa meter perpindahan mobil pikap tersebut?',
    numericConfig: {
      correctValue: 30,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Masukkan angka...',
      inputLabel: 'Perpindahan mobil pikap (Δx)',
      visualRange: { min: 0, max: 60, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 11,
          diagnostic:
            '11 m itu hasil kamu menjumlahkan 6 + 5! Lihat 5 blok satuan yang menyala di bawah grafik v-t: tiap 1 detik pikap menempuh 6 m.',
        },
        {
          match: 'exact',
          value: 1.2,
          diagnostic:
            '1,2 m itu hasil kamu membagi 6 ÷ 5! Cek satuannya: m/s dikalikan sekon (luas persegi panjang) menghasilkan meter.',
        },
      ],
      defaultWrongDiagnostic:
        'Pikapmu berhenti tidak tepat di bendera finish! Perhatikan 5 blok satuan yang menyala di bawah grafik v-t — hitung luas total persegi panjangnya.',
    },
    correctFeedback:
      'Tepat sasaran! Pikap berhenti pas di bendera 30 m — luas 5 blok × 6 m di bawah grafik v-t terbukti akurat.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v = 6\\text{ m/s}', text: '(kecepatan konstan ke arah positif).' },
        { indexLabel: '2)', latex: 't = 5\\text{ s}', text: '(selang waktu tempuh).' },
      ],
      askedItems: [
        { latex: '\\Delta x = \\dots?', text: '(perpindahan mobil pikap).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menentukan perpindahan dari luas grafik v-t:',
          explanation:
            'Pada grafik v-t, perpindahan sama dengan luas daerah persegi panjang di bawah garis kecepatan (tinggi v dikali alas waktu t).',
          alignedLatex: '\\Delta x &= \\text{Luas persegi panjang} \\\\ &= v \\cdot t \\\\ &= 6 \\cdot 5 \\\\ &= 30\\text{ m}',
        },
      ],
      answerLabel: 'Perpindahan mobil pikap adalah',
      answerLatex: '\\Delta x = 30\\text{ m}',
      catatan:
        'Setiap 1 detik pikap berpindah 6 m, sehingga selama 5 detik terbentuk 5 blok 6 m dengan luas total 30 m.',
    },
  },
  {
    id: 'm1d-q4',
    number: 4,
    roleBadge: '3 · Hitung Inti',
    questionType: 'numeric_input',
    sceneId: 'm1d-p4-drone-steps',
    sceneCaption:
      'Perhatikan arah terbang drone di panel atas dan letak dua blok luas (di atas dan di bawah garis v = 0) pada panel bawah.',
    promptText:
      'Sebuah drone survei terbang lurus ke Utara (+8 m/s) selama 3 detik, lalu langsung berbalik arah ke Selatan (−5 m/s) selama 2 detik. Berapa meter perpindahan bersih drone dari titik start?',
    numericConfig: {
      correctValue: 14,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Masukkan angka...',
      inputLabel: 'Perpindahan bersih drone (Δx)',
      visualRange: { min: 0, max: 40, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 34,
          diagnostic:
            '34 m itu total jarak tempuh! Perhatikan blok luas yang berada di bawah garis 0 (gerak berbalik arah ke Selatan bernilai negatif, bukan dijumlahkan).',
        },
        {
          match: 'exact',
          value: 24,
          diagnostic:
            '24 m baru perpindahan pada 3 detik pertama ke Utara. Jangan lupa gabungkan dengan blok negatif saat drone berbalik arah selama 2 detik terakhir!',
        },
      ],
      defaultWrongDiagnostic:
        'Belum pas di titik mendarat drone! Lihat dua blok luas pada grafik v-t: blok atas (+24 m) dan blok bawah (−10 m). Gabungkan keduanya sesuai tandanya.',
    },
    correctFeedback:
      'Tepat! Blok positif +24 m dikurangi blok balik −10 m menghasilkan perpindahan bersih +14 m ke Utara.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_1 = +8\\text{ m/s}, \\; t_1 = 3\\text{ s}', text: '(terbang ke Utara).' },
        { indexLabel: '2)', latex: 'v_2 = -5\\text{ m/s}, \\; t_2 = 2\\text{ s}', text: '(berbalik ke Selatan).' },
      ],
      askedItems: [
        { latex: '\\Delta x_{\\text{total}} = \\dots?', text: '(perpindahan bersih drone).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menghitung luas blok pertama (di atas sumbu waktu):',
          explanation: 'Selama 3 detik pertama drone bergerak ke arah positif (Utara).',
          alignedLatex: '\\Delta x_1 &= v_1 \\cdot t_1 \\\\ &= (+8) \\cdot 3 \\\\ &= +24\\text{ m}',
        },
        {
          stageTitle: 'Tahap 2 — Menghitung luas blok kedua (di bawah sumbu waktu):',
          explanation:
            'Selama 2 detik berikutnya kecepatan bernilai negatif karena drone berbalik ke Selatan, sehingga luasnya bertanda negatif.',
          alignedLatex: '\\Delta x_2 &= v_2 \\cdot t_2 \\\\ &= (-5) \\cdot 2 \\\\ &= -10\\text{ m}',
        },
        {
          stageTitle: 'Tahap 3 — Menjumlahkan kedua perpindahan bertanda:',
          explanation: 'Gabungkan luas positif dan luas negatif untuk memperoleh perpindahan bersih.',
          alignedLatex:
            '\\Delta x_{\\text{total}} &= \\Delta x_1 + \\Delta x_2 \\\\ &= 24 + (-10) \\\\ &= +14\\text{ m}',
        },
      ],
      answerLabel: 'Perpindahan bersih drone adalah',
      answerLatex: '\\Delta x_{\\text{total}} = +14\\text{ m (Utara)}',
      catatan:
        'Luas di bawah sumbu waktu pada grafik v-t selalu mengurangi perpindahan karena arah geraknya berlawanan.',
    },
  },
  {
    id: 'm1d-q5',
    number: 5,
    roleBadge: '4 · Uji Penyamaran',
    questionType: 'numeric_input',
    sceneId: 'm1d-p5-two-cars-chase',
    sceneCaption:
      'Masukkan tebakan detik menyusul — kedua mobil di atas akan berjalan tepat sampai detik yang kamu ketik!',
    promptText:
      'Di jalan dua lajur, Mobil B sudah unggul 30 m di depan sambil melaju santai 4 m/s. Pada detik yang sama (t = 0), Mobil A melesat dari posisi 0 m mengejar dengan kecepatan konstan 10 m/s. Pada detik ke berapa Mobil A tepat sejajar menyusul Mobil B?',
    numericConfig: {
      correctValue: 5,
      tolerance: 0.05,
      unit: 's',
      placeholder: 'Detik ke...',
      inputLabel: 'Waktu menyusul (t)',
      visualRange: { min: 0, max: 10, unit: 's' },
      misconceptions: [
        {
          match: 'lt',
          value: 5,
          diagnostic:
            'Cek simulasi di atas — pada detik itu Mobil A masih tertinggal di belakang Mobil B! Tiap 1 detik, Mobil A mendekat sebesar selisih kecepatannya (10 − 4 = 6 m/s) untuk menutup jarak 30 m.',
        },
        {
          match: 'gt',
          value: 5,
          diagnostic:
            'Wah, di detik itu Mobil A sudah kelewatan di depan Mobil B! Hitung kapan jarak awal 30 m habis tertutup dengan laju mendekat 10 − 4 = 6 m/s.',
        },
      ],
      defaultWrongDiagnostic:
        'Belum pas sejajar! Samakan posisi kedua mobil (\\(x_A = x_B\\)) atau bagi jarak awal 30 m dengan selisih kecepatan keduanya.',
    },
    correctFeedback:
      'Pas banget! Di t = 5 s kedua mobil tepat sejajar di posisi x = 50 m dan kedua garis x-t berpotongan sempurna.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'x_{0A} = 0\\text{ m}, \\; v_A = 10\\text{ m/s}', text: '(Mobil A pengejar).' },
        { indexLabel: '2)', latex: 'x_{0B} = 30\\text{ m}, \\; v_B = 4\\text{ m/s}', text: '(Mobil B di depan).' },
      ],
      askedItems: [
        { latex: 't = \\dots?', text: '(waktu saat Mobil A tepat menyusul Mobil B).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menulis syarat menyusul (posisi sama):',
          explanation:
            'Pada grafik x-t, Mobil A menyusul Mobil B tepat pada titik potong kedua garis, yaitu saat posisi \\(x_A = x_B\\).',
          alignedLatex:
            'x_A &= x_B \\\\ v_A \\cdot t &= x_{0B} + v_B \\cdot t \\\\ 10t &= 30 + 4t \\\\ 10t - 4t &= 30 \\\\ 6t &= 30 \\\\ t &= \\frac{30}{6} \\\\ t &= 5\\text{ s}',
        },
        {
          stageTitle: 'Tahap 2 — Verifikasi posisi pertemuan:',
          explanation: 'Cek posisi kedua mobil pada t = 5 s untuk memastikan keduanya sejajar.',
          alignedLatex: 'x_A &= 10 \\cdot 5 \\\\ &= 50\\text{ m}',
          closingNote: 'Mobil B juga berada di \\(x_B = 30 + 4 \\times 5 = 50\\text{ m}\\). Cocok!',
        },
      ],
      answerLabel: 'Mobil A tepat menyusul Mobil B pada',
      answerLatex: 't = 5\\text{ s}',
      catatan:
        'Secara intuitif, jarak awal 30 m ditutup dengan kecepatan relatif 10 − 4 = 6 m/s sehingga butuh 30 ÷ 6 = 5 s.',
    },
  },
  {
    id: 'm1d-q6',
    number: 6,
    roleBadge: '5 · Boss Lintas Bab',
    questionType: 'numeric_input',
    sceneId: 'm1d-p6-river-boat',
    sceneCaption:
      'Lintas Bab (Vektor + GLB): Pin targetmu akan ditancapkan di tepi seberang sungai — lihat apakah perahu mendarat tepat di pinmu!',
    promptText:
      'Sebuah perahu kurir diarahkan tegak lurus menyeberangi sungai lurus selebar 40 m dengan kelajuan mesin konstan 4 m/s. Pada saat yang sama, arus sungai mengalir ke hilir dengan kelajuan konstan 3 m/s. Berapa meter perahu terbawa hanyut ke hilir saat tepat tiba di tepi seberang?',
    numericConfig: {
      correctValue: 30,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Jarak hanyut...',
      inputLabel: 'Jarak hanyut ke hilir (Δx)',
      visualRange: { min: 0, max: 60, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 10,
          diagnostic:
            '10 itu waktu menyeberangnya dalam sekon (40 m ÷ 4 m/s), bukan jarak hanyut! Selama 10 detik menyeberang, arus 3 m/s menghanyutkan perahu berapa meter?',
        },
        {
          match: 'exact',
          value: 50,
          diagnostic:
            '50 m itu panjang lintasan miring total (Pythagoras)! Yang ditanyakan adalah jarak hanyut menyamping ke arah hilir saja.',
        },
      ],
      defaultWrongDiagnostic:
        'Perahu meleset dari pinmu! Pecah gerak jadi 2 sumbu saling bebas: cari dulu waktu menyeberang dari sumbu tegak lurus (lebar 40 m, mesin 4 m/s), lalu kalikan waktu itu dengan kelajuan arus 3 m/s.',
    },
    correctFeedback:
      'Boss Lintas Bab tuntas! Kamu berhasil memisahkan gerak menyeberang (t = 10 s) dan gerak hanyut arus (3 × 10 = 30 m).',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: '\\Delta y = 40\\text{ m}, \\; v_y = 4\\text{ m/s}', text: '(lebar sungai & laju mesin tegak lurus).' },
        { indexLabel: '2)', latex: 'v_x = 3\\text{ m/s}', text: '(kelajuan arus sungai ke arah hilir).' },
      ],
      askedItems: [
        { latex: '\\Delta x = \\dots?', text: '(jarak hanyut perahu ke arah hilir).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menentukan waktu menyeberang (Sumbu Y):',
          explanation:
            'Gerak menyeberang tegak lurus tidak dipengaruhi arus ke samping, sehingga waktu tempuh ditentukan murni oleh lebar sungai dan kelajuan mesin.',
          alignedLatex: 't &= \\frac{\\Delta y}{v_y} \\\\ &= \\frac{40}{4} \\\\ &= 10\\text{ s}',
        },
        {
          stageTitle: 'Tahap 2 — Menghitung jarak hanyut ke hilir (Sumbu X):',
          explanation:
            'Selama 10 s berada di atas air, perahu ikut terbawa arus sungai secara GLB pada arah mendatar.',
          alignedLatex: '\\Delta x &= v_x \\cdot t \\\\ &= 3 \\cdot 10 \\\\ &= 30\\text{ m}',
        },
      ],
      answerLabel: 'Perahu terbawa hanyut ke hilir sejauh',
      answerLatex: '\\Delta x = 30\\text{ m}',
      catatan:
        'Prinsip pemisahan sumbu X dan Y saling bebas ini adalah jembatan langsung menuju Gerak Parabola.',
    },
  },
  {
    id: 'm1d-q7',
    number: 7,
    roleBadge: '4 · Uji Penyamaran',
    questionType: 'numeric_input',
    sceneId: 'm1d-p7-x-intersection',
    sceneCaption:
      'Amati kamera bergerak dari close-up mobil lalu zoom-out memperlihatkan persimpangan huruf X. Ketik detik pertemuan lalu klik "Uji Jawaban"!',
    promptText:
      'Dua jalan raya lurus saling berpotongan membentuk huruf X. Mobil A melaju konstan di Jalan A dengan kecepatan 10 m/s pada jarak 60 m sebelum pusat persimpangan X. Bersamaan dengan itu, Mobil B melaju konstan di Jalan B dengan kecepatan 15 m/s pada jarak 90 m sebelum pusat persimpangan X. Pada detik ke berapa kedua mobil tersebut tepat bertemu di titik silang persimpangan X?',
    numericConfig: {
      correctValue: 6,
      tolerance: 0.05,
      unit: 's',
      placeholder: 'Detik ke...',
      inputLabel: 'Waktu bertemu di Pusat X (t)',
      visualRange: { min: 0, max: 12, unit: 's' },
      misconceptions: [
        {
          match: 'exact',
          value: 9,
          diagnostic:
            '9 s itu hasil menukar angka (90 m dibagi kecepatan Mobil A = 10 m/s)! Pasangkan tiap mobil dengan jalannya sendiri: Mobil A menempuh 60 m (10 m/s), sedangkan Mobil B menempuh 90 m (15 m/s).',
        },
        {
          match: 'exact',
          value: 4,
          diagnostic:
            '4 s itu hasil menukar angka (60 m dibagi kecepatan Mobil B = 15 m/s)! Ingat: keduanya hanya bisa bertemu di titik potong huruf X, jadi hitung waktu tiap mobil pada jalannya sendiri.',
        },
        {
          match: 'exact',
          value: 15,
          diagnostic:
            '15 itu bukan waktu tempuh menuju pusat X! Karena lintasan berbentuk huruf X, kedua mobil hanya bisa bertemu di titik silang tengah — cek waktu tempuh masing-masing menuju pusat X.',
        },
        {
          match: 'exact',
          value: 25,
          diagnostic:
            '25 itu hasil menjumlahkan 10 + 15! Kedua mobil bergerak pada dua jalan berbeda yang menyilang di satu titik — cari berapa detik masing-masing butuh mencapai pusat X.',
        },
        {
          match: 'exact',
          value: 108.2,
          tolerance: 0.6,
          diagnostic:
            '108,2 m itu jarak lurus Pythagoras antara posisi awal A dan B, bukan waktu pertemuan! Keduanya harus melaju di atas jalannya masing-masing menuju titik silang pusat X.',
        },
        {
          match: 'exact',
          value: 4.3,
          tolerance: 0.25,
          diagnostic:
            'Tidak perlu memakai Pythagoras jarak miring dibagi jumlah kecepatan! Karena jalan berbentuk X, cukup cek waktu masing-masing mobil tiba di pusat silang X.',
        },
        {
          match: 'lt',
          value: 6,
          diagnostic:
            'Lihat simulasi di atas — pada detik itu kedua mobil masih belum sampai ke pusat silang X! Karena hanya bisa bertemu di titik potong X, hitung waktu tempuh masing-masing mobil menuju pusat X.',
        },
        {
          match: 'gt',
          value: 6,
          diagnostic:
            'Lihat simulasi di atas — pada detik itu kedua mobil sudah terlanjur melewati pusat X dan saling menjauh! Hitung detik tepat saat keduanya tiba bersamaan di titik potong pusat X.',
        },
      ],
      defaultWrongDiagnostic:
        'Belum tepat! Kedua mobil hanya bisa bertemu di titik potong pusat X, sehingga waktu tempuh masing-masing mobil menuju pusat X harus sama.',
    },
    correctFeedback:
      'Tepat sekali! Mobil A (60 m ÷ 10 m/s) dan Mobil B (90 m ÷ 15 m/s) tiba bersamaan persis di Pusat X pada t = 6 s.',
    solution: {
      knownItems: [
        {
          indexLabel: '1)',
          latex: 's_A = 60\\text{ m}, \\; v_A = 10\\text{ m/s}',
          text: '(Mobil A menuju pusat persimpangan X di Jalan A).',
        },
        {
          indexLabel: '2)',
          latex: 's_B = 90\\text{ m}, \\; v_B = 15\\text{ m/s}',
          text: '(Mobil B menuju pusat persimpangan X di Jalan B).',
        },
      ],
      askedItems: [
        { latex: 't = \\dots?', text: '(waktu saat kedua mobil tepat bertemu di pusat persimpangan X).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menentukan titik temu pada lintasan berbentuk huruf X:',
          explanation:
            'Karena Jalan A dan Jalan B hanya berpotongan di satu titik, kedua mobil hanya mungkin bertemu tepat di titik potong pusat X apabila keduanya mencapai pusat X pada detik yang sama.',
        },
        {
          stageTitle: 'Tahap 2 — Menghitung waktu Mobil A mencapai pusat X:',
          explanation: 'Mobil A bergerak GLB menempuh jarak 60 m dengan kecepatan tetap 10 m/s.',
          alignedLatex: 't_A &= \\frac{s_A}{v_A} \\\\ &= \\frac{60}{10} \\\\ &= 6\\text{ s}',
        },
        {
          stageTitle: 'Tahap 3 — Menghitung waktu Mobil B mencapai pusat X:',
          explanation: 'Mobil B bergerak GLB menempuh jarak 90 m dengan kecepatan tetap 15 m/s.',
          alignedLatex: 't_B &= \\frac{s_B}{v_B} \\\\ &= \\frac{90}{15} \\\\ &= 6\\text{ s}',
          closingNote:
            'Karena waktu tempuh keduanya sama persis (6 s), kedua mobil tiba bersamaan tepat di pusat persimpangan X pada detik ke-6.',
        },
      ],
      answerLabel: 'Kedua mobil tepat bertemu di pusat persimpangan X pada',
      answerLatex: 't = 6\\text{ s}',
      catatan:
        'Soal persimpangan 2 jalur menyilang tidak butuh rumus rumit atau Pythagoras — cukup pastikan waktu tempuh masing-masing benda menuju titik potongnya sama.',
    },
  },
]

export const MOTION_1D_PRACTICE_EXERCISE: PracticeExercise = {
  id: 'prac-phy-05-motion-1d',
  lessonId: 'phy-05-motion-1d',
  title: 'Latihan Bab · Gerak Lurus & Bahasa Grafik',
  subject: 'Fisika SMA',
  chapterLabel: 'Wilayah 1 · Modul 5 (GLB)',
  category: 'Latihan Bab',
  questionCount: MOTION_1D_PRACTICE_QUESTIONS.length,
  durationMinutes: 15,
  status: 'Tersedia',
  sampleQuestion: MOTION_1D_PRACTICE_QUESTIONS[0].promptText,
  questions: MOTION_1D_PRACTICE_QUESTIONS,
}
