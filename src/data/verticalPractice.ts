import type { PracticeExercise, PracticeQuestionItem } from '../types/domain'

export const VERTICAL_PRACTICE_QUESTIONS: PracticeQuestionItem[] = [
  {
    id: 'vert-q1',
    number: 1,
    roleBadge: '1 · Intuisi Visual',
    questionType: 'concept_mcq',
    sceneId: 'vert-p1-vacuum',
    sceneCaption:
      'Amati klep puncak tabung kaca dan pengukur tekanan yang turun hingga 0 atm (Ruang Hampa), lalu pilih jawabanmu untuk melepas keduanya serempak.',
    promptText:
      'Sebuah bola besi 5 kg dan sehelai bulu ayam dijepit sejajar di puncak tabung kaca vakum bertekanan 0 atm (tanpa udara sama sekali). Jika klep dilepas bersamaan, benda mana yang menyentuh dasar tabung lebih dulu?',
    options: [
      {
        letter: 'A',
        label: 'Bola besi 5 kg menyentuh dasar jauh lebih dulu karena massanya jauh lebih berat.',
        diagnostic:
          'Di udara biasa memang terlihat begitu, tetapi lihat pengukur tekanan tabung di atas: 0 atm (ruang hampa)! Tanpa hambatan udara, massa benda tidak memengaruhi percepatan gravitasi.',
      },
      {
        letter: 'B',
        label: 'Bola besi menyentuh dasar sedikit lebih dulu, lalu bulu ayam menyusul perlahan.',
        diagnostic:
          'Bulu ayam hanya melayang lambat jika ada molekul udara yang menahannya. Di dalam tabung vakum 0 atm, tidak ada hambatan udara sama sekali!',
      },
      {
        letter: 'C',
        label: 'Keduanya menyentuh dasar tabung pada saat yang persis bersamaan.',
        diagnostic:
          'Tepat! Di ruang hampa tanpa hambatan udara, semua benda mengalami percepatan gravitasi yang sama (a = −g = −10 m/s²) tanpa memandang massanya.',
      },
      {
        letter: 'D',
        label: 'Bulu ayam melayang diam di puncak tabung karena terlalu ringan di ruang hampa.',
        diagnostic:
          'Ruang hampa hanya menghilangkan udara, BUKAN menghilangkan gravitasi Bumi! Gravitasi tetap menarik bulu ayam ke bawah dengan percepatan yang sama seperti bola besi.',
      },
    ],
    correctLetter: 'C',
    correctFeedback:
      'Tepat sekali! Eksperimen tabung vakum membuktikan bahwa tanpa hambatan udara, gerak jatuh bebas tidak bergantung pada massa benda.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_{0y} = 0\\text{ m/s}', text: '(keduanya dilepas bersamaan dari ketinggian yang sama).' },
        { indexLabel: '2)', latex: 'a = -g = -10\\text{ m/s}^2', text: '(ruang hampa 0 atm, hambatan udara nol).' },
      ],
      askedItems: [
        { text: 'Benda yang menyentuh dasar tabung vakum lebih dahulu.' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Mengecek variabel massa dalam persamaan gerak vertikal:',
          explanation:
            'Gunakan persamaan perpindahan GLBB vertikal dengan \\(v_{0y} = 0\\) dan percepatan \\(a = -g\\).',
          alignedLatex:
            '\\Delta y &= v_{0y} t - \\frac{1}{2} g t^2 \\\\ \\Delta y &= -\\frac{1}{2} g t^2 \\\\ t^2 &= \\frac{-2\\Delta y}{g}',
          closingNote:
            'Perhatikan bahwa tidak ada variabel massa (m) di dalam persamaan waktu jatuh di ruang hampa.',
        },
        {
          stageTitle: 'Tahap 2 — Menyimpulkan hasil jatuh serempak:',
          explanation:
            'Karena ketinggian jatuh dan percepatan gravitasi g sama persis untuk bola besi maupun bulu ayam, waktu tempuh keduanya menuju dasar tabung pasti identik.',
        },
      ],
      answerLabel: 'C.',
      answerLatex: '\\text{Bola besi dan bulu ayam menyentuh dasar bersamaan.}',
      catatan:
        'Gerak jatuh bebas di ruang hampa hanya dipengaruhi oleh ketinggian dan percepatan gravitasi g, bukan massa benda.',
    },
  },
  {
    id: 'vert-q2',
    number: 2,
    roleBadge: '2 · Bongkar Miskonsepsi',
    questionType: 'spot_flaw_line',
    sceneId: 'vert-p2-peak-freeze',
    sceneCaption:
      'Amati momen kamera zoom-in tepat saat bola basket membeku sesaat di titik puncak, lalu periksa kedua vektor panah di kiri dan kanan bola.',
    promptText:
      'Sebuah bola basket dilempar lurus ke atas hingga berhenti sesaat di titik puncak sebelum jatuh kembali ke tanah. Klik satu catatan siswa di bawah yang mengandung kesalahan konsep!',
    flawCards: [
      {
        id: 'vert-c1',
        stepLabel: 'Catatan Siswa #1',
        studentQuote:
          'Selama bola bergerak naik, kecepatan vertikalnya (\\(v_y\\)) bernilai positif dan terus berkurang 10 m/s setiap detik.',
        isFlawed: false,
        diagnostic:
          'Catatan #1 ini benar! Arah ke atas bertanda positif, dan tarikan gravitasi −10 m/s² mengurangi kecepatan naiknya tiap detik. Cek lagi Catatan #2!',
      },
      {
        id: 'vert-c2',
        stepLabel: 'Catatan Siswa #2',
        studentQuote:
          'Karena bola berhenti sesaat di titik tertinggi, maka kecepatannya nol (\\(v_y = 0\\)) dan percepatan gravitasinya juga ikut menjadi nol (\\(a = 0\\)).',
        isFlawed: true,
        diagnostic:
          'Kena tangkap! Di titik puncak memang \\(v_y = 0\\), tetapi percepatan gravitasi TIDAK pernah nol (tetap \\(a = -10\\text{ m/s}^2\\) ke bawah) — itulah sebabnya bola langsung ditarik jatuh lagi!',
      },
      {
        id: 'vert-c3',
        stepLabel: 'Catatan Siswa #3',
        studentQuote:
          'Tepat sesudah melewati titik puncak, bola mulai bergerak turun sehingga kecepatan vertikalnya menjadi negatif.',
        isFlawed: false,
        diagnostic:
          'Catatan #3 sudah tepat! Arah ke bawah memang bertanda negatif. Cari catatan yang keliru tentang percepatan gravitasi di titik puncak.',
      },
    ],
    correctFeedback:
      'Jeli banget! Jika gravitasi ikut nol di titik puncak, bola akan melayang selamanya di langit — faktanya a = −10 m/s² selalu bekerja tiap detik.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_y = 0\\text{ m/s}', text: '(di titik tertinggi sesaat sebelum berbalik turun).' },
        { indexLabel: '2)', latex: 'a = -g = -10\\text{ m/s}^2', text: '(konstan ke bawah di seluruh lintasan).' },
      ],
      askedItems: [
        { text: 'Menemukan dan meluruskan miskonsepsi mengenai percepatan di titik puncak.' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Membedakan kecepatan sesaat dan percepatan gravitasi:',
          explanation:
            'Di titik puncak, kecepatan vertikal \\(v_y\\) memang tepat nol karena berubah tanda dari positif (naik) menjadi negatif (turun). Namun gravitasi Bumi tidak pernah berhenti menarik bola.',
          alignedLatex:
            'v_{y,\\text{puncak}} &= 0\\text{ m/s} \\\\ a_{\\text{puncak}} &= -g \\\\ &= -10\\text{ m/s}^2 \\neq 0',
        },
        {
          stageTitle: 'Tahap 2 — Membuktikan konsekuensi fisisnya:',
          explanation:
            'Karena a = −10 m/s² tetap aktif di titik puncak, 1 detik setelah puncak kecepatan bola langsung berubah dari 0 menjadi −10 m/s ke bawah.',
        },
      ],
      answerLabel: 'Catatan Siswa #2 keliru:',
      answerLatex: 'v_y = 0, \\text{ tetapi } a = -g = -10\\text{ m/s}^2 \\text{ tetap aktif ke bawah.}',
      catatan:
        'Kecepatan nol sesaat tidak berarti percepatan ikut nol — gravitasi bekerja konstan di naik, puncak, maupun turun.',
    },
  },
  {
    id: 'vert-q3',
    number: 3,
    roleBadge: '3 · Hitung Inti',
    questionType: 'numeric_input',
    sceneId: 'vert-p3-roof-drop',
    sceneCaption:
      'Ketik detik jatuh lalu klik "Uji Jawaban" — lihat apakah batu masih menggantung di udara, tepat menyentuh tanah, atau sudah menabrak tanah duluan!',
    promptText:
      'Sebutir batu dilepaskan tanpa dorongan (\\(v_{0y} = 0\\)) dari tepi atap gedung setinggi 45 m dengan percepatan gravitasi \\(g = 10\\text{ m/s}^2\\). Berapa detik waktu yang dibutuhkan batu hingga tepat menyentuh tanah?',
    numericConfig: {
      correctValue: 3,
      tolerance: 0.05,
      unit: 's',
      placeholder: 'Waktu jatuh...',
      inputLabel: 'Waktu batu menyentuh tanah (t)',
      visualRange: { min: 0, max: 8, unit: 's' },
      misconceptions: [
        {
          match: 'exact',
          value: 9,
          diagnostic:
            '9 itu masih nilai t² (dari 45 ÷ 5 = 9)! Jangan lupa menarik akar kuadratnya untuk mendapatkan waktu t dalam detik.',
        },
        {
          match: 'exact',
          value: 4.5,
          diagnostic:
            'Gerak jatuh bebas adalah GLBB (kecepatannya makin kencang tiap detik), sehingga tidak bisa langsung membagi 45 m dengan \\(g = 10\\)! Gunakan \\(\\Delta y = v_{0y}t - \\frac{1}{2}gt^2\\).',
        },
        {
          match: 'lt',
          value: 3,
          diagnostic:
            'Lihat kamera zoom di atas — pada detik itu batu masih menggantung di udara dan belum menyentuh tanah! Perhatikan titik strobe (5 m, 20 m, 45 m) di samping gedung.',
        },
        {
          match: 'gt',
          value: 3,
          diagnostic:
            'Batu sudah menabrak tanah duluan sebelum detik sebanyak itu! Selesaikan persamaan \\(-45 = -\\frac{1}{2}(10)t^2\\) untuk mencari \\(t\\).',
        },
      ],
      defaultWrongDiagnostic:
        'Belum pas menyentuh tanah! Gunakan persamaan GLBB vertikal \\(\\Delta y = v_{0y}t - \\frac{1}{2}gt^2\\) dengan \\(\\Delta y = -45\\text{ m}\\) dan \\(v_{0y} = 0\\).',
    },
    correctFeedback:
      'Tepat sekali! Dalam 3 detik batu jatuh 5 + 15 + 25 = 45 m dan tepat menyentuh tanah.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_{0y} = 0\\text{ m/s}', text: '(jatuh bebas dilepas tanpa kecepatan awal).' },
        { indexLabel: '2)', latex: '\\Delta y = -45\\text{ m}', text: '(turun 45 m dari atap ke tanah).' },
        { indexLabel: '3)', latex: 'a = -g = -10\\text{ m/s}^2', text: '(percepatan gravitasi ke bawah).' },
      ],
      askedItems: [
        { latex: 't = \\dots?', text: '(waktu tempuh hingga menyentuh tanah).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menggunakan persamaan perpindahan GLBB vertikal:',
          explanation:
            'Substitusikan \\(v_{0y} = 0\\), \\(\\Delta y = -45\\text{ m}\\), dan \\(a = -10\\text{ m/s}^2\\) tanpa perlu menghafal rumus baru.',
          alignedLatex:
            '\\Delta y &= v_{0y} t + \\frac{1}{2} a t^2 \\\\ -45 &= 0 + \\frac{1}{2}(-10)t^2 \\\\ -45 &= -5t^2 \\\\ t^2 &= \\frac{45}{5} \\\\ t^2 &= 9 \\\\ t &= \\sqrt{9} \\\\ t &= 3\\text{ s}',
        },
      ],
      answerLabel: 'Waktu yang dibutuhkan batu menyentuh tanah adalah',
      answerLatex: 't = 3\\text{ s}',
      catatan:
        'Jatuh bebas hanyalah GLBB horizontal yang diputar tegak 90° dengan \\(v_{0y} = 0\\) dan \\(a = -g\\).',
    },
  },
  {
    id: 'vert-q4',
    number: 4,
    roleBadge: '3 · Hitung Inti',
    questionType: 'numeric_input',
    sceneId: 'vert-p4-deep-well',
    sceneCaption:
      'Kamera mengikuti kerikil menembus lorong sumur selama 4 detik sampai riak air muncul. Uji prediksi kedalamanmu!',
    promptText:
      'Untuk mengukur kedalaman sumur tua, sebutir kerikil dijatuhkan tanpa kecepatan awal (\\(v_{0y} = 0\\)) dari mulut sumur. Tepat 4 detik kemudian terlihat riak air di dasar sumur (\\(g = 10\\text{ m/s}^2\\), abaikan waktu rambat bunyi). Berapa meter kedalaman permukaan air sumur tersebut?',
    numericConfig: {
      correctValue: 80,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Kedalaman air...',
      inputLabel: 'Kedalaman permukaan air sumur (h)',
      visualRange: { min: 0, max: 160, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 160,
          diagnostic:
            '160 m itu karena kamu lupa faktor \\(\\frac{1}{2}\\) pada rumus \\(\\frac{1}{2}gt^2\\)! Cek lagi: \\(\\frac{1}{2} \\times 10 \\times 4^2\\) hasilnya setengah dari 160 m.',
        },
        {
          match: 'exact',
          value: 40,
          diagnostic:
            '40 m/s itu laju kerikil saat menyentuh air (\\(g \\times t = 10 \\times 4\\)), atau kamu lupa menguadratkan waktu \\(t = 4\\)! Ingat: \\(\\Delta y = -\\frac{1}{2}gt^2\\).',
        },
        {
          match: 'exact',
          value: 20,
          diagnostic:
            '20 m terlalu dangkal — ingat waktunya \\(t = 4\\text{ s}\\) dikuadratkan (\\(4^2 = 16\\)), lalu dikalikan \\(\\frac{1}{2}g = 5\\)!',
        },
      ],
      defaultWrongDiagnostic:
        'Garis permukaan airmu belum tepat terkena riak kerikil di \\(t = 4\\text{ s}\\)! Gunakan \\(\\Delta y = v_{0y}t - \\frac{1}{2}gt^2\\) dengan \\(v_{0y} = 0\\), \\(t = 4\\text{ s}\\), dan \\(g = 10\\text{ m/s}^2\\).',
    },
    correctFeedback:
      'BYUR! Pas banget di 80 m — kerikil jatuh 4 detik langsung mengenai permukaan air dan memunculkan riak cincin.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_{0y} = 0\\text{ m/s}', text: '(dijatuhkan tanpa dorongan dari mulut sumur).' },
        { indexLabel: '2)', latex: 't = 4\\text{ s}', text: '(waktu jatuh hingga menyentuh permukaan air).' },
        { indexLabel: '3)', latex: 'a = -g = -10\\text{ m/s}^2', text: '(percepatan gravitasi ke bawah).' },
      ],
      askedItems: [
        { latex: 'h = |\\Delta y| = \\dots?', text: '(kedalaman permukaan air sumur).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menghitung perpindahan vertikal kerikil selama 4 detik:',
          explanation:
            'Masukkan \\(v_{0y} = 0\\), \\(a = -10\\text{ m/s}^2\\), dan \\(t = 4\\text{ s}\\) ke persamaan kedua GLBB.',
          alignedLatex:
            '\\Delta y &= v_{0y} t + \\frac{1}{2} a t^2 \\\\ &= 0 + \\frac{1}{2}(-10)(4)^2 \\\\ &= -5(16) \\\\ &= -80\\text{ m}',
          closingNote:
            'Tanda minus menunjukkan arah ke bawah sejauh 80 m dari mulut sumur.',
        },
      ],
      answerLabel: 'Kedalaman permukaan air sumur adalah',
      answerLatex: 'h = 80\\text{ m}',
      catatan:
        'Karena jatuh bebas dimulai dari diam, jarak jatuhnya tumbuh sebanding dengan kuadrat waktu (t²).',
    },
  },
  {
    id: 'vert-q5',
    number: 5,
    roleBadge: '4 · Uji Penyamaran',
    questionType: 'numeric_input',
    sceneId: 'vert-p5-balcony-down',
    sceneCaption:
      'Perhatikan bola basket dilempar ke bawah dari balkon 40 m dengan kecepatan awal \\(v_{0y} = -10\\text{ m/s}\\) (bukan dilepas dari diam!).',
    promptText:
      'Dari balkon gedung setinggi 40 m, sebuah bola basket dilempar lurus ke bawah dengan kecepatan awal 10 m/s (\\(v_{0y} = -10\\text{ m/s}\\), \\(g = 10\\text{ m/s}^2\\)). Berapa laju bola (dalam m/s) tepat sebelum menyentuh tanah?',
    numericConfig: {
      correctValue: 30,
      tolerance: 0.05,
      unit: 'm/s',
      placeholder: 'Laju hantam...',
      inputLabel: 'Laju bola menyentuh tanah (\\(|v_y|\\))',
      visualRange: { min: 0, max: 60, unit: 'm/s' },
      misconceptions: [
        {
          match: 'exact',
          value: 900,
          diagnostic:
            '900 masih nilai \\(v_y^2\\)! Jangan lupa menarik akar kuadrat dari 900 untuk memperoleh laju \\(v_y\\) dalam m/s.',
        },
        {
          match: 'exact',
          value: 20,
          diagnostic:
            '20 m/s terlalu kecil — jangan lupa bola sudah punya kecepatan awal \\(-10\\text{ m/s}\\) saat dilempar ke bawah! Masukkan ke \\(v_y^2 = v_{0y}^2 - 2g\\Delta y\\).',
        },
        {
          match: 'exact',
          value: 28.3,
          tolerance: 0.5,
          diagnostic:
            'Kamu menghitung seolah-olah jatuh bebas (\\(v_{0y} = 0\\), \\(\\sqrt{800} \\approx 28{,}3\\text{ m/s}\\)), padahal bola dilempar ke bawah dengan \\(v_{0y} = -10\\text{ m/s}\\)!',
        },
      ],
      defaultWrongDiagnostic:
        'Belum cocok! Karena waktu \\(t\\) tidak diketahui di soal, langsung pakai persamaan tanpa waktu: \\(v_y^2 = v_{0y}^2 - 2g\\Delta y\\) dengan \\(v_{0y} = -10\\text{ m/s}\\) dan \\(\\Delta y = -40\\text{ m}\\).',
    },
    correctFeedback:
      'Tepat sekali! Kamera impact focus mengonfirmasi laju hantam bola tepat 30 m/s ke bawah.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_{0y} = -10\\text{ m/s}', text: '(dilempar lurus ke bawah).' },
        { indexLabel: '2)', latex: '\\Delta y = -40\\text{ m}', text: '(posisi akhir 40 m di bawah balkon).' },
        { indexLabel: '3)', latex: 'g = 10\\text{ m/s}^2', text: '(percepatan a = −g = −10 m/s²).' },
      ],
      askedItems: [
        { latex: '|v_y| = \\dots?', text: '(laju bola tepat sebelum menyentuh tanah).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menggunakan persamaan GLBB vertikal tanpa variabel waktu:',
          explanation:
            'Substitusikan \\(v_{0y} = -10\\text{ m/s}\\), \\(g = 10\\text{ m/s}^2\\), dan \\(\\Delta y = -40\\text{ m}\\) dengan menjaga konsistensi tanda negatif ke bawah.',
          alignedLatex:
            'v_y^2 &= v_{0y}^2 - 2g\\Delta y \\\\ &= (-10)^2 - 2(10)(-40) \\\\ &= 100 + 800 \\\\ &= 900 \\\\ v_y &= -\\sqrt{900} \\\\ &= -30\\text{ m/s}',
          closingNote:
            'Tanda minus berarti arahnya ke bawah, sehingga laju bola saat menyentuh tanah adalah 30 m/s.',
        },
      ],
      answerLabel: 'Laju bola tepat sebelum menyentuh tanah adalah',
      answerLatex: '|v_y| = 30\\text{ m/s}',
      catatan:
        'Selalu perhatikan apakah benda "dilepas" (\\(v_{0y} = 0\\)) atau "dilempar ke bawah" (\\(v_{0y} < 0\\)).',
    },
  },
  {
    id: 'vert-q6',
    number: 6,
    roleBadge: '5 · Boss Lintas Bab',
    questionType: 'numeric_input',
    sceneId: 'vert-p6-roof-throw-up',
    sceneCaption:
      'Boss Gerak Vertikal: Bola naik dulu dari atap (25 m) ke puncak (45 m), lalu jatuh melewati atap sampai tanah (0 m). Uji total waktu melayangnya!',
    promptText:
      'Sebuah bola basket dilempar lurus ke atas dari atap gedung setinggi 25 m dengan kecepatan awal +20 m/s (g = 10 m/s²). Bola naik ke puncak lalu jatuh melewati atap hingga menghantam tanah di bawah (0 m). Berapa detik total waktu bola melayang di udara?',
    numericConfig: {
      correctValue: 5,
      tolerance: 0.05,
      unit: 's',
      placeholder: 'Total waktu...',
      inputLabel: 'Total waktu bola di udara (t)',
      visualRange: { min: 0, max: 10, unit: 's' },
      misconceptions: [
        {
          match: 'exact',
          value: 4,
          diagnostic:
            'Lihat kamera zoom di atas: di detik ke-4 bola baru turun sejajar tepi atap gedung (25 m), belum jatuh sampai tanah di 0 m!',
        },
        {
          match: 'exact',
          value: 2,
          diagnostic:
            '2 detik baru waktu bola mencapai titik puncak langit (45 m)! Bola masih harus jatuh seluruh jarak 45 m ke tanah.',
        },
        {
          match: 'lt',
          value: 5,
          diagnostic:
            'Pada detik itu bola masih melayang di udara! Gunakan perpindahan bersih vertikal \\(\\Delta y = y_{\\text{tanah}} - y_{\\text{atap}} = -25\\text{ m}\\) pada rumus \\(\\Delta y = v_{0y}t - \\frac{1}{2}gt^2\\).',
        },
        {
          match: 'gt',
          value: 5,
          diagnostic:
            'Bola sudah menghantam tanah duluan sebelum detik sebanyak itu! Selesaikan persamaan kuadrat −25 = 20t − 5t².',
        },
      ],
      defaultWrongDiagnostic:
        'Gunakan kekuatan tanda vektor konsisten: \\(\\Delta y = 0 - 25 = -25\\text{ m}\\) langsung masuk ke \\(\\Delta y = v_{0y}t - \\frac{1}{2}gt^2\\) dalam satu langkah!',
    },
    correctFeedback:
      'Boss Gerak Vertikal tuntas! Dengan satu persamaan Δy = −25 m, langsung ketemu total waktu melayang t = 5 s.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_{0y} = +20\\text{ m/s}', text: '(dilempar lurus ke atas dari atap).' },
        { indexLabel: '2)', latex: '\\Delta y = y_{\\text{tanah}} - y_{\\text{atap}} = 0 - 25 = -25\\text{ m}', text: '(perpindahan bersih ke bawah).' },
        { indexLabel: '3)', latex: 'a = -g = -10\\text{ m/s}^2', text: '(percepatan gravitasi ke bawah).' },
      ],
      askedItems: [
        { latex: 't = \\dots?', text: '(total waktu bola di udara hingga menyentuh tanah).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menggunakan 1 persamaan perpindahan bersih GLBB vertikal:',
          explanation:
            'Karena persamaan GLBB memakai perpindahan bersih Δy = −25 m, kita tidak wajib memecah gerak naik dan turun secara terpisah.',
          alignedLatex:
            '\\Delta y &= v_{0y} t - \\frac{1}{2} g t^2 \\\\ -25 &= 20t - \\frac{1}{2}(10)t^2 \\\\ -25 &= 20t - 5t^2 \\\\ 5t^2 - 20t - 25 &= 0 \\\\ t^2 - 4t - 5 &= 0 \\\\ (t - 5)(t + 1) &= 0',
        },
        {
          stageTitle: 'Tahap 2 — Memilih akar waktu yang bernilai positif:',
          explanation:
            'Karena waktu melayang setelah dilempar harus bernilai positif (t > 0), kita ambil t = 5 s.',
          alignedLatex: 't &= 5\\text{ s}',
          closingNote:
            'Cek lintasannya: 2 s naik ke puncak (45 m) + 3 s jatuh bebas dari 45 m ke tanah = 5 s total!',
        },
      ],
      answerLabel: 'Total waktu bola melayang di udara adalah',
      answerLatex: 't = 5\\text{ s}',
      catatan:
        'Konvensi tanda konsisten (atas +, bawah −) memungkinkan gerak naik lalu turun melewati titik asal diselesaikan cukup dengan satu persamaan.',
    },
  },
]

export const VERTICAL_PRACTICE_EXERCISE: PracticeExercise = {
  id: 'prac-phy-06b-vertical',
  lessonId: 'phy-06b-vertical',
  title: 'Latihan Bab · Jatuh & Lempar (Gerak Vertikal)',
  subject: 'Fisika SMA',
  chapterLabel: 'Wilayah 1 · Modul 6B (Gerak Vertikal)',
  category: 'Latihan Bab',
  questionCount: VERTICAL_PRACTICE_QUESTIONS.length,
  durationMinutes: 15,
  status: 'Tersedia',
  sampleQuestion: VERTICAL_PRACTICE_QUESTIONS[0].promptText,
  questions: VERTICAL_PRACTICE_QUESTIONS,
}
