import type { LessonStep } from '../types/lesson'

export const GLBB_LESSON_TITLE = 'Saat Kecepatan Berubah (GLBB)'

export const glbbLessonSteps: LessonStep[] = [
  {
    id: 'glbb-01-speedometer-hook',
    stage: 'hook',
    prompt:
      'Di bab sebelumnya, mobilnya selalu melaju santai dengan kecepatan tetap. Tapi di dunia nyata kan nggak selamanya konstan! Begitu lampu merah berubah hijau atau kamu mulai menarik gas, jarum spidometer terus merangkak naik tiap detik. Dari pola 0 s → 2 m/s, 1 s → 4 m/s, 2 s → 6 m/s, 3 s → 8 m/s, 4 s → 10 m/s, berapa kecepatannya pada detik ke-6?',
    audioUrl: '/audio/phy-06-glbb/01-hook.mp3',
    widget: {
      name: 'SpeedometerJumpHook',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat! Setiap 1 detik, spidometer selalu meloncat naik +2 m/s secara teratur—itulah percepatan (a = +2 m/s²). Jadi dari kecepatan awal 2 m/s, setelah 6 detik loncatannya 2 × 6 = 12 m/s, sehingga kecepatannya menjadi 14 m/s. Dari pola inilah Rumus 1 GLBB (vₜ = v₀ + at) lahir!',
        audioUrl: '/audio/phy-06-glbb/01-correct.mp3',
      },
      incorrect: {
        twelve: {
          text: 'Hampir! Angka 12 m/s itu baru loncatannya saja (2 × 6 = 12) atau baru sampai detik ke-5. Jangan lupa, saat t = 0 s mobil sudah punya kecepatan awal 2 m/s, dan kita melompat sampai detik ke-6!',
          audioUrl: '/audio/phy-06-glbb/01-wrong-12.mp3',
        },
        sixteen: {
          text: 'Kelewatan satu detik! Dari 4 s (10 m/s) ke 6 s hanya bertambah 2 detik—berarti cuma ada dua kali loncatan +2 m/s (+4 m/s), bukan tiga kali!',
          audioUrl: '/audio/phy-06-glbb/01-wrong-16.mp3',
        },
      },
    },
    conceptTags: ['percepatan', 'pola-kecepatan', 'glbb-rumus-1'],
    prerequisites: ['phy-05-motion-1d'],
  },
  {
    id: 'glbb-02-graph-trio',
    stage: 'sandbox',
    prompt:
      'Saat kecepatan naik teratur tiap detik, bagaimana rupa grafiknya? Plot data spidometer dan hitung kemiringannya di Fase A, bongkar jebakan "Grafik Kembar Beda Makna" di Fase B, lalu bandingkan ngegas vs ngerem di Fase C!',
    audioUrl: '/audio/phy-06-glbb/02-sandbox.mp3',
    widget: {
      name: 'GlbbGraphTrioSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Mantap! Sekarang trio grafik GLBB sudah nyambung utuh: kemiringan grafik v terhadap t adalah percepatan (a), grafik a terhadap t berbentuk garis mendatar konstan, dan grafik x terhadap t melengkung karena tiap detik jarak yang ditempuh terus berubah. Ingat selalu baca label sumbu tegak dulu!',
        audioUrl: '/audio/phy-06-glbb/02-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['grafik-vt', 'grafik-at', 'grafik-xt-parabola', 'dipercepat-diperlambat'],
    prerequisites: ['glbb-01-speedometer-hook'],
  },
  {
    id: 'glbb-03-trapezoid-area',
    stage: 'sandbox',
    prompt:
      'Mobil mulai dari 4 m/s lalu ngegas 2 m/s² selama 4 detik sampai 12 m/s. Karena kecepatannya berubah terus, kita tidak bisa langsung v × t—tapi perpindahan tetap sama dengan luas di bawah grafik v-t yang kini berbentuk trapesium! Belah trapesium ini dalam 3 langkah untuk melahirkan Rumus 2.',
    audioUrl: '/audio/phy-06-glbb/03-sandbox.mp3',
    widget: {
      name: 'TrapezoidAreaSplitSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Keren! Rumus Δx = v₀t + ½at² bukan hafalan yang jatuh dari langit—dia murni penjumlahan luas persegi panjang bawah (v₀t = 16 m) ditambah luas segitiga atas (½at² = 16 m) menjadi 32 m!',
        audioUrl: '/audio/phy-06-glbb/03-correct.mp3',
      },
      incorrect: {},
    },
    fallbackStepId: 'glbb-03-fallback-height',
    fallbackLabel: 'Belum kebayang kok tinggi segitiganya jadi a × t?',
    conceptTags: ['luas-trapesium-vt', 'glbb-rumus-2', 'perpindahan-glbb'],
    prerequisites: ['glbb-02-graph-trio'],
  },
  {
    id: 'glbb-03-fallback-height',
    stage: 'sandbox',
    prompt:
      'Lihat sisi tegak segitiga di sebelah kanan: bagian bawahnya mulai di v₀ = 4 m/s dan puncaknya berhenti di vₜ = 12 m/s. Selisih tingginya persis total kenaikan kecepatan selama 4 detik, yaitu a × t!',
    audioUrl: '/audio/phy-06-glbb/03-fallback.mp3',
    widget: {
      name: 'TriangleHeightAtFallback',
      config: {},
    },
    conceptTags: ['delta-v', 'tinggi-segitiga-vt', 'glbb-rumus-2'],
    prerequisites: ['glbb-02-graph-trio'],
  },
  {
    id: 'glbb-04-no-time-formula',
    stage: 'sandbox',
    prompt:
      'Gimana kalau kita tahu kecepatan awal, kecepatan akhir, dan percepatannya, tapi stopwatch-nya rusak sehingga waktu t tidak diketahui? Ratakan atap trapesiumnya lalu usir variabel t untuk melahirkan Rumus 3!',
    audioUrl: '/audio/phy-06-glbb/04-sandbox.mp3',
    widget: {
      name: 'FlattenRoofNoTimeSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Berhasil! Dengan meratakan atap trapesium menjadi kecepatan rata-rata lalu mengganti t memakai Rumus 1, lahirlah Rumus 3: vₜ² = v₀² + 2aΔx. Senjata andalan saat soal sama sekali tidak menyebut waktu!',
        audioUrl: '/audio/phy-06-glbb/04-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['kecepatan-rata-rata', 'eliminasi-t', 'glbb-rumus-3'],
    prerequisites: ['glbb-03-trapezoid-area'],
  },
  {
    id: 'glbb-05-negative-accel-flaw',
    stage: 'spot_flaw',
    prompt:
      'Mobil ini sedang melaju ke KIRI dengan kecepatan awal −4 m/s dan mengalami percepatan −2 m/s². Dua kartu analisis di bawah mengomentari gerak mobil tersebut — temukan kartu yang JANGGAL!',
    audioUrl: '/audio/phy-06-glbb/05-spot-flaw.mp3',
    widget: {
      name: 'NegativeAccelSpotFlaw',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Jeli banget! Tanda minus di Fisika itu penunjuk arah (ke kiri), bukan otomatis berarti mengerem! Karena panah kecepatan dan panah percepatan sama-sama menunjuk ke kiri, mobil justru didorong makin kencang ke kiri (−6, −8, −10 m/s). Mobil baru melambat kalau arah v dan a saling berlawanan!',
        audioUrl: '/audio/phy-06-glbb/05-correct.mp3',
      },
      incorrect: {
        honest: {
          text: 'Kartu Kiri justru tepat! Coba perhatikan arah kedua panah di papan tulis: panah v ke kiri dan panah a juga ke kiri. Kalau seseorang yang lari ke kiri kamu dorong lagi ke kiri, dia melambat atau malah makin kencang?',
          audioUrl: '/audio/phy-06-glbb/05-wrong-honest.mp3',
        },
      },
    },
    conceptTags: ['tanda-percepatan', 'arah-vektor-glbb', 'miskonsepsi-perlambatan'],
    prerequisites: ['glbb-04-no-time-formula'],
  },
  {
    id: 'glbb-06a-emergency-brake',
    stage: 'disguise',
    prompt:
      'Uji Penyamaran 1: Sebuah mobil melaju 20 m/s di jalan tol lalu melihat penghalang jalan sejauh 45 m di depan. Pengemudi langsung mengerem penuh dengan perlambatan konstan 5 m/s² (a = −5 m/s²). Apakah mobil aman berhenti sebelum menabrak?',
    audioUrl: '/audio/phy-06-glbb/06a-disguise.mp3',
    widget: {
      name: 'EmergencyBrakeDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Aman terkendali! Karena waktu pengereman tidak diketahui, Rumus 3 langsung menemukan jarak henti 40 m. Dibanding penghalang di 45 m, masih tersisa jarak aman 5 m!',
        audioUrl: '/audio/phy-06-glbb/06a-correct.mp3',
      },
      incorrect: {
        fifty: {
          text: 'Hampir tepat rumus tapi cek lagi pembaginya! Di Rumus 3 ada faktor 2a, jadi 2 × (−5) = −10, bukan −8. Hitung ulang 400 dibagi 10!',
          audioUrl: '/audio/phy-06-glbb/06a-wrong-50.mp3',
        },
        fortyFive: {
          text: 'Belum tepat! Coba substitusi ke vₜ² = v₀² + 2aΔx dengan vₜ = 0, v₀ = 20, dan a = −5. Jarak hentinya jatuh tepat di angka bulat yang lebih pendek dari 45 m!',
          audioUrl: '/audio/phy-06-glbb/06a-wrong-45.mp3',
        },
      },
    },
    conceptTags: ['jarak-henti', 'pengereman-darurat', 'glbb-rumus-3'],
    prerequisites: ['glbb-05-negative-accel-flaw'],
  },
  {
    id: 'glbb-06b-police-chase',
    stage: 'disguise',
    prompt:
      'Uji Penyamaran 2: Mobil pelanggar melaju konstan 10 m/s melewati pos polisi (x = 0). Tepat saat dilewati (t = 0), motor polisi tancap gas dari diam (v₀ = 0) dengan percepatan konstan 4 m/s². Kapan dan di jarak berapa dari pos motor polisi berhasil menyusul pelanggar?',
    audioUrl: '/audio/phy-06-glbb/06b-disguise.mp3',
    widget: {
      name: 'PoliceChaseDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Sempurna! Cukup samakan posisi x polisi sama dengan x pelanggar: 2t² = 10t, ketemu t = 5 detik pada jarak 50 m. Menariknya, di detik ke-5 itu laju polisi sudah 20 m/s—dua kali lipat laju pelanggar—untuk menebus ketinggalan di detik-detik awal. GLBB horizontal tuntas!',
        audioUrl: '/audio/phy-06-glbb/06b-correct.mp3',
      },
      incorrect: {
        twoPointFive: {
          text: 'Hati-hati jebakan klasik! Di t = 2,5 s, kecepatan polisi memang baru menyamai pelanggar (10 m/s), tapi posisinya masih jauh tertinggal di belakang. Polisi butuh waktu dua kali lebih lama untuk mengejar ketertinggalan jarak!',
          audioUrl: '/audio/phy-06-glbb/06b-wrong-25.mp3',
        },
        ten: {
          text: 'Terlalu jauh! Coba cek lagi faktor setengah pada Rumus 2: ½ × 4 × t² menghasilkan 2t², bukan t². Samakan 2t² = 10t untuk mendapat waktunya!',
          audioUrl: '/audio/phy-06-glbb/06b-wrong-100.mp3',
        },
      },
    },
    conceptTags: ['menyusul-glb-glbb', 'parabola-vs-garis-lurus', 'glbb-rumus-2'],
    prerequisites: ['glbb-06a-emergency-brake'],
  },
]
