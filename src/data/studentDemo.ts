import type {
  AttendanceRecord,
  PracticeExercise,
  StudentProfile,
  StudyMaterial,
  StudyOutcome,
} from '../types/domain'
import { KINEMATICS_GLB_GLBB_QUESTIONS } from './kinematicsPractice'
import { KINEMATICS_QUANTITIES_QUESTIONS } from './kinematicsQuantitiesPractice'
import { VECTOR_DRAWING_QUESTIONS, VECTOR_RESULTANT_QUESTIONS } from './vectorPractice'

export const STUDENT_DEMO_PROFILE: StudentProfile = {
  name: 'Nadia Putri Maharani',
  gradeLabel: 'Kelas 11 SMA',
  level: 'SMA',
  schoolName: 'SMA Negeri 5 Bandung (Profil Demo)',
  email: 'nadia.putri@demo-blankspace.id',
}

export const STUDENT_STUDY_MATERIALS: StudyMaterial[] = [
  {
    id: 'mat-besaran-satuan',
    title: 'Besaran dan Satuan: Fundamental Fisika Tanpa Hafalan',
    subject: 'Fisika',
    chapterLabel: 'Bab 0 · Fundamental',
    level: 'SMA',
    updatedAtLabel: 'Baru ditambahkan hari ini',
    readingMinutes: 16,
    status: 'Sedang Dibaca',
    summaryOverview:
      'Membangun fondasi Fisika SMA secara fundamental: membedakan besaran dan satuan, menguasai 7 besaran pokok SI lewat trik huruf depan bahasa Inggris, hingga menurunkan satuan 7 besaran turunan secara mandiri dari definisinya.',
    summaryPoints: [
      'Besaran vs Satuan: Besaran adalah sesuatu yang memiliki nilai dan dapat diukur, sedangkan Satuan adalah pembanding atau identitas besaran (tanpa satuan, angka 10 dan 100 tak bisa dibandingkan).',
      '7 Besaran Pokok SI ("Founding Fathers"): Massa (m, kg), Panjang (l, m), Waktu (t, s), Suhu (T, Kelvin, bukan Celcius), Kuat Arus (i/I, A), Jumlah Zat (n, mol), Intensitas Cahaya (I, cd).',
      'Trik anti-hafalan simbol: hampir seluruh simbol fisika berasal dari huruf depan bahasa Inggrisnya (Mass → m, Length → l, Velocity → v, Force → F, Work → W, Power → P), kecuali Massa Jenis memakai huruf Yunani ρ (rho).',
      'Menentukan satuan besaran turunan cukup lewat alur 3 langkah: Pahami Definisi → Tulis Rumus → Substitusi Satuan Pokok (misal: a = Δv/Δt → m/s², F = m·a → kg·m/s² = Newton, W = F·s → N·m = Joule, P = W/t → J/s = Watt).',
      'Perhatikan huruf besar vs kecil dan konteks soal: v (kecepatan) ≠ V (volume), t (waktu) ≠ T (suhu), serta P bisa berarti Daya (Power) atau Tekanan (Pressure).',
    ],
    summaryItems: [
      {
        heading: 'Poin 1: Bedakan Besaran dan Satuan.',
        body: 'Besaran adalah sesuatu yang memiliki nilai dan dapat diukur, sedangkan Satuan adalah pembanding atau identitas besaran. Tanpa satuan, angka 10 dan 100 tidak pernah bisa dibandingkan (misalnya 10 meter lebih panjang daripada 100 sentimeter).',
      },
      {
        heading: 'Poin 2: Kuasai 7 Besaran Pokok SI ("Founding Fathers").',
        body: 'Seluruh satuan fisika lain diturunkan dari 7 besaran pokok SI berikut (perhatikan satuan SI suhu adalah Kelvin, bukan Celcius):',
        alignedLatex:
          'm\\;(\\text{kg}),\\quad l\\;(\\text{m}),\\quad t\\;(\\text{s}),\\quad T\\;(\\text{K}) \\\\ i\\;(\\text{A}),\\quad n\\;(\\text{mol}),\\quad I\\;(\\text{cd})',
      },
      {
        heading: 'Poin 3: Trik anti-hafalan simbol fisika.',
        body: 'Hampir semua simbol fisika diambil dari huruf depan bahasa Inggrisnya (Mass -> m, Length -> l, Velocity -> v, Force -> F, Work -> W, Power -> P), kecuali Massa Jenis (Density) yang memakai huruf Yunani rho:',
        alignedLatex: '\\rho &= \\frac{m}{V} \\quad\\longrightarrow\\quad \\frac{\\text{kg}}{\\text{m}^3}',
      },
      {
        heading: 'Poin 4: Turunkan satuan turunan lewat alur 3 langkah.',
        body: 'Cukup pahami definisi lalu tulis rumus dan substitusikan satuan pokoknya, tanpa perlu menghafal satu per satu:',
        alignedLatex:
          'a &= \\frac{\\Delta v}{\\Delta t} = \\frac{\\text{m/s}}{\\text{s}} = \\text{m/s}^2 \\\\ F &= m \\cdot a = \\text{kg}\\cdot\\text{m/s}^2 = \\text{Newton (N)} \\\\ W &= F \\cdot s = \\text{N}\\cdot\\text{m} = \\text{Joule (J)} \\\\ P &= \\frac{W}{t} = \\frac{\\text{J}}{\\text{s}} = \\text{Watt (W)}',
      },
      {
        heading: 'Poin 5: Waspadai huruf besar vs kecil dan konteks soal.',
        body: 'Jangan sampai tertukar antara simbol yang bentuk hurufnya mirip: v (kecepatan) berbeda dengan V (volume), t (waktu) berbeda dengan T (suhu), serta P bisa berarti Daya (Power) atau Tekanan (Pressure) tergantung konteks bab.',
      },
    ],
    labType: 'units-quantities',
    scientistStory: {
      eraLabel: 'Fisika SMA · Pondasi Fundamental (Alternatifa + Ilmuwan)',
      personaTitle:
        'Fisika itu tidak susah — kuncinya mulai dari fundamental (dasar) dulu, baru komprehensif',
      observationNarrative:
        'Banyak siswa langsung gentar melihat puluhan rumus dan satuan fisika karena mencoba menghafal semuanya sekaligus. Padahal seluruh bangunan fisika bertumpu pada 7 besaran dasar ("Founding Fathers") saja — sisanya bisa kamu turunkan sendiri cuma dari memahami definisinya!',
      mysteryQuestion:
        'Bagaimana cara menentukan simbol dan satuan besaran turunan seperti percepatan, gaya, usaha, massa jenis, hingga daya secara mandiri tanpa harus menghafal tabelnya?',
      experimentGoal:
        'Jelajahi 7 besaran turunan dari Level 1 sampai Level 3 lewat alur 3 langkah (Definisi → Rumus → Satuan), lalu uji kemampuanmu merakit satuan sendiri di Level 4!',
    },
    guidedLesson: {
      pedagogyBadge: 'Gaya Alternatifa · 5 Tahap',
      macroContext:
        'Sebelum melompat ke bab gerak, gaya, atau vektor, kita kenalan dulu dengan bahasa dasarnya ("tak kenal maka taaruf"). Setiap hal di alam yang punya nilai dan bisa diukur disebut Besaran, dan pembanding yang memberi identitas pada nilainya disebut Satuan. Dari sini, seluruh besaran terbagi menjadi dua keluarga: Pokok dan Turunan.',
      conceptRoot: {
        term: 'Besaran & Satuan (SI)',
        definition:
          'Besaran = sesuatu yang punya nilai dan dapat diukur; Satuan = pembanding / identitas pengukuran.',
        branches: [
          {
            id: 'pokok',
            term: 'Besaran Pokok (7 SI)',
            tagline: '"Founding Fathers" — berdiri sendiri, tak berasal dari besaran lain',
            examples: ['Massa (kg)', 'Panjang (m)', 'Waktu (s)', 'Suhu (K)', 'Arus (A)', 'Mol', 'Candela'],
          },
          {
            id: 'turunan',
            term: 'Besaran Turunan',
            tagline: 'Hasil gabungan besaran pokok lewat operasi kali, bagi, atau pangkat',
            examples: [
              'Kecepatan (m/s)',
              'Percepatan (m/s²)',
              'Gaya (N)',
              'Usaha (J)',
              'Volume (m³)',
              'Massa Jenis (kg/m³)',
              'Daya (Watt)',
            ],
            isFocus: true,
          },
        ],
      },
      concreteAnalogies: [
        {
          id: 'wait-30-min',
          title: 'Menunggu 30 Menit (Waktu)',
          categoryLabel: 'Contoh 1 · Apa Itu Besaran?',
          scenario:
            'Bayangkan kamu janjian dijemput teman, lalu kamu catat jam janjinya di jam tangan. Begitu ia datang telat 30 menit, waktu tunggu itu punya angka nilai (30) dan bisa diukur dengan jam — itulah bukti bahwa waktu adalah Besaran.',
          takeaway:
            'Syarat sebuah besaran cuma dua: punya nilai angka dan bisa diukur alat ukur.',
        },
        {
          id: 'unit-identity',
          title: 'Kayu 10 vs 100 (Satuan)',
          categoryLabel: 'Contoh 2 · Kenapa Satuan Itu Identitas?',
          scenario:
            'Kalau ada dua batang kayu bertuliskan "10" dan "100" tanpa satuan, kita tidak bisa menyimpulkan mana yang lebih panjang! Begitu satuannya dibuka — ternyata 10 meter vs 100 cm (= 1 meter) — justru 10 meter jauh lebih panjang.',
          takeaway:
            'Satuan adalah pembanding yang membuat sebuah angka fisika punya makna yang jelas.',
        },
        {
          id: 'define-not-memorize',
          title: 'Turunkan Sendiri Tanpa Hafal',
          categoryLabel: 'Contoh 3 · Definisi → Rumus → Satuan',
          scenario:
            'Kamu lupa satuan Daya? Cukup ingat definisinya: "usaha per satuan waktu". Usaha satuannya Joule (J), kata "per" artinya bagi (/), waktu satuannya sekon (s) ⇒ langsung ketemu J/s alias Watt!',
          takeaway:
            'Pahami definisinya, otomatis rumusnya ketemu, dan satuannya langsung jatuh ke tanganmu.',
        },
      ],
      notationNotes: [
        {
          label: 'Trik Huruf Depan Bahasa Inggris',
          detail:
            'Mass → m, Length → l, Time → t, Temperature → T, Velocity → v, Acceleration → a, Force → F, Work → W, Volume → V, Power → P. Pengecualian utama: Massa Jenis pakai ρ (rho).',
        },
        {
          label: 'Simbol Perpindahan Fleksibel',
          detail:
            'Di berbagai buku atau soal, perpindahan bisa ditulis s, d (displacement), atau Δx. Jangan panik — apa pun hurufnya, selama menyatakan perpindahan satuannya tetap meter (m).',
        },
        {
          label: 'Peka Terhadap Konteks & Huruf Besar',
          detail:
            'v kecil = kecepatan, V besar = volume; t kecil = waktu, T besar = suhu; F besar = gaya umum, f kecil = gaya gesek (friction); P bisa Daya (Power) atau Tekanan (Pressure).',
        },
      ],
      pitfalls: [
        {
          id: 'pitfall-kelvin',
          title: 'Mengira Satuan SI Suhu adalah Celcius (°C)',
          wrongSummary:
            'Karena sehari-hari kita memakai Celcius, siswa sering langsung memasukkan angka °C ke rumus gas ideal atau termodinamika tanpa konversi, sehingga hasil akhirnya meleset jauh.',
          rightSummary:
            'Satuan Internasional (SI) untuk suhu adalah Kelvin (K). Selalu tambahkan 273 untuk mengubah °C menjadi K (contoh: 27 °C = 300 K).',
          mentorTip:
            'Tandai merah di catatanmu: "Suhu SI = Kelvin (K)", terutama saat nanti bertemu bab Termodinamika!',
        },
        {
          id: 'pitfall-twin-symbols',
          title: 'Tertukar Simbol Kembar (v vs V, t vs T, ρ vs d)',
          wrongSummary:
            'Menulis simbol sembarangan tanpa membedakan huruf besar/kecil membuat kecepatan (v) tertukar dengan volume (V), atau waktu (t) tertukar dengan suhu (T).',
          rightSummary:
            'Biasakan disiplin menulis huruf kecil/besar sesuai konteks, dan ingat massa jenis memakai simbol Yunani ρ (dibaca rho), bukan huruf d.',
          mentorTip:
            'Kalau ragu di tengah soal, selalu cek satuan di samping angkanya — m/s pasti kecepatan, m³ pasti volume!',
        },
      ],
      nextChapterBridges: [
        {
          chapter: 'Bab 1 · Bagian 1: Vektor (Skalar vs Vektor)',
          reason:
            'Setelah tahu apa itu Besaran (Pokok & Turunan), di Bab 1 kita membagi besaran dari sudut pandang lain: yang punya arah (Vektor) vs yang hanya punya nilai (Skalar).',
        },
        {
          chapter: 'Kinematika & Dinamika (Hukum Newton)',
          reason:
            'Seluruh besaran turunan yang baru kita turunkan hari ini (v, a, F, W, P) akan menjadi tokoh utama di bab Gerak Lurus, Gaya, serta Usaha & Energi.',
        },
        {
          chapter: 'Termodinamika & Fluida',
          reason:
            'Konversi suhu ke Kelvin (K) dan konsep massa jenis (ρ = m/V) langsung dipakai saat menghitung tekanan fluida dan proses gas ideal.',
        },
      ],
    },
    discoveryCheck: {
      prompt:
        'Tanpa melihat tabel hafalan: diketahui definisi Gaya adalah "berbanding lurus dengan massa (kg) dan percepatan (m/s²)", serta Usaha adalah "berbanding lurus dengan gaya (N) dan perpindahan (m)". Manakah satuan SI yang TEPAT untuk Usaha?',
      options: [
        {
          id: 'a',
          label: 'N/m (Newton per meter)',
          isCorrect: false,
          explanation:
            'Hati-hati pada kata "berbanding lurus" — artinya dikali (F × s), bukan dibagi (F / s).',
        },
        {
          id: 'b',
          label: 'N·m atau disebut juga Joule (J)',
          isCorrect: true,
          explanation:
            'Tepat sekali! Karena Usaha berbanding lurus dengan gaya dan perpindahan, rumusnya W = F × s ⇒ N × m = N·m, yang dikenal dengan nama lain Joule (J)!',
        },
        {
          id: 'c',
          label: 'J/s atau disebut juga Watt (W)',
          isCorrect: false,
          explanation:
            'J/s (Watt) adalah satuan Daya (P = W / t, usaha per satuan waktu), satu tingkat setelah Usaha.',
        },
      ],
    },
    relatedPracticeId: 'prac-besaran-satuan',
  },
  {
    id: 'mat-vektor',
    title: 'Vektor: Pengertian & Cara Menggambar Resultan',
    subject: 'Fisika',
    chapterLabel: 'Bab 1 · Bagian 1',
    level: 'SMA',
    updatedAtLabel: 'Baru ditambahkan hari ini',
    readingMinutes: 18,
    status: 'Sedang Dibaca',
    summaryOverview:
      'Memahami perbedaan skalar dan vektor dari fenomena nyata, membedah anatomi anak panah, hingga mahir menggambar resultan dengan Metode Poligon dan Jajar Genjang di kertas kotak sebelum masuk ke rumus hitung.',
    summaryPoints: [
      'Besaran terbagi dua: Skalar (hanya punya nilai, misal massa dan waktu) dan Vektor (punya nilai sekaligus arah, misal kecepatan, gaya, dan percepatan).',
      'Anatomi panah vektor: titik pangkal = posisi awal, panjang garis = besar nilai secara proporsional, dan ujung panah = arah (kanan/atas +, kiri/bawah −).',
      'Metode Poligon (ujung ketemu pangkal): sambung ujung panah pertama ke pangkal panah berikutnya, lalu tarik resultan dari pangkal awal ke ujung akhir.',
      'Metode Jajar Genjang (pangkal ketemu pangkal): tempelkan kedua pangkal menjadi satu lalu tarik garis bantu putus-putus sejajar; hasilnya selalu identik dengan Poligon.',
      'Vektor negatif (−b): tanda minus di depan vektor berarti arah panahnya dibalik 180° dengan panjang tetap sama.',
    ],
    summaryItems: [
      {
        heading: 'Poin 1: Bedakan besaran Skalar dan Vektor.',
        body: 'Besaran Skalar hanya memiliki nilai tanpa arah (contoh: jarak, kelajuan, massa, waktu), sedangkan besaran Vektor memiliki nilai sekaligus arah (contoh: perpindahan, kecepatan, gaya, percepatan).',
      },
      {
        heading: 'Poin 2: Pahami 3 bagian anak panah vektor.',
        body: 'Titik pangkal menandai posisi awal, panjang garis menyatakan besar nilai secara proporsional, dan ujung panah menunjukkan arah gerak (kanan/atas bernilai positif, kiri/bawah bernilai negatif).',
      },
      {
        heading: 'Poin 3: Metode Poligon (ujung ketemu pangkal).',
        body: 'Sambung pangkal vektor berikutnya tepat di ujung panah vektor sebelumnya, lalu tarik garis resultan lurus dari pangkal paling awal menuju ujung paling akhir:',
        alignedLatex: '\\vec{R} &= \\vec{a} + \\vec{b}',
      },
      {
        heading: 'Poin 4: Metode Jajar Genjang (pangkal ketemu pangkal).',
        body: 'Tempelkan kedua titik pangkal menjadi satu, tarik garis bantu putus-putus sejajar di kedua sisi, lalu tarik diagonal dari titik pangkal bersama. Panjang dan arah resultannya selalu identik dengan Metode Poligon.',
      },
      {
        heading: 'Poin 5: Makna tanda minus pada vektor.',
        body: 'Tanda minus di depan vektor artinya arah panah dibalik 180 derajat dengan panjang tetap sama, sehingga pengurangan vektor berubah menjadi penjumlahan dengan vektor lawannya:',
        alignedLatex: '\\vec{a} - \\vec{b} &= \\vec{a} + (-\\vec{b})',
      },
    ],
    labType: 'vector',
    scientistStory: {
      eraLabel: 'Fisika Dasar · Modul Standar Alternatifa + Ilmuwan',
      personaTitle:
        'Sebelum menghitung rumus, mari kita pahami kenapa arah sangat menentukan dalam fisika',
      observationNarrative:
        'Fisika pada dasarnya mengamati alam, perubahan benda terhadap waktu, lalu mengukurnya menjadi besaran. Namun saat kamu mendorong meja dengan gaya 20 Newton, angka 20 saja belum cukup — mendorong ke kanan dan mendorong ke kiri menghasilkan gerakan yang benar-benar berlawanan!',
      mysteryQuestion:
        'Kalau dua gaya atau dua kecepatan bekerja bersamaan — bahkan dalam arah yang miring — bagaimana cara menggambar hasil gabungannya tanpa salah arah?',
      experimentGoal:
        'Ikuti tangga contoh dari Level 1 sampai Level 4 di papan kotak di bawah. Klik "Mundur / Lanjut" untuk melihat gambar tumbuh tahap demi tahap, lalu coba geser sudut α di Level 4!',
    },
    guidedLesson: {
      pedagogyBadge: 'Gaya Alternatifa · 5 Tahap',
      macroContext:
        'Di fisika, kita selalu mulai dari mengamati alam dan mengukur apa yang berubah. Segala sesuatu yang punya nilai dan bisa diukur disebut Besaran. Nah, dari induk "Besaran" inilah muncul dua cabang penting: ada yang cukup tahu angkanya saja (Skalar), dan ada yang wajib tahu arahnya juga (Vektor).',
      conceptRoot: {
        term: 'Besaran Fisis',
        definition: 'Segala sesuatu yang memiliki nilai dan dapat diukur.',
        branches: [
          {
            id: 'skalar',
            term: 'Skalar',
            tagline: 'Punya NILAI saja (tidak butuh arah)',
            examples: ['Massa (2 kg)', 'Waktu (15 s)', 'Suhu (30 °C)', 'Jarak (5 m)'],
          },
          {
            id: 'vektor',
            term: 'Vektor',
            tagline: 'Punya NILAI + ARAH sekaligus',
            examples: ['Kecepatan (10 m/s ke kanan)', 'Gaya (20 N ke timur)', 'Percepatan', 'Perpindahan'],
            isFocus: true,
          },
        ],
      },
      concreteAnalogies: [
        {
          id: 'speed-compare',
          title: 'Motor 10 m/s vs 15 m/s',
          categoryLabel: 'Contoh 1 · Nilai & Proporsi Panjang',
          scenario:
            'Bayangkan dua motor sama-sama melaju ke kanan: motor A berkecepatan 10 m/s dan motor B berkecepatan 15 m/s. Karena arahnya sama-sama ke kanan, perbedaannya terlihat dari panjang anak panah — panah 15 m/s digambar lebih panjang daripada 10 m/s.',
          takeaway:
            'Panjang panah mewakili besarnya nilai. Semakin besar nilainya, semakin panjang garisnya.',
        },
        {
          id: 'compass-dir',
          title: 'Ke Kanan (+) vs Ke Kiri (−)',
          categoryLabel: 'Contoh 2 · Arah & Tanda Kartesius',
          scenario:
            'Dua orang mendorong gerobak dengan tenaga sama persis, 10 m/s ke timur (kanan) dan 10 m/s ke barat (kiri). Nilainya sama-sama 10, tapi secara fisika vektornya BERBEDA karena arahnya berlawanan — satu bertanda +10, satunya −10.',
          takeaway:
            'Pada vektor, mengubah arah (meski angkanya sama) berarti mengubah vektor itu sendiri.',
        },
        {
          id: 'mass-vs-force',
          title: 'Beras 5 kg vs Dorongan 5 N',
          categoryLabel: 'Contoh 3 · Beda Skalar vs Vektor',
          scenario:
            'Saat membeli beras 5 kg, penjual tidak pernah bertanya "5 kg ke arah utara atau selatan?" karena massa adalah Skalar. Sebaliknya, saat mendorong lemari 50 N, arah dorongan menentukan apakah lemari bergeser ke depan atau justru menabrak tembok.',
          takeaway:
            'Tanya satu hal sederhana: "Apakah arahnya memengaruhi kejadiannya?" Jika ya, itu Vektor!',
        },
      ],
      notationNotes: [
        {
          label: 'Penulisan Tangan yang Praktis',
          detail:
            'Di buku cetak, vektor sering ditulis huruf tebal (a, b). Saat menulis di buku catatan, pakai saja huruf kecil dengan panah kecil di atasnya — paling cepat dan anti-bingung.',
        },
        {
          label: 'Acuan Tanda (+ / −)',
          detail:
            'Ikuti kebiasaan sumbu Kartesius: arah ke kanan atau ke atas dianggap positif (+), sedangkan ke kiri atau ke bawah negatif (−).',
        },
        {
          label: 'Proporsional, Bukan Stres Milimeter',
          detail:
            'Di kertas kotak kita bisa menghitung kotak dengan rapi. Saat ujian di kertas polos, kamu tidak harus mengukur sampai milimeter — cukup pastikan 15 m/s terlihat lebih panjang daripada 10 m/s.',
        },
      ],
      pitfalls: [
        {
          id: 'pitfall-method',
          title: 'Tertukar Aturan Sambung: Poligon vs Jajar Genjang',
          wrongSummary:
            'Niatnya memakai Metode Jajar Genjang, tetapi panah b malah ditaruh di ujung panah a (ujung ketemu pangkal), sehingga tidak membentuk sudut pangkal bersama.',
          rightSummary:
            'Untuk Jajar Genjang, tempelkan kedua titik pangkal di satu titik yang sama (pangkal ketemu pangkal), baru tarik garis bantu putus-putus merah yang sejajar.',
          mentorTip:
            'Hafalkan satu kalimat pendek: "Poligon = sambung kereta (ujung–pangkal), Jajar Genjang = berangkat bareng (pangkal–pangkal)."',
        },
        {
          id: 'pitfall-minus',
          title: 'Lupa Membalik Arah Saat Ada Tanda Minus (−b)',
          wrongSummary:
            'Pada soal a − b, panah b tetap digambar mengarah ke atas seperti gambar soal asli, sehingga arah panah resultannya ikut salah total.',
          rightSummary:
            'Begitu melihat tanda minus di depan b, langsung putar arah panahnya 180° (dari ke atas menjadi ke bawah) dengan jumlah kotak/panjang yang tetap sama.',
          mentorTip:
            'Lingkari dulu setiap tanda minus sebelum menggambar — anggap tanda minus sebagai perintah "balik kanan!".',
        },
      ],
      nextChapterBridges: [
        {
          chapter: 'Sesi Berikutnya: Menghitung Besar Resultan',
          reason:
            'Setelah lancar menggambar poligon & jajar genjang, baru kita hitung panjang panah merahnya pakai Pythagoras (untuk sudut 90°) dan Aturan Kosinus (untuk sudut miring α).',
        },
        {
          chapter: 'Hukum Newton & Dinamika Gaya',
          reason:
            'Setiap soal gaya gesek, gaya normal, dan tegangan tali di bidang miring selalu dimulai dengan menggambar diagram vektor gaya yang tepat.',
        },
        {
          chapter: 'Momentum & Impuls',
          reason:
            'Tumbukan dua benda dari arah berlawanan wajib menggunakan tanda vektor (+ / −) agar arah gerak setelah tumbukan tidak keliru.',
        },
      ],
    },
    discoveryCheck: {
      prompt:
        'Misalkan vektor a mengarah 3 kotak ke kanan dan vektor b mengarah 3 kotak ke atas. Jika kamu ingin menggambar a + b dengan Metode Jajar Genjang, posisi awal mana yang TEPAT?',
      options: [
        {
          id: 'a',
          label: 'Pangkal b ditempel di ujung panah a, lalu ditarik garis dari pangkal a ke ujung b',
          isCorrect: false,
          explanation:
            'Hampir tepat hasilnya, tapi cara "ujung ketemu pangkal" itu adalah Metode Poligon, bukan Metode Jajar Genjang!',
        },
        {
          id: 'b',
          label:
            'Pangkal a dan pangkal b ditempel di titik yang sama, buat garis bantu putus-putus sejajar, lalu tarik diagonal merah dari titik pangkal bersama',
          isCorrect: true,
          explanation:
            'Tepat sekali! Ciri khas Metode Jajar Genjang adalah pangkal ketemu pangkal + garis bantu putus-putus sejajar. Dan seperti yang kita buktikan di Level 3, panah resultan akhirnya persis sama dengan Metode Poligon!',
        },
        {
          id: 'c',
          label: 'Arah b harus dibalik ke bawah dulu sebelum digambar',
          isCorrect: false,
          explanation:
            'Membalik arah hanya dilakukan kalau ada tanda minus (−b). Karena soal meminta a + b, arah b tetap ke atas.',
        },
      ],
    },
    relatedPracticeId: 'prac-vektor',
  },
  {
    id: 'mat-vektor-resultan',
    title: 'Vektor: Menghitung Resultan Jajar Genjang dari Pythagoras',
    subject: 'Fisika',
    chapterLabel: 'Bab 1 · Bagian 2',
    level: 'SMA',
    updatedAtLabel: 'Baru ditambahkan hari ini',
    readingMinutes: 14,
    status: 'Sedang Dibaca',
    summaryOverview:
      'Menurunkan rumus panjang resultan dua vektor R = √(a² + b² + 2ab cos θ) langsung dari Teorema Pythagoras lewat trik garis bantu segitiga siku-siku △OCB, lengkap dengan uji sudut 90° dan sudut istimewa.',
    summaryPoints: [
      'Asal rumus resultan jajar genjang: bukan hafalan terpisah, melainkan lahir langsung dari Teorema Pythagoras pada segitiga siku-siku besar △OCB (OB² = OC² + BC²).',
      'Garis bantu tegak lurus ke titik C: menghasilkan dua modal di segitiga kecil △ACB, yaitu tambahan alas AC = b cos θ dan tinggi BC = b sin θ.',
      'Identitas cos²θ + sin²θ = 1: penguraian (OA + AB cos θ)² + (AB sin θ)² langsung menyusut menjadi rumus R = √(a² + b² + 2ab cos θ).',
      'Saat tegak lurus (θ = 90°): nilai cos 90° = 0 membuat suku +2ab cos θ lenyap dan rumus kembali ke Pythagoras biasa R = √(a² + b²).',
      'Rentang nilai resultan: selalu berada di antara minimum |a − b| (saat θ = 180°, berlawanan arah) hingga maksimum a + b (saat θ = 0°, searah).',
    ],
    summaryItems: [
      {
        heading: 'Poin 1: Asal rumus resultan jajar genjang.',
        body: 'Rumus resultan jajar genjang bukan hafalan terpisah, melainkan lahir langsung dari Teorema Pythagoras pada segitiga siku-siku besar OCB:',
        alignedLatex: 'OB^2 &= OC^2 + BC^2',
      },
      {
        heading: 'Poin 2: Dua modal dari garis bantu tegak lurus ke titik C.',
        body: 'Dengan menarik garis proyeksi tegak lurus dari ujung vektor b ke perpanjangan alas a, diperoleh dua komponen pada segitiga siku-siku kecil ACB:',
        alignedLatex: 'AC &= b\\cos\\theta \\\\ BC &= b\\sin\\theta',
      },
      {
        heading: 'Poin 3: Penyederhanaan lewat identitas trigonometri.',
        body: 'Saat menguraikan (OA + AB cos θ)² + (AB sin θ)², identitas cos²θ + sin²θ = 1 menyusutkan persamaan menjadi rumus resultan jajar genjang:',
        alignedLatex: 'R &= \\sqrt{a^2 + b^2 + 2ab\\cos\\theta}',
      },
      {
        heading: 'Poin 4: Saat kedua vektor saling tegak lurus (θ = 90°).',
        body: 'Karena cos 90° = 0, suku +2ab cos θ otomatis hilang sehingga rumus kembali menjadi Pythagoras biasa:',
        alignedLatex:
          'R &= \\sqrt{a^2 + b^2 + 2ab\\cos 90^\\circ} \\\\ &= \\sqrt{a^2 + b^2}',
      },
      {
        heading: 'Poin 5: Rentang batas minimum hingga maksimum.',
        body: 'Besar resultan dua vektor selalu berada di antara kondisi berlawanan arah (θ = 180°) hingga searah penuh (θ = 0°):',
        alignedLatex: '|a - b| \\le R \\le a + b',
      },
    ],
    labType: 'vector-resultant',
    scientistStory: {
      eraLabel: 'Fisika Dasar · Lanjutan Bab 1 (Alternatifa + Ilmuwan)',
      personaTitle:
        'Dari gambar jajar genjang di Bagian 1, sekarang kita hitung panjang pasti panah merah R',
      observationNarrative:
        'Di Bagian 1 kita sudah mahir menggambar panah merah resultan R dengan metode jajar genjang, bahkan ketika vektor b miring bersudut θ terhadap a. Kalau sudutnya 90° (siku-siku), kita langsung bisa pakai Pythagoras. Tapi bagaimana cara mengukur panjang diagonal R kalau bentuknya jajar genjang miring?',
      mysteryQuestion:
        'Bisakah kita tetap memakai Teorema Pythagoras yang sudah kita kenal sejak SMP untuk menghitung panjang diagonal jajar genjang yang miring?',
      experimentGoal:
        'Ikuti 6 langkah penurunan rumus di Level 2 (sambil mengamati sisi segitiga yang menyala), lalu buktikan di Level 3 bahwa saat θ = 90° rumus ini otomatis kembali menjadi Pythagoras biasa!',
    },
    guidedLesson: {
      pedagogyBadge: 'Gaya Alternatifa · 5 Tahap',
      macroContext:
        'Di Bagian 1 kita sengaja fokus pada intuisi gambar dulu. Sekarang kita naik satu tahap: mengukur panjang pasti panah merah R secara matematis. Kuncinya sederhana: kita tidak perlu menghafal rumus gaib dari langit — kita cukup mengubah jajar genjang miring menjadi segitiga siku-siku besar △OCB lalu memakai Teorema Pythagoras!',
      conceptRoot: {
        term: 'Menghitung Panjang Resultan (R)',
        definition: 'Mengukur besar gabungan dua vektor a dan b yang mengapit sudut θ.',
        branches: [
          {
            id: 'siku-siku',
            term: 'Tegak Lurus (θ = 90°)',
            tagline: 'Langsung pakai Pythagoras biasa',
            examples: ['R = √(a² + b²)', 'cos 90° = 0', 'Contoh: a = 3, b = 4 ⇒ R = 5'],
          },
          {
            id: 'jajar-genjang',
            term: 'Jajar Genjang Miring (θ sembarang)',
            tagline: 'Pythagoras + Garis Bantu Siku-Siku △OCB',
            examples: [
              'Modal: AC = b cos θ, BC = b sin θ',
              'Identitas: cos²θ + sin²θ = 1',
              'Hasil: R = √(a² + b² + 2ab cos θ)',
            ],
            isFocus: true,
          },
        ],
      },
      concreteAnalogies: [
        {
          id: 'why-helper-line',
          title: 'Kenapa Butuh Garis Bantu?',
          categoryLabel: 'Situasi 1 · Trik Ilmuwan Mengubah Bentuk',
          scenario:
            'Pythagoras hanya berlaku pada segitiga siku-siku (90°). Karena jajar genjang bersudut θ tidak punya sudut siku-siku di dalamnya, kita cukup memperpanjang alas OA ke titik C dan menjatuhkan garis tegak lurus dari ujung B ke C — seketika lahirlah segitiga siku-siku besar △OCB!',
          takeaway:
            'Kalau bentuk soal belum cocok dengan alat yang kita punya, tambahkan garis bantu agar alat Pythagoras bisa bekerja.',
        },
        {
          id: 'check-90-deg',
          title: 'Uji Kasus 90° (Pythagoras)',
          categoryLabel: 'Situasi 2 · Membuktikan Rumus Konsisten',
          scenario:
            'Coba masukkan θ = 90° ke dalam R = √(a² + b² + 2ab cos θ). Karena cos 90° = 0, seluruh suku 2ab·(0) langsung hilang menjadi 0! Yang tersisa tepat R = √(a² + b²).',
          takeaway:
            'Pythagoras ternyata adalah "kasus khusus" dari rumus resultan jajar genjang saat sudut apitnya tepat 90°.',
        },
        {
          id: 'extreme-angles',
          title: 'Sudut 0°, 60°, 120°, 180°',
          categoryLabel: 'Situasi 3 · Intuisi Besar Resultan',
          scenario:
            'Jika dua orang mendorong kotak dengan gaya masing-masing 6 N: searah (0°) menghasilkan 12 N, membentuk sudut 120° menghasilkan tepat 6 N (cos 120° = −½), dan berlawanan arah (180°) saling meniadakan menjadi 0 N!',
          takeaway:
            'Makin besar sudut apit θ (dari 0° menuju 180°), panjang resultan R makin kecil.',
        },
      ],
      notationNotes: [
        {
          label: 'Sudut θ adalah Sudut Apit Pangkal–Pangkal',
          detail:
            'Pastikan θ yang dimasukkan ke cos θ adalah sudut yang diapit kedua vektor saat titik pangkal a dan pangkal b ditempelkan menjadi satu.',
        },
        {
          label: 'Ingat Modal Siku-Siku (DeMi & SaMi)',
          detail:
            'sin θ = Depan / Miring (BC / AB) ⇒ BC = b sin θ; cos θ = Samping / Miring (AC / AB) ⇒ AC = b cos θ.',
        },
        {
          label: 'Identitas Kunci Trigonometri',
          detail:
            'Setiap kali melihat b² cos²θ + b² sin²θ, langsung faktorkan jadi b²(cos²θ + sin²θ) = b²·1 = b².',
        },
      ],
      pitfalls: [
        {
          id: 'pitfall-binomial',
          title: 'Lupa Suku Tengah 2·OA·AC Saat Menguraikan (OA + AC)²',
          wrongSummary:
            'Banyak siswa mengira (OA + AC)² sama dengan OA² + AC² saja. Akibatnya suku 2ab cos θ menghilang dan hasilnya keliru menjadi Pythagoras meski sudutnya bukan 90°.',
          rightSummary:
            'Gunakan identitas aljabar (x + y)² = x² + 2xy + y², sehingga (OA + AB cos θ)² menghasilkan OA² + 2·OA·AB cos θ + AB² cos²θ.',
          mentorTip:
            'Ingat bahwa suku tengah 2·OA·AC itulah yang melahirkan +2ab cos θ — sumber pengaruh sudut miring θ!',
        },
        {
          id: 'pitfall-sign-cos',
          title: 'Tertukar Tanda (+ / −) dengan Aturan Kosinus Segitiga',
          wrongSummary:
            'Karena di matematika segitiga aturan kosinus memakai tanda minus (−2ab cos α), siswa sering keliru menulis R = √(a² + b² − 2ab cos θ) untuk penjumlahan vektor jajar genjang.',
          rightSummary:
            'Untuk penjumlahan dua vektor pangkal-ketemu-pangkal dengan sudut apit θ, tandanya POSITIF: R = √(a² + b² + 2ab cos θ). Saat θ tumpul (> 90°), nilai cos θ sendiri yang negatif.',
          mentorTip:
            'Uji cepat di kepala: saat θ = 0° (searah), R harus jadi a + b. Itu hanya terjadi kalau tandanya +2ab cos 0° = +2ab!',
        },
      ],
      nextChapterBridges: [
        {
          chapter: 'Bab 1 · Bagian 3: Urai Vektor ke Sumbu X & Y (Metode Analitis)',
          reason:
            'Modal AC = b cos θ dan BC = b sin θ yang baru kita pakai tadi adalah fondasi langsung untuk menguraikan vektor ke komponen Fx dan Fy saat ada 3 atau lebih vektor sekaligus!',
        },
        {
          chapter: 'Menentukan Arah Resultan (Aturan Sinus)',
          reason:
            'Setelah panjang R ditemukan dengan rumus jajar genjang, langkah berikutnya adalah menentukan sudut arah panah R terhadap vektor a.',
        },
        {
          chapter: 'Hukum II Newton pada Dua Gaya Bersudut',
          reason:
            'Saat dua tali menarik beban dengan sudut apit 60° atau 120°, gaya total ΣF dihitung langsung dengan R = √(F₁² + F₂² + 2F₁F₂ cos θ) sebelum mencari percepatan a = ΣF / m.',
        },
      ],
    },
    discoveryCheck: {
      prompt:
        'Dua vektor gaya masing-masing besarnya a = 6 N dan b = 6 N mengapit sudut θ = 120° (diketahui cos 120° = −½). Dengan rumus resultan jajar genjang R = √(a² + b² + 2ab cos θ), berapakah besar resultan R?',
      options: [
        {
          id: 'a',
          label: '12 N (karena 6 + 6 = 12)',
          isCorrect: false,
          explanation:
            '12 N hanya terjadi kalau kedua vektor searah (θ = 0°, cos 0° = +1). Pada sudut tumpul 120°, cos 120° bernilai negatif sehingga resultannya lebih kecil.',
        },
        {
          id: 'b',
          label: '6 N — tepat sama besar dengan masing-masing vektornya!',
          isCorrect: true,
          explanation:
            'Brilian! R = √(6² + 6² + 2·6·6·(−½)) = √(36 + 36 − 36) = √36 = 6 N. Ini trik cepat favorit soal ujian: dua vektor sama besar dengan sudut apit 120° selalu menghasilkan resultan sama dengan besar satu vektornya!',
        },
        {
          id: 'c',
          label: '6√2 N (sekitar 8,49 N)',
          isCorrect: false,
          explanation:
            '6√2 N adalah hasil untuk sudut tegak lurus θ = 90° (cos 90° = 0 ⇒ √(36 + 36)). Karena sudutnya 120°, suku 2ab cos 120° = −36 ikut mengurangi hasil di dalam akar.',
        },
      ],
    },
    relatedPracticeId: 'prac-vektor-resultan',
  },
  {
    id: 'mat-kinematika-besaran',
    title: 'Kinematika Gerak: Besaran dalam Gerak',
    subject: 'Fisika',
    chapterLabel: 'Bab 2 · Bagian 1',
    level: 'SMA',
    updatedAtLabel: 'Materi terbaru',
    readingMinutes: 15,
    status: 'Sedang Dibaca',
    summaryOverview:
      'Pondasi kinematika gerak 1 dimensi: mengenal pembagian Mekanika (Kinematika vs Dinamika), posisi, beda perpindahan dan jarak tempuh, interval waktu, serta beda kecepatan dan kelajuan.',
    summaryPoints: [
      'Kinematika vs Dinamika: kinematika mempelajari gerak benda tanpa memperhitungkan gaya penyebabnya (ditendang, dijorokkan, atau dilempar).',
      'Posisi dan Perpindahan (Δx = x − x₀): perpindahan adalah besaran vektor yang memperhatikan arah (kanan/timur +, kiri/barat −).',
      'Jarak Tempuh (s): besaran skalar berupa total panjang lintasan yang selalu bernilai positif sehingga s >= |Δx|.',
      'Waktu (Δt): selang atau interval antara dua kejadian (t − t₀).',
      'Kecepatan vs Kelajuan: kecepatan adalah vektor (Δx / Δt, wajib arah), sedangkan kelajuan adalah skalar (s / Δt, tanpa arah); keduanya bersatuan SI m/s.',
    ],
    summaryItems: [
      {
        heading: 'Poin 1: Pembagian Mekanika (Kinematika vs Dinamika).',
        body: 'Dalam Mekanika Newtonian, kinematika mempelajari gerak benda tanpa memperhitungkan gaya penyebabnya (entah didorong, ditendang, atau dilempar). Pada bagian awal ini kita fokus pada gerak satu dimensi di sepanjang sumbu x.',
      },
      {
        heading: 'Poin 2: Posisi dan Perpindahan (Besaran Vektor).',
        body: 'Posisi (x) menyatakan koordinat lokasi benda pada suatu sumbu. Perubahan posisi dari kedudukan awal x₀ ke kedudukan akhir x disebut perpindahan, dengan kesepakatan Kartesius kanan/utara positif (+) dan kiri/selatan negatif (−):',
        alignedLatex: '\\Delta x &= x - x_0',
      },
      {
        heading: 'Poin 3: Jarak Tempuh (Besaran Skalar) selalu >= |Perpindahan|.',
        body: 'Jarak tempuh (s) adalah total panjang lintasan tanpa memedulikan arah belokan sehingga selalu dijumlahkan positif. Pada contoh tukang bakso (80 m timur lalu 60 m barat) dan semut (12 m utara lalu 5 m timur), nilai jarak selalu lebih besar daripada perpindahan:',
        alignedLatex: 's \\ge |\\Delta x|',
      },
      {
        heading: 'Poin 4: Waktu sebagai selang dua kejadian.',
        body: 'Waktu (Δt) dalam gerak adalah lama berlangsungnya atau interval antara kejadian awal t₀ hingga kejadian akhir t:',
        alignedLatex: '\\Delta t &= t - t_0',
      },
      {
        heading: 'Poin 5: Bedakan Kecepatan (Vektor) dan Kelajuan (Skalar).',
        body: 'Keduanya sama-sama bersatuan SI meter per sekon (m/s), tetapi konteksnya berbeda: kecepatan memakai perpindahan dan wajib menyertakan arah (misal 72 km/jam ke utara), sedangkan kelajuan memakai jarak tempuh tanpa arah:',
        alignedLatex:
          '\\vec{v} &= \\frac{\\Delta x}{\\Delta t} = \\frac{x - x_0}{t - t_0} \\\\ v &= \\frac{s}{\\Delta t}',
      },
    ],
    labType: 'kinematics-quantities',
    scientistStory: {
      eraLabel: 'Fisika SMA · Pondasi Kinematika 1 Dimensi (Alternatifa + Ilmuwan)',
      personaTitle: 'Membedah 5 besaran dasar sebelum masuk ke gerak lurus',
      observationNarrative:
        'Sebelum menghitung kecepatan mobil atau jarak jatuh bebas, kita harus membedakan mana besaran yang peduli arah dan mana yang hanya menjumlahkan panjang lintasan.',
      mysteryQuestion:
        'Mengapa dua orang yang menempuh lintasan 140 meter bisa memiliki perpindahan hanya 20 meter, bahkan nol?',
      experimentGoal:
        'Membandingkan langsung lintasan tukang bakso (berbalik arah) dan lintasan semut (berbelok siku-siku) untuk melihat beda jarak, perpindahan, kelajuan, dan kecepatan.',
    },
    guidedLesson: {
      pedagogyBadge: 'Alternatifa · Kinematika',
      macroContext:
        'Di dalam Mekanika Newtonian, kajian gerak dibagi menjadi dua: Kinematika (fokus mendeskripsikan geraknya saja tanpa memedulikan gaya penyebabnya) dan Dinamika (memperhitungkan gaya dorong/tarik). Kita mulai dari gerak satu dimensi (sumbu x) dan 5 besaran dasarnya.',
      conceptRoot: {
        term: 'Mekanika Newtonian (Kajian Gerak)',
        definition: 'Cabang fisika yang mempelajari gerak benda, terbagi berdasarkan apakah gaya penyebab geraknya ikut dihitung atau tidak.',
        branches: [
          {
            id: 'kinematika',
            term: 'Kinematika (Fokus Bab Ini)',
            tagline: 'Mempelajari gerak benda tanpa memperhitungkan gaya penyebabnya.',
            examples: ['Posisi (x)', 'Perpindahan (Δx) & Jarak (s)', 'Waktu (Δt)', 'Kecepatan & Kelajuan'],
            isFocus: true,
          },
          {
            id: 'dinamika',
            term: 'Dinamika',
            tagline: 'Mempelajari gerak benda sekaligus gaya penyebabnya (ditendang, ditarik, didorong).',
            examples: ['Hukum I, II, III Newton', 'Gaya Gesek', 'Gaya Berat & Normal'],
          },
        ],
      },
      concreteAnalogies: [
        {
          id: 'ana-taksi',
          title: 'Taksi di Sumbu X',
          categoryLabel: 'Posisi & Perpindahan',
          scenario:
            'Sebuah taksi mulai dari koordinat x₀ = 0 di ujung kiri sumbu x lalu bergerak ke posisi akhir x.',
          takeaway:
            'Lokasi benda pada sumbu disebut Posisi (x), sedangkan perubahan posisinya disebut Perpindahan (Δx = x − x₀).',
        },
        {
          id: 'ana-waktu',
          title: 'Interval Waktu (Menunggu)',
          categoryLabel: 'Definisi Waktu',
          scenario:
            'Kamu mulai melihat jam ketika teman bilang mau ganti baju (kejadian 1, t₀) sampai ia selesai siap berangkat (kejadian 2, t).',
          takeaway:
            'Waktu dalam gerak bukan sekadar angka jam, melainkan selang (interval) antara dua kejadian: Δt = t − t₀.',
        },
        {
          id: 'ana-berita',
          title: 'Kalimat Berita 72 km/jam',
          categoryLabel: 'Kelajuan vs Kecepatan',
          scenario:
            'Berita sering berkata "mobil melaju dengan kecepatan 72 km/jam" tanpa menyebutkan arah.',
          takeaway:
            'Secara fisika itu keliru: kalau tanpa arah sebut "kelajuan 72 km/jam", kalau memakai kata "kecepatan" wajib lengkapi arahnya (misal ke utara).',
        },
      ],
      notationNotes: [
        { label: 'Δx = x − x₀', detail: 'Perpindahan (vektor, satuan m); kanan/utara (+), kiri/selatan (−).' },
        { label: 's', detail: 'Jarak tempuh (skalar, satuan m); total panjang lintasan, selalu positif.' },
      ],
      pitfalls: [
        {
          id: 'pit-jarak-perpindahan',
          title: 'Tertukar Menjumlahkan vs Mengurangkan Saat Benda Berbalik Arah',
          wrongSummary:
            'Mengira perpindahan tukang bakso (80 m timur lalu 60 m barat) adalah 140 m, atau mengira jarak tempuhnya 20 m.',
          rightSummary:
            'Jarak tempuh selalu dijumlahkan positif (80 + 60 = 140 m), sedangkan perpindahan memakai tanda arah (+80 − 60 = +20 m ke timur).',
          mentorTip:
            'Cek kembali: jarak tidak pernah lebih kecil daripada besar perpindahan (s >= |Δx|).',
        },
        {
          id: 'pit-berita-kecepatan',
          title: 'Mengucapkan "Melaju dengan Kecepatan" Tanpa Arah',
          wrongSummary:
            'Menyamakan kata kelajuan dan kecepatan dalam satu kalimat tanpa menyebut arah gerak benda.',
          rightSummary:
            'Gunakan "bergerak dengan kelajuan 72 km/jam" bila tanpa arah, atau "bergerak dengan kecepatan 72 km/jam ke arah utara" bila menyebut arah.',
          mentorTip:
            'Kelajuan = skalar (pasangan jarak); Kecepatan = vektor (pasangan perpindahan, wajib arah).',
        },
      ],
      nextChapterBridges: [
        {
          chapter: 'Bab 2 Bagian 2: GLB & GLBB',
          reason:
            'Menggabungkan posisi, waktu, kecepatan, dan percepatan ke dalam grafik x–t, v–t, dan a–t.',
        },
        {
          chapter: 'Persamaan Gerak 1 Dimensi',
          reason:
            'Menggunakan Δx, v₀, v, dan Δt untuk menghitung jarak tempuh serta waktu pertemuan dua benda.',
        },
        {
          chapter: 'Dinamika (Hukum Newton)',
          reason:
            'Melanjutkan kinematika dengan memasukkan gaya penyebab gerak benda.',
        },
      ],
    },
    discoveryCheck: {
      prompt:
        'Seorang pelari berlari lurus ke timur sejauh 100 m lalu langsung berbalik ke barat sejauh 100 m hingga kembali tepat ke garis start dalam waktu 40 detik. Manakah pernyataan yang tepat?',
      options: [
        {
          id: 'a',
          label: 'Jarak tempuh = 0 m dan perpindahan = 200 m',
          isCorrect: false,
          explanation:
            'Terbalik! Jarak menghitung total lintasan (100 + 100 = 200 m), sedangkan perpindahan hanya melihat posisi akhir dikurangi posisi awal (0 m).',
        },
        {
          id: 'b',
          label: 'Jarak tempuh = 200 m (kelajuan 5 m/s), perpindahan = 0 m (kecepatan rata-rata 0 m/s)',
          isCorrect: true,
          explanation:
            'Tepat! Total lintasan s = 200 m sehingga kelajuan = 200 / 40 = 5 m/s. Karena kembali ke titik awal, Δx = 0 m sehingga kecepatan rata-rata = 0 / 40 = 0 m/s.',
        },
        {
          id: 'c',
          label: 'Kelajuan dan kecepatan rata-rata sama-sama 5 m/s',
          isCorrect: false,
          explanation:
            'Kelajuan dan kecepatan hanya sama besar jika benda bergerak lurus satu arah tanpa pernah berbalik.',
        },
      ],
    },
    relatedPracticeId: 'prac-kinematika-besaran',
  },
  {
    id: 'mat-kinematika-glb-glbb',
    title: 'Kinematika Gerak: GLB dan GLBB',
    subject: 'Fisika',
    chapterLabel: 'Bab 2 · Bagian 2',
    level: 'SMA',
    updatedAtLabel: 'Materi terbaru',
    readingMinutes: 14,
    status: 'Sedang Dibaca',
    summaryOverview:
      'Memahami gerak pada lintasan lurus tanpa memedulikan gaya penyebabnya: membedakan GLB (kecepatan konstan) dan GLBB (percepatan konstan) dari tabel data hingga pembacaan grafik x–t, v–t, dan a–t.',
    summaryPoints: [
      'Kinematika gerak: mempelajari gerak benda (posisi, perpindahan, jarak, waktu, kecepatan, percepatan) tanpa memedulikan gaya penyebabnya.',
      'GLB (Gerak Lurus Beraturan): gerak lintasan lurus dengan kecepatan selalu konstan setiap waktu (v tetap, a = 0).',
      'GLBB (Gerak Lurus Berubah Beraturan): gerak lintasan lurus dengan perubahan kecepatan yang selalu sama setiap detik (a tetap, v berubah teratur).',
      'Pasangan grafik GLB vs GLBB: pada GLB, grafik x–t miring lurus dan v–t mendatar; pada GLBB, grafik v–t miring lurus dan a–t mendatar.',
      'Kunci anti-terjebak grafik: selalu cek label sumbu Y sebelum menyimpulkan jenis geraknya.',
    ],
    summaryItems: [
      {
        heading: 'Poin 1: Ruang lingkup kinematika gerak.',
        body: 'Kinematika mempelajari gerak benda tanpa memedulikan gaya penyebabnya (entah didorong, ditarik, atau dijorokkan). Semua besaran dasar seperti posisi, perpindahan, jarak, waktu, kecepatan, dan percepatan digabungkan menjadi konsep gerak lurus.',
      },
      {
        heading: 'Poin 2: GLB (Gerak Lurus Beraturan).',
        body: 'Benda bergerak pada lintasan lurus dengan kecepatan yang selalu sama setiap waktu (kecepatan konstan, sehingga percepatan nol). Dari tabel posisi terhadap waktu, kecepatan tetap dihitung sebagai:',
        alignedLatex: 'v &= \\frac{\\Delta x}{\\Delta t} = \\frac{x_2 - x_1}{t_2 - t_1} = \\text{konstan}',
      },
      {
        heading: 'Poin 3: GLBB (Gerak Lurus Berubah Beraturan).',
        body: 'Kecepatan benda berubah secara teratur di setiap selang waktu (misalnya naik +2 m/s atau +1,5 m/s tiap detik). Besar perubahan kecepatan per satuan waktu yang selalu tetap ini disebut percepatan:',
        alignedLatex: 'a &= \\frac{\\Delta v}{\\Delta t} = \\frac{v - v_0}{t - t_0} = \\text{konstan}',
      },
      {
        heading: 'Poin 4: Hubungan tabel data dan pasangan grafik.',
        body: 'Pada GLB (contoh v = 2 m/s), grafik posisi (x–t) berbentuk garis miring lurus sedangkan grafik kecepatan (v–t) lurus mendatar. Pada GLBB (contoh a = 1,5 m/s²), grafik kecepatan (v–t) berbentuk garis miring lurus sedangkan grafik percepatan (a–t) lurus mendatar:',
        alignedLatex:
          '\\text{GLB}:\\; v = 2\\text{ m/s} &\\quad\\Rightarrow\\quad x(t) = 2t \\\\ \\text{GLBB}:\\; a = 1{,}5\\text{ m/s}^2 &\\quad\\Rightarrow\\quad v(t) = v_0 + 1{,}5t',
      },
      {
        heading: 'Poin 5: Kunci membaca grafik kembar.',
        body: 'Garis miring lurus pada grafik x–t dan v–t terlihat sama persis bentuknya, tetapi artinya berbeda total. Biasakan membaca label sumbu vertikal (x, v, atau a) terlebih dahulu sebelum menentukan apakah geraknya GLB atau GLBB.',
      },
    ],
    labType: 'kinematics-glb-glbb',
    scientistStory: {
      eraLabel: 'Fisika SMA · Kinematika Gerak Lurus (Alternatifa + Ilmuwan)',
      personaTitle: 'Mengamati gerak lurus dari tabel data ke bentuk grafik',
      observationNarrative:
        'Kinematika gerak mengamati bagaimana posisi dan kecepatan benda berubah dari detik ke detik tanpa memperhitungkan gaya dorong atau tariknya.',
      mysteryQuestion:
        'Mengapa dua grafik yang sama-sama berbentuk garis miring lurus bisa menggambarkan dua jenis gerak yang berbeda (GLB dan GLBB)?',
      experimentGoal:
        'Membuktikan kecepatan konstan pada GLB, percepatan konstan pada GLBB, dan membedakan pasangan grafik x–t, v–t, serta a–t secara visual.',
    },
    guidedLesson: {
      pedagogyBadge: 'Alternatifa · Kinematika',
      macroContext:
        'Sebelum menghitung persamaan gerak, pahami dulu definisi kinematika: kita mengamati posisi, waktu, kecepatan, dan percepatan benda pada lintasan lurus tanpa memperhitungkan gaya penyebabnya (didorong atau ditarik). Dari sini, gerak lurus terbagi menjadi dua keluarga utama.',
      conceptRoot: {
        term: 'Gerak Lurus (Lintasan Lurus / Horizontal)',
        definition: 'Gerak benda sepanjang garis lurus yang dibedakan berdasarkan apakah kecepatannya tetap atau berubah secara teratur.',
        branches: [
          {
            id: 'glb',
            term: 'GLB (Gerak Lurus Beraturan)',
            tagline: 'Kecepatan selalu tetap setiap waktu (v = konstan, a = 0).',
            examples: ['Mobil tol dengan cruise control', 'Kereta melaju stabil', 'Posisi 0 -> 2 -> 4 -> 6 -> 8 m'],
            isFocus: true,
          },
          {
            id: 'glbb',
            term: 'GLBB (Gerak Lurus Berubah Beraturan)',
            tagline: 'Kecepatan berubah teratur tiap detik (a = konstan).',
            examples: ['Sepeda makin cepat 2 -> 4 -> 6 -> 8 m/s', 'Motor digas dari diam', 'Mobil direm teratur'],
            isFocus: true,
          },
        ],
      },
      concreteAnalogies: [
        {
          id: 'ana-kinematika',
          title: 'Kinematika Tanpa Gaya',
          categoryLabel: 'Konsep Dasar',
          scenario:
            'Sebuah kotak meluncur di lantai datar. Entah ia didorong tangan, ditarik tali, atau dijorokkan, kinematika tidak membahas penyebabnya.',
          takeaway:
            'Kinematika fokus sepenuhnya mendeskripsikan gerak lewat posisi (x), waktu (t), kecepatan (v), dan percepatan (a).',
        },
        {
          id: 'ana-glb',
          title: 'GLB: Tambah Jarak Sama',
          categoryLabel: 'Kecepatan Konstan',
          scenario:
            'Pada detik 0, 1, 2, 3, 4 s, benda selalu berada di koordinat 0, 2, 4, 6, 8 meter.',
          takeaway:
            'Setiap 1 detik posisinya bertambah +2 m secara konsisten, artinya kecepatannya selalu tetap 2 m/s (GLB).',
        },
        {
          id: 'ana-glbb',
          title: 'GLBB: Tambah Kecepatan Sama',
          categoryLabel: 'Percepatan Konstan',
          scenario:
            'Sepeda anak mulai dari 2 m/s, lalu naik bertahap menjadi 4, 6, 8, dan 10 m/s tiap detik.',
          takeaway:
            'Kecepatannya memang berubah, tetapi besar kenaikannya tiap detik selalu sama (+2 m/s²). Itulah arti "berubah beraturan".',
        },
      ],
      notationNotes: [
        { label: 'v = Δx / Δt', detail: 'Kecepatan = perubahan posisi dibagi selang waktu (m/s).' },
        { label: 'a = Δv / Δt', detail: 'Percepatan = perubahan kecepatan (v − v₀) dibagi selang waktu (t − t₀), satuan m/s².' },
      ],
      pitfalls: [
        {
          id: 'pit-sumbu-y',
          title: 'Salah Baca Label Sumbu Y pada Garis Miring Lurus',
          wrongSummary:
            'Melihat grafik berbentuk garis lurus miring naik, lalu langsung menyimpulkan benda bergerak GLB tanpa membaca label sumbu vertikalnya.',
          rightSummary:
            'Cek sumbu Y terlebih dahulu: garis miring lurus pada grafik x–t adalah GLB (posisi naik teratur), sedangkan garis miring lurus pada grafik v–t adalah GLBB (kecepatan naik teratur).',
          mentorTip:
            'Bentuk garisnya kembar, tetapi identitas geraknya selalu ditentukan oleh label sumbu vertikal (x, v, atau a).',
        },
        {
          id: 'pit-garis-mendatar',
          title: 'Mengira Garis Mendatar pada Grafik v–t Berarti Benda Diam',
          wrongSummary:
            'Melihat garis horizontal datar di v = 2 m/s pada grafik v–t lalu menganggap benda sedang berhenti.',
          rightSummary:
            'Garis mendatar di v = 2 m/s berarti kecepatan benda tetap 2 m/s sepanjang waktu (GLB). Benda baru diam jika v = 0 atau grafik posisi x–t yang mendatar.',
          mentorTip:
            'Mendatar artinya nilainya konstan: kalau sumbunya v maka kecepatan konstan (GLB), kalau sumbunya a maka percepatan konstan (GLBB).',
        },
      ],
      nextChapterBridges: [
        {
          chapter: 'Persamaan Gerak GLBB & Turunannya',
          reason:
            'Menurunkan tiga rumus utama GLBB (v_t, s, dan v_t²) langsung dari luas dan kemiringan grafik v–t.',
        },
        {
          chapter: 'Gerak Vertikal & Jatuh Bebas',
          reason:
            'Penerapan langsung GLBB dengan percepatan konstan gravitasi (g = 9,8 atau 10 m/s²).',
        },
        {
          chapter: 'Dinamika (Hukum Newton)',
          reason:
            'Tahap lanjutan saat gaya penyebab gerak (F = m·a) mulai diperhitungkan bersama percepatan a.',
        },
      ],
    },
    discoveryCheck: {
      prompt:
        'Sebuah grafik kecepatan terhadap waktu (v–t) berbentuk garis lurus miring naik melalui (t = 1 s, v = 1,5 m/s) dan (t = 3 s, v = 4,5 m/s). Jenis gerak dan besar percepatannya adalah ...',
      options: [
        {
          id: 'a',
          label: 'GLB dengan kecepatan tetap 1,5 m/s',
          isCorrect: false,
          explanation:
            'Perhatikan sumbu Y-nya adalah kecepatan (v), bukan posisi (x). Karena nilai v terus bertambah dari 1,5 menjadi 4,5 m/s, kecepatannya tidak konstan sehingga bukan GLB.',
        },
        {
          id: 'b',
          label: 'GLBB dengan percepatan tetap a = 1,5 m/s²',
          isCorrect: true,
          explanation:
            'Tepat! Karena grafik v–t miring lurus naik, perubahan kecepatannya beraturan: a = (4,5 − 1,5) / (3 − 1) = 3 / 2 = 1,5 m/s² (konstan).',
        },
        {
          id: 'c',
          label: 'GLBB dengan percepatan tetap a = 3 m/s²',
          isCorrect: false,
          explanation:
            'Selisih kecepatan Δv memang 4,5 − 1,5 = 3 m/s, tetapi selang waktunya Δt = 3 − 1 = 2 sekon, sehingga a = 3 / 2 = 1,5 m/s².',
        },
      ],
    },
    relatedPracticeId: 'prac-kinematika-glb-glbb',
  },
  {
    id: 'mat-turunan',
    title: 'Turunan Fungsi Aljabar & Persamaan Garis Singgung',
    subject: 'Matematika',
    chapterLabel: 'Bab 4',
    level: 'SMA',
    updatedAtLabel: 'Diperbarui kemarin',
    readingMinutes: 15,
    status: 'Belum Dibaca',
    summaryOverview:
      'Menemukan makna turunan sebagai laju perubahan sesaat dan kemiringan garis singgung kurva dengan mendekatkan jarak dua titik hingga nyaris nol.',
    summaryPoints: [
      "Rumus dasar pangkat: jika f(x) = a·x^n maka f'(x) = n·a·x^(n-1).",
      "Turunan lahir dari limit kemiringan garis sekan saat Δx → 0: f'(x) = lim(Δx→0) [f(x+Δx) - f(x)] / Δx.",
      "Persamaan garis singgung di titik (x₁, y₁) adalah y - y₁ = m(x - x₁) dengan m = f'(x₁).",
      "Titik stasioner tercapai ketika garis singgung mendatar (f'(x) = 0), menandai puncak atau lembah lokal.",
    ],
    labType: 'derivative',
    scientistStory: {
      eraLabel: 'Eksperimen Kalkulus · Jejak Newton & Leibniz (1665)',
      personaTitle: 'Kamu adalah ilmuwan yang mengukur kecepatan sesaat benda jatuh',
      observationNarrative:
        'Saat mengamati lintasan melengkung y = 0,5x², kamu bisa menghitung kemiringan rata-rata antara dua titik x₀ dan x₀ + Δx dengan mudah. Namun ketika ingin tahu kemiringan TEPAT di satu titik saja (Δx = 0), pembagian Δy / Δx berubah menjadi 0 / 0 yang tak terdefinisi!',
      mysteryQuestion:
        'Bagaimana cara menangkap kemiringan garis singgung di satu titik tanpa pernah benar-benar membagi dengan nol?',
      experimentGoal:
        'Geser slider jarak Δx dari 2,00 mendekati 0,01 pada kurva di bawah ini. Amati bagaimana garis sekan berputar hingga menyatu dengan garis singgung, dan perhatikan angka rasio Δy / Δx!',
    },
    discoveryCheck: {
      prompt:
        'Dari percobaanmu pada kurva y = 0,5x² di titik x₀ = 2, ketika jarak Δx diperkecil hingga 0,01, nilai kemiringan sekan (Δy / Δx) semakin mendekati angka berapa?',
      options: [
        {
          id: 'a',
          label: 'Mendekati 0 karena kedua titik bertumpuk',
          isCorrect: false,
          explanation:
            'Meskipun Δx dan Δy sama-sama mengecil mendekati 0, perbandingan Δy/Δx tidak menuju 0 — coba geser Δx ke 0,01 di x₀ = 2 dan lihat angka rasio akhirnya.',
        },
        {
          id: 'b',
          label: 'Mendekati 2,00 — tepat sama dengan nilai x₀ (yaitu f\'(x) = x)',
          isCorrect: true,
          explanation:
            'Tepat sekali! Untuk f(x) = 0,5x², rasio [0,5(x₀+Δx)² - 0,5x₀²]/Δx = x₀ + 0,5Δx. Saat Δx → 0, suku 0,5Δx lenyap dan tersisa tepat f\'(x₀) = x₀ = 2!',
        },
        {
          id: 'c',
          label: 'Membesar tak hingga karena penyebutnya sangat kecil',
          isCorrect: false,
          explanation:
            'Pembilang Δy juga ikut mengecil sebanding dengan Δx, sehingga rasionya tetap stabil menuju satu nilai limit tertentu.',
        },
      ],
    },
    relatedPracticeId: 'prac-turunan',
  },
  {
    id: 'mat-kesetimbangan',
    title: 'Kesetimbangan Kimia & Asas Le Chatelier',
    subject: 'Kimia',
    chapterLabel: 'Bab 3',
    level: 'SMA',
    updatedAtLabel: 'Diperbarui hari ini',
    readingMinutes: 12,
    status: 'Belum Dibaca',
    summaryOverview:
      'Menguji langsung bagaimana sistem reaksi bolak-balik merespons gangguan konsentrasi, tekanan piston, dan suhu untuk menemukan kembali titik setimbang.',
    summaryPoints: [
      'Penambahan konsentrasi pereaksi mendorong sistem menggeser kesetimbangan ke arah produk untuk mengurangi kelebihan zat.',
      'Kenaikan tekanan (volume diperkecil) menggeser reaksi ke ruas dengan jumlah koefisien fase gas lebih kecil (4 mol → 2 mol pada sintesis amonia).',
      'Kenaikan suhu pada reaksi eksoterm (melepas kalor) menggeser kesetimbangan ke arah pereaksi (kiri) dan mengubah nilai K.',
      'Peran katalis: hanya mempercepat laju maju dan balik secara sama besar, tidak menggeser posisi kesetimbangan.',
    ],
    labType: 'equilibrium',
    scientistStory: {
      eraLabel: 'Laboratorium Reaksi · Jejak Henry Le Chatelier (1884)',
      personaTitle: 'Kamu sedang merancang reaktor sintesis amonia (N₂ + 3H₂ ⇌ 2NH₃ + Kalor)',
      observationNarrative:
        'Di dalam tabung tertutup, gas nitrogen dan hidrogen bereaksi membentuk amonia — tetapi pada saat bersamaan, sebagian amonia terurai kembali menjadi N₂ dan H₂. Di titik setimbang, jumlah produk berhenti bertambah padahal reaktan masih banyak!',
      mysteryQuestion:
        'Jika kamu menekan piston tabung atau menaikkan suhu reaktor, apakah sistem akan "pasrah" atau justru melawan gangguanmu?',
      experimentGoal:
        'Ubah tekanan piston, suhu reaktor, dan jumlah pereaksi pada simulasi di bawah ini. Amati ke arah mana panah kesetimbangan bergeser dan bagaimana komposisi molekul gas berubah.',
    },
    discoveryCheck: {
      prompt:
        'Pada reaksi eksoterm N₂(g) + 3H₂(g) ⇌ 2NH₃(g) + Kalor (4 mol gas di kiri, 2 mol gas di kanan), kombinasi gangguan mana yang menghasilkan amonia (NH₃) paling banyak?',
      options: [
        {
          id: 'a',
          label: 'Tekanan diperbesar (volume diperkecil) dan suhu diturunkan',
          isCorrect: true,
          explanation:
            'Brilian! Memperbesar tekanan mendorong sistem ke ruas dengan mol gas lebih sedikit (kanan, 2 mol NH₃), dan menurunkan suhu mendorong reaksi eksoterm ke kanan untuk melepaskan kalor pengganti.',
        },
        {
          id: 'b',
          label: 'Tekanan diperkecil dan suhu dinaikkan setinggi mungkin',
          isCorrect: false,
          explanation:
            'Keduanya justru menggeser reaksi ke kiri: tekanan rendah menyukai ruas ber-mol gas lebih besar (4 mol), dan suhu tinggi melawan arah eksoterm.',
        },
        {
          id: 'c',
          label: 'Tekanan tidak berpengaruh sama sekali pada reaksi gas',
          isCorrect: false,
          explanation:
            'Karena total koefisien gas kiri (1+3 = 4) berbeda dari kanan (2), perubahan tekanan sangat memengaruhi arah pergeseran kesetimbangan.',
        },
      ],
    },
    relatedPracticeId: 'prac-kesetimbangan',
  },
  {
    id: 'mat-termodinamika',
    title: 'Hukum I Termodinamika & Proses Gas Ideal',
    subject: 'Fisika',
    chapterLabel: 'Bab 5',
    level: 'SMA',
    updatedAtLabel: '4 hari lalu',
    readingMinutes: 16,
    status: 'Selesai',
    summaryOverview:
      'Menyelidiki ke mana perginya energi kalor yang disuntikkan ke dalam silinder gas — apakah menaikkan suhu (ΔU), mendorong piston (W), atau keduanya.',
    summaryPoints: [
      'Hukum I Termodinamika (Kekekalan Energi): Q = ΔU + W.',
      'Pada proses isotermal (suhu T tetap), ΔU = 0 sehingga seluruh kalor masuk diubah menjadi usaha luar (Q = W).',
      'Pada proses isokhorik (volume V dikunci), piston tidak bergerak (W = 0) sehingga seluruh kalor menaikkan energi dalam (Q = ΔU).',
      'Pada diagram P–V, besar usaha W sama persis dengan luas daerah di bawah kurva proses.',
    ],
    labType: 'thermodynamics',
    scientistStory: {
      eraLabel: 'Laboratorium Energi · Jejak James Joule & Rudolf Clausius (1850)',
      personaTitle: 'Kamu sedang menguji mesin uap silinder berpiston',
      observationNarrative:
        'Para insinyur abad ke-19 bingung: saat mereka menyalurkan 600 Joule kalor ke dalam tabung gas, kadang piston terdorong kuat sementara suhu gas hampir tak berubah; di eksperimen lain saat piston dikunci, suhu gas melonjak tajam tanpa menghasilkan gerak sedikit pun!',
      mysteryQuestion:
        'Apakah energi kalor itu "hilang" saat piston dikunci, atau selalu terbagi ke dua rekening energi yang jumlahnya kekal?',
      experimentGoal:
        'Pilih jenis proses (Isobarik, Isotermal, atau Isokhorik) lalu naikkan kalor Q dengan slider. Amati gerakan piston, grafik P–V, serta pembagian energi antara ΔU dan W.',
    },
    discoveryCheck: {
      prompt:
        'Jika kamu mengunci piston silinder (proses Isokhorik, volume tetap) lalu menyalurkan kalor Q = 500 J ke dalam gas, apa yang terjadi pada usaha W dan energi dalam ΔU?',
      options: [
        {
          id: 'a',
          label: 'W = 500 J dan ΔU = 0 J',
          isCorrect: false,
          explanation:
            'Usaha luar W = P·ΔV memerlukan perubahan volume. Karena piston terkunci (ΔV = 0), gas tidak melakukan usaha mekanik.',
        },
        {
          id: 'b',
          label: 'W = 0 J dan seluruh 500 J menaikkan energi dalam (ΔU = 500 J)',
          isCorrect: true,
          explanation:
            'Tepat! Karena ΔV = 0 maka W = 0. Sesuai kekekalan energi Q = ΔU + W, seluruh 500 J tersimpan sebagai kenaikan energi dalam gas (suhu & tekanan meningkat).',
        },
        {
          id: 'c',
          label: 'Energi terbagi rata 250 J untuk W dan 250 J untuk ΔU',
          isCorrect: false,
          explanation:
            'Pembagian W dan ΔU bergantung pada jenis prosesnya. Pada isokhorik, tidak ada perpindahan piston sehingga W tepat nol.',
        },
      ],
    },
    relatedPracticeId: 'prac-termodinamika',
  },
  {
    id: 'mat-literasi-inggris',
    title: 'Menemukan Main Idea & Inference pada Teks Akademik',
    subject: 'Bahasa Inggris',
    chapterLabel: 'Bab 2',
    level: 'SMA',
    updatedAtLabel: '5 hari lalu',
    readingMinutes: 10,
    status: 'Selesai',
    summaryOverview:
      'Membedah anatomi paragraf ilmiah layaknya peneliti forensik teks: memisahkan kalimat topik, sinyal kontras argumen, dan bukti untuk simpulan tersirat.',
    summaryPoints: [
      'Gagasan utama (Main Idea) menyatukan seluruh paragraf, bukan sekadar satu contoh angka detail.',
      'Kata sinyal kontras (however, nevertheless, whereas) hampir selalu menandai pergeseran menuju argumen inti penulis.',
      'Simpulan tersirat (Inference) wajib ditopang langsung oleh bukti teks tanpa menambahkan opini luar yang tidak tertulis.',
    ],
    labType: 'text-evidence',
    scientistStory: {
      eraLabel: 'Lab Analisis Teks · Metode Peneliti Literatur Ilmiah',
      personaTitle: 'Kamu adalah peneliti yang memverifikasi klaim sebuah jurnal singkat',
      observationNarrative:
        'Dalam artikel ilmiah berbahasa Inggris, penulis sering membuka paragraf dengan anggapan umum yang justru ingin mereka bantah dua kalimat kemudian! Pembaca yang hanya mengambil kalimat pertama sering terjebak memilih kesimpulan yang berlawanan.',
      mysteryQuestion:
        'Bagaimana cara memindai struktur teks secara cepat agar tidak tertipu oleh kalimat pembuka?',
      experimentGoal:
        'Aktifkan lensa forensik teks di bawah (Kalimat Pembuka, Sinyal Kontras, dan Bukti Empiris) lalu klik kalimat di paragraf untuk melihat perannya.',
    },
    discoveryCheck: {
      prompt:
        'Berdasarkan bukti pada paragraf riset tentang tidur dan memori di laboratorium teks di bawah, simpulan tersirat (inference) mana yang PALING sah?',
      options: [
        {
          id: 'a',
          label: 'Begadang semalam suntuk membantu siswa mengingat lebih banyak rumus',
          isCorrect: false,
          explanation:
            'Teks secara eksplisit membantah hal ini setelah kata "However": kurang tidur justru menurunkan konsolidasi memori jangka panjang.',
        },
        {
          id: 'b',
          label: 'Kualitas tidur berperan krusial mengunci informasi yang dipelajari ke memori jangka panjang',
          isCorrect: true,
          explanation:
            'Tepat! Simpulan ini ditopang langsung oleh klaim setelah penanda kontras "However" dan data eksperimen retensi 40% lebih tinggi pada kelompok cukup tidur.',
        },
        {
          id: 'c',
          label: 'Semua siswa SMA di dunia wajib tidur tepat 10 jam setiap malam',
          isCorrect: false,
          explanation:
            'Hati-hati terhadap over-generalisasi ("semua", "wajib 10 jam") yang tidak pernah disebutkan dalam bukti teks.',
        },
      ],
    },
    relatedPracticeId: 'prac-ujian-tengah',
  },
]

