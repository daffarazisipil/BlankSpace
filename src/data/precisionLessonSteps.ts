import type { LessonStep } from '../types/lesson'

export const PRECISION_LESSON_TITLE = 'Seberapa Jujur Alat Ukurmu?'

export const precisionLessonSteps: LessonStep[] = [
  {
    id: 'prec-01-ruler-hook',
    stage: 'hook',
    prompt:
      'Ujung paku kecil ini jatuh persis di tengah antara 2,4 cm dan 2,5 cm pada penggaris biasa. Tiga orang mencatat hasilnya seperti di papan. Menurutmu, catatan siapa yang jelas-jelas ngarang?',
    audioUrl: '/audio/phy-02b-precision/01-hook.mp3',
    widget: {
      name: 'HonestRulerHook',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat! Penggaris biasa batas jujurnya cuma sampai 1 mm, jadi 2,4538 cm jelas ngarang. Cara jujurnya 2,45 ± 0,05 cm (Δx = setengah NST untuk ukur sekali; kalau diukur berulang dan goyang, pakai sebaran datanya). Nah, kalau penggaris mentok di setengah milimeter, gimana caranya ngukur sampai sepersepuluh milimeter?',
        audioUrl: '/audio/phy-02b-precision/01-correct.mp3',
      },
      incorrect: {
        raka: {
          text: 'Catatan Raka (2,4 cm) memang agak kasar karena nggak menaksir bagian tengahnya, tapi dia belum mengarang angka. Coba lihat siapa yang menulis angka di belakang koma sampai mustahil dilihat mata!',
        },
        nadia: {
          text: 'Justru Nadia (2,45 cm) yang paling jujur! Karena ujung paku pas di tengah 2,4 dan 2,5, kita boleh menaksir satu angka ekstra di belakang garis terakhir. Cari yang angkanya kelewat nebak!',
        },
      },
    },
    conceptTags: ['ketidakpastian', 'nst', 'kejujuran-alat'],
    prerequisites: ['phy-02-measurement'],
  },
  {
    id: 'prec-02-caliper-sandbox',
    stage: 'sandbox',
    prompt:
      'Karena penggaris mentok di 0,5 mm, kita panggil Jangka Sorong! Selesaikan dulu 3 tantangan cepat buat kenalan sama bagian alatnya lewat aksi, lalu geser skala nonius (0,9 mm) untuk membaca diameter cincin sampai 0,01 cm.',
    audioUrl: '/audio/phy-02b-precision/02-sandbox.mp3',
    widget: {
      name: 'VernierCaliperSandbox',
      config: { targetMm: 23.4 },
    },
    feedback: {
      correct: {
        text: 'Pas banget! Angka 0 nonius sudah lewat 2,3 cm, lalu garis ke-4 nonius sejajar lurus dengan skala utama. Jadi diameter cincinnya 2,3 cm + 0,04 cm = 2,34 cm (dilaporkan 2,34 ± 0,005 cm).',
        audioUrl: '/audio/phy-02b-precision/02-correct.mp3',
      },
      incorrect: {
        wrong230: {
          text: 'Hampir! Angka 0 nonius memang sudah lewat 2,3 cm, tapi lihat lagi garis nonius berwarna kuning yang sejajar lurus dengan skala utama di atasnya.',
        },
        wrong243: {
          text: 'Hati-hati ketukar posisinya! Baca dulu garis skala utama tepat di sebelah kiri angka 0 nonius (2,3 cm), baru tambahkan nomor garis nonius yang berimpit (4 -> 0,04 cm).',
        },
      },
    },
    fallbackStepId: 'prec-02-fallback-runners',
    fallbackLabel: 'Belum kebayang kenapa garis rapat bisa akurat',
    conceptTags: ['jangka-sorong', 'skala-nonius', 'ketelitian-ukur'],
    prerequisites: ['prec-01-ruler-hook'],
  },
  {
    id: 'prec-02-fallback-runners',
    stage: 'sandbox',
    prompt:
      'Bayangkan dua pelari yang panjang langkahnya beda 0,1 mm saja. Setiap rahang digeser 0,1 mm, garis nonius berikutnya langsung menyusul dan berimpit lurus dengan skala utama!',
    audioUrl: '/audio/phy-02b-precision/02-fallback.mp3',
    widget: {
      name: 'VernierRunnersFallback',
      config: {},
    },
    conceptTags: ['jangka-sorong', 'skala-nonius'],
    prerequisites: ['prec-01-ruler-hook'],
  },
  {
    id: 'prec-03-micrometer-sandbox',
    stage: 'sandbox',
    prompt:
      'Sekarang masalah baru muncul: tebal kertas HVS atau kawat 0,08 mm bikin jangka sorong mentok! Kenalan dulu sama Mikrometer Sekrup lewat aksi biar kawat nggak penyok, lalu baca tebal kawatnya dan awas jebakan garis bawah 0,5 mm.',
    audioUrl: '/audio/phy-02b-precision/03-sandbox.mp3',
    widget: {
      name: 'MicrometerScrewSandbox',
      config: { targetMm: 4.78 },
    },
    feedback: {
      correct: {
        text: 'Jeli banget! Garis bawah 4,5 mm kelihatan jelas ditambah 28 skala putar (0,28 mm), jadi tebal kawatnya 4,78 mm. Karena NST mikrometer 0,01 mm, pelaporan jujurnya 4,78 ± 0,005 mm.',
        audioUrl: '/audio/phy-02b-precision/03-correct.mp3',
      },
      incorrect: {
        missedHalf: {
          text: 'Nah, ini jebakan paling sering kejadian! Coba tengok bagian bawah skala utama: garis setengah milimeter setelah angka 4 sudah kelihatan, jadi skala utamanya 4,5 mm bukan 4,0 mm.',
          audioUrl: '/audio/phy-02b-precision/03-wrong-half.mp3',
        },
        wrongUnc: {
          text: 'Angka 4,78 mm sudah pas, tapi cek lagi ketidakpastiannya! NST mikrometer itu 0,01 mm, jadi setengah NST-nya adalah ± 0,005 mm, bukan ± 0,05 mm.',
        },
      },
    },
    conceptTags: ['mikrometer-sekrup', 'ketidakpastian', 'ketelitian-ukur'],
    prerequisites: ['prec-02-caliper-sandbox'],
  },
  {
    id: 'prec-04-sigfig-scientific',
    stage: 'sandbox',
    prompt:
      'Alat makin teliti, tapi muncul masalah baru: panjang kartu diukur pakai jangka sorong (12,34 cm), sedangkan lebarnya cuma pakai penggaris (2,1 cm). Boleh nggak hasil kalkulator mengaku lebih teliti dari alat paling kasar? Cek pembulatannya, lalu mainkan Trik Lompat Koma!',
    audioUrl: '/audio/phy-02b-precision/04-sandbox.mp3',
    widget: {
      name: 'SigFigAndJumpCommaSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Mantap! Hasil hitungan nggak boleh lebih sok teliti dari alat paling kasar (jadi 26 cm²), dan Trik Lompat Koma bikin angka ekstrem langsung rapi: geser kanan pangkat -1 (0,005 jadi 5 × 10⁻³), geser kiri pangkat +1 (4500 jadi 4,5 × 10³), sampai angka depannya di 1 sampai 9.',
        audioUrl: '/audio/phy-02b-precision/04-correct.mp3',
      },
      incorrect: {
        rawCalc: {
          text: 'Kalkulator memang keluarin 25,914 cm², tapi lebar 2,1 cm cuma punya 2 angka penting! Hasil perkalian wajib mengikuti jumlah angka penting paling sedikit biar tetap jujur.',
        },
        tooManySigFig: {
          text: '25,9 masih punya 3 angka penting, padahal lebar 2,1 cm cuma punya 2 angka penting. Bulatkan satu langkah lagi sampai tinggal 2 angka penting saja!',
        },
      },
    },
    fallbackStepId: 'prec-04-fallback-truck',
    fallbackLabel: 'Belum kebayang kenapa digit kalkulator harus dibuang',
    conceptTags: ['angka-penting', 'notasi-ilmiah', 'lompat-koma'],
    prerequisites: ['prec-03-micrometer-sandbox'],
  },
  {
    id: 'prec-04-fallback-truck',
    stage: 'sandbox',
    prompt:
      'Bayangkan truk ditimbang di jembatan timbang yang skalanya per 100 kg, lalu kamu lempar sebutir kelereng 5 gram ke baknya. Masa iya totalnya jadi 2000,005 kg?',
    audioUrl: '/audio/phy-02b-precision/04-fallback.mp3',
    widget: {
      name: 'TruckMarbleFallback',
      config: {},
    },
    conceptTags: ['angka-penting', 'kejujuran-alat'],
    prerequisites: ['prec-03-micrometer-sandbox'],
  },
  {
    id: 'prec-05-dimension-detector',
    stage: 'sandbox',
    prompt:
      'Masalah berikutnya di meja ujian: gimana cara tahu rumus fisika masuk akal atau ngawur saat kamu lupa hafalannya? Pakai tiga label warna massa [M], panjang [L], dan waktu [T] di papan ini untuk membongkar rumus yang mustahil!',
    audioUrl: '/audio/phy-02b-precision/05-sandbox.mp3',
    widget: {
      name: 'DimensionDetectorSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Keren! Selama dimensi sisi kiri dan sisi kanan cocok persis setelah dicoret, rumus itu sah secara fisika. Kalau dimensinya beda kayak [L] dibanding [L]/[T]², rumus itu langsung ketahuan salah tanpa perlu hafal.',
        audioUrl: '/audio/phy-02b-precision/05-correct.mp3',
      },
      incorrect: {
        wrongDist: {
          text: 'Lihat hasil coretannya: v/t menghasilkan [L]/[T]², bukan panjang [L]! Artinya s = v/t mustahil secara fisika. Sekarang uji rumus satunya dan lanjut ke uji gaya.',
          audioUrl: '/audio/phy-02b-precision/05-wrong-dist.mp3',
        },
        wrongForce: {
          text: 'Cek pangkat [T]-nya! m·v dimensinya [M][L][T]⁻¹, padahal gaya butuh [M][L][T]⁻². Coba klik F = m·a untuk melihat dimensi kiri dan kanan yang benar-benar seimbang.',
        },
      },
    },
    conceptTags: ['analisis-dimensi', 'besaran-pokok'],
    prerequisites: ['prec-04-sigfig-scientific'],
  },
  {
    id: 'prec-06-lab-report-spot-flaw',
    stage: 'spot_flaw',
    prompt:
      'Dua tim mengukur pelat logam tipis pakai mikrometer yang sama persis lalu menghitung luasnya. Salah satu laporan ini punya dua kesalahan fatal sekaligus. Coba klik kartu laporan yang janggal!',
    audioUrl: '/audio/phy-02b-precision/06-spot-flaw.mp3',
    widget: {
      name: 'LabReportSpotFlaw',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Jeli banget! Kartu kanan melewatkan garis bawah 0,5 mm di mikrometer (tulis 3,14 padahal 3,64 mm) sekaligus menyalin mentah 6 digit kalkulator (8,94600 cm²) yang jauh lebih sok teliti dari alat ukurnya.',
        audioUrl: '/audio/phy-02b-precision/06-correct.mp3',
      },
      incorrect: {
        left: {
          text: 'Cek pelan-pelan kartu kiri: garis bawah 3,5 mm sudah ikut dihitung jadi 3,64 ± 0,005 mm, dan luasnya juga sudah dibulatkan jujur ke 2 angka penting (8,9 cm²). Sekarang cek kartu kanan!',
          audioUrl: '/audio/phy-02b-precision/06-wrong-left.mp3',
        },
      },
    },
    conceptTags: ['mikrometer-sekrup', 'angka-penting', 'ketidakpastian'],
    prerequisites: ['prec-05-dimension-detector'],
  },
  {
    id: 'prec-07a-workshop-disguise',
    stage: 'disguise',
    prompt:
      'Sekarang masuk bengkel mesin presisi. Kamu diminta mengecek tebal ring baja yang toleransinya sampai 0,01 mm. Pilih dulu alat yang paling cocok, lalu pilih laporan pengukuran yang paling jujur!',
    audioUrl: '/audio/phy-02b-precision/07a-disguise.mp3',
    widget: {
      name: 'WorkshopQcDisguise',
      config: { targetMm: 2.86 },
    },
    feedback: {
      correct: {
        text: 'Tepat sasaran! Cuma mikrometer sekrup yang sanggup membaca ketelitian 0,01 mm, dan hasil bacanya 2,5 mm + 0,36 mm = 2,86 ± 0,005 mm. Ring baja ini lulus inspeksi bengkel dengan catatan jujur!',
        audioUrl: '/audio/phy-02b-precision/07a-correct.mp3',
      },
      incorrect: {
        wrongTool: {
          text: 'Alat itu masih terlalu kasar buat toleransi 0,01 mm! Ingat penggaris cuma 1 mm dan jangka sorong 0,1 mm. Pilih alat yang pakai ulir 50 skala per 0,5 mm.',
        },
        missedHalf: {
          text: 'Hati-hati jebakan klasik bengkel! Lihat lagi di bawah angka 2: garis 0,5 mm-nya sudah nongol jelas, jadi tambahkan 2,5 mm dengan 0,36 mm.',
        },
        wrongFormat: {
          text: 'Waduh, 2,8600 terlalu banyak angka tambahan yang nggak bisa dibaca mikrometer, dan ± 0,05 mm itu ketidakpastian penggaris. Pilih laporan yang pas dengan setengah NST mikrometer!',
        },
      },
    },
    conceptTags: ['mikrometer-sekrup', 'ketidakpastian', 'transfer-konteks'],
    prerequisites: ['prec-06-lab-report-spot-flaw'],
  },
  {
    id: 'prec-07b-pendulum-callback',
    stage: 'disguise',
    prompt:
      'Ujian terakhir! Ingat eksperimen bandul di materi paling pertama? Waktu satu ayunan T bergantung pada panjang tali L (dimensi [L]) dan gravitasi g (dimensi [L][T]⁻²). Tanpa menghafal rumus, mana satu-satunya rumus yang sah secara dimensi?',
    audioUrl: '/audio/phy-02b-precision/07b-disguise.mp3',
    widget: {
      name: 'PendulumDimensionDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Brilian! Di dalam √(L/g), dimensi [L] atas dan bawah saling coret, menyisakan √([T]²) yang sama persis dengan waktu [T]. Kamu baru saja membuktikan rumus fisika kelas atas cuma bermodal logika dimensi!',
        audioUrl: '/audio/phy-02b-precision/07b-correct.mp3',
      },
      incorrect: {
        inverted: {
          text: 'Coba lihat coretan kapurnya! Di dalam √(g/L), yang tersisa malah √(1/[T]²) alias 1/[T], kebalikan dari waktu. Coba uji rumus satunya biar dimensi kiri dan kanannya pas!',
          audioUrl: '/audio/phy-02b-precision/07b-wrong-inv.mp3',
        },
      },
    },
    conceptTags: ['analisis-dimensi', 'transfer-konteks', 'callback-bandul'],
    prerequisites: ['prec-07a-workshop-disguise'],
  },
]
