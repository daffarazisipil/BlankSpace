import type { LessonStep } from '../types/lesson'

export const VERTICAL_MOTION_TITLE = 'Jatuh & Lempar (Gerak Vertikal)'

export const verticalMotionSteps: LessonStep[] = [
  {
    id: 'vert-01-vacuum-hook',
    stage: 'hook',
    prompt:
      'Di dalam tabung kaca besar yang seluruh udaranya sudah disedot habis (ruang hampa), bola besi 5 kg dan sehelai bulu ayam dijatuhkan bersamaan dari ketinggian yang sama. Mana yang sampai dasar tabung duluan?',
    audioUrl: '/audio/phy-06b-vertical/01-hook.mp3',
    widget: {
      name: 'VacuumDropHook',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat sekali! Tanpa hambatan udara, Bumi menarik semua benda dengan percepatan jatuh yang sama: sekitar 9,8 m/s² ke bawah (kita pakai g = 10 m/s² agar fokus ke fisikanya), tidak peduli berat atau ringannya benda!',
        audioUrl: '/audio/phy-06b-vertical/01-correct.mp3',
      },
      incorrect: {
        iron: {
          text: 'Itu yang terjadi kalau masih ada udara! Di ruang biasa bulu ayam melayang pelan karena tertahan angin. Coba geser saklar ke "Ruang Hampa" lalu klik "Jatuhkan!" dan lihat sendiri apa yang terjadi!',
          audioUrl: '/audio/phy-06b-vertical/01-wrong-iron.mp3',
        },
        feather: {
          text: 'Bulu ayam tidak jatuh lebih cepat dari bola besi—tanpa udara, keduanya justru mengalami percepatan gravitasi yang persis sama. Coba uji langsung dengan saklar "Ruang Hampa"!',
          audioUrl: '/audio/phy-06b-vertical/01-wrong-feather.mp3',
        },
      },
    },
    conceptTags: ['ruang-hampa', 'percepatan-gravitasi', 'jatuh-bebas'],
    prerequisites: ['phy-06-glbb'],
  },
  {
    id: 'vert-02-rotate-road',
    stage: 'sandbox',
    prompt:
      'Banyak orang mengira Gerak Vertikal punya 9 rumus hafalan baru. Padahal tidak ada satu pun rumus baru! Putar jalanan GLBB tadi 90° ke atas di Fase A, lalu uji 3 kasus gerak vertikal di Fase B untuk melihat bahwa hanya kecepatan awalnya saja yang berubah.',
    audioUrl: '/audio/phy-06b-vertical/02-sandbox.mp3',
    widget: {
      name: 'RotateRoadVerticalSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Mantap! Dengan konvensi tanda vektor yang konsisten (atas = +, bawah = −), percepatan gravitasi selalu a = −g = −10 m/s². Mau jatuh bebas, lempar ke bawah, atau lempar ke atas, ketiga persamaan GLBB dasarnya sama persis—cukup atur nilai v₀!',
        audioUrl: '/audio/phy-06b-vertical/02-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['konvensi-tanda-vertikal', 'nol-rumus-baru', 'glbb-vertikal'],
    prerequisites: ['vert-01-vacuum-hook'],
  },
  {
    id: 'vert-03-freefall-roof',
    stage: 'sandbox',
    prompt:
      'Sebuah batu dilepaskan begitu saja (v₀ = 0) dari atap gedung setinggi 45 m (g = 10 m/s²). Geser slider waktu sampai 3 detik dan amati jarak antar detik yang makin melebar serta bagaimana rumus GLBB dasar langsung menemukan waktunya!',
    audioUrl: '/audio/phy-06b-vertical/03-sandbox.mp3',
    widget: {
      name: 'FreeFallRoofSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Pas banget! Tanpa menghafal rumus pintas akar 2h per g, cukup masukkan Δy = −45 m dan v₀ = 0 ke rumus GLBB dasar: langsung ketemu t = 3 detik dan kecepatan tepat sebelum menyentuh tanah vₜ = −30 m/s ke bawah!',
        audioUrl: '/audio/phy-06b-vertical/03-correct.mp3',
      },
      incorrect: {},
    },
    fallbackStepId: 'vert-03-fallback-neg-dy',
    fallbackLabel: 'Kenapa Δy ditulis minus −45 m?',
    conceptTags: ['jatuh-bebas', 'perpindahan-negatif', 'strobe-gerak'],
    prerequisites: ['vert-02-rotate-road'],
  },
  {
    id: 'vert-03-fallback-neg-dy',
    stage: 'sandbox',
    prompt:
      'Ingat definisi perpindahan: posisi akhir dikurangi posisi awal. Karena batu mulai di atap (45 m) dan berakhir di tanah (0 m), perpindahannya adalah 0 − 45 = −45 m—bertanda minus karena arahnya turun ke bawah!',
    audioUrl: '/audio/phy-06b-vertical/03-fallback.mp3',
    widget: {
      name: 'NegativeDeltaYFallback',
      config: {},
    },
    conceptTags: ['perpindahan-vertikal', 'tanda-vektor'],
    prerequisites: ['vert-02-rotate-road'],
  },
  {
    id: 'vert-04-throw-up-symmetry',
    stage: 'sandbox',
    prompt:
      'Sekarang bola dilempar tegak lurus ke atas dari tanah dengan v₀ = +20 m/s (g = 10 m/s²). Geser slider waktu dari 0 sampai 4 detik, perhatikan panah kecepatan dan panah gravitasi tepat di Titik Puncak (t = 2 s), serta simetri naik-turunnya!',
    audioUrl: '/audio/phy-06b-vertical/04-sandbox.mp3',
    widget: {
      name: 'ThrowUpSymmetrySandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Keren! Gerak lempar ke atas itu simetris sempurna: butuh 2 detik untuk naik ke puncak 20 m (saat v = 0, tapi g tetap −10 m/s² ke bawah!) dan persis 2 detik lagi untuk turun kembali ke tanah dengan laju yang sama tapi arah berbalik!',
        audioUrl: '/audio/phy-06b-vertical/04-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['lempar-vertikal-atas', 'simetri-lintasan', 'titik-puncak'],
    prerequisites: ['vert-03-freefall-roof'],
  },
  {
    id: 'vert-05-peak-accel-flaw',
    stage: 'spot_flaw',
    prompt:
      'Foto ini membekukan sebuah bola tepat di titik tertingginya setelah dilempar lurus ke atas. Dua kartu analisis di bawah mengomentari kondisi bola di puncak tersebut — temukan kartu yang JANGGAL!',
    audioUrl: '/audio/phy-06b-vertical/05-spot-flaw.mp3',
    widget: {
      name: 'PeakAccelSpotFlaw',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat sasaran! Di titik tertinggi, kecepatan memang sesaat nol (v = 0) untuk berbalik arah, tapi gravitasi Bumi tidak pernah cuti (a = −10 m/s²). Kalau di puncak v = 0 sekaligus a = 0, bola itu bakal melayang diam selamanya di udara kayak di luar angkasa!',
        audioUrl: '/audio/phy-06b-vertical/05-correct.mp3',
      },
      incorrect: {
        honest: {
          text: 'Kartu Kiri justru benar! Coba bayangkan apa yang terjadi pada bola jika di puncak kecepatannya nol dan gravitasinya juga ikut nol—apakah bola bisa jatuh kembali ke bawah?',
          audioUrl: '/audio/phy-06b-vertical/05-wrong-honest.mp3',
        },
      },
    },
    conceptTags: ['miskonsepsi-titik-puncak', 'gravitasi-konstan'],
    prerequisites: ['vert-04-throw-up-symmetry'],
  },
  {
    id: 'vert-06a-deep-well',
    stage: 'disguise',
    prompt:
      'Uji Penyamaran 1: Kamu menjatuhkan batu kecil (tanpa dorongan, v₀ = 0) ke dalam sumur tua yang gelap. Tepat 4 detik kemudian batu menyentuh permukaan air (g = 10 m/s², abaikan waktu rambat bunyi). Berapa kedalaman sumur dan laju batu saat menyentuh air?',
    audioUrl: '/audio/phy-06b-vertical/06a-disguise.mp3',
    widget: {
      name: 'DeepWellDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Jitu! Pakai rumus GLBB dasar dengan v₀ = 0 dan t = 4 s: hasilnya Δy = −80 m (kedalaman 80 m), dan kecepatan akhirnya vₜ = −40 m/s alias laju 40 m/s ke bawah!',
        audioUrl: '/audio/phy-06b-vertical/06a-correct.mp3',
      },
      incorrect: {
        forty: {
          text: 'Lajunya memang 40 m/s, tapi cek lagi kuadrat waktunya saat menghitung kedalaman! Pada ½ × g × t², nilai t = 4 harus dikuadratkan menjadi 16, lalu dikali 5!',
          audioUrl: '/audio/phy-06b-vertical/06a-wrong-40.mp3',
        },
        oneSixty: {
          text: 'Jangan lupa faktor setengah di ½ × g × t²! Dan untuk laju akhir setelah 4 detik dengan g = 10 m/s², kalikan 10 × 4, bukan 10 × 2!',
          audioUrl: '/audio/phy-06b-vertical/06a-wrong-160.mp3',
        },
      },
    },
    conceptTags: ['sumur-jatuh-bebas', 'glbb-vertikal'],
    prerequisites: ['vert-05-peak-accel-flaw'],
  },
  {
    id: 'vert-06b-rooftop-throw',
    stage: 'disguise',
    prompt:
      'Uji Penyamaran 2: Dari tepi atap gedung setinggi 25 m, kamu melempar bola lurus ke atas dengan kecepatan awal +20 m/s (g = 10 m/s²). Bola naik ke puncak, lalu jatuh melewati atap sampai menghantam tanah di bawah. Berapa total waktu bola melayang di udara?',
    audioUrl: '/audio/phy-06b-vertical/06b-disguise.mp3',
    widget: {
      name: 'RooftopThrowDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Luar biasa! Inilah kekuatan konvensi tanda vektor: cukup masukkan Δy = −25 m (posisi akhir 25 m di bawah titik lempar) ke satu persamaan GLBB, langsung ketemu t = 5 detik tanpa perlu memecah soal jadi tahap naik dan turun secara terpisah. Gerak Vertikal tuntas!',
        audioUrl: '/audio/phy-06b-vertical/06b-correct.mp3',
      },
      incorrect: {
        four: {
          text: 'Di t = 4 detik, bola baru kembali melewati ketinggian atap gedung (y = 25 m), belum jatuh sampai ke tanah di bawahnya! Masih perlu waktu ekstra untuk turun 25 m lagi.',
          audioUrl: '/audio/phy-06b-vertical/06b-wrong-4.mp3',
        },
        three: {
          text: 'Di t = 3 detik bola bahkan masih di atas ketinggian atap! Masukkan Δy = −25 m dan v₀ = +20 m/s ke persamaan Δy = v₀t − ½gt², lalu faktorkan persamaan kuadratnya.',
          audioUrl: '/audio/phy-06b-vertical/06b-wrong-3.mp3',
        },
      },
    },
    conceptTags: ['lempar-dari-atap', 'tanda-vektor-satu-persamaan', 'glbb-vertikal'],
    prerequisites: ['vert-06a-deep-well'],
  },
]