export const STUDENT_PRACTICE_EXERCISES: PracticeExercise[] = [
  {
    id: 'prac-besaran-satuan',
    title: 'Latihan Bab 0: Besaran Pokok SI & Menurunkan Satuan Turunan',
    subject: 'Fisika',
    chapterLabel: 'Bab 0 · Fundamental',
    category: 'Latihan Bab',
    questionCount: 15,
    durationMinutes: 25,
    status: 'Tersedia',
    sampleQuestion:
      'Tanpa menghafal, turunkan satuan SI untuk Massa Jenis (ρ = m / V) dan Daya (P = W / t) langsung dari definisinya, lalu sebutkan satuan SI untuk suhu!',
    relatedMaterialId: 'mat-besaran-satuan',
  },
  {
    id: 'prac-vektor',
    title: 'Latihan Bab 1: Skalar, Vektor & Menggambar Resultan',
    subject: 'Fisika',
    chapterLabel: 'Bab 1 · Bagian 1',
    category: 'Latihan Bab',
    questionCount: VECTOR_DRAWING_QUESTIONS.length,
    durationMinutes: 15,
    status: 'Tersedia',
    sampleQuestion:
      'Diketahui vektor a bernilai 4 satuan ke timur dan vektor b bernilai 3 satuan ke utara. Tentukan besar dan arah resultan vektor a − b dengan Metode Poligon.',
    relatedMaterialId: 'mat-vektor',
    questions: VECTOR_DRAWING_QUESTIONS,
  },
  {
    id: 'prac-vektor-resultan',
    title: 'Latihan Bab 1 (Bagian 2): Menghitung Resultan Vektor Jajar Genjang',
    subject: 'Fisika',
    chapterLabel: 'Bab 1 · Bagian 2',
    category: 'Latihan Bab',
    questionCount: VECTOR_RESULTANT_QUESTIONS.length,
    durationMinutes: 20,
    status: 'Tersedia',
    sampleQuestion:
      'Dua gaya F₁ = 5 N dan F₂ = 3 N bertitik tangkap sama mengapit sudut θ = 60°. Hitung besar resultan kedua vektor gaya tersebut.',
    relatedMaterialId: 'mat-vektor-resultan',
    questions: VECTOR_RESULTANT_QUESTIONS,
  },
  {
    id: 'prac-kinematika-besaran',
    title: 'Latihan Bab 2 (Bagian 1): Besaran dalam Kinematika Gerak',
    subject: 'Fisika',
    chapterLabel: 'Bab 2 · Bagian 1',
    category: 'Latihan Bab',
    questionCount: KINEMATICS_QUANTITIES_QUESTIONS.length,
    durationMinutes: 15,
    status: 'Tersedia',
    sampleQuestion:
      'Seorang pedagang bakso bergerak 80 m ke timur lalu berbalik 60 m ke barat. Tentukan jarak tempuh dan besar perpindahannya.',
    relatedMaterialId: 'mat-kinematika-besaran',
    questions: KINEMATICS_QUANTITIES_QUESTIONS,
  },
  {
    id: 'prac-kinematika-glb-glbb',
    title: 'Latihan Bab 2 (Bagian 2): Kinematika Gerak Lurus (GLB & GLBB)',
    subject: 'Fisika',
    chapterLabel: 'Bab 2 · Bagian 2',
    category: 'Latihan Bab',
    questionCount: KINEMATICS_GLB_GLBB_QUESTIONS.length,
    durationMinutes: 20,
    status: 'Tersedia',
    sampleQuestion:
      'Suatu mobil mengalami GLBB. Saat t = 2 s kecepatannya 8 m/s dan saat t = 6 s kecepatannya 20 m/s. Tentukan kecepatan awal v₀ dan percepatan a.',
    relatedMaterialId: 'mat-kinematika-glb-glbb',
    questions: KINEMATICS_GLB_GLBB_QUESTIONS,
  },
  {
    id: 'prac-turunan',
    title: 'Latihan Bab 4: Turunan Fungsi Aljabar & Garis Singgung',
    subject: 'Matematika',
    chapterLabel: 'Bab 4',
    category: 'Latihan Bab',
    questionCount: 20,
    durationMinutes: 35,
    status: 'Selesai',
    latestScore: 88,
    sampleQuestion:
      'Tentukan persamaan garis singgung kurva y = x³ - 3x² + 2 di titik yang berabsis x = 2.',
    relatedMaterialId: 'mat-turunan',
  },
  {
    id: 'prac-kesetimbangan',
    title: 'Latihan Bab 3: Pergeseran Kesetimbangan & Hitungan Kc',
    subject: 'Kimia',
    chapterLabel: 'Bab 3',
    category: 'Latihan Bab',
    questionCount: 15,
    durationMinutes: 25,
    status: 'Tersedia',
    sampleQuestion:
      'Pada reaksi eksoterm N₂(g) + 3H₂(g) ⇌ 2NH₃(g), ke arah manakah kesetimbangan bergeser bila suhu dinaikkan dan tekanan diperbesar?',
    relatedMaterialId: 'mat-kesetimbangan',
  },
  {
    id: 'prac-termodinamika',
    title: 'Latihan Bab 5: Usaha Gas & Hukum I Termodinamika',
    subject: 'Fisika',
    chapterLabel: 'Bab 5',
    category: 'Latihan Bab',
    questionCount: 20,
    durationMinutes: 35,
    status: 'Selesai',
    latestScore: 70,
    sampleQuestion:
      'Suatu gas ideal menyerap kalor sebesar 600 J sambil melakukan usaha luar sebesar 250 J pada proses isobarik. Hitung perubahan energi dalamnya (ΔU).',
    relatedMaterialId: 'mat-termodinamika',
  },
  {
    id: 'prac-ujian-tengah',
    title: 'Ujian Tengah Semester (Tryout 1: Sains & Matematika)',
    subject: 'Lintas Mapel',
    chapterLabel: 'UTS / Tryout 1',
    category: 'Ujian / Tryout',
    questionCount: 40,
    durationMinutes: 90,
    status: 'Selesai',
    latestScore: 84,
    sampleQuestion:
      'Paket simulasi gabungan Matematika, Fisika, Kimia, dan Literasi untuk mengukur kesiapan evaluasi tengah semester.',
    relatedMaterialId: 'mat-literasi-inggris',
  },
  {
    id: 'prac-ujian-akhir',
    title: 'Ujian Akhir Semester (Tryout 2 — Persiapan PAS)',
    subject: 'Lintas Mapel',
    chapterLabel: 'UAS / Tryout 2',
    category: 'Ujian / Tryout',
    questionCount: 45,
    durationMinutes: 90,
    status: 'Terjadwal',
    scheduledDateLabel: 'Sabtu, 12 Desember 2026 • 09.00 WIB',
    sampleQuestion:
      'Ujian terjadwal akan dibuka sesuai tanggal pelaksanaan pada integrasi Fase 2.',
  },
]

