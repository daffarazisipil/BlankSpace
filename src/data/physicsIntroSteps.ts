import type { LessonStep } from '../types/lesson'

export const PHYSICS_INTRO_TITLE = 'Apa sih itu Fisika?'

export const physicsIntroSteps: LessonStep[] = [
  {
    id: 'intro-01-table-ball',
    stage: 'hook',
    prompt:
      'Sebelum ngomongin buku pelajaran yang bikin ngantuk, tes instingmu dulu deh. Bola ini lagi ngebut di atas meja, lalu lewat ujungnya. Menurutmu lintasannya bakal jadi yang mana?',
    audioUrl: '/audio/phy-01-intro/01-hook.mp3',
    widget: {
      name: 'TableBallTrajectoryHook',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Nah! Tanpa satu pun rumus, otakmu barusan udah nebak masa depan dengan benar. Bola nggak mungkin diam di udara kayak kartun, dia tetap maju sambil ditarik turun.',
        audioUrl: '/audio/phy-01-intro/01-correct.mp3',
      },
      incorrect: {
        A: {
          text: 'Haha, ini logika kartun banget nih! Di dunia nyata, tarikan bumi nggak nunggu dulu. Begitu meja habis, bola langsung mulai turun sambil tetap kebawa laju majunya.',
          audioUrl: '/audio/phy-01-intro/01-wrong-a.mp3',
        },
        B: {
          text: 'Kalau bolanya cuma diam di pinggir baru jatuh lurus. Tapi ini lagi ngebut ke kanan, jadi dorongan majunya masih kebawa pas jatuh.',
          audioUrl: '/audio/phy-01-intro/01-wrong-b.mp3',
        },
      },
    },
    conceptTags: ['prediksi-pola', 'gerak-alami'],
    prerequisites: [],
  },
  {
    id: 'intro-02-galileo-vacuum',
    stage: 'sandbox',
    prompt:
      'Banyak orang kira benda berat selalu jatuh lebih dulu. Coba jatuhkan bola besi dan bulu ini saat tabung penuh udara, lalu sedot udaranya sampai kosong dan jatuhkan lagi. Lihat keanehannya!',
    audioUrl: '/audio/phy-01-intro/02-sandbox.mp3',
    widget: {
      name: 'GalileoVacuumSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Kaget nggak? Tanpa udara yang menghalangi, bola besi dan bulu burung mendarat persis di detik yang sama! Ternyata yang bikin bulu lambat bukan karena dia ringan, tapi karena hambatan udara.',
        audioUrl: '/audio/phy-01-intro/02-correct.mp3',
      },
      incorrect: {},
    },
    fallbackStepId: 'intro-02-fallback-paper',
    fallbackLabel: 'Belum kebayang kenapa bisa barengan',
    conceptTags: ['sebab-akibat', 'hambatan-udara'],
    prerequisites: ['intro-01-table-ball'],
  },
  {
    id: 'intro-02-fallback-paper',
    stage: 'sandbox',
    prompt:
      'Berat kedua kertas ini sama persis! Yang bikin lembaran lambat bukan karena dia ringan, tapi karena dia nabrak banyak udara. Begitu udaranya dibuang, tarikan bumi ternyata adil ke semua benda.',
    audioUrl: '/audio/phy-01-intro/02-fallback.mp3',
    widget: {
      name: 'CrumpledPaperFallback',
      config: {},
    },
    conceptTags: ['hambatan-udara', 'sebab-akibat'],
    prerequisites: ['intro-01-table-ball'],
  },
  {
    id: 'intro-03-why-measure',
    stage: 'sandbox',
    prompt:
      'Alam ternyata punya aturan yang konsisten. Masalahnya, kata "kenceng" buat tiap orang beda-beda. Coba pasang dua alat di bawah ini supaya perdebatan mereka langsung selesai.',
    audioUrl: '/audio/phy-01-intro/03-sandbox.mp3',
    widget: {
      name: 'MeasureCarSandbox',
      config: { distanceMeters: 20, durationSeconds: 2 },
    },
    feedback: {
      correct: {
        text: 'Langsung beres debatnya! Begitu ada penggaris jarak dan stopwatch, opini "kenceng" atau "biasa aja" berubah jadi fakta angka yang semua orang sepakat: 20 meter dalam 2 detik.',
        audioUrl: '/audio/phy-01-intro/03-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['pengukuran', 'objektivitas'],
    prerequisites: ['intro-02-galileo-vacuum'],
  },
  {
    id: 'intro-04-pendulum-flaw',
    stage: 'spot_flaw',
    prompt:
      'Eh, tunggu dulu. Seseorang mau ngebuktiin apakah panjang tali memengaruhi ayunan bandul. Ada dua rancangan percobaan di papan ini, tapi salah satunya nggak adil dan bakal nipu hasilnya. Klik kartu yang janggal!',
    audioUrl: '/audio/phy-01-intro/04-spot-flaw.mp3',
    widget: {
      name: 'PendulumFairTestSpotFlaw',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Jeli! Kalau panjang tali, ukuran bola, dan sudutnya diubah barengan, kita nggak bakal tahu mana penyebab aslinya. Di fisika, ubah satu hal saja biar adil.',
        audioUrl: '/audio/phy-01-intro/04-correct.mp3',
      },
      incorrect: {
        left: {
          text: 'Coba cek lagi pelan-pelan. Di kartu kiri, ukuran bola dan sudut lepasnya sama persis, cuma panjang talinya yang dibedakan, udah adil banget tuh. Sekarang lihat kartu kanan.',
          audioUrl: '/audio/phy-01-intro/04-wrong-left.mp3',
        },
      },
    },
    conceptTags: ['eksperimen-adil', 'sebab-akibat'],
    prerequisites: ['intro-03-why-measure'],
  },
  {
    id: 'intro-05-what-is-physics',
    stage: 'naming',
    prompt:
      'Jadi kalau ada yang nanya "Apa sih itu Fisika?", jawabannya bukan hafalan rumus! Fisika itu seni membaca aturan tersembunyi alam supaya kita bisa menebak apa yang bakal terjadi. Langkah pertama buat membacanya secara akurat adalah belajar cara mengukur dan membandingkan.',
    audioUrl: '/audio/phy-01-intro/05-naming.mp3',
    widget: {
      name: 'PhysicsNamingCards',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Sekarang kamu udah punya kacamata fisikawan. Siap uji insting itu di skenario baru tanpa bola dan bandul?',
        audioUrl: '/audio/phy-01-intro/05-bridge.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['hakikat-fisika', 'pengukuran'],
    prerequisites: ['intro-04-pendulum-flaw'],
  },
  {
    id: 'intro-06-coffee-disguise',
    stage: 'disguise',
    prompt:
      'Terakhir, lupakan bola dan bandul tadi. Kamu lagi debat sama teman: meniup kopi panas beneran bikin lebih cepat dingin nggak sih? Tanpa satu pun rumus, cara pembuktian mana yang paling valid ala fisikawan?',
    audioUrl: '/audio/phy-01-intro/06-disguise.mp3',
    widget: {
      name: 'HotCoffeeDisguiseChallenge',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat banget! Kamu menjaga semua hal lain tetap sama (cangkir, isi, suhu awal), cuma mengubah satu hal (ditiup vs didiamkan), lalu mengukurnya pakai angka. Selamat, cara berpikirmu udah resmi kayak fisikawan!',
        audioUrl: '/audio/phy-01-intro/06-correct.mp3',
      },
      incorrect: {
        A: {
          text: 'Hati-hati, ini jebakan eksperimen nggak adil kayak bandul tadi! Kalau ukuran cangkirnya beda, kita nggak tahu kopi cepat dingin karena ditiup atau karena ukuran cangkirnya.',
          audioUrl: '/audio/phy-01-intro/06-wrong-a.mp3',
        },
        C: {
          text: 'Wah, lidah itu mirip debat "kenceng banget" vs "biasa aja" tadi, tiap orang bisa beda rasa, plus nggak ada cangkir pembandingnya. Coba cari cara yang adil dan terukur!',
          audioUrl: '/audio/phy-01-intro/06-wrong-c.mp3',
        },
      },
    },
    conceptTags: ['eksperimen-adil', 'pengukuran', 'transfer-konteks'],
    prerequisites: ['intro-05-what-is-physics'],
  },
]
