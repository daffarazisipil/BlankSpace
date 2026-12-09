import type { LessonStep } from '../types/lesson'

export const VECTOR_MATH_LESSON_TITLE = 'Saat Panah Harus Dihitung'

export const vectorMathLessonSteps: LessonStep[] = [
  {
    id: 'vmath-01-pythagoras-hook',
    stage: 'hook',
    prompt:
      'Perahu ini melaju lurus ke Utara 3 m/s, tapi pada saat yang sama arus sungai mendorongnya ke Timur 4 m/s. Menurutmu, seberapa cepat laju miring perahu yang sebenarnya?',
    audioUrl: '/audio/phy-04-vector-math/01-hook.mp3',
    widget: {
      name: 'RiverPythagorasHook',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat! Jejak perahunya jadi sisi miring segitiga siku-siku dengan tinggi 3 dan alas 4, jadi panjangnya √(3² + 4²) = 5 m/s. Enak kalau panahnya pas tegak lurus 90°. Gimana kalau ada panah yang miring di sudut nanggung?',
        audioUrl: '/audio/phy-04-vector-math/01-correct.mp3',
      },
      incorrect: {
        seven: {
          text: 'Kalau arus dan mesinnya searah baru jadi 3 + 4 = 7 m/s. Tapi ini arahnya saling tegak lurus membentuk sudut siku-siku, coba lihat panjang garis miringnya!',
          audioUrl: '/audio/phy-04-vector-math/01-wrong-7.mp3',
        },
        one: {
          text: 'Hasil 1 m/s cuma terjadi kalau arusnya persis melawan mesin dari depan (4 - 3). Di sini arusnya mendorong menyamping ke kanan, bukan menahan dari depan.',
          audioUrl: '/audio/phy-04-vector-math/01-wrong-1.mp3',
        },
      },
    },
    conceptTags: ['pythagoras', 'resultan-tegak-lurus', 'mulai-dari-nol'],
    prerequisites: ['phy-03-vector'],
  },
  {
    id: 'vmath-02-sincos-origin',
    stage: 'sandbox',
    prompt:
      'Saat panah miring 37°, kita pakai dua senter buat melihat bayangan lantai dan temboknya. Mainkan Fase A sampai C untuk menyaksikan lahirnya cos dan sin dari rasio bayangan, lalu turunkan sendiri rumus Fx dan Fy tanpa menghafal!',
    audioUrl: '/audio/phy-04-vector-math/02-sandbox.mp3',
    widget: {
      name: 'SinCosOriginSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Nah, kebongkar kan rahasianya! cos itu cuma nama untuk rasio Samping/Miring dan sin untuk Depan/Miring. Begitu sudutnya pindah nempel ke dinding Y, sisi Samping ikut pindah ke Fy, jadi bukan hafalan x selalu cos!',
        audioUrl: '/audio/phy-04-vector-math/02-correct.mp3',
      },
      incorrect: {},
    },
    fallbackStepId: 'vmath-02-fallback-extreme',
    fallbackLabel: 'Belum kebayang, mundur selangkah',
    conceptTags: ['asal-sin-cos', 'urai-komponen', 'pindah-sudut'],
    prerequisites: ['vmath-01-pythagoras-hook'],
  },
  {
    id: 'vmath-02-fallback-extreme',
    stage: 'sandbox',
    prompt:
      'Biar makin kebayang, putar panahnya ke dua posisi ekstrem: tidur rata di 0° dan berdiri tegak di 90°. Lihat ke mana seluruh 100% panjang bayangannya jatuh!',
    audioUrl: '/audio/phy-04-vector-math/02-fallback.mp3',
    widget: {
      name: 'ExtremeAngleShadowFallback',
      config: {},
    },
    conceptTags: ['bayangan-ekstrem', 'asal-sin-cos'],
    prerequisites: ['vmath-01-pythagoras-hook'],
  },
  {
    id: 'vmath-03-parallelogram-derive',
    stage: 'sandbox',
    prompt:
      'Sekarang masalah kedua: dua panah A dan B membentuk jajargenjang tanpa sudut siku-siku. Ikuti 3 klik penurunan murni dari Pythagoras di Fase A, lalu uji rumusnya di Fase B dan arahkan sudutnya ke 60°!',
    audioUrl: '/audio/phy-04-vector-math/03-sandbox.mp3',
    widget: {
      name: 'ParallelogramDeriveSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Keren! Rumus R = √(A² + B² + 2AB cos θ) ternyata lahir murni dari Pythagoras segitiga besar plus trik segitiga kecil di ujung kanan, tanpa hafalan identitas. Di 60°, 5 N dan 3 N pas menghasilkan √49 = 7 N!',
        audioUrl: '/audio/phy-04-vector-math/03-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['rumus-cosinus', 'penurunan-pythagoras', 'jajargenjang'],
    prerequisites: ['vmath-02-sincos-origin'],
  },
  {
    id: 'vmath-04-analytical-tug',
    stage: 'sandbox',
    prompt:
      'Bagaimana kalau tiga gaya sekaligus menarik satu kotak? Jalankan langkah tarik tambang sumbu X dan Y, gabung balik pakai Pythagoras, lalu turunkan cara membaca sudut kemiringannya dari nol!',
    audioUrl: '/audio/phy-04-vector-math/04-sandbox.mp3',
    widget: {
      name: 'AnalyticalTugOfWarSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Selesai rapi! Berapa pun jumlah panahnya, cukup pecah ke X dan Y, tarik tambang per sumbu, lalu gabung balik jadi √(3² + 4²) = 5 N. Rasio naik dibagi maju (Depan/Samping = 4/3) itulah yang dinamai tan α, arahnya 53°!',
        audioUrl: '/audio/phy-04-vector-math/04-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['metode-analitis', 'tarik-tambang-sumbu', 'asal-tan'],
    prerequisites: ['vmath-03-parallelogram-derive'],
  },
  {
    id: 'vmath-05-quadrant-spot-flaw',
    stage: 'spot_flaw',
    prompt:
      'Gaya 20 N menarik benda ke kiri atas (Kuadran II) dengan sudut 37° menempel pada sumbu Y. Salah satu catatan papan ini jatuh ke dua jebakan sekaligus. Coba klik kartu yang janggal!',
    audioUrl: '/audio/phy-04-vector-math/05-spot-flaw.mp3',
    widget: {
      name: 'QuadrantTwoSpotFlaw',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Jeli banget! Kartu kanan memaksa x pakai cos padahal sudut 37° nempel di sumbu Y, plus lupa tanda minus padahal panahnya condong ke kiri. Yang benar Fy = +20 cos 37° = +16 N dan Fx = -20 sin 37° = -12 N.',
        audioUrl: '/audio/phy-04-vector-math/05-correct.mp3',
      },
      incorrect: {
        honest: {
          text: 'Cek pelan-pelan kartu kiri: sudut 37° menempel di sumbu Y, jadi sisi Samping memang Fy (+16 N) dan sisi Depan itu Fx ke kiri (-12 N). Nah, bandingkan dengan kartu kanan!',
          audioUrl: '/audio/phy-04-vector-math/05-wrong-honest.mp3',
        },
      },
    },
    conceptTags: ['jebakan-kuadran', 'tanda-arah', 'sudut-sumbu-y'],
    prerequisites: ['vmath-04-analytical-tug'],
  },
  {
    id: 'vmath-06a-barge-disguise',
    stage: 'disguise',
    prompt:
      'Masuk ke pelabuhan! Dua kapal tunda menarik tongkang raksasa dengan gaya 300 N dan 500 N membentuk sudut 60° (cos 60° = 0,5). Berapa total gaya tarik bersih yang dirasakan tongkang?',
    audioUrl: '/audio/phy-04-vector-math/06a-disguise.mp3',
    widget: {
      name: 'BargeTugDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Pas banget! Karena sudut apitnya 60°, total tariknya √(300² + 500² + 2·300·500·0,5) = √490.000 = 700 N. Suku silang cos 60° membantu mendorong ke depan sehingga lebih besar dari Pythagoras biasa!',
        audioUrl: '/audio/phy-04-vector-math/06a-correct.mp3',
      },
      incorrect: {
        sum800: {
          text: 'Total 800 N cuma tercapai kalau kedua kapal menarik persis searah (0°). Karena talinya membuka 60°, sebagian tarikan saling menyamping sehingga hasilnya lebih kecil dari 800 N.',
          audioUrl: '/audio/phy-04-vector-math/06a-wrong-800.mp3',
        },
        pyth583: {
          text: 'Hampir! Angka 583 N itu dari √(300² + 500²), seolah sudut talinya 90°. Padahal sudutnya lancip 60° (cos 60° = 0,5), jadi masih ada tambahan suku +2AB cos 60°!',
          audioUrl: '/audio/phy-04-vector-math/06a-wrong-583.mp3',
        },
      },
    },
    conceptTags: ['penyamaran-pelabuhan', 'rumus-cosinus'],
    prerequisites: ['vmath-05-quadrant-spot-flaw'],
  },
  {
    id: 'vmath-06b-drone-disguise',
    stage: 'disguise',
    prompt:
      'Misi terakhir! Drone kurir terbang miring 10 m/s pada sudut 53° dari Timur (cos 53° = 0,6; sin 53° = 0,8). Tiba-tiba angin bertiup 6 m/s dari Timur ke Barat. Ke mana dan seberapa cepat drone melaju sekarang?',
    audioUrl: '/audio/phy-04-vector-math/06b-disguise.mp3',
    widget: {
      name: 'DroneWindDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Plot twist terpecahkan! Laju miring 10 m/s di 53° pecah jadi +6 m/s Timur dan +8 m/s Utara. Angin -6 m/s dari Timur menyapu bersih komponen timurnya sampai nol, jadi drone melaju lurus sempurna ke Utara 8 m/s!',
        audioUrl: '/audio/phy-04-vector-math/06b-correct.mp3',
      },
      incorrect: {
        ne4: {
          text: 'Hati-hati! Jangan langsung kurangi 10 - 6 = 4 m/s, karena 10 m/s itu miring sedangkan angin 6 m/s murni mendatar ke Barat. Pecah dulu 10 m/s ke sumbu Timur dan Utara!',
          audioUrl: '/audio/phy-04-vector-math/06b-wrong-4.mp3',
        },
        nw10: {
          text: 'Angin 6 m/s dari Timur memang melawan komponen Timur drone, tapi besarnya pas 6 m/s, bukan lebih besar dari 6 m/s. Cek sisa kecepatan di sumbu Timur setelah dikurangi angin!',
          audioUrl: '/audio/phy-04-vector-math/06b-wrong-10.mp3',
        },
      },
    },
    conceptTags: ['penyamaran-drone', 'metode-analitis', 'saling-menghapus'],
    prerequisites: ['vmath-06a-barge-disguise'],
  },
]
