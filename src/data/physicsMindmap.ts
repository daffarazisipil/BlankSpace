import type { MapEdge, MapNode } from '../types/mindmap'

export const PHYSICS_MINDMAP_NODES: MapNode[] = [
  {
    id: 'phy-01-intro',
    title: 'Apa sih itu Fisika?',
    lessonId: 'phy-01-intro',
    region: 'Wilayah 0 · Fondasi',
    x: 560,
    y: 120,
    prerequisites: [],
  },
  {
    id: 'phy-02-measurement',
    title: 'Cara Alam Diukur & Dibandingkan',
    lessonId: 'phy-02-measurement',
    region: 'Wilayah 0 · Fondasi',
    x: 560,
    y: 310,
    prerequisites: ['phy-01-intro'],
  },
  {
    id: 'phy-02b-precision',
    title: 'Seberapa Jujur Alat Ukurmu?',
    lessonId: 'phy-02b-precision',
    region: 'Wilayah 0 · Fondasi',
    x: 370,
    y: 500,
    teaserHint:
      'Jangka sorong, mikrometer, angka penting, dan detektor dimensi - terbuka setelah pengukuran dasar',
    prerequisites: ['phy-02-measurement'],
  },
  {
    id: 'phy-03-vector',
    title: 'Kenapa 4 + 3 Tidak Selalu 7?',
    lessonId: 'phy-03-vector',
    region: 'Wilayah 0 · Fondasi',
    x: 750,
    y: 500,
    teaserHint: 'Saat angka saja tidak cukup karena arah ikut menentukan - terbuka setelah pengukuran',
    prerequisites: ['phy-02-measurement'],
  },
  {
    id: 'phy-04-vector-math',
    title: 'Saat Panah Harus Dihitung',
    lessonId: 'phy-04-vector-math',
    region: 'Wilayah 0 · Fondasi',
    x: 560,
    y: 700,
    teaserHint:
      'Asal sin/cos, rumus jajargenjang dari Pythagoras, dan analitis 3+ vektor - terbuka setelah intuisi vektor',
    prerequisites: ['phy-03-vector'],
  },
  {
    id: 'phy-05-motion-1d',
    title: 'Gerak Lurus & Bahasa Grafik',
    lessonId: 'phy-05-motion-1d',
    region: 'Wilayah 1 · Kinematika',
    x: 560,
    y: 930,
    teaserHint:
      'Jarak vs perpindahan, kemiringan grafik x-t, luas grafik v-t, dan titik potong kejar-kejaran - terbuka setelah vektor',
    prerequisites: ['phy-04-vector-math'],
  },
  {
    id: 'phy-06-glbb',
    title: 'Saat Kecepatan Berubah (GLBB)',
    lessonId: 'phy-06-glbb',
    region: 'Wilayah 1 · Kinematika',
    x: 560,
    y: 1120,
    teaserHint:
      'Pola spidometer, trio grafik GLBB, belah trapesium v-t, dan 3 rumus GLBB dari 0 - terbuka setelah Gerak Lurus',
    prerequisites: ['phy-05-motion-1d'],
  },
  {
    id: 'phy-06b-vertical',
    title: 'Jatuh & Lempar (Gerak Vertikal)',
    lessonId: 'phy-06b-vertical',
    region: 'Wilayah 1 · Kinematika',
    x: 560,
    y: 1310,
    teaserHint:
      'Putar jalanan GLBB 90°, jatuh bebas, simetri titik puncak, dan 1 persamaan tanda vektor - terbuka setelah GLBB',
    prerequisites: ['phy-06-glbb'],
  },
  {
    id: 'phy-07-projectile',
    title: 'Gerak 2 Dimensi (Parabola)',
    lessonId: 'phy-07-projectile',
    region: 'Wilayah 1 · Kinematika',
    x: 560,
    y: 1500,
    teaserHint:
      'Gabungan GLB mendatar + GLBB vertikal: trik 2 senter, puncak & jarak terjauh, meriam 45°, dan tendangan bebas - penutup Kinematika',
    prerequisites: ['phy-04-vector-math', 'phy-06b-vertical'],
  },
]

export const PHYSICS_MINDMAP_EDGES: MapEdge[] = [
  {
    from: 'phy-01-intro',
    to: 'phy-02-measurement',
    kind: 'next',
  },
  {
    from: 'phy-02-measurement',
    to: 'phy-02b-precision',
    kind: 'next',
  },
  {
    from: 'phy-02-measurement',
    to: 'phy-03-vector',
    kind: 'next',
  },
  {
    from: 'phy-03-vector',
    to: 'phy-04-vector-math',
    kind: 'next',
  },
  {
    from: 'phy-04-vector-math',
    to: 'phy-05-motion-1d',
    kind: 'next',
  },
  {
    from: 'phy-05-motion-1d',
    to: 'phy-06-glbb',
    kind: 'next',
  },
  {
    from: 'phy-06-glbb',
    to: 'phy-06b-vertical',
    kind: 'next',
  },
  {
    from: 'phy-06b-vertical',
    to: 'phy-07-projectile',
    kind: 'next',
  },
]
