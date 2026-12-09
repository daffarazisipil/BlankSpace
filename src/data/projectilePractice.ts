import type { PracticeExercise, PracticeQuestionItem } from '../types/domain'

export const PROJECTILE_PRACTICE_QUESTIONS: PracticeQuestionItem[] = [
  {
    id: 'proj-q1',
    number: 1,
    roleBadge: '1 · Intuisi Visual',
    questionType: 'concept_mcq',
    sceneId: 'proj-p1-cliff-drop',
    sceneCaption:
      'Amati Bola A (dilepas jatuh bebas dari penjepit) dan Bola B (ditembak mendatar 20 m/s) di bibir tebing setinggi 45 m.',
    promptText:
      'Di bibir tebing setinggi 45 m, Bola A dilepas jatuh bebas (\\(v_0 = 0\\)) tepat di detik yang sama ketika Bola B ditembak mendatar dengan kecepatan \\(v_x = 20\\text{ m/s}\\) (abaikan hambatan udara). Bola mana yang menyentuh tanah lebih dulu?',
    options: [
      {
        letter: 'A',
        label: 'Bola A sampai lebih dulu karena lintasannya lebih pendek dan lurus ke bawah.',
        diagnostic:
          'Lintasan Bola B memang lebih panjang secara diagonal, tetapi waktu jatuh hanya ditentukan oleh sumbu vertikal Y! Cek garis hijau penghubung ketinggian keduanya saat jatuh.',
      },
      {
        letter: 'B',
        label: 'Bola B sampai lebih dulu karena ditembakkan dengan kecepatan awal lebih besar.',
        diagnostic:
          'Kecepatan awal 20 m/s milik Bola B arahnya 100% mendatar (sumbu X), sehingga kecepatan awal ke bawahnya tetap \\(v_{0y} = 0\\) — persis sama seperti Bola A!',
      },
      {
        letter: 'C',
        label:
          'Menyentuh tanah bersamaan persis, karena gerak mendatar di sumbu X tidak memengaruhi percepatan jatuh gravitasi di sumbu Y.',
        diagnostic:
          'Tepat! Sumbu X dan sumbu Y saling bebas: keduanya sama-sama punya \\(v_{0y} = 0\\) dan percepatan gravitasi \\(-10\\text{ m/s}^2\\) sehingga menyentuh tanah bersamaan di \\(t = 3\\text{ s}\\).',
      },
      {
        letter: 'D',
        label: 'Bola B melayang jauh lebih lama karena terdorong ke kanan oleh laras peluncur.',
        diagnostic:
          'Dorongan ke kanan hanya membuat Bola B berpindah mendatar (sumbu X), tidak menahan gravitasi yang menariknya ke bawah (sumbu Y)!',
      },
    ],
    correctLetter: 'C',
    correctFeedback:
      'Tepat sekali! Prinsip independensi sumbu X dan Y adalah fondasi seluruh Gerak Parabola.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_{0y,A} = 0, \\; v_{0y,B} = 0', text: '(keduanya tidak punya kecepatan awal ke arah vertikal).' },
        { indexLabel: '2)', latex: '\\Delta y = -45\\text{ m}, \\; a_y = -g = -10\\text{ m/s}^2', text: '(tinggi tebing & gravitasi sama).' },
      ],
      askedItems: [
        { text: 'Bola yang menyentuh dasar tebing lebih dulu.' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menghitung waktu jatuh di sumbu vertikal (Y):',
          explanation:
            'Gerak sumbu X dan sumbu Y saling bebas. Karena keduanya sama-sama memiliki \\(v_{0y} = 0\\) dan \\(\\Delta y = -45\\text{ m}\\), waktu jatuhnya identik.',
          alignedLatex:
            '\\Delta y &= v_{0y} t - \\frac{1}{2} g t^2 \\\\ -45 &= 0 - \\frac{1}{2}(10)t^2 \\\\ -45 &= -5t^2 \\\\ t^2 &= \\frac{45}{5} \\\\ t^2 &= 9 \\\\ t &= \\sqrt{9} \\\\ t &= 3\\text{ s}',
          closingNote:
            'Bola B memang mendarat 60 m ke kanan (20 × 3 = 60 m), tetapi waktu menyentuh tanahnya persis sama: 3 detik.',
        },
      ],
      answerLabel: 'C.',
      answerLatex: 't_A = t_B = 3\\text{ s (menyentuh tanah bersamaan)}',
      catatan:
        'Kecepatan mendatar tidak pernah memperlambat maupun mempercepat waktu jatuh gravitasi di sumbu vertikal.',
    },
  },
  {
    id: 'proj-q2',
    number: 2,
    roleBadge: '2 · Bongkar Miskonsepsi',
    questionType: 'spot_flaw_line',
    sceneId: 'proj-p2-peak-freeze',
    sceneCaption:
      'Amati momen kamera zoom-in tepat di titik puncak lintasan bola sepak, lalu periksa semua panah vektor yang muncul.',
    promptText:
      'Sebuah bola sepak ditendang miring dengan kecepatan awal 25 m/s pada sudut 53° (\\(v_x = 15\\text{ m/s}\\), \\(v_{0y} = 20\\text{ m/s}\\)). Klik satu catatan siswa di bawah yang mengandung kesalahan konsep tentang titik puncak parabola!',
    flawCards: [
      {
        id: 'proj-c1',
        stepLabel: 'Catatan Siswa #1',
        studentQuote:
          'Di titik puncak parabola, komponen kecepatan vertikalnya nol (\\(v_y = 0\\)) karena bola berhenti naik dan mulai berbalik turun.',
        isFlawed: false,
        diagnostic:
          'Catatan #1 ini benar! Di puncak parabola memang komponen vertikalnya saja (\\(v_y\\)) yang bernilai nol. Cek lagi Catatan #2!',
      },
      {
        id: 'proj-c2',
        stepLabel: 'Catatan Siswa #2',
        studentQuote:
          'Sama seperti lempar lurus ke atas, di titik puncak parabola kecepatan total bola menjadi nol (\\(v = 0\\)) karena berhenti sesaat.',
        isFlawed: true,
        diagnostic:
          'Kena tangkap! Di titik puncak parabola bola TIDAK pernah diam total — hanya \\(v_y\\) yang nol, sementara kecepatan mendatarnya tetap \\(v_x = 15\\text{ m/s}\\) ke kanan!',
      },
      {
        id: 'proj-c3',
        stepLabel: 'Catatan Siswa #3',
        studentQuote:
          'Kecepatan mendatarnya tetap \\(v_x = 15\\text{ m/s}\\) dan percepatan gravitasi tetap \\(10\\text{ m/s}^2\\) ke bawah sepanjang bola di udara.',
        isFlawed: false,
        diagnostic:
          'Catatan #3 sudah tepat! Cari kartu yang menyamakan kecepatan total parabola di puncak dengan nol.',
      },
    ],
    correctFeedback:
      'Jeli banget! Di titik puncak parabola, laju total bola sama dengan kecepatan mendatarnya (\\(v = v_x = 15\\text{ m/s} \\neq 0\\)).',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_x = 15\\text{ m/s}', text: '(konstan sepanjang gerak parabola).' },
        { indexLabel: '2)', latex: 'v_{y,\\text{puncak}} = 0\\text{ m/s}', text: '(hanya komponen vertikal yang nol di puncak).' },
      ],
      askedItems: [
        { text: 'Menemukan dan meluruskan miskonsepsi kecepatan total di puncak parabola.' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menghitung besar kecepatan total bola di titik puncak:',
          explanation:
            'Gabungkan komponen mendatar \\(v_x = 15\\text{ m/s}\\) dan vertikal \\(v_y = 0\\) dengan Pythagoras.',
          alignedLatex:
            'v_{\\text{puncak}} &= \\sqrt{v_x^2 + v_y^2} \\\\ &= \\sqrt{15^2 + 0^2} \\\\ &= \\sqrt{225} \\\\ &= 15\\text{ m/s} \\neq 0',
        },
      ],
      answerLabel: 'Catatan Siswa #2 keliru:',
      answerLatex: 'v_{\\text{puncak}} = v_x = 15\\text{ m/s (bukan nol)}',
      catatan:
        'Di puncak parabola bola hanya berhenti naik (\\(v_y = 0\\)), tetapi tetap meluncur mendatar dengan kecepatan \\(v_x\\).',
    },
  },
  {
    id: 'proj-q3',
    number: 3,
    roleBadge: '3 · Hitung Inti',
    questionType: 'numeric_input',
    sceneId: 'proj-p3-kick-range',
    sceneCaption:
      'Tancapkan bendera targetmu di lapangan lalu klik "Uji Jawaban" untuk melihat di patok mana bola benar-benar mendarat!',
    promptText:
      'Sebuah bola sepak ditendang dari permukaan tanah dengan kecepatan awal 25 m/s pada sudut elevasi 53° (\\(\\cos 53^\\circ = 0{,}6\\), \\(\\sin 53^\\circ = 0{,}8\\), \\(g = 10\\text{ m/s}^2\\)). Berapa meter jarak mendatar saat bola kembali menyentuh tanah?',
    numericConfig: {
      correctValue: 60,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Jarak mendarat...',
      inputLabel: 'Jarak mendatar total (x)',
      visualRange: { min: 0, max: 100, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 30,
          diagnostic:
            '30 m baru jarak saat bola di titik puncak (\\(t = 2\\text{ s}\\))! Ingat total waktu di udara adalah naik + turun (\\(2 \\times 2\\text{ s} = 4\\text{ s}\\)).',
        },
        {
          match: 'exact',
          value: 20,
          diagnostic:
            '20 m adalah tinggi maksimumnya di sumbu Y, bukan jarak mendatar di sumbu X!',
        },
        {
          match: 'exact',
          value: 80,
          diagnostic:
            '80 m memakai \\(v_{0y} = 20\\text{ m/s}\\) untuk gerak mendatar — padahal sumbu X memakai \\(v_x = v_0 \\cos 53^\\circ = 15\\text{ m/s}\\)!',
        },
        {
          match: 'exact',
          value: 100,
          diagnostic:
            'Jangan kalikan kecepatan miring 25 m/s langsung dengan waktu — uraikan dulu menjadi komponen mendatar \\(v_x = 25 \\times 0{,}6 = 15\\text{ m/s}\\)!',
        },
      ],
      defaultWrongDiagnostic:
        'Bendera targetmu meleset! Pecah gerak jadi 2 sumbu (lihat 2 senter yang menyala): cari waktu total di udara dari sumbu Y (\\(v_{0y} = 20\\text{ m/s}\\)), lalu kalikan dengan \\(v_x = 15\\text{ m/s}\\).',
    },
    correctFeedback:
      'Gol! Bola mendarat pas di bendera 60 m — uraian sumbu X (\\(15\\text{ m/s}\\)) dan sumbu Y (\\(t_{\\text{udara}} = 4\\text{ s}\\)) bekerja mulus.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_0 = 25\\text{ m/s}, \\; \\theta = 53^\\circ', text: '(\\(\\cos 53^\\circ = 0{,}6\\); \\(\\sin 53^\\circ = 0{,}8\\)).' },
        { indexLabel: '2)', latex: 'g = 10\\text{ m/s}^2', text: '(percepatan gravitasi ke bawah).' },
      ],
      askedItems: [
        { latex: 'x = \\dots?', text: '(jarak mendatar saat bola kembali menyentuh tanah).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menguraikan kecepatan awal ke sumbu X dan Y:',
          explanation: 'Pisahkan gerak mendatar (GLB) dan gerak vertikal (GLBB).',
          alignedLatex:
            'v_x &= v_0 \\cos 53^\\circ \\\\ &= 25 \\times 0{,}6 \\\\ &= 15\\text{ m/s} \\\\[4pt] v_{0y} &= v_0 \\sin 53^\\circ \\\\ &= 25 \\times 0{,}8 \\\\ &= 20\\text{ m/s}',
        },
        {
          stageTitle: 'Tahap 2 — Menentukan total waktu bola di udara (sumbu Y):',
          explanation: 'Cari waktu mencapai puncak (\\(v_y = 0\\)), lalu gandakan karena gerak naik-turun simetris.',
          alignedLatex:
            'v_y &= v_{0y} - g t_{\\text{puncak}} \\\\ 0 &= 20 - 10 t_{\\text{puncak}} \\\\ t_{\\text{puncak}} &= \\frac{20}{10} \\\\ &= 2\\text{ s} \\\\[4pt] t_{\\text{udara}} &= 2 \\times t_{\\text{puncak}} \\\\ &= 2 \\times 2 \\\\ &= 4\\text{ s}',
        },
        {
          stageTitle: 'Tahap 3 — Menghitung jarak mendatar (sumbu X = GLB):',
          explanation: 'Kalikan kecepatan mendatar konstan dengan total waktu melayang.',
          alignedLatex: 'x &= v_x \\times t_{\\text{udara}} \\\\ &= 15 \\times 4 \\\\ &= 60\\text{ m}',
        },
      ],
      answerLabel: 'Jarak mendatar bola saat kembali menyentuh tanah adalah',
      answerLatex: 'x = 60\\text{ m}',
      catatan:
        'Tidak perlu menghafal rumus jangkauan parabola — cukup pecah \\(v_x\\) dan \\(v_{0y}\\) lalu gabungkan lewat waktu \\(t\\).',
    },
  },
  {
    id: 'proj-q4',
    number: 4,
    roleBadge: '3 · Hitung Inti',
    questionType: 'numeric_input',
    sceneId: 'proj-p4-cargo-drop',
    sceneCaption:
      'Ketik jarak pelepasan sebelum Posko lalu klik "Uji Jawaban" — kamera akan mengikuti pesawat & paket bantuan secara real-time!',
    promptText:
      'Sebuah pesawat kargo terbang mendatar pada ketinggian 80 m dengan kecepatan konstan \\(v_x = 40\\text{ m/s}\\) (\\(g = 10\\text{ m/s}^2\\)). Seberapa jauh sebelum Posko Bantuan (jarak mendatar dalam meter) paket harus dilepas agar mendarat tepat di Posko?',
    numericConfig: {
      correctValue: 160,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Jarak sebelum Posko...',
      inputLabel: 'Jarak mendatar pelepasan sebelum Posko (x)',
      visualRange: { min: 0, max: 320, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 0,
          diagnostic:
            'Paket ikut membawa kecepatan mendatar pesawat 40 m/s, jadi lintasannya melengkung jauh ke depan — bukan jatuh lurus tepat di bawah Posko!',
        },
        {
          match: 'exact',
          value: 320,
          diagnostic:
            '320 m terlalu jauh! Cek lagi faktor \\(\\frac{1}{2}\\) pada rumus jatuh bebas \\(\\Delta y = -\\frac{1}{2}gt^2\\) agar waktu jatuhnya tepat.',
        },
        {
          match: 'exact',
          value: 640,
          diagnostic:
            'Kamu lupa menarik akar kuadrat dari \\(t^2 = 16\\) menjadi \\(t = 4\\text{ s}\\) sebelum dikalikan \\(v_x = 40\\text{ m/s}\\)!',
        },
        {
          match: 'exact',
          value: 4,
          diagnostic:
            '4 detik itu waktu jatuh paketnya (\\(t\\)), bukan jarak mendatarnya! Kalikan 4 s dengan kecepatan mendatar pesawat 40 m/s.',
        },
      ],
      defaultWrongDiagnostic:
        'Paket bantuan meleset dari Posko! Hitung dulu waktu jatuh bebas paket dari ketinggian 80 m (sumbu Y), lalu kalikan dengan kecepatan mendatar pesawat 40 m/s (sumbu X).',
    },
    correctFeedback:
      'Misi bantuan sukses! Dilepas 160 m sebelum Posko, paket melengkung pas mendarat di tenda Posko Bantuan.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: '\\Delta y = -80\\text{ m}, \\; v_{0y} = 0', text: '(paket dilepas dari ketinggian 80 m).' },
        { indexLabel: '2)', latex: 'v_x = 40\\text{ m/s}, \\; g = 10\\text{ m/s}^2', text: '(paket mewarisi kecepatan mendatar pesawat).' },
      ],
      askedItems: [
        { latex: 'x = \\dots?', text: '(jarak mendatar sebelum Posko saat paket dilepas).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menentukan waktu jatuh paket (sumbu Y):',
          explanation: 'Karena pesawat terbang mendatar, gerak vertikal paket adalah jatuh bebas (\\(v_{0y} = 0\\)).',
          alignedLatex:
            '\\Delta y &= v_{0y} t - \\frac{1}{2} g t^2 \\\\ -80 &= 0 - \\frac{1}{2}(10)t^2 \\\\ -80 &= -5t^2 \\\\ t^2 &= \\frac{80}{5} \\\\ t^2 &= 16 \\\\ t &= \\sqrt{16} \\\\ t &= 4\\text{ s}',
        },
        {
          stageTitle: 'Tahap 2 — Menghitung jarak mendatar yang ditempuh paket (sumbu X):',
          explanation: 'Selama 4 detik jatuh, paket tetap melaju mendatar 40 m/s mengikuti pesawat.',
          alignedLatex: 'x &= v_x \\times t \\\\ &= 40 \\times 4 \\\\ &= 160\\text{ m}',
        },
      ],
      answerLabel: 'Paket bantuan harus dilepas sejauh',
      answerLatex: 'x = 160\\text{ m sebelum Posko}',
      catatan:
        'Selama jatuh tanpa hambatan udara, paket selalu berada tepat tegak lurus di bawah pesawat yang melepaskannya.',
    },
  },
  {
    id: 'proj-q5',
    number: 5,
    roleBadge: '4 · Uji Penyamaran',
    questionType: 'numeric_input',
    sceneId: 'proj-p5-free-kick-wall',
    sceneCaption:
      'Bola ditendang 25 m/s pada sudut 37° menuju dinding 8 m di \\(x = 40\\text{ m}\\). Prediksi ketinggian bola tepat di posisi \\(x = 40\\text{ m}\\)!',
    promptText:
      'Sebuah bola sepak ditendang dari tanah dengan kecepatan awal 25 m/s pada sudut 37° (\\(\\cos 37^\\circ = 0{,}8\\), \\(\\sin 37^\\circ = 0{,}6\\), \\(g = 10\\text{ m/s}^2\\)). Tepat pada jarak mendatar 40 m di depannya berdiri dinding penghalang setinggi 8 m. Pada ketinggian berapa meter bola melintas tepat di posisi \\(x = 40\\text{ m}\\)?',
    numericConfig: {
      correctValue: 10,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Ketinggian bola...',
      inputLabel: 'Ketinggian bola saat \\(x = 40\\text{ m}\\) (\\(y\\))',
      visualRange: { min: 0, max: 25, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 30,
          diagnostic:
            '30 m baru hasil \\(v_{0y} \\cdot t\\) (15 × 2) seolah-olah tanpa gravitasi! Jangan lupa kurangi tarikan gravitasi \\(-\\frac{1}{2}gt^2\\).',
        },
        {
          match: 'exact',
          value: 20,
          diagnostic:
            '20 m adalah besar penurunan akibat gravitasi (\\(\\frac{1}{2}gt^2 = 5 \\times 4\\)), kurangkan dari \\(v_{0y} \\cdot t = 30\\text{ m}\\)!',
        },
        {
          match: 'exact',
          value: 2,
          diagnostic:
            '2 detik adalah waktu bola tiba di \\(x = 40\\text{ m}\\) (atau selisih celah aman di atas dinding 8 m) — masukkan \\(t = 2\\text{ s}\\) ke \\(\\Delta y = v_{0y}t - \\frac{1}{2}gt^2\\) untuk ketinggian dari tanah!',
        },
      ],
      defaultWrongDiagnostic:
        'Belum pas di ketinggian lintasan bola! Langkah 1: cari waktu \\(t\\) saat \\(x = 40\\text{ m}\\) lewat \\(v_x = 20\\text{ m/s}\\); Langkah 2: masukkan \\(t\\) ke \\(\\Delta y = v_{0y}t - \\frac{1}{2}gt^2\\).',
    },
    correctFeedback:
      'Cakep! Bola melintas di ketinggian 10 m tepat di \\(x = 40\\text{ m}\\) — lolos aman 2 m di atas puncak dinding 8 m.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_0 = 25\\text{ m/s}, \\; \\theta = 37^\\circ', text: '(\\(\\cos 37^\\circ = 0{,}8\\); \\(\\sin 37^\\circ = 0{,}6\\)).' },
        { indexLabel: '2)', latex: 'x = 40\\text{ m}, \\; g = 10\\text{ m/s}^2', text: '(posisi dinding penghalang setinggi 8 m).' },
      ],
      askedItems: [
        { latex: '\\Delta y = \\dots?', text: '(ketinggian bola dari tanah saat \\(x = 40\\text{ m}\\)).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menguraikan kecepatan awal ke sumbu X dan Y:',
          explanation: 'Hitung \\(v_x\\) dan \\(v_{0y}\\) menggunakan \\(\\cos 37^\\circ = 0{,}8\\) dan \\(\\sin 37^\\circ = 0{,}6\\).',
          alignedLatex:
            'v_x &= v_0 \\cos 37^\\circ \\\\ &= 25 \\times 0{,}8 \\\\ &= 20\\text{ m/s} \\\\[4pt] v_{0y} &= v_0 \\sin 37^\\circ \\\\ &= 25 \\times 0{,}6 \\\\ &= 15\\text{ m/s}',
        },
        {
          stageTitle: 'Tahap 2 — Menentukan waktu saat bola mencapai \\(x = 40\\text{ m}\\) (sumbu X):',
          explanation: 'Karena sumbu X adalah GLB, waktu tempuh ke \\(x = 40\\text{ m}\\) langsung didapat dari \\(x\\) dibagi \\(v_x\\).',
          alignedLatex: 't &= \\frac{x}{v_x} \\\\ &= \\frac{40}{20} \\\\ &= 2\\text{ s}',
        },
        {
          stageTitle: 'Tahap 3 — Menghitung ketinggian bola pada \\(t = 2\\text{ s}\\) (sumbu Y):',
          explanation: 'Substitusikan \\(v_{0y} = 15\\text{ m/s}\\), \\(t = 2\\text{ s}\\), dan \\(g = 10\\text{ m/s}^2\\) ke rumus perpindahan vertikal.',
          alignedLatex:
            '\\Delta y &= v_{0y} t - \\frac{1}{2} g t^2 \\\\ &= 15(2) - \\frac{1}{2}(10)(2^2) \\\\ &= 30 - 20 \\\\ &= 10\\text{ m}',
          closingNote:
            'Karena dinding tingginya 8 m, bola lolos aman 2 m di atas puncak dinding.',
        },
      ],
      answerLabel: 'Ketinggian bola tepat di posisi \\(x = 40\\text{ m}\\) adalah',
      answerLatex: '\\Delta y = 10\\text{ m (lolos } 2\\text{ m di atas penghalang } 8\\text{ m)}',
      catatan:
        'Waktu \\(t\\) adalah jembatan universal yang menghubungkan posisi mendatar (sumbu X) dengan ketinggian (sumbu Y).',
    },
  },
  {
    id: 'proj-q6',
    number: 6,
    roleBadge: '5 · Boss Lintas Bab',
    questionType: 'numeric_input',
    sceneId: 'proj-p6-cliff-cannon',
    sceneCaption:
      'Boss Wilayah 1 (Kinematika): Tancapkan pelampung targetmu di permukaan laut, lalu tembakkan peluru suar dari tebing 60 m!',
    promptText:
      'Sebuah peluncur di tepi tebing setinggi 60 m menembakkan peluru suar miring ke atas dengan kecepatan awal 25 m/s pada sudut 53° (\\(\\cos 53^\\circ = 0{,}6\\), \\(\\sin 53^\\circ = 0{,}8\\), \\(g = 10\\text{ m/s}^2\\)). Berapa meter jarak mendatar dari kaki tebing tempat peluru jatuh menyentuh permukaan air laut?',
    numericConfig: {
      correctValue: 90,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Jarak dari kaki tebing...',
      inputLabel: 'Jarak mendatar jatuh di laut (x)',
      visualRange: { min: 0, max: 140, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 60,
          diagnostic:
            '60 m baru jarak saat peluru kembali sejajar bibir tebing (\\(t = 4\\text{ s}\\)) — peluru masih terus meluncur turun 60 m lagi sampai menyentuh air laut!',
        },
        {
          match: 'exact',
          value: 6,
          diagnostic:
            '6 detik itu total waktu terbangnya (\\(t\\)), bukan jarak mendatarnya! Kalikan 6 s dengan \\(v_x = 15\\text{ m/s}\\) untuk mendapatkan jarak dari kaki tebing.',
        },
        {
          match: 'exact',
          value: 30,
          diagnostic:
            '30 m baru posisi mendatar saat peluru mencapai titik puncak langit (\\(t = 2\\text{ s}\\))! Peluru masih melayang 4 detik lagi hingga menyebur ke laut.',
        },
      ],
      defaultWrongDiagnostic:
        'Peluru meleset dari pelampungmu! Pakai \\(\\Delta y = -60\\text{ m}\\) pada sumbu Y untuk mencari total waktu terbang \\(t\\), lalu kalikan dengan \\(v_x = 15\\text{ m/s}\\).',
    },
    correctFeedback:
      'Boss Wilayah 1 (Kinematika) resmi tuntas! Peluru suar menyebur persis mengenai pelampung di \\(x = 90\\text{ m}\\) (\\(t = 6\\text{ s}\\)).',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_0 = 25\\text{ m/s}, \\; \\theta = 53^\\circ', text: '(\\(\\cos 53^\\circ = 0{,}6\\); \\(\\sin 53^\\circ = 0{,}8\\)).' },
        { indexLabel: '2)', latex: '\\Delta y = y_{\\text{laut}} - y_{\\text{tebing}} = 0 - 60 = -60\\text{ m}', text: '(perpindahan bersih vertikal).' },
        { indexLabel: '3)', latex: 'g = 10\\text{ m/s}^2', text: '(percepatan gravitasi ke bawah).' },
      ],
      askedItems: [
        { latex: 'x = \\dots?', text: '(jarak mendatar dari kaki tebing saat peluru menyentuh laut).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menguraikan kecepatan awal peluru suar:',
          explanation: 'Uraikan \\(v_0 = 25\\text{ m/s}\\) pada sudut 53° menjadi komponen mendatar dan vertikal.',
          alignedLatex:
            'v_x &= v_0 \\cos 53^\\circ \\\\ &= 25 \\times 0{,}6 \\\\ &= 15\\text{ m/s} \\\\[4pt] v_{0y} &= v_0 \\sin 53^\\circ \\\\ &= 25 \\times 0{,}8 \\\\ &= 20\\text{ m/s}',
        },
        {
          stageTitle: 'Tahap 2 — Menentukan total waktu terbang di sumbu Y (\\(\\Delta y = -60\\text{ m}\\)):',
          explanation:
            'Karena peluru berakhir 60 m di bawah titik tembak, langsung gunakan \\(\\Delta y = -60\\text{ m}\\) dalam satu persamaan.',
          alignedLatex:
            '\\Delta y &= v_{0y} t - \\frac{1}{2} g t^2 \\\\ -60 &= 20t - \\frac{1}{2}(10)t^2 \\\\ -60 &= 20t - 5t^2 \\\\ 5t^2 - 20t - 60 &= 0 \\\\ t^2 - 4t - 12 &= 0 \\\\ (t - 6)(t + 2) &= 0 \\\\ t &= 6\\text{ s} \\quad (t > 0)',
        },
        {
          stageTitle: 'Tahap 3 — Menghitung jarak mendatar dari kaki tebing (sumbu X):',
          explanation: 'Selama 6 detik melayang, peluru bergerak mendatar konstan dengan \\(v_x = 15\\text{ m/s}\\).',
          alignedLatex: 'x &= v_x \\times t \\\\ &= 15 \\times 6 \\\\ &= 90\\text{ m}',
        },
      ],
      answerLabel: 'Peluru jatuh menyentuh permukaan laut pada jarak',
      answerLatex: 'x = 90\\text{ m dari kaki tebing}',
      catatan:
        'Menggabungkan \\(\\Delta y\\) negatif (Gerak Vertikal) dengan \\(x = v_x \\cdot t\\) (GLB) menaklukkan soal parabola bertingkat tanpa rumus hafalan.',
    },
  },
]

export const PROJECTILE_PRACTICE_EXERCISE: PracticeExercise = {
  id: 'prac-phy-07-projectile',
  lessonId: 'phy-07-projectile',
  title: 'Latihan Bab · Gerak 2 Dimensi (Parabola)',
  subject: 'Fisika SMA',
  chapterLabel: 'Wilayah 1 · Modul 7 (Gerak Parabola)',
  category: 'Latihan Bab',
  questionCount: PROJECTILE_PRACTICE_QUESTIONS.length,
  durationMinutes: 15,
  status: 'Tersedia',
  sampleQuestion: PROJECTILE_PRACTICE_QUESTIONS[0].promptText,
  questions: PROJECTILE_PRACTICE_QUESTIONS,
}
