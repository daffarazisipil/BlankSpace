import type { LessonStep } from '../types/lesson'

export const VECTOR_LESSON_TITLE = 'Kenapa 4 + 3 Tidak Selalu 7?'

export const vectorLessonSteps: LessonStep[] = [
  {
    id: 'vec-01-river-hook',
    stage: 'hook',
    prompt:
      'Oke, lupakan dulu rumus yang bikin pusing. Kamu lagi dayung perahu, pengin lurus nyebrang ke dermaga di depan, tapi arus sungainya deras banget ke kanan. Kalau moncong perahumu lurus aja, kira-kira bakal mendarat di mana?',
    audioUrl: '/audio/phy-03-vector/01-hook.mp3',
    widget: {
      name: 'RiverBoatChoice',
      config: {
        currentDirection: 'right',
        options: [
          { id: 'left', label: 'Kiri Dermaga' },
          { id: 'center', label: 'Tepat Dermaga' },
          { id: 'right', label: 'Kanan Dermaga' },
        ],
        correctOptionId: 'right',
      },
    },
    feedback: {
      correct: {
        text: 'Nah, kebayang kan! Kamu dorong lurus ke atas, tapi airnya ikut dorong ke kanan, jadinya melenceng miring. Di alam nyata, kita nggak bisa cuma peduli seberapa kuat dorongannya, tapi juga ke mana arahnya.',
        audioUrl: '/audio/phy-03-vector/01-correct.mp3',
      },
      incorrect: {
        center: {
          text: 'Masuk akal sih karena kamu dayung lurus. Tapi coba lihat deh: selama kamu mendayung, air di bawah perahumu ikut jalan ke kanan, persis kayak jalan lurus di atas eskalator samping. Pasti ikut keseret miring, kan?',
          audioUrl: '/audio/phy-03-vector/01-wrong-center.mp3',
        },
        left: {
          text: 'Eh, tunggu dulu, coba lihat arah aliran airnya. Arusnya kan mendorong ke kanan, bukan ke kiri. Coba klik sekali lagi ke arah mana perahumu bakal keseret.',
          audioUrl: '/audio/phy-03-vector/01-wrong-left.mp3',
        },
      },
    },
    conceptTags: ['arah'],
    prerequisites: ['phy-02-measurement'],
  },
  {
    id: 'vec-02-scale-drag',
    stage: 'sandbox',
    prompt:
      'Biar gampang dilihat mata, dorongan atau kecepatan tadi kita gambar pakai anak panah. Kalau kecepatan 10 ke kanan panjangnya 2 kotak, coba seret ujung panah di bawah supaya jadi 20 ke kiri.',
    audioUrl: '/audio/phy-03-vector/02-sandbox.mp3',
    widget: {
      name: 'VectorScaleDragSandbox',
      config: {
        refUnits: 2,
        refValue: 10,
        targetUnits: -4,
        targetValue: 20,
      },
    },
    feedback: {
      correct: {
        text: 'Pas banget! Panjang panah nunjukin seberapa besar nilainya, sementara ujung lancipnya nunjukin ke mana arahnya. Kalau arahnya dibalik ke kiri, di matematika nanti kita cukup kasih tanda minus.',
        audioUrl: '/audio/phy-03-vector/02-correct.mp3',
      },
      incorrect: {
        wrongDirection: {
          text: 'Panjangnya udah cakep nih, pas dua kali lipat! Cuma arahnya masih ke kanan, coba balik seret ke sebelah kiri.',
          audioUrl: '/audio/phy-03-vector/02-wrong-dir.mp3',
        },
        wrongLength: {
          text: 'Arahnya udah bener ke kiri, tapi panjangnya belum konsisten. Kalau 10 itu 2 kotak, berarti 20 harus sepanjang berapa kotak?',
          audioUrl: '/audio/phy-03-vector/02-wrong-len.mp3',
        },
        wrongBoth: {
          text: 'Coba seret ujung panah ke sebelah kiri dulu, lalu hitung panjangnya. Ingat patokan di atas: tiap 10 nilainya 2 kotak.',
          audioUrl: '/audio/phy-03-vector/02-wrong-both.mp3',
        },
      },
    },
    conceptTags: ['skala-panah', 'arah'],
    prerequisites: ['vec-01-river-hook'],
  },
  {
    id: 'vec-03-angle-sandbox',
    stage: 'sandbox',
    prompt:
      'Sekarang kita rusak aturan SD dulu. Ada peti didorong dua orang: satu tenaganya 4 ke kanan, satu lagi 3. Coba putar arah orang kedua sampai kamu nemu gimana 4 dan 3 bisa menghasilkan 7, 1, dan 5.',
    audioUrl: '/audio/phy-03-vector/03-sandbox.mp3',
    widget: {
      name: 'VectorAngleSandbox',
      config: {
        magA: 4,
        magB: 3,
        initialAngleB: 45,
        snapAngles: [0, 90, 180, 270],
        missions: [
          { id: 'm-max', targetResultant: 7, label: 'Hasil = 7' },
          { id: 'm-min', targetResultant: 1, label: 'Hasil = 1' },
          { id: 'm-right', targetResultant: 5, label: 'Hasil = 5' },
        ],
      },
    },
    feedback: {
      correct: {
        text: 'Keren! Kelihatan ya polanya: kalau searah mereka saling bantu penuh (4 + 3 = 7), kalau berlawanan saling menghabisi (4 - 3 = 1). Pas tegak lurus, arahnya miring membentuk segitiga siku-siku, makanya panjangnya jadi 5.',
        audioUrl: '/audio/phy-03-vector/03-correct.mp3',
      },
      incorrect: {},
    },
    fallbackStepId: 'vec-03-fallback-walking',
    fallbackLabel: 'Belum kebayang, mundur selangkah',
    conceptTags: ['resultan', 'pythagoras-visual'],
    prerequisites: ['vec-02-scale-drag'],
  },
  {
    id: 'vec-03-fallback-walking',
    stage: 'sandbox',
    prompt:
      'Oke, lupakan peti dulu. Bayangin kamu jalan kaki 4 langkah ke kanan, lalu belok 3 langkah ke atas. Total capek kakimu memang 7 langkah, tapi tali lurus dari titik berangkat ke posisimu sekarang cuma 5 langkah miring.',
    audioUrl: '/audio/phy-03-vector/03-fallback.mp3',
    widget: {
      name: 'WalkingGridAnalogy',
      config: { stepsRight: 4, stepsUp: 3, showDirectRope: true },
    },
    conceptTags: ['resultan', 'skalar-vs-vektor'],
    prerequisites: ['vec-02-scale-drag'],
  },
  {
    id: 'vec-04-method-spot-flaw',
    stage: 'spot_flaw',
    prompt:
      'Eh, tunggu dulu. Buat gambar gabungan dua panah, mau disambung ujung-ke-pangkal atau mulai dari pangkal sama hasilnya pasti identik. Tapi di layar ini ada satu kartu yang melanggar aturan sampai hasilnya melenceng. Coba klik kartu yang janggal!',
    audioUrl: '/audio/phy-03-vector/04-spot-flaw.mp3',
    widget: {
      name: 'VectorMethodSpotFlaw',
      config: {
        targetA: 2,
        targetB: 2,
        flawedB: 5,
      },
    },
    feedback: {
      correct: {
        text: 'Jeli banget! Panjang panah B-nya ngawur, harusnya 2 kotak malah digambar 5 kotak. Begitu panjangnya dibenerin, lihat deh: mau pakai cara sambung atau cara pangkal sama, hasil akhirnya identik 100%.',
        audioUrl: '/audio/phy-03-vector/04-correct.mp3',
      },
      incorrect: {
        left: {
          text: 'Coba cek lagi pelan-pelan. Di kartu kiri, A panjangnya 2 kotak ke kanan, terus disambung B sepanjang 2 kotak ke atas, udah bener semua tuh. Sekarang coba bandingin panjang panah B di kartu kanan.',
          audioUrl: '/audio/phy-03-vector/04-wrong-left.mp3',
        },
      },
    },
    conceptTags: ['skala-panah', 'resultan'],
    prerequisites: ['vec-03-angle-sandbox'],
  },
  {
    id: 'vec-05-flashlight-sandbox',
    stage: 'sandbox',
    prompt:
      'Sekarang kita balik permainannya. Gimana kalau ada satu tarikan miring dan kita pengin tahu berapa besar tenaga yang bikin benda geser ke depan dan berapa yang narik ke atas? Coba nyalakan kedua senter, lalu gerakkan sudut talinya.',
    audioUrl: '/audio/phy-03-vector/05-sandbox.mp3',
    widget: {
      name: 'FlashlightShadowSandbox',
      config: {
        magnitude: 10,
        initialAngleDeg: 35,
      },
    },
    feedback: {
      correct: {
        text: 'Lihat efeknya? Pas talinya makin tegak ke atas, bayangan di lantai makin pendek, artinya tenaga buat narik benda maju makin kecil. Sebaliknya, bayangan di dinding makin panjang karena hampir semua tenagamu habis buat ngangkat benda ke atas.',
        audioUrl: '/audio/phy-03-vector/05-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['komponen-proyeksi'],
    prerequisites: ['vec-04-method-spot-flaw'],
  },
  {
    id: 'vec-06-combine-shadows',
    stage: 'sandbox',
    prompt:
      'Kalau yang narik miring ada dua sekaligus, pusing kan kalau ukur sudut satu-satu? Triknya licik tapi gampang: pecah dulu pakai bayangan senter, kumpulkan semua yang di lantai dan di dinding, lalu klik kedua tombol aksi di bawah.',
    audioUrl: '/audio/phy-03-vector/06-sandbox.mp3',
    widget: {
      name: 'CombineShadowsSandbox',
      config: {
        arrow1: { fx: 5, fy: 2 },
        arrow2: { fx: -2, fy: 2 },
      },
    },
    feedback: {
      correct: {
        text: 'Tuh kan, balik lagi ke segitiga siku-siku sederhana! Mau ada sepuluh tarikan miring, cukup kumpulkan semua jatah mendatarnya dan semua jatah tegaknya, lalu gabungkan terakhir. Nanti pas cuma dikasih sudutnya, kita pakai alat bantu cos (samping) dan sin (depan).',
        audioUrl: '/audio/phy-03-vector/06-correct.mp3',
      },
      incorrect: {},
    },
    fallbackStepId: 'vec-06-fallback-minus',
    fallbackLabel: 'Belum kebayang kenapa lantai dikurangi (-2)',
    conceptTags: ['komponen-proyeksi', 'resultan', 'pythagoras-visual'],
    prerequisites: ['vec-05-flashlight-sandbox'],
  },
  {
    id: 'vec-06-fallback-minus',
    stage: 'sandbox',
    prompt:
      'Ingat Layar 2 tadi: bayangan Panah 1 narik ke kanan (+5), sedangkan bayangan Panah 2 narik balik ke kiri (-2). Karena arahnya berlawanan, mereka saling mengurangi, jadi sisa tarikan ke kanannya tinggal 3.',
    audioUrl: '/audio/phy-03-vector/06-fallback.mp3',
    widget: {
      name: 'OppositeFloorFallback',
      config: { rightForce: 5, leftForce: -2 },
    },
    conceptTags: ['komponen-proyeksi', 'arah'],
    prerequisites: ['vec-05-flashlight-sandbox'],
  },
  {
    id: 'vec-07-official-naming',
    stage: 'naming',
    prompt:
      'Selamat, tanpa sadar dari tadi kamu udah menguasai seluruh fondasi Vektor dari nol sampai cara hitungnya. Baru sekarang kita tempelkan nama resminya biar kalau ketemu di buku atau ujian, kamu langsung ngeh.',
    audioUrl: '/audio/phy-03-vector/07-naming.mp3',
    widget: {
      name: 'OfficialNamingCards',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Simpan insting panah dan bayangan senter ini baik-baik. Sebentar lagi kita bakal pakai lagi buat membongkar kenapa benda bisa meluncur dan jatuh melengkung.',
        audioUrl: '/audio/phy-03-vector/07-bridge.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['skalar-vs-vektor', 'resultan', 'komponen-proyeksi'],
    prerequisites: ['vec-06-combine-shadows'],
  },
  {
    id: 'vec-08a-suitcase-disguise',
    stage: 'disguise',
    prompt:
      'Sekarang lupakan perahu, peti, dan panah fisika. Kamu lagi buru-buru narik koper berat di bandara dengan tenaga yang sama persis. Supaya kopernya paling enteng meluncur maju ke depan, gagangnya mending kamu tarik agak rendah (landai) atau tinggi hampir tegak?',
    audioUrl: '/audio/phy-03-vector/08a-disguise.mp3',
    widget: {
      name: 'SuitcaseDisguiseChallenge',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat! Makin landai gagangnya, makin besar porsi tenagamu yang benar-benar menarik koper maju, nggak kebuang percuma buat ngangkat koper ke atas.',
        audioUrl: '/audio/phy-03-vector/08a-correct.mp3',
      },
      incorrect: {
        high: {
          text: 'Coba nyalakan senternya deh. Kalau gagangnya hampir tegak, sebagian besar tenagamu malah lari ke atas buat ngangkat koper, bukan narik maju.',
          audioUrl: '/audio/phy-03-vector/08a-wrong-high.mp3',
        },
      },
    },
    conceptTags: ['komponen-proyeksi', 'transfer-konteks'],
    prerequisites: ['vec-07-official-naming'],
  },
  {
    id: 'vec-08b-airplane-disguise',
    stage: 'disguise',
    prompt:
      'Ujian terakhir sebelum kita balik ke Mindmap. Kamu jadi pilot yang harus terbang lurus ke bandara di Utara, tapi angin samping kencang banget ke Timur (300 km/jam). Ke arah mana moncong pesawat harus kamu arahkan supaya sampai tepat di bandara Utara?',
    audioUrl: '/audio/phy-03-vector/08b-disguise.mp3',
    widget: {
      name: 'AirplaneRadarDisguise',
      config: {
        windEastKmh: 300,
        planeSpeedKmh: 400,
      },
    },
    feedback: {
      correct: {
        text: 'Brilian! Kamu sengaja mencuri arah ke kiri supaya bayangan dorongan ke kirimu membatalkan dorongan angin ke kanan. Kalau kamu bisa nebak ini tanpa rumus, selamat, otakmu sekarang udah mikir kayak fisikawan beneran.',
        audioUrl: '/audio/phy-03-vector/08b-correct.mp3',
      },
      incorrect: {
        north: {
          text: 'Waduh, kebawa angin sampai lewat bandara! Ingat perahu di Layar 1 tadi: kalau angin dorong ke kanan, hidung pesawat harus dimiringkan ke arah mana buat ngelawan?',
          audioUrl: '/audio/phy-03-vector/08b-wrong-north.mp3',
        },
        ne: {
          text: 'Kalau moncongnya ikutan miring ke kanan, pesawatmu makin kencang keseret angin ke Timur! Coba arahkan ke sisi yang melawan dorongan angin.',
          audioUrl: '/audio/phy-03-vector/08b-wrong-ne.mp3',
        },
      },
    },
    conceptTags: ['arah', 'komponen-proyeksi', 'transfer-konteks'],
    prerequisites: ['vec-08a-suitcase-disguise'],
  },
]
