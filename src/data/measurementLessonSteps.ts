import type { LessonStep } from '../types/lesson'

export const MEASUREMENT_LESSON_TITLE = 'Cara Alam Diukur & Dibandingkan'

export const measurementLessonSteps: LessonStep[] = [
  {
    id: 'meas-01-handspan-hook',
    stage: 'hook',
    prompt:
      'Bayangin kamu mau pesan papan kayu buat nutup celah meja. Kamu ukur pakai tanganmu pas 5 jengkal, lalu telepon tukang kayu dewasa: "Bang, potongin 5 jengkal ya." Pas kayunya datang, kira-kira gimana nasibnya?',
    audioUrl: '/audio/phy-02-measurement/01-hook.mp3',
    widget: {
      name: 'HandspanWoodHook',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat! Jengkal tiap orang ukurannya beda-beda. Makanya manusia sedunia akhirnya sepakat bikin ukuran standar yang sama persis, kayak meter, detik, dan kilogram, biar nggak ada drama salah potong.',
        audioUrl: '/audio/phy-02-measurement/01-correct.mp3',
      },
      incorrect: {
        short: {
          text: 'Coba bandingin ukuran telapak tangan mereka berdua. Tangan tukang kayunya jauh lebih lebar, jadi 5 jengkal versi dia bakal jauh lebih panjang daripada 5 jengkal punyamu.',
          audioUrl: '/audio/phy-02-measurement/01-wrong-short.mp3',
        },
        fit: {
          text: 'Sekilas angkanya sama-sama 5, tapi alat ukurnya beda ukuran! Karena jengkal orang dewasa lebih lebar, 5 jengkal versi tukang kayu bakal jauh lebih panjang dari celah mejamu.',
          audioUrl: '/audio/phy-02-measurement/01-wrong-fit.mp3',
        },
      },
    },
    conceptTags: ['satuan-baku', 'pengukuran'],
    prerequisites: ['phy-01-intro'],
  },
  {
    id: 'meas-02-pipe-units',
    stage: 'sandbox',
    prompt:
      'Angka 120 kelihatan jauh lebih gede dari 1,5, kan? Tapi tunggu dulu: Pipa A panjangnya 1,5 meter, sedangkan Pipa B 120 sentimeter. Coba tebak mana yang lebih panjang, lalu samakan satuannya!',
    audioUrl: '/audio/phy-02-measurement/02-sandbox.mp3',
    widget: {
      name: 'PipeUnitCompareSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Kelihatan jelas kan! Begitu 1,5 meter diubah jadi 150 cm, Pipa A ternyata 30 cm lebih panjang dari Pipa B. Ingat prinsip ini: angka tanpa satuan itu buta, selalu samakan bahasa satuannya sebelum membandingkan.',
        audioUrl: '/audio/phy-02-measurement/02-correct.mp3',
      },
      incorrect: {
        B: {
          text: 'Wajar banget ketipu angka 120 yang kelihatan lebih besar! Coba klik tombol "Ubah ke Satuan Sama (cm)" di papan buat lihat ukuran aslinya setelah 1,5 meter dipecah jadi sentimeter.',
          audioUrl: '/audio/phy-02-measurement/02-wrong-b.mp3',
        },
      },
    },
    conceptTags: ['konversi-satuan', 'satuan-baku'],
    prerequisites: ['meas-01-handspan-hook'],
  },
  {
    id: 'meas-03-bike-rate',
    stage: 'sandbox',
    prompt:
      'Sepeda A menempuh jarak lebih jauh (30 meter), tapi waktunya juga lebih lama (6 detik). Gimana cara tahu mana yang beneran lebih ngebut? Coba potong lintasan mereka supaya kita lihat jarak dalam 1 detik saja.',
    audioUrl: '/audio/phy-02-measurement/03-sandbox.mp3',
    widget: {
      name: 'BikeRateCompareSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Mantap! Dalam 1 detik yang sama, Sepeda B melesat 10 meter sedangkan Sepeda A cuma 5 meter. Dengan membagi jarak terhadap waktu, kita baru saja merakit ukuran baru yang adil bernama kelajuan (meter per detik).',
        audioUrl: '/audio/phy-02-measurement/03-correct.mp3',
      },
      incorrect: {
        A: {
          text: 'Sepeda A memang jalan lebih jauh (30 m), tapi dia butuh 6 detik! Coba klik "Potong Rata per 1 Detik" lalu bandingkan panjang lintasan mereka dalam 1 detik saja.',
          audioUrl: '/audio/phy-02-measurement/03-wrong-a.mp3',
        },
      },
    },
    fallbackStepId: 'meas-03-fallback-snack',
    fallbackLabel: 'Belum kebayang cara membaginya',
    conceptTags: ['besaran-turunan', 'perbandingan-adil'],
    prerequisites: ['meas-02-pipe-units'],
  },
  {
    id: 'meas-03-fallback-snack',
    stage: 'sandbox',
    prompt:
      'Sama persis kayak milih jajan paling murah di warung! Jangan lihat harga totalnya, cek harga per 1 bungkusnya. Di fisika, kecepatan itu ya jatah jarak per 1 detik.',
    audioUrl: '/audio/phy-02-measurement/03-fallback.mp3',
    widget: {
      name: 'SnackPriceFallback',
      config: {},
    },
    conceptTags: ['perbandingan-adil', 'besaran-turunan'],
    prerequisites: ['meas-02-pipe-units'],
  },
  {
    id: 'meas-04-broken-ruler',
    stage: 'spot_flaw',
    prompt:
      'Eh, penggarisnya patah di ujung nol, jadi baloknya ditaruh mulai dari angka 2. Ada dua orang yang mencatat panjang balok ini, tapi salah satunya ketipu mata sendiri. Coba klik kartu yang catatannya keliru!',
    audioUrl: '/audio/phy-02-measurement/04-spot-flaw.mp3',
    widget: {
      name: 'BrokenRulerSpotFlaw',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Jeli banget! Panjang itu jarak antara ujung akhir dan titik awal (6,5 - 2 = 4,5 cm), bukan sekadar angka terakhir yang kebaca mata.',
        audioUrl: '/audio/phy-02-measurement/04-correct.mp3',
      },
      incorrect: {
        left: {
          text: 'Cek lagi pelan-pelan: di kartu kiri, dia sudah mengurangi ujung akhir 6,5 dengan titik awal 2 sehingga dapat 4,5 cm, udah tepat banget! Sekarang lihat kartu kanan.',
          audioUrl: '/audio/phy-02-measurement/04-wrong-left.mp3',
        },
      },
    },
    conceptTags: ['ketelitian-ukur', 'selisih-ukur'],
    prerequisites: ['meas-03-bike-rate'],
  },
  {
    id: 'meas-05-measurement-naming',
    stage: 'naming',
    prompt:
      'Keren! Sekarang kamu udah paham kenapa angka butuh satuan baku, gimana merakit besaran gabungan, dan cara baca alat biar nggak ketipu. Tapi ada satu masalah lagi nih: gimana kalau dua hasil ukuran yang kita punya ternyata punya arah yang beda?',
    audioUrl: '/audio/phy-02-measurement/05-naming.mp3',
    widget: {
      name: 'MeasurementNamingCards',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Satu ujian penyamaran lagi sebelum kita melompat ke rahasia arah di topik berikutnya!',
        audioUrl: '/audio/phy-02-measurement/05-bridge.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['satuan-baku', 'besaran-pokok', 'besaran-turunan'],
    prerequisites: ['meas-04-broken-ruler'],
  },
  {
    id: 'meas-06-fuel-disguise',
    stage: 'disguise',
    prompt:
      'Terakhir, lupakan penggaris sama sepeda tadi. Kamu mau sewa mobil paling irit: Mobil A butuh 4 liter buat 60 km, sedangkan Mobil B cuma butuh 500 mililiter buat 10 km. Tanpa rumus buku paket, mobil mana yang sebenarnya lebih irit?',
    audioUrl: '/audio/phy-02-measurement/06-disguise.mp3',
    widget: {
      name: 'FuelEconomyDisguiseChallenge',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Brilian! Begitu disamakan ke 1 liter, Mobil A menempuh 60 : 4 = 15 km/liter, sedangkan Mobil B (500 ml = 0,5 liter) bisa menempuh 10 x 2 = 20 km/liter. Kamu barusan menggabungkan konversi satuan dan perbandingan adil sekaligus!',
        audioUrl: '/audio/phy-02-measurement/06-correct.mp3',
      },
      incorrect: {
        A: {
          text: 'Jangan langsung tergiur angka 60 km yang kelihatan besar! Coba klik "Samakan ke 1 Liter" buat melihat berapa jauh tiap mobil melaju dengan jatah bensin 1 liter yang sama.',
          audioUrl: '/audio/phy-02-measurement/06-wrong-a.mp3',
        },
      },
    },
    conceptTags: ['konversi-satuan', 'perbandingan-adil', 'transfer-konteks'],
    prerequisites: ['meas-05-measurement-naming'],
  },
]
