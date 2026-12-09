import type { LessonStep } from '../types/lesson'

export const PROJECTILE_LESSON_TITLE = 'Gerak 2 Dimensi (Parabola)'

export const projectileLessonSteps: LessonStep[] = [
  {
    id: 'proj-01-cliff-drop-hook',
    stage: 'hook',
    prompt:
      'Di atas tebing setinggi 45 m, Bola A dijatuhkan lurus ke bawah (v₀ = 0), sedangkan di detik yang sama Bola B ditembakkan lurus mendatar ke kanan dengan kecepatan 20 m/s (g = 10 m/s²). Mana yang menyentuh tanah duluan?',
    audioUrl: '/audio/phy-07-projectile/01-hook.mp3',
    widget: {
      name: 'CliffDropHorizontalHook',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat banget! Lihat garis putus-putus horizontal yang menghubungkan kedua bola tiap detik: ketinggian mereka selalu persis sejajar (40 m, 25 m, lalu 0 m pada t = 3 s). Gerak ke samping tidak pernah menghambat maupun mempercepat gerak jatuh—Sumbu X dan Sumbu Y 100% saling bebas!',
        audioUrl: '/audio/phy-07-projectile/01-correct.mp3',
      },
      incorrect: {
        ballA: {
          text: 'Sekilas memang terasa Bola A menempuh jalan lebih pendek! Tapi ingat, gravitasi hanya menarik ke bawah. Kecepatan awal ke bawah Bola A dan Bola B sama-sama 0 m/s—coba lihat lagi siapa yang benar-benar jatuh lebih cepat!',
          audioUrl: '/audio/phy-07-projectile/01-wrong-a.mp3',
        },
        ballB: {
          text: 'Ditembak kencang ke kanan cuma membuat Bola B mendarat lebih jauh ke samping (60 m), bukan membuatnya melayang lebih lama di udara! Tarikan gravitasi ke bawahnya sama persis dengan Bola A.',
          audioUrl: '/audio/phy-07-projectile/01-wrong-b.mp3',
        },
      },
    },
    conceptTags: ['independensi-sumbu-xy', 'gerak-parabola', 'kinematika-2d'],
    prerequisites: ['phy-04-vector-math', 'phy-06b-vertical'],
  },
  {
    id: 'proj-02-two-flashlights',
    stage: 'sandbox',
    prompt:
      'Bola ditendang miring 25 m/s pada sudut 53° (cos 53° = 0,6 dan sin 53° = 0,8). Nyalakan 2 Senter di Fase A untuk memecah geraknya jadi bayangan X dan Y, lalu geser slider waktu di Fase B untuk melihat bahwa Parabola murni gabungan GLB + Gerak Vertikal!',
    audioUrl: '/audio/phy-07-projectile/02-sandbox.mp3',
    widget: {
      name: 'TwoFlashlightsParabolaSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Mantap! Tidak ada rumus parabola baru yang perlu dihafal: bayangan kuning di lantai selalu maju konstan +15 m tiap detik (GLB), sedangkan bayangan merah muda di tembok naik-turun persis seperti Gerak Vertikal (+20 → +10 → 0 → −10 → −20 m/s)!',
        audioUrl: '/audio/phy-07-projectile/02-correct.mp3',
      },
      incorrect: {},
    },
    fallbackStepId: 'proj-02-fallback-vx',
    fallbackLabel: 'Kenapa vₓ tidak ikut melambat di udara?',
    conceptTags: ['komponen-kecepatan', 'trik-2-senter', 'glb-plus-vertikal'],
    prerequisites: ['proj-01-cliff-drop-hook'],
  },
  {
    id: 'proj-02-fallback-vx',
    stage: 'sandbox',
    prompt:
      'Lihat arah panah gravitasi g: dia selalu menunjuk lurus ke bawah (sepanjang Sumbu Y). Selama kita mengabaikan angin, tidak ada tarikan apa pun ke kiri maupun ke kanan pada Sumbu X, jadi laju mendatar vₓ tetap awet konstan!',
    audioUrl: '/audio/phy-07-projectile/02-fallback.mp3',
    widget: {
      name: 'ConstantVxGravityFallback',
      config: {},
    },
    conceptTags: ['ax-nol', 'kecepatan-mendatar-konstan'],
    prerequisites: ['proj-01-cliff-drop-hook'],
  },
  {
    id: 'proj-03-peak-range',
    stage: 'sandbox',
    prompt:
      'Pakai bola yang sama (vₓ = 15 m/s dan v₀ᵧ = 20 m/s, g = 10 m/s²). Kita tidak perlu menghafal rumus puncak maupun rumus jarak terjauh—ikuti 3 langkah klik ini untuk menurunkannya langsung dari Gerak Vertikal dan GLB!',
    audioUrl: '/audio/phy-07-projectile/03-sandbox.mp3',
    widget: {
      name: 'PeakAndRangeSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Gampang banget kan? Dari Sumbu Y ketemu waktu puncak 2 s dan tinggi maksimum 20 m. Karena lintasan simetris, total waktu di udara 4 s—tinggal dikalikan vₓ = 15 m/s di Sumbu X, langsung ketemu jarak terjauh 60 m!',
        audioUrl: '/audio/phy-07-projectile/03-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['waktu-puncak', 'tinggi-maksimum', 'jarak-terjauh-parabola'],
    prerequisites: ['proj-02-two-flashlights'],
  },
  {
    id: 'proj-04-angle-cannon',
    stage: 'sandbox',
    prompt:
      'Sekarang uji meriam bersudut dengan kecepatan tembak tetap 20 m/s! Tembakkan minimal 3 sudut berbeda (coba 45° dan pasangan sudut yang jumlahnya 90° seperti 30° & 60° atau 15° & 75°) lalu amati titik mendaratnya!',
    audioUrl: '/audio/phy-07-projectile/04-sandbox.mp3',
    widget: {
      name: 'AngleCannonSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Keren! Sudut 45° memberi jarak terjauh maksimum (40,0 m) karena kompromi paling pas antara melayang lama dan maju cepat. Sementara pasangan sudut komplemen yang jumlahnya 90° (30° & 60°, atau 15° & 75°) selalu jatuh di titik mendarat yang persis sama!',
        audioUrl: '/audio/phy-07-projectile/04-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['sudut-45-maksimum', 'sudut-komplemen-parabola'],
    prerequisites: ['proj-03-peak-range'],
  },
  {
    id: 'proj-05-peak-velocity-flaw',
    stage: 'spot_flaw',
    prompt:
      'Foto ini membekukan bola tepat di titik puncak lintasan parabolanya (dengan vₓ = 15 m/s dan g = −10 m/s²). Dua kartu analisis di bawah mengomentari kondisi bola di titik puncak — temukan kartu yang JANGGAL!',
    audioUrl: '/audio/phy-07-projectile/05-spot-flaw.mp3',
    widget: {
      name: 'ParabolaPeakSpotFlaw',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Jeli banget! Di puncak parabola yang nol hanyalah kecepatan vertikalnya (vᵧ = 0). Bola masih melaju penuh ke kanan sebesar vₓ = 15 m/s—kalau kecepatan totalnya ikut nol, bola itu bakal jatuh lurus tegak ke bawah seperti batu, bukan melengkung mulus!',
        audioUrl: '/audio/phy-07-projectile/05-correct.mp3',
      },
      incorrect: {
        honest: {
          text: 'Kartu Kiri justru tepat! Perhatikan panah mendatar vₓ di papan tulis: apakah bola di puncak parabola berhenti maju ke kanan, atau tetap bergerak maju sambil berbalik turun?',
          audioUrl: '/audio/phy-07-projectile/05-wrong-honest.mp3',
        },
      },
    },
    conceptTags: ['miskonsepsi-puncak-parabola', 'kecepatan-di-puncak'],
    prerequisites: ['proj-04-angle-cannon'],
  },
  {
    id: 'proj-06a-cargo-drop',
    stage: 'disguise',
    prompt:
      'Uji Penyamaran 1: Pesawat kargo terbang lurus mendatar pada ketinggian 80 m dengan kecepatan tetap 50 m/s (g = 10 m/s²). Pilot melepaskan paket bantuan dari pintu kargo (v₀ᵧ = 0, vₓ = 50 m/s). Seberapa jauh sebelum posko target paket harus dilepaskan agar tepat sasaran?',
    audioUrl: '/audio/phy-07-projectile/06a-disguise.mp3',
    widget: {
      name: 'CargoDropDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat sasaran! Sumbu Y (jatuh bebas 80 m) menentukan waktu jatuh tepat 4 detik. Selama 4 detik itu paket tetap membawa kecepatan mendatar pesawat 50 m/s, sehingga meluncur maju 200 m dan mendarat persis di posko!',
        audioUrl: '/audio/phy-07-projectile/06a-correct.mp3',
      },
      incorrect: {
        fourHundred: {
          text: 'Waktu jatuhnya ketinggian 80 m bukan 8 detik! Ingat rumus jatuh bebas Δy = −½gt²: bagi 80 dengan 5 dulu menjadi 16, lalu tarik akarnya untuk dapat t = 4 detik!',
          audioUrl: '/audio/phy-07-projectile/06a-wrong-400.mp3',
        },
        zero: {
          text: 'Kalau dilepas tepat di atas target (0 m), paket bakal meleset jauh ke depan! Begitu dilepas dari pesawat yang ngebut 50 m/s, paket ikut membawa kecepatan mendatar 50 m/s ke depan.',
          audioUrl: '/audio/phy-07-projectile/06a-wrong-0.mp3',
        },
      },
    },
    conceptTags: ['pesawat-paket-bantuan', 'parabola-mendatar'],
    prerequisites: ['proj-05-peak-velocity-flaw'],
  },
  {
    id: 'proj-06b-freekick-wall',
    stage: 'disguise',
    prompt:
      'Uji Penyamaran 2: Bola ditendang dari tanah dengan kecepatan awal 25 m/s pada sudut 37° (cos 37° = 0,8 dan sin 37° = 0,6, g = 10 m/s²). Tepat sejauh 20 m di depannya berdiri tembok setinggi 8 m. Apakah bola berhasil melewati atas tembok atau menabrak?',
    audioUrl: '/audio/phy-07-projectile/06b-disguise.mp3',
    widget: {
      name: 'FreeKickWallDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Gol indah! Pecah kecepatan awal menjadi vₓ = 20 m/s dan v₀ᵧ = 15 m/s. Untuk menempuh jarak 20 m sampai tembok butuh tepat 1 detik, dan pada t = 1 s ketinggian bola adalah 10 m—lolos 2 m di atas tembok 8 m! Selamat, Wilayah 1 Kinematika resmi tuntas!',
        audioUrl: '/audio/phy-07-projectile/06b-correct.mp3',
      },
      incorrect: {
        six: {
          text: 'Cek lagi v₀ᵧ-nya! Karena sudutnya 37°, v₀ᵧ bernilai 15 m/s (dari 25 × 0,6). Di t = 1 s, hitung 15(1) dikurangi ½(10)(1²)—hasilnya jauh di atas 6 m!',
          audioUrl: '/audio/phy-07-projectile/06b-wrong-6.mp3',
        },
        eight: {
          text: 'Hampir! Cek lagi pengurangan ½(10)(1²) = 5 m dari 15 m. Bola berada di ketinggian 10 m, bukan 8 m—jadi masih ada celah aman di atas ujung tembok!',
          audioUrl: '/audio/phy-07-projectile/06b-wrong-8.mp3',
        },
      },
    },
    conceptTags: ['tendangan-bebas', 'parabola-halangan', 'kinematika-tuntas'],
    prerequisites: ['proj-06a-cargo-drop'],
  },
]
