import type { LessonStep } from '../types/lesson'

export const MOTION_1D_LESSON_TITLE = 'Gerak Lurus & Bahasa Grafik'

export const motion1dLessonSteps: LessonStep[] = [
  {
    id: 'm1d-01-courier-hook',
    stage: 'hook',
    prompt:
      'Selamat datang di Kinematika! Di wilayah ini kita fokus mengamati bagaimana benda bergerak dulu tanpa memedulikan gaya dorongnya. Kurir ini jalan lurus ke Timur 40 m lalu balik mundur ke Barat 30 m dalam 10 detik. Dari titik start, berapa perpindahan bersih kurir sekarang?',
    audioUrl: '/audio/phy-05-motion-1d/01-hook.mp3',
    widget: {
      name: 'CourierDisplacementHook',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Tepat! Total tapak kakinya memang 70 m (itu Jarak, skalar), tapi posisi akhirnya cuma geser +10 m ke Timur dari start (itu Perpindahan, vektor). Karena dibagi 10 detik, kelajuannya 7 m/s, sedangkan kecepatannya cuma +1 m/s ke Timur!',
        audioUrl: '/audio/phy-05-motion-1d/01-correct.mp3',
      },
      incorrect: {
        seventy: {
          text: 'Angka 70 m (40 + 30) itu total panjang tapak kaki alias Jarak tempuh. Yang ditanya adalah perpindahan bersih dari titik start sampai posisi akhir sekarang!',
          audioUrl: '/audio/phy-05-motion-1d/01-wrong-70.mp3',
        },
        zero: {
          text: 'Perpindahan baru jadi 0 m kalau kurir mundur penuh 40 m balik tepat ke titik start. Di sini dia baru mundur 30 m, jadi masih tersisa di sebelah Timur start!',
          audioUrl: '/audio/phy-05-motion-1d/01-wrong-0.mp3',
        },
      },
    },
    conceptTags: ['jarak-vs-perpindahan', 'kelajuan-vs-kecepatan', 'kinematika'],
    prerequisites: ['phy-04-vector-math'],
  },
  {
    id: 'm1d-02-xt-vt-origin',
    stage: 'sandbox',
    prompt:
      'Daripada cuma menebak gerak benda lewat cerita, fisika merekam posisi tiap detik ke dalam grafik! Rekam gerak mobil di Fase A, hitung kemiringannya menjadi grafik kecepatan di Fase B, lalu uji 4 skenario gerak di Fase C!',
    audioUrl: '/audio/phy-05-motion-1d/02-sandbox.mp3',
    widget: {
      name: 'XtVtGraphOriginSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Keren! Sekarang kamu bisa baca bahasa grafik langsung dari polanya: kemiringan grafik x terhadap t adalah kecepatan. Makin curam makin ngebut, datar artinya diam, miring turun artinya mundur, dan di grafik v terhadap t gerak beraturan selalu berupa garis mendatar!',
        audioUrl: '/audio/phy-05-motion-1d/02-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['grafik-xt', 'grafik-vt', 'kemiringan-kecepatan', 'glb'],
    prerequisites: ['m1d-01-courier-hook'],
  },
  {
    id: 'm1d-03-vt-area',
    stage: 'sandbox',
    prompt:
      'Kalau kemiringan grafik x terhadap t menghasilkan kecepatan, bagaimana cara membalik bacaan dari grafik v terhadap t kembali ke perpindahan? Geser slider waktu sampai 5 detik dan lihat kecocokan luas arsiran dengan posisi mobil!',
    audioUrl: '/audio/phy-05-motion-1d/03-sandbox.mp3',
    widget: {
      name: 'VtAreaDisplacementSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Pas banget! Setiap 1 detik muncul 1 blok seluas 4 meter, jadi dalam 5 detik luas total di bawah garis v terhadap t adalah 4 × 5 = 20 m, sama persis dengan jarak tempuh mobil di lintasan!',
        audioUrl: '/audio/phy-05-motion-1d/03-correct.mp3',
      },
      incorrect: {},
    },
    fallbackStepId: 'm1d-03-fallback-units',
    fallbackLabel: 'Belum kebayang kok luas bisa jadi jarak?',
    conceptTags: ['luas-grafik-vt', 'perpindahan', 'glb'],
    prerequisites: ['m1d-02-xt-vt-origin'],
  },
  {
    id: 'm1d-03-fallback-units',
    stage: 'sandbox',
    prompt:
      'Ingat trik detektor dimensi di materi sebelumnya? Luas persegi panjang itu tinggi dikali lebar. Begitu satuan tinggi meter per detik dikalikan satuan lebar detik, detiknya langsung saling coret dan menyisakan meter!',
    audioUrl: '/audio/phy-05-motion-1d/03-fallback.mp3',
    widget: {
      name: 'UnitCancelAreaFallback',
      config: {},
    },
    conceptTags: ['dimensi-luas-vt', 'luas-grafik-vt'],
    prerequisites: ['m1d-02-xt-vt-origin'],
  },
  {
    id: 'm1d-04-chase-intersection',
    stage: 'sandbox',
    prompt:
      'Mobil A melaju 6 m/s dari titik 0 m mengejar Mobil B yang sudah start duluan di 20 m dengan laju 2 m/s. Geser slider waktu sampai kedua mobil tepat sejajar dan lihat apa arti titik potong dua garis di grafik x terhadap t!',
    audioUrl: '/audio/phy-05-motion-1d/04-sandbox.mp3',
    widget: {
      name: 'ChaseIntersectionSandbox',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Ketemu! Titik potong pada grafik x terhadap t artinya kedua mobil berada di posisi yang persis sama pada waktu yang sama (xA = xB). Tanpa menghafal rumus kejar-kejaran, aljabar sederhana langsung menemukan t = 5 detik di posisi 30 m!',
        audioUrl: '/audio/phy-05-motion-1d/04-correct.mp3',
      },
      incorrect: {},
    },
    conceptTags: ['titik-potong-xt', 'menyusul', 'aljabar-gerak'],
    prerequisites: ['m1d-03-vt-area'],
  },
  {
    id: 'm1d-05-flatline-spot-flaw',
    stage: 'spot_flaw',
    prompt:
      'Perhatikan baik-baik label sumbu tegak grafik ini sebelum menyimpulkan! Garisnya lurus mendatar di angka 4 selama 5 detik. Salah satu kesimpulan di bawah jatuh ke jebakan klasik salah baca sumbu. Klik kartu yang janggal!',
    audioUrl: '/audio/phy-05-motion-1d/05-spot-flaw.mp3',
    widget: {
      name: 'FlatLineAxisSpotFlaw',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Jeli banget! Kartu kanan terkecoh mengira ini grafik posisi. Padahal sumbu tegaknya adalah kecepatan v, jadi garis datar di angka 4 artinya benda terus melaju stabil 4 m/s dan berpindah sejauh 20 m!',
        audioUrl: '/audio/phy-05-motion-1d/05-correct.mp3',
      },
      incorrect: {
        honest: {
          text: 'Cek lagi kartu kiri: karena sumbu tegaknya adalah v (kecepatan), garis mendatar di 4 m/s memang berarti laju konstan dan perpindahannya luas 4 × 5 = 20 m. Bandingkan dengan kartu kanan!',
          audioUrl: '/audio/phy-05-motion-1d/05-wrong-honest.mp3',
        },
      },
    },
    conceptTags: ['jebakan-sumbu-grafik', 'grafik-vt', 'glb'],
    prerequisites: ['m1d-04-chase-intersection'],
  },
  {
    id: 'm1d-06a-drone-vt-disguise',
    stage: 'disguise',
    prompt:
      'Uji penyamaran pertama! Drone survei melaju +5 m/s selama 4 detik pertama, lalu berbalik arah -4 m/s selama 2 detik berikutnya seperti grafik v terhadap t di papan. Berapa perpindahan dan jarak tempuh drone setelah 6 detik?',
    audioUrl: '/audio/phy-05-motion-1d/06a-disguise.mp3',
    widget: {
      name: 'DroneStepVtDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Mantap! Luas di atas sumbu (+20 m) berarti maju, sedangkan luas di bawah sumbu (-8 m) berarti mundur. Jadi perpindahannya +20 ditambah minus 8 sama dengan +12 m, sementara total jarak tempuhnya 20 ditambah 8 sama dengan 28 m!',
        audioUrl: '/audio/phy-05-motion-1d/06a-correct.mp3',
      },
      incorrect: {
        both28: {
          text: 'Total jarak tempuh 28 m sudah benar, tapi ingat blok kedua ada di bawah sumbu waktu (-4 m/s) artinya drone berbalik mundur 8 m! Perpindahan harus mengurangkan arah mundur.',
          audioUrl: '/audio/phy-05-motion-1d/06a-wrong-28.mp3',
        },
        both12: {
          text: 'Perpindahan +12 m sudah pas, tapi jarak tempuh menghitung seluruh panjang lintasan bolak-balik tanpa peduli tanda minus. Jumlahkan 20 m maju dan 8 m mundur!',
          audioUrl: '/audio/phy-05-motion-1d/06a-wrong-12.mp3',
        },
      },
    },
    conceptTags: ['luas-negatif-vt', 'jarak-vs-perpindahan', 'penyamaran-drone'],
    prerequisites: ['m1d-05-flatline-spot-flaw'],
  },
  {
    id: 'm1d-06b-trains-disguise',
    stage: 'disguise',
    prompt:
      'Misi terakhir! Kereta A berangkat dari Stasiun Barat (0 m) ke Timur dengan kecepatan +20 m/s. Bersamaan, Kereta B berangkat dari Stasiun Timur (300 m) ke Barat dengan kecepatan -10 m/s. Kapan dan di mana keduanya berpapasan?',
    audioUrl: '/audio/phy-05-motion-1d/06b-disguise.mp3',
    widget: {
      name: 'TrainsMeetingDisguise',
      config: {},
    },
    feedback: {
      correct: {
        text: 'Sempurna! Cukup pakai satu prinsip inti berpapasan: posisi sama (xA = xB), jadi 20t = 300 - 10t. Ketemu 30t = 300 alias t = 10 detik, tepat di 200 m dari Stasiun Barat. Fondasi Kinematika gerak lurusmu tuntas!',
        audioUrl: '/audio/phy-05-motion-1d/06b-correct.mp3',
      },
      incorrect: {
        t15: {
          text: 'Angka 15 detik biasanya muncul kalau cuma dibagi 20 m/s seolah Kereta B diam. Padahal Kereta B juga melaju mendekat dari Timur 10 m/s, jadi keduanya bertemu lebih cepat!',
          audioUrl: '/audio/phy-05-motion-1d/06b-wrong-15.mp3',
        },
        x100: {
          text: 'Waktunya 10 detik sudah tepat! Tapi hati-hati menukar posisi: 100 m itu jarak tempuh Kereta B dari Timur. Diukur dari Stasiun Barat, Kereta A yang lebih cepat sudah menempuh 20 × 10 = 200 m!',
          audioUrl: '/audio/phy-05-motion-1d/06b-wrong-100.mp3',
        },
      },
    },
    conceptTags: ['berpapasan', 'titik-potong-xt', 'penyamaran-kereta'],
    prerequisites: ['m1d-06a-drone-vt-disguise'],
  },
]