export const STUDENT_ATTENDANCE_RECORDS: AttendanceRecord[] = [
  {
    id: 'att-next',
    dateLabel: 'Rabu, 2 Desember 2026',
    timeLabel: '16.30 – 18.00 WIB',
    sessionTitle: 'Kesetimbangan Kimia: Pergeseran Asas Le Chatelier',
    subject: 'Kimia',
    teacherName: 'Dr. Bagus Santoso, M.Si.',
    status: 'Terjadwal',
    note: 'Sesi pertemuan berikutnya (Data Demo).',
  },
  {
    id: 'att-1',
    dateLabel: 'Senin, 30 November 2026',
    timeLabel: '19.00 – 20.30 WIB',
    sessionTitle: 'Aplikasi Turunan: Nilai Maksimum & Minimum',
    subject: 'Matematika',
    teacherName: 'Hendra Wijaya, M.Sc.',
    status: 'Hadir',
    note: 'Hadir tepat waktu penuh 90 menit.',
  },
  {
    id: 'att-2',
    dateLabel: 'Sabtu, 28 November 2026',
    timeLabel: '10.30 – 12.00 WIB',
    sessionTitle: 'Main Idea & Inference pada Teks Akademik',
    subject: 'Bahasa Inggris',
    teacherName: 'Nadia Kusuma, S.Hum.',
    status: 'Hadir',
  },
  {
    id: 'att-3',
    dateLabel: 'Kamis, 26 November 2026',
    timeLabel: '16.30 – 18.00 WIB',
    sessionTitle: 'Pembahasan Proses Isotermal & Adiabatik',
    subject: 'Fisika',
    teacherName: 'Dr. Bagus Santoso, M.Si.',
    status: 'Hadir',
  },
  {
    id: 'att-4',
    dateLabel: 'Senin, 23 November 2026',
    timeLabel: '19.00 – 20.30 WIB',
    sessionTitle: 'Aturan Rantai & Turunan Fungsi Komposisi',
    subject: 'Matematika',
    teacherName: 'Hendra Wijaya, M.Sc.',
    status: 'Izin',
    note: 'Izin kegiatan lomba sekolah; sudah mempelajari ringkasan bab.',
  },
  {
    id: 'att-5',
    dateLabel: 'Rabu, 18 November 2026',
    timeLabel: '16.30 – 18.00 WIB',
    sessionTitle: 'Laju Reaksi & Penentuan Orde Reaksi',
    subject: 'Kimia',
    teacherName: 'Dr. Bagus Santoso, M.Si.',
    status: 'Hadir',
  },
]

