import type { LearningStep, PlatformFeature } from '../types/domain'

export const PLATFORM_FEATURES: PlatformFeature[] = [
  {
    id: 'nol-rumus-instan',
    title: 'Nol Rumus Jatuh dari Langit',
    description:
      'Setiap konsep kita turunkan pelan-pelan dari masalah nyata, bukan dilempar jadi hafalan instan yang bikin bingung.',
    iconName: 'book',
  },
  {
    id: 'simulasi-papan-tulis',
    title: 'Simulasi Papan Tulis 60fps',
    description:
      'Eksperimen langsung di kanvas interaktif: geser panah, putar sudut, dan lihat reaksinya detik itu juga, bukan sekadar baca teks statis.',
    iconName: 'barChart',
  },
  {
    id: 'bongkar-miskonsepsi',
    title: 'Bongkar Miskonsepsi',
    description:
      'Latih instingmu dengan mencari bagian yang janggal di catatan siswa sebelum buru-buru menyimpulkan atau menghafal.',
    iconName: 'shield',
  },
  {
    id: 'latihan-anti-spoiler',
    title: 'Studio Latihan Anti-Spoiler',
    description:
      'Kalau salah hitung, kamu langsung lihat efek fisisnya di simulasi tanpa langsung dibocorkan kuncinya — biar makin nempel di kepala.',
    iconName: 'target',
  },
  {
    id: 'peta-fog-of-war',
    title: 'Peta Belajar Fog-of-War',
    description:
      'Progres terbuka bertahap dari fondasi ke cabang lanjutan sesuai pemahamanmu, jadi nggak perlu pusing lihat daftar bab yang numpuk.',
    iconName: 'calendar',
  },
  {
    id: 'mandiri-tanpa-video',
    title: 'Mandiri Tanpa Video Panjang',
    description:
      'Cukup teks mikro ringkas 2–3 kalimat per layar ditambah efek suara papan tulis yang bikin pikiran tetap fokus.',
    iconName: 'users',
  },
]

export const LEARNING_STEPS: LearningStep[] = [
  {
    stepNumber: '01',
    title: 'Buka Peta Belajar',
    description:
      'Mulai dari titik fondasi di Peta Belajar tanpa perlu bingung milih kelas atau paket belajar.',
  },
  {
    stepNumber: '02',
    title: 'Utak-Atik Simulasi',
    description:
      'Rasakan dulu masalah dunia nyatanya, lalu geser kontrol langsung di papan tulis interaktif.',
  },
  {
    stepNumber: '03',
    title: 'Temukan Pola & Jebakan',
    description:
      'Bongkar miskonsepsi yang sering bikin keliru sebelum menempelkan istilah resminya.',
  },
  {
    stepNumber: '04',
    title: 'Uji di Studio Latihan',
    description:
      'Selesaikan tantangan parametrik sampai intuisi dan hitungannya benar-benar nyambung.',
  },
]
