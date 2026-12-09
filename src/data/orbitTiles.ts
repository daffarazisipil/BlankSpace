export type ScienceTileIconKind =
  | 'atom'
  | 'prism'
  | 'magnet'
  | 'flask'
  | 'dna'
  | 'planet'
  | 'graph'
  | 'wave'

export interface ScienceTileItem {
  id: string
  code: string
  shortTitle: string
  subject: string
  status: 'active' | 'soon'
  statusLabel: string
  approachHeadline: string
  approachDescription: string
  ringIndex: 0 | 1 | 2
  initialAngleDeg: number
  speedRadPerSec: number
  accentHex: string
  surfaceBg: string
  iconKind: ScienceTileIconKind
}

export const SCIENCE_ORBIT_TILES: ScienceTileItem[] = [
  {
    id: 'tile-atom',
    code: 'FISIKA',
    shortTitle: 'Fisika',
    subject: 'Fondasi, Vektor & Gerak',
    status: 'active',
    statusLabel: 'Aktif · 9 Modul & Studio Latihan Interaktif',
    approachHeadline: 'Mulai dari pertanyaan sederhana, turun ke logika gerak 2 dimensi.',
    approachDescription:
      'Kita nggak mulai dari daftar rumus. Kamu bakal mengotak-atik alat ukur, panah vektor, grafik kecepatan, sampai gerak parabola lewat papan tulis interaktif dan studio latihan parametrik.',
    ringIndex: 0,
    initialAngleDeg: -92,
    speedRadPerSec: -0.085,
    accentHex: '#4ade80',
    surfaceBg: 'linear-gradient(145deg, #dcfce7 0%, #86efac 48%, #16a34a 100%)',
    iconKind: 'atom',
  },
  {
    id: 'tile-prism',
    code: 'OPTIKA',
    shortTitle: 'Optika & Cahaya',
    subject: 'Pembiasan & Spektrum',
    status: 'soon',
    statusLabel: 'Sedang Disiapkan di Kanvas Belajar',
    approachHeadline: 'Melihat cara cahaya berbelok lewat eksperimen cermin dan lensa.',
    approachDescription:
      'Nantinya kamu bakal menembakkan berkas cahaya langsung di papan tulis gelap untuk melihat kenapa sendok tampak bengkok di air dan gimana lensa membentuk bayangan.',
    ringIndex: 1,
    initialAngleDeg: -156,
    speedRadPerSec: -0.068,
    accentHex: '#fb923c',
    surfaceBg: 'linear-gradient(145deg, #ffedd5 0%, #fb923c 52%, #c2410c 100%)',
    iconKind: 'prism',
  },
  {
    id: 'tile-magnet',
    code: 'LISTRIK',
    shortTitle: 'Listrik & Magnet',
    subject: 'Rangkaian & Medan',
    status: 'soon',
    statusLabel: 'Sedang Disiapkan di Kanvas Belajar',
    approachHeadline: 'Membayangkan aliran listrik seperti pipa air dan medan tak terlihat.',
    approachDescription:
      'Alih-alih menghafal aturan rangkaian seri-paralel, kita akan mensimulasikan aliran muatan, tegangan, dan magnet dari gejala nyata yang bisa kamu sentuh dan uji langsung.',
    ringIndex: 0,
    initialAngleDeg: 14,
    speedRadPerSec: -0.085,
    accentHex: '#f87171',
    surfaceBg: 'linear-gradient(145deg, #fee2e2 0%, #ef4444 55%, #991b1b 100%)',
    iconKind: 'magnet',
  },
  {
    id: 'tile-flask',
    code: 'KIMIA',
    shortTitle: 'Kimia Reaksi',
    subject: 'Partikel & Perubahan Zat',
    status: 'soon',
    statusLabel: 'Sedang Disiapkan di Kanvas Belajar',
    approachHeadline: 'Menonton tumbukan partikel sebelum menulis persamaan reaksi.',
    approachDescription:
      'Setiap konsep reaksi, mol, dan ikatan akan dibangun dari visualisasi partikel 2D agar kamu paham kenapa zat bisa berubah wujud dan saling bereaksi.',
    ringIndex: 2,
    initialAngleDeg: 142,
    speedRadPerSec: -0.054,
    accentHex: '#2dd4bf',
    surfaceBg: 'linear-gradient(145deg, #ccfbf1 0%, #14b8a6 54%, #115e59 100%)',
    iconKind: 'flask',
  },
  {
    id: 'tile-dna',
    code: 'BIOLOGI',
    shortTitle: 'Biologi & Sel',
    subject: 'Mekanisme Makhluk Hidup',
    status: 'soon',
    statusLabel: 'Sedang Disiapkan di Kanvas Belajar',
    approachHeadline: 'Memahami cara kerja sel dan pewarisan sifat lewat simulasi hidup.',
    approachDescription:
      'Bukan hafalan nama organel dari buku tebal — kita bakal melihat bagaimana sistem tubuh dan sel merespons perubahan lingkungan langkah demi langkah.',
    ringIndex: 0,
    initialAngleDeg: 94,
    speedRadPerSec: -0.085,
    accentHex: '#f472b6',
    surfaceBg: 'linear-gradient(145deg, #fce7f3 0%, #ec4899 54%, #9d174d 100%)',
    iconKind: 'dna',
  },
  {
    id: 'tile-planet',
    code: 'ASTRONOMI',
    shortTitle: 'Alam & Tata Surya',
    subject: 'Orbit & Gravitasi',
    status: 'soon',
    statusLabel: 'Sedang Disiapkan di Kanvas Belajar',
    approachHeadline: 'Mencari tahu kenapa bulan terus mengorbit dan nggak jatuh ke bumi.',
    approachDescription:
      'Menghubungkan gerak parabola di bumi dengan orbit planet di luar angkasa menggunakan simulasi gravitasi interaktif yang bisa kamu ubah kecepatan awalnya.',
    ringIndex: 1,
    initialAngleDeg: 120,
    speedRadPerSec: -0.068,
    accentHex: '#60a5fa',
    surfaceBg: 'linear-gradient(145deg, #dbeafe 0%, #3b82f6 52%, #1d4ed8 100%)',
    iconKind: 'planet',
  },
  {
    id: 'tile-graph',
    code: 'KALKULUS',
    shortTitle: 'Fungsi & Perubahan',
    subject: 'Grafik, Limit & Turunan',
    status: 'soon',
    statusLabel: 'Sedang Disiapkan di Kanvas Belajar',
    approachHeadline: 'Melihat kemiringan kurva dan luas daerah sebelum menyentuh simbol rumit.',
    approachDescription:
      'Turunan dan integral bukan sihir simbol. Kita akan menurunkannya dari ide sesederhana spidometer mobil dan luas petak di bawah grafik.',
    ringIndex: 1,
    initialAngleDeg: 56,
    speedRadPerSec: -0.068,
    accentHex: '#facc15',
    surfaceBg: 'linear-gradient(145deg, #fef9c3 0%, #eab308 56%, #a16207 100%)',
    iconKind: 'graph',
  },
  {
    id: 'tile-wave',
    code: 'ALJABAR',
    shortTitle: 'Penalaran & Pola',
    subject: 'Aljabar & Gelombang',
    status: 'soon',
    statusLabel: 'Sedang Disiapkan di Kanvas Belajar',
    approachHeadline: 'Mengubah teka-teki pola sehari-hari menjadi bahasa matematika yang jernih.',
    approachDescription:
      'Belajar melihat keseimbangan persamaan dan pola gelombang lewat timbangan visual serta kanvas grafik yang langsung merespons setiap angka yang kamu ubah.',
    ringIndex: 2,
    initialAngleDeg: -198,
    speedRadPerSec: -0.054,
    accentHex: '#c084fc',
    surfaceBg: 'linear-gradient(145deg, #f3e8ff 0%, #a855f7 54%, #6b21a8 100%)',
    iconKind: 'wave',
  },
]