export const STUDENT_STUDY_OUTCOMES: StudyOutcome[] = [
  {
    id: 'out-mat',
    subject: 'Matematika',
    chapterLabel: 'Limit & Turunan Fungsi Aljabar',
    practiceScore: 88,
    examScore: 86,
    finalScore: 87,
    status: 'Tuntas',
    relatedMaterialId: 'mat-turunan',
  },
  {
    id: 'out-ing',
    subject: 'Bahasa Inggris',
    chapterLabel: 'Literasi & Pemahaman Teks Akademik',
    practiceScore: 90,
    examScore: 88,
    finalScore: 89,
    status: 'Tuntas',
    relatedMaterialId: 'mat-literasi-inggris',
  },
  {
    id: 'out-fis',
    subject: 'Fisika',
    chapterLabel: 'Teori Kinetik Gas & Termodinamika',
    practiceScore: 70,
    examScore: 72,
    finalScore: 71,
    status: 'Perlu Penguatan',
    relatedMaterialId: 'mat-termodinamika',
  },
  {
    id: 'out-kim',
    subject: 'Kimia',
    chapterLabel: 'Laju Reaksi & Kesetimbangan Kimia',
    practiceScore: 82,
    examScore: null,
    finalScore: 82,
    status: 'Menunggu Ujian',
    relatedMaterialId: 'mat-kesetimbangan',
  },
]
