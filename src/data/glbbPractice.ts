import type { PracticeExercise, PracticeQuestionItem } from '../types/domain'

export const GLBB_PRACTICE_QUESTIONS: PracticeQuestionItem[] = [
  {
    id: 'glbb-q1',
    number: 1,
    roleBadge: '1 · Intuisi Visual',
    questionType: 'concept_mcq',
    sceneId: 'glbb-p1-traffic-jump',
    sceneCaption:
      'Amati lampu lalu lintas berubah hijau, angka spidometer yang meloncat tiap detik (3 → 6 → 9 → 12 m/s), serta perbandingan grafik v-t dan a-t di panel bawah.',
    promptText:
      'Begitu lampu lalu lintas berubah hijau, spidometer sebuah mobil menunjukkan 3 m/s pada t = 0 s, lalu naik menjadi 6 m/s (1 s), 9 m/s (2 s), dan 12 m/s (3 s). Apa alasan paling tepat gerak mobil ini disebut Gerak Lurus Berubah Beraturan (GLBB)?',
    options: [
      {
        letter: 'A',
        label: 'Kecepatan mobil selalu tetap sebesar 3 m/s sepanjang perjalanan.',
        diagnostic:
          'Lihat spidometer di atas: angka kecepatannya berubah terus dari 3 → 6 → 9 → 12 m/s (bukan tetap 3 m/s)! Yang konstan adalah besar kenaikannya tiap detik.',
      },
      {
        letter: 'B',
        label: 'Percepatan mobil ikut bertambah naik sebesar +3 m/s² setiap detiknya.',
        diagnostic:
          'Cek grafik a-t di sebelah kanan bawah: garis percepatannya datar (tetap di +3 m/s²), tidak ikut menanjak! Yang terus naik adalah kecepatannya.',
      },
      {
        letter: 'C',
        label: 'Kecepatannya terus berubah, tetapi besar kenaikan kecepatan tiap detiknya selalu konstan (+3 m/s²).',
        diagnostic:
          'Tepat! Inilah inti GLBB: kecepatannya berubah, tetapi perubahan kecepatannya teratur konstan (+3 m/s setiap 1 detik).',
      },
      {
        letter: 'D',
        label: 'Jarak yang ditempuh mobil pada setiap detik selalu sama panjang.',
        diagnostic:
          'Lihat jarak antartitik detik 0 s, 1 s, 2 s, 3 s di jalan atas: makin lama jarak tiap detiknya makin lebar karena mobil makin ngebut!',
      },
    ],
    correctLetter: 'C',
    correctFeedback:
      'Tepat sekali! Grafik v-t yang miring lurus dan grafik a-t yang mendatar di +3 m/s² membuktikan percepatannya konstan.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v(0) = 3\\text{ m/s}, \\; v(1) = 6\\text{ m/s}', text: '(loncatan +3 m/s pada detik ke-1).' },
        { indexLabel: '2)', latex: 'v(2) = 9\\text{ m/s}, \\; v(3) = 12\\text{ m/s}', text: '(loncatan +3 m/s pada detik ke-2 dan ke-3).' },
      ],
      askedItems: [
        { text: 'Alasan gerak mobil termasuk Gerak Lurus Berubah Beraturan (GLBB).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menghitung perubahan kecepatan tiap selang 1 detik:',
          explanation:
            'Bandingkan selisih kecepatan di setiap detik berturut-turut untuk memeriksa apakah percepatannya konstan.',
          alignedLatex:
            'a &= \\frac{\\Delta v}{\\Delta t} \\\\ &= \\frac{6 - 3}{1} \\\\ &= \\frac{9 - 6}{1} \\\\ &= \\frac{12 - 9}{1} \\\\ &= +3\\text{ m/s}^2',
        },
        {
          stageTitle: 'Tahap 2 — Menyimpulkan ciri utama GLBB:',
          explanation:
            'Karena kecepatan terus berubah namun besar kenaikan tiap detiknya selalu sama (+3 m/s²), grafik v-t berbentuk garis miring lurus dan grafik a-t berbentuk garis mendatar konstan.',
        },
      ],
      answerLabel: 'C.',
      answerLatex: 'a = +3\\text{ m/s}^2 \\text{ (konstan setiap detik)}',
      catatan:
        'Kata "Beraturan" pada GLBB bukan berarti kecepatannya tetap, melainkan perubahan kecepatannya (percepatannya) yang tetap.',
    },
  },
  {
    id: 'glbb-q2',
    number: 2,
    roleBadge: '2 · Bongkar Miskonsepsi',
    questionType: 'spot_flaw_line',
    sceneId: 'glbb-p2-negative-accel',
    sceneCaption:
      'Amati arah panah biru kecepatan (v) dan panah merah percepatan (a) pada mobil yang bergerak ke kiri.',
    promptText:
      'Sebuah mobil bergerak ke arah kiri dengan kecepatan awal \\(v_0 = -5\\text{ m/s}\\) sambil mengalami percepatan konstan \\(a = -3\\text{ m/s}^2\\) selama 2 detik. Klik satu catatan siswa di bawah yang mengandung kesalahan konsep!',
    flawCards: [
      {
        id: 'glbb-c1',
        stepLabel: 'Catatan Siswa #1',
        studentQuote:
          'Tanda minus pada \\(v_0 = -5\\text{ m/s}\\) menunjukkan mobil sedang melaju ke arah kiri (sumbu negatif).',
        isFlawed: false,
        diagnostic:
          'Catatan #1 ini benar! Dalam konvensi kiri (−) dan kanan (+), tanda minus pada kecepatan memang menunjukkan arah gerak ke kiri. Cek lagi Catatan #2!',
      },
      {
        id: 'glbb-c2',
        stepLabel: 'Catatan Siswa #2',
        studentQuote:
          'Karena percepatannya negatif (a = −3 m/s²), mobil pasti sedang mengerem dan geraknya melambat.',
        isFlawed: true,
        diagnostic:
          'Kena tangkap! Percepatan negatif TIDAK selalu berarti melambat — karena mobil sedang melaju ke kiri (−), percepatan ke kiri (−) justru mendorongnya makin ngebut!',
      },
      {
        id: 'glbb-c3',
        stepLabel: 'Catatan Siswa #3',
        studentQuote:
          'Karena arah kecepatan dan percepatan sama-sama ke kiri, laju mobil justru bertambah menjadi 11 m/s ke kiri setelah 2 detik.',
        isFlawed: false,
        diagnostic:
          'Catatan #3 sudah tepat! Cek lagi kartu yang menyamakan tanda minus percepatan dengan pengereman.',
      },
    ],
    correctFeedback:
      'Jeli banget! Aturan emas GLBB: searah = dipercepat, berlawanan arah = diperlambat (bukan sekadar melihat tanda minus).',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_0 = -5\\text{ m/s}', text: '(arah gerak ke kiri / sumbu negatif).' },
        { indexLabel: '2)', latex: 'a = -3\\text{ m/s}^2, \\; t = 2\\text{ s}', text: '(arah percepatan juga ke kiri).' },
      ],
      askedItems: [
        { text: 'Menemukan dan meluruskan miskonsepsi tanda percepatan negatif.' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menghitung kecepatan setelah 2 detik:',
          explanation: 'Gunakan persamaan kecepatan GLBB dengan mempertahankan tanda arah konsisten.',
          alignedLatex:
            'v_t &= v_0 + a \\cdot t \\\\ &= (-5) + (-3)(2) \\\\ &= -5 - 6 \\\\ &= -11\\text{ m/s}',
        },
        {
          stageTitle: 'Tahap 2 — Membandingkan kelajuan awal dan akhir:',
          explanation:
            'Kelajuan (besar kecepatan tanpa tanda arah) naik dari 5 m/s menjadi 11 m/s ke kiri. Artinya mobil justru DIPERCEPAT ke kiri, bukan mengerem.',
        },
      ],
      answerLabel: 'Catatan Siswa #2 keliru:',
      answerLatex: 'v_0 < 0 \\text{ dan } a < 0 \\text{ (searah)} \\implies \\text{dipercepat ke kiri}',
      catatan:
        'Benda hanya melambat jika arah vektor percepatan berlawanan dengan arah vektor kecepatannya.',
    },
  },
  {
    id: 'glbb-q3',
    number: 3,
    roleBadge: '3 · Hitung Inti',
    questionType: 'numeric_input',
    sceneId: 'glbb-p3-trapezoid-area',
    sceneCaption:
      'Masukkan jawabanmu lalu klik "Uji Jawaban" — mobil di atas akan berhenti tepat pada patok angka yang kamu ketik!',
    promptText:
      'Sebuah mobil melaju dari kecepatan awal \\(v_0 = 4\\text{ m/s}\\) dengan percepatan konstan \\(a = 2\\text{ m/s}^2\\) selama 5 detik hingga mencapai \\(v_t = 14\\text{ m/s}\\) seperti pada grafik v-t berbentuk trapesium di bawah. Berapa meter perpindahan (\\(\\Delta x\\)) mobil tersebut selama 5 detik?',
    numericConfig: {
      correctValue: 45,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Masukkan jarak...',
      inputLabel: 'Perpindahan total mobil (Δx)',
      visualRange: { min: 0, max: 80, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 20,
          diagnostic:
            '20 m baru luas persegi panjang bawah (\\(v_0 \\cdot t = 4 \\times 5\\))! Kamu belum menambahkan luas segitiga percepatan di atasnya — lihat belahan trapesium kuning yang menyala.',
        },
        {
          match: 'exact',
          value: 25,
          diagnostic:
            '25 m baru luas segitiga percepatan di atas (\\(\\frac{1}{2}at^2\\))! Jangan lupa kecepatan awalnya \\(v_0 = 4\\text{ m/s}\\) yang membentuk blok biru persegi panjang di bawahnya.',
        },
        {
          match: 'exact',
          value: 70,
          diagnostic:
            '70 m memakai kecepatan akhir 14 m/s × 5 s seolah-olah mobil sudah ngebut 14 m/s sejak detik pertama! Luas daerah di bawah garis miring adalah trapesium, bukan persegi penuh.',
        },
      ],
      defaultWrongDiagnostic:
        'Mobilmu berhenti tidak tepat di bendera finish! Lihat garis putus-putus yang membelah trapesium grafik v-t menjadi blok biru (20 m) dan segitiga kuning (25 m).',
    },
    correctFeedback:
      'Pas di bendera 45 m! Membelah trapesium menjadi persegi panjang (20 m) + segitiga (25 m) langsung melahirkan rumus \\(\\Delta x = v_0 t + \\frac{1}{2}at^2\\).',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_0 = 4\\text{ m/s}', text: '(kecepatan awal mobil).' },
        { indexLabel: '2)', latex: 'a = 2\\text{ m/s}^2, \\; t = 5\\text{ s}', text: '(percepatan konstan dan selang waktu).' },
      ],
      askedItems: [
        { latex: '\\Delta x = \\dots?', text: '(perpindahan mobil selama 5 detik).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Membelah luas trapesium grafik v-t:',
          explanation:
            'Luas trapesium di bawah grafik v-t terdiri atas persegi panjang bawah (\\(v_0 \\cdot t\\)) ditambah segitiga atas (\\(\\frac{1}{2} a t^2\\)).',
          alignedLatex:
            '\\Delta x &= v_0 \\cdot t + \\frac{1}{2} a t^2 \\\\ &= (4)(5) + \\frac{1}{2}(2)(5)^2 \\\\ &= 20 + (1)(25) \\\\ &= 20 + 25 \\\\ &= 45\\text{ m}',
        },
      ],
      answerLabel: 'Perpindahan mobil selama 5 detik adalah',
      answerLatex: '\\Delta x = 45\\text{ m}',
      catatan:
        'Kamu juga bisa mengeceknya dengan rumus luas trapesium: \\(\\frac{1}{2} \\times (4 + 14) \\times 5 = 9 \\times 5 = 45\\text{ m}\\).',
    },
  },
  {
    id: 'glbb-q4',
    number: 4,
    roleBadge: '3 · Hitung Inti',
    questionType: 'numeric_input',
    sceneId: 'glbb-p4-emergency-brake',
    sceneCaption:
      'Hati-hati penghalang kerucut di jarak 55 m! Uji hitunganmu untuk melihat apakah mobil berhenti aman atau menabrak penghalang.',
    promptText:
      'Sebuah mobil melaju dengan kecepatan \\(v_0 = 20\\text{ m/s}\\) lalu melihat penghalang jalan di jarak 55 m di depannya. Pengemudi langsung menginjak rem penuh dengan perlambatan konstan \\(a = -4\\text{ m/s}^2\\) hingga berhenti total (\\(v_t = 0\\)). Berapa meter jarak yang dibutuhkan mobil dari mulai mengerem sampai berhenti total?',
    numericConfig: {
      correctValue: 50,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Jarak henti...',
      inputLabel: 'Jarak pengereman hingga berhenti (Δx)',
      visualRange: { min: 0, max: 100, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 5,
          diagnostic:
            '5 detik itu waktu berhentinya (t = 20 ÷ 4), bukan jarak henti! Yang ditanyakan adalah jarak pengereman dalam meter.',
        },
        {
          match: 'exact',
          value: 100,
          diagnostic:
            'Hampir tepat, tapi lupa angka 2 pada rumus \\(v_t^2 = v_0^2 + 2a\\Delta x\\)! Karena ada faktor \\(2a = -8\\), jaraknya menjadi setengah dari 100 m.',
        },
        {
          match: 'gt',
          value: 55,
          diagnostic:
            'BRAK! Dengan jarak segitu mobil menabrak penghalang 55 m! Gunakan \\(v_t^2 = v_0^2 + 2a\\Delta x\\) (masukkan \\(v_0 = 20\\), \\(v_t = 0\\), \\(a = -4\\)) untuk mencari jarak henti yang sebenarnya.',
        },
      ],
      defaultWrongDiagnostic:
        'Belum pas! Karena waktu \\(t\\) tidak diketahui di soal, gunakan persamaan GLBB tanpa waktu: \\(v_t^2 = v_0^2 + 2a\\Delta x\\).',
    },
    correctFeedback:
      'Selamat! Mobil berhenti mulus tepat di 50 m dengan sisa celah aman 5 m sebelum penghalang jalan.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_0 = 20\\text{ m/s}', text: '(kecepatan sesaat mulai mengerem).' },
        { indexLabel: '2)', latex: 'v_t = 0\\text{ m/s}', text: '(berhenti total).' },
        { indexLabel: '3)', latex: 'a = -4\\text{ m/s}^2', text: '(perlambatan konstan berlawanan arah gerak).' },
      ],
      askedItems: [
        { latex: '\\Delta x = \\dots?', text: '(jarak pengereman hingga berhenti total).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menggunakan persamaan GLBB tanpa variabel waktu:',
          explanation:
            'Substitusikan \\(v_0 = 20\\text{ m/s}\\), \\(v_t = 0\\), dan \\(a = -4\\text{ m/s}^2\\) ke persamaan ketiga GLBB.',
          alignedLatex:
            'v_t^2 &= v_0^2 + 2a\\Delta x \\\\ 0^2 &= 20^2 + 2(-4)\\Delta x \\\\ 0 &= 400 - 8\\Delta x \\\\ 8\\Delta x &= 400 \\\\ \\Delta x &= \\frac{400}{8} \\\\ \\Delta x &= 50\\text{ m}',
          closingNote:
            'Karena penghalang berada di 55 m, mobil berhenti dengan sisa jarak aman 55 − 50 = 5 m.',
        },
      ],
      answerLabel: 'Jarak pengereman mobil hingga berhenti total adalah',
      answerLatex: '\\Delta x = 50\\text{ m}',
      catatan:
        'Setiap kali waktu tempuh tidak disebut dan tidak ditanyakan, persamaan \\(v_t^2 = v_0^2 + 2a\\Delta x\\) adalah jalur paling ringkas.',
    },
  },
  {
    id: 'glbb-q5',
    number: 5,
    roleBadge: '4 · Uji Penyamaran',
    questionType: 'numeric_input',
    sceneId: 'glbb-p5-police-chase',
    sceneCaption:
      'Bandingkan garis lurus pelanggar (GLB) dengan kurva parabola motor polisi (GLBB) pada grafik x-t di panel bawah!',
    promptText:
      'Sebuah mobil pelanggar melintas di pos polisi (\\(x = 0\\)) dengan kecepatan konstan 12 m/s (GLB). Tepat di detik yang sama, motor polisi tancap gas mengejar dari keadaan diam (\\(v_0 = 0\\)) dengan percepatan konstan \\(a = 4\\text{ m/s}^2\\) (GLBB). Pada detik ke berapa motor polisi tepat menyusul mobil pelanggar?',
    numericConfig: {
      correctValue: 6,
      tolerance: 0.05,
      unit: 's',
      placeholder: 'Detik ke...',
      inputLabel: 'Waktu polisi menyusul (t)',
      visualRange: { min: 0, max: 12, unit: 's' },
      misconceptions: [
        {
          match: 'exact',
          value: 3,
          diagnostic:
            'Cek lagi pecahan \\(\\frac{1}{2}\\) pada rumus perpindahan GLBB! Perpindahan polisi adalah \\(\\frac{1}{2}at^2 = 2t^2\\), bukan \\(at^2 = 4t^2\\). Di \\(t = 3\\text{ s}\\) polisi baru 18 m sedangkan pelanggar sudah 36 m!',
        },
        {
          match: 'exact',
          value: 72,
          diagnostic:
            '72 meter itu jarak susulnya (posisi pertemuan keduanya), bukan waktunya! Yang ditanyakan adalah detik ke berapa (s) polisi menyusul.',
        },
        {
          match: 'lt',
          value: 6,
          diagnostic:
            'Lihat simulasi di atas — di detik itu motor polisi masih tertinggal di belakang pelanggar! Samakan \\(x_{\\text{polisi}} = x_{\\text{pelanggar}}\\) (\\(\\frac{1}{2}at^2 = v \\cdot t\\)).',
        },
        {
          match: 'gt',
          value: 6,
          diagnostic:
            'Di detik itu motor polisi sudah menyalip jauh di depan pelanggar! Cari titik potong kedua kurva pada \\(x_{\\text{polisi}} = x_{\\text{pelanggar}}\\) (\\(\\frac{1}{2}at^2 = v \\cdot t\\)).',
        },
      ],
      defaultWrongDiagnostic:
        'Belum pas sejajar! Syarat menyusul adalah posisi kedua kendaraan sama: \\(x_{\\text{polisi}} = x_{\\text{pelanggar}}\\).',
    },
    correctFeedback:
      'Tepat sekali! Motor polisi menyusul pelanggar di t = 6 s pada posisi x = 72 m tepat di titik potong garis lurus dan kurva parabola.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_{\\text{pelanggar}} = 12\\text{ m/s}', text: '(GLB dari x = 0).' },
        { indexLabel: '2)', latex: 'v_{0,\\text{polisi}} = 0, \\; a = 4\\text{ m/s}^2', text: '(GLBB dari x = 0).' },
      ],
      askedItems: [
        { latex: 't = \\dots?', text: '(waktu saat motor polisi tepat menyusul mobil pelanggar).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menyamakan posisi polisi dan pelanggar:',
          explanation:
            'Polisi menyusul tepat ketika \\(x_{\\text{polisi}} = x_{\\text{pelanggar}}\\) (untuk \\(t > 0\\)).',
          alignedLatex:
            'x_{\\text{polisi}} &= x_{\\text{pelanggar}} \\\\ \\frac{1}{2} a t^2 &= v \\cdot t \\\\ \\frac{1}{2}(4)t^2 &= 12t \\\\ 2t^2 &= 12t \\\\ 2t &= 12 \\\\ t &= \\frac{12}{2} \\\\ t &= 6\\text{ s}',
        },
        {
          stageTitle: 'Tahap 2 — Verifikasi posisi pertemuan:',
          explanation: 'Periksa posisi kedua kendaraan saat t = 6 s.',
          alignedLatex: 'x &= 12 \\cdot 6 \\\\ &= 72\\text{ m}',
          closingNote: 'Motor polisi juga menempuh \\(\\frac{1}{2} \\times 4 \\times 6^2 = 2 \\times 36 = 72\\text{ m}\\). Cocok!',
        },
      ],
      answerLabel: 'Motor polisi tepat menyusul mobil pelanggar pada',
      answerLatex: 't = 6\\text{ s}',
      catatan:
        'Pada saat menyusul, kecepatan polisi (4 × 6 = 24 m/s) tepat dua kali lipat kecepatan konstan pelanggar (12 m/s).',
    },
  },
  {
    id: 'glbb-q6',
    number: 6,
    roleBadge: '5 · Boss Lintas Bab',
    questionType: 'numeric_input',
    sceneId: 'glbb-p6-reaction-brake',
    sceneCaption:
      'Lintas Bab (GLB + GLBB): Amati lintasan biru saat pengemudi masih bereaksi (rem belum menyala) lalu lintasan merah saat rem diinjak penuh.',
    promptText:
      'Sebuah mobil melaju konstan \\(v_0 = 20\\text{ m/s}\\) menuju zona sekolah. Begitu melihat rambu peringatan, pengemudi butuh waktu reaksi 0,5 detik sebelum menginjak pedal rem (selama 0,5 s mobil tetap melaju 20 m/s — GLB). Tepat setelah itu rem bekerja penuh dengan perlambatan \\(a = -5\\text{ m/s}^2\\) hingga mobil berhenti total (GLBB). Berapa meter total jarak tempuh mobil sejak melihat rambu sampai berhenti total?',
    numericConfig: {
      correctValue: 50,
      tolerance: 0.05,
      unit: 'm',
      placeholder: 'Total jarak...',
      inputLabel: 'Total jarak henti (Reaksi + Pengereman)',
      visualRange: { min: 0, max: 100, unit: 'm' },
      misconceptions: [
        {
          match: 'exact',
          value: 40,
          diagnostic:
            '40 m baru jarak saat rem sudah diinjak (Babak 2 GLBB)! Jangan lupa mobil tetap melaju konstan selama 0,5 detik waktu reaksi pengemudi (Babak 1 GLB).',
        },
        {
          match: 'exact',
          value: 10,
          diagnostic:
            '10 m baru jarak selama 0,5 detik waktu reaksi (Babak 1 GLB)! Tambahkan dengan jarak pengereman (Babak 2 GLBB) sampai mobil berhenti total.',
        },
      ],
      defaultWrongDiagnostic:
        'Pecah jadi 2 babak seperti blok di atas: hitung dulu jarak Babak 1 Waktu Reaksi (GLB), lalu jumlahkan dengan jarak Babak 2 Pengereman (GLBB)!',
    },
    correctFeedback:
      'Boss Lintas Bab tuntas! Kamu berhasil menggabungkan jarak reaksi GLB (10 m) dan jarak pengereman GLBB (40 m) menjadi total 50 m.',
    solution: {
      knownItems: [
        { indexLabel: '1)', latex: 'v_0 = 20\\text{ m/s}', text: '(kecepatan awal sebelum mengerem).' },
        { indexLabel: '2)', latex: 't_{\\text{reaksi}} = 0{,}5\\text{ s}', text: '(fase GLB sebelum rem ditekan).' },
        { indexLabel: '3)', latex: 'a = -5\\text{ m/s}^2, \\; v_t = 0', text: '(fase GLBB pengereman hingga berhenti).' },
      ],
      askedItems: [
        { latex: '\\Delta x_{\\text{total}} = \\dots?', text: '(total jarak tempuh sejak melihat rambu sampai berhenti).' },
      ],
      steps: [
        {
          stageTitle: 'Tahap 1 — Menghitung jarak selama waktu reaksi (Babak 1: GLB):',
          explanation: 'Selama 0,5 detik kaki berpindah ke pedal rem, mobil masih melaju konstan 20 m/s.',
          alignedLatex:
            '\\Delta x_1 &= v_0 \\cdot t_{\\text{reaksi}} \\\\ &= 20 \\cdot 0{,}5 \\\\ &= 10\\text{ m}',
        },
        {
          stageTitle: 'Tahap 2 — Menghitung jarak pengereman (Babak 2: GLBB):',
          explanation: 'Setelah rem diinjak, kecepatan turun dari 20 m/s hingga 0 dengan perlambatan −5 m/s².',
          alignedLatex:
            'v_t^2 &= v_0^2 + 2a\\Delta x_2 \\\\ 0^2 &= 20^2 + 2(-5)\\Delta x_2 \\\\ 10\\Delta x_2 &= 400 \\\\ \\Delta x_2 &= \\frac{400}{10} \\\\ \\Delta x_2 &= 40\\text{ m}',
        },
        {
          stageTitle: 'Tahap 3 — Menjumlahkan kedua babak lintasan:',
          explanation: 'Gabungkan jarak reaksi dan jarak pengereman untuk mendapatkan total jarak henti.',
          alignedLatex:
            '\\Delta x_{\\text{total}} &= \\Delta x_1 + \\Delta x_2 \\\\ &= 10 + 40 \\\\ &= 50\\text{ m}',
        },
      ],
      answerLabel: 'Total jarak tempuh mobil hingga berhenti total adalah',
      answerLatex: '\\Delta x_{\\text{total}} = 50\\text{ m}',
      catatan:
        'Di dunia nyata, jarak henti kendaraan selalu terdiri atas jarak reaksi (GLB) ditambah jarak pengereman (GLBB).',
    },
  },
]

export const GLBB_PRACTICE_EXERCISE: PracticeExercise = {
  id: 'prac-phy-06-glbb',
  lessonId: 'phy-06-glbb',
  title: 'Latihan Bab · Saat Kecepatan Berubah (GLBB)',
  subject: 'Fisika SMA',
  chapterLabel: 'Wilayah 1 · Modul 6 (GLBB)',
  category: 'Latihan Bab',
  questionCount: GLBB_PRACTICE_QUESTIONS.length,
  durationMinutes: 15,
  status: 'Tersedia',
  sampleQuestion: GLBB_PRACTICE_QUESTIONS[0].promptText,
  questions: GLBB_PRACTICE_QUESTIONS,
}
