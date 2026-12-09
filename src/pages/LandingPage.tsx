import {
  ArrowRight,
  Compass,
  Eye,
  Headphones,
  Layers,
  Map,
  PlayCircle,
  SearchCheck,
  Target,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArtCraftHero } from '../components/hero/ArtCraftHero'
import { KineticSectionRail } from '../components/hero/KineticSectionRail'
import { OrbitDockingStage } from '../components/hero/OrbitDockingStage'
import { ScienceTileBox } from '../components/hero/TileSvgIcon'
import { LEARNING_STEPS, PLATFORM_FEATURES } from '../data/landingContent'
import { SCIENCE_ORBIT_TILES } from '../data/orbitTiles'
import type { PlatformFeature } from '../types/domain'

function FeatureIcon({ name }: { name: PlatformFeature['iconName'] }) {
  switch (name) {
    case 'book':
      return <Layers className="h-4 w-4" aria-hidden="true" />
    case 'barChart':
      return <PlayCircle className="h-4 w-4" aria-hidden="true" />
    case 'shield':
      return <SearchCheck className="h-4 w-4" aria-hidden="true" />
    case 'target':
      return <Target className="h-4 w-4" aria-hidden="true" />
    case 'calendar':
      return <Map className="h-4 w-4" aria-hidden="true" />
    case 'users':
      return <Headphones className="h-4 w-4" aria-hidden="true" />
  }
}

export function LandingPage() {
  const heroRef = useRef<HTMLElement | null>(null)
  const gridSectionRef = useRef<HTMLElement | null>(null)
  const slotRefs = useRef<Array<HTMLDivElement | null>>([])
  const pointerRef = useRef({ x: 0, y: 0 })

  const [selectedTileId, setSelectedTileId] = useState<string>(SCIENCE_ORBIT_TILES[0].id)

  const activeTile =
    SCIENCE_ORBIT_TILES.find((item) => item.id === selectedTileId) ?? SCIENCE_ORBIT_TILES[0]

  return (
    <div className="relative bg-[#121316] text-[#f2f1ee]">
      {/* Scroll-Linked Flying Orbit -> Grid Tiles Stage */}
      <OrbitDockingStage
        heroRef={heroRef}
        gridSectionRef={gridSectionRef}
        slotRefs={slotRefs}
        pointerRef={pointerRef}
        onSelectTile={setSelectedTileId}
      />

      {/* Right-Edge Precision Ruler & 90deg L-Bend Kinetic Section Navigator */}
      <KineticSectionRail />

      {/* Full-Viewport Orbital Hero */}
      <ArtCraftHero stageRef={heroRef} pointerRef={pointerRef} />

      {/* Sticky Section Bar 01 (Stacks at top-12 under navbar) */}
      <div className="sticky top-12 z-20 flex h-[34px] items-center justify-between border-y border-[#f2f1ee]/15 bg-[#121316]/95 px-4 backdrop-blur-sm sm:px-6 lg:pr-80 lg:pl-8">
        <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.15em] text-[#f2f1ee]/85">
          01 / BELAJAR DARI NOL
        </span>
        <span className="hidden font-hud text-[10px] uppercase tracking-[0.15em] text-[#f2f1ee]/45 sm:inline">
          TANPA SEKAT KELAS · FONDASI KE LANJUTAN
        </span>
      </div>

      {/* Section 01: Filosofi Belajar dari Nol + 8 Ikon Bidang Studi Interaktif */}
      <section
        id="filosofi"
        ref={gridSectionRef}
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 lg:pr-28 lg:pl-8"
      >
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Filosofi blankspace & Pratinjau Bidang Terpilih */}
          <div className="lg:col-span-6">
            <h2 className="ac-subheading text-3xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl">
              Nggak perlu sekat kelas.
              <br />
              Mulai dari <span className="text-[#4f7cff]">akar logika.</span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#f2f1ee]/65 sm:text-base">
              Di blankspace, konsep sains dan matematika nggak dipotong-potong berdasarkan label
              tingkat sekolah. Kamu bebas mulai dari pertanyaan paling dasar, melihat langsung pola
              di balik gejalanya, lalu naik pelan-pelan sampai paham utuh.
            </p>

            {/* Pratinjau Bidang Studi Terpilih (Tanpa redirect ke /program) */}
            <div
              data-subject-preview={activeTile.id}
              className="mt-7 border border-[#f2f1ee]/15 bg-[#16171c] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f2f1ee]/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-block h-2 w-2"
                    style={{ backgroundColor: activeTile.accentHex }}
                    aria-hidden="true"
                  />
                  <span className="font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                    {activeTile.shortTitle}
                  </span>
                </div>

                <span
                  className={`border px-2 py-0.5 font-hud text-[10px] font-semibold uppercase tracking-[0.12em] ${
                    activeTile.status === 'active'
                      ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
                      : 'border-[#f2f1ee]/20 bg-white/[0.03] text-[#f2f1ee]/60'
                  }`}
                >
                  {activeTile.statusLabel}
                </span>
              </div>

              <p className="mt-3.5 text-sm font-semibold leading-snug text-white">
                {activeTile.approachHeadline}
              </p>

              <p className="mt-2 text-sm leading-relaxed text-[#f2f1ee]/65">
                {activeTile.approachDescription}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {activeTile.status === 'active' ? (
                  <>
                    <Link
                      to="/mindmap"
                      className="inline-flex h-11 items-center gap-2 bg-white px-5 font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-[#0b0b0c] transition-opacity hover:opacity-85"
                    >
                      <Compass className="h-4 w-4" aria-hidden="true" />
                      <span>Buka Peta Belajar Fisika</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/lesson/phy-01-intro"
                      className="inline-flex h-11 items-center gap-2 border border-[#f2f1ee]/35 px-5 font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-[#f2f1ee] transition-colors hover:border-white hover:bg-white hover:text-[#0b0b0c]"
                    >
                      <span>Mulai Modul 1</span>
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/mindmap"
                    className="inline-flex h-11 items-center gap-2 border border-[#f2f1ee]/35 px-5 font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-[#f2f1ee] transition-colors hover:border-white hover:bg-white hover:text-[#0b0b0c]"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>Coba Kanvas Fisika yang Sudah Aktif</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: 4x2 Docking Grid Where Hero Orbiting Tiles Land */}
          <div className="lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-hud text-[10px] uppercase tracking-[0.15em] text-[#f2f1ee]/45">
                KLIK IKON UNTUK INTIP PENDEKATANNYA DARI NOL
              </span>
              <span className="font-hud text-[10px] uppercase tracking-[0.15em] text-[#4f7cff]">
                8 BIDANG SAINS &amp; LOGIKA
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SCIENCE_ORBIT_TILES.map((tile, index) => {
                const isSelected = tile.id === activeTile.id
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setSelectedTileId(tile.id)}
                    aria-pressed={isSelected}
                    data-dock-card={tile.id}
                    className={`group flex flex-col items-center border p-3.5 text-center transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#4f7cff]/70 bg-[#181b24]'
                        : 'border-[#f2f1ee]/12 bg-[#16171b] hover:border-[#f2f1ee]/35'
                    }`}
                  >
                    {/* Landing Pad Socket + Docked Tile */}
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-dashed border-[#f2f1ee]/15 bg-white/[0.02] sm:h-16 sm:w-16">
                      <div
                        ref={(el) => {
                          slotRefs.current[index] = el
                        }}
                        data-dock-slot={tile.id}
                        className="flex h-full w-full items-center justify-center opacity-0 transition-opacity duration-75"
                      >
                        <ScienceTileBox
                          tile={tile}
                          sizeClass="h-14 w-14 sm:h-16 sm:w-16"
                        />
                      </div>
                    </div>

                    <p className="mt-3 text-xs font-bold text-white group-hover:text-[#93c5fd]">
                      {tile.shortTitle}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-[#f2f1ee]/50">
                      {tile.subject}
                    </p>
                    <span
                      className={`mt-2 border px-1.5 py-0.5 font-hud text-[9px] font-semibold uppercase tracking-[0.14em] ${
                        tile.status === 'active'
                          ? 'border-emerald-400/45 text-emerald-300'
                          : 'border-[#f2f1ee]/20 text-[#f2f1ee]/55'
                      }`}
                    >
                      {tile.status === 'active' ? 'AKTIF' : 'SEGERA'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Section Bar 02 (Stacks cleanly below Bar 01 on Desktop) */}
      <div className="sticky top-12 z-20 flex h-[34px] items-center justify-between border-b border-[#f2f1ee]/15 bg-[#121316]/95 px-4 backdrop-blur-sm sm:px-6 lg:top-[82px] lg:pr-80 lg:pl-8">
        <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.15em] text-[#f2f1ee]/85">
          02 / PRINSIP BELAJAR
        </span>
        <span className="hidden font-hud text-[10px] uppercase tracking-[0.15em] text-[#f2f1ee]/45 sm:inline">
          INTUISI DULU · RUMUS BELAKANGAN
        </span>
      </div>

      {/* Section 02: 6 Prinsip Asli blankspace */}
      <section
        id="prinsip"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 lg:pr-28 lg:pl-8"
      >
        <div className="max-w-2xl">
          <h2 className="ac-subheading text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl">
            Biar paham beneran, <span className="text-[#4f7cff]">bukan sekadar hafal.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#f2f1ee]/65 sm:text-base">
            Enam aturan main yang selalu kita pegang di setiap papan tulis dan simulasi blankspace
            supaya logikamu kebangun pelan-pelan dari nol.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 border-t border-l border-[#f2f1ee]/15 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_FEATURES.map((feature, idx) => (
            <div
              key={feature.id}
              className="border-r border-b border-[#f2f1ee]/15 bg-[#131418] p-6 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center border border-[#f2f1ee]/20 bg-white/[0.03] text-[#4f7cff]">
                  <FeatureIcon name={feature.iconName} />
                </span>
                <span className="font-hud text-[10px] font-semibold tracking-[0.14em] text-[#f2f1ee]/35">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              <h3 className="ac-subheading mt-6 text-lg font-bold text-white">
                {feature.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#f2f1ee]/60">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Section Bar 03 */}
      <div className="sticky top-12 z-20 flex h-[34px] items-center justify-between border-b border-[#f2f1ee]/15 bg-[#121316]/95 px-4 backdrop-blur-sm sm:px-6 lg:top-[116px] lg:pr-80 lg:pl-8">
        <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.15em] text-[#f2f1ee]/85">
          03 / CARA KERJA
        </span>
        <span className="hidden font-hud text-[10px] uppercase tracking-[0.15em] text-[#f2f1ee]/45 sm:inline">
          EMPAT LANGKAH LANGSUNG DI KANVAS
        </span>
      </div>

      {/* Section 03: 4 Langkah Nyata di blankspace */}
      <section
        id="cara-kerja"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 lg:pr-28 lg:pl-8"
      >
        <div className="max-w-2xl">
          <h2 className="ac-subheading text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl">
            Cara mainnya <span className="text-[#4f7cff]">sesederhana ini.</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#f2f1ee]/65 sm:text-base">
            Nggak perlu daftar kelas atau nunggu jadwal. Begitu buka kanvas, kamu langsung pegang
            kendali penuh buat eksplorasi sendiri.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 border-t border-l border-[#f2f1ee]/15 sm:grid-cols-2 lg:grid-cols-4">
          {LEARNING_STEPS.map((step) => (
            <div
              key={step.stepNumber}
              className="border-r border-b border-[#f2f1ee]/15 bg-[#131418] p-6"
            >
              <span className="inline-flex border border-[#4f7cff]/50 bg-[#4f7cff]/10 px-2.5 py-1 font-hud text-xs font-bold tracking-[0.14em] text-[#93c5fd]">
                {step.stepNumber}
              </span>
              <h3 className="ac-subheading mt-5 text-base font-bold text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#f2f1ee]/60">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Section Bar 04 */}
      <div className="sticky top-12 z-20 flex h-[34px] items-center justify-between border-b border-[#f2f1ee]/15 bg-[#121316]/95 px-4 backdrop-blur-sm sm:px-6 lg:top-[150px] lg:pr-80 lg:pl-8">
        <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.15em] text-[#f2f1ee]/85">
          04 / MULAI BELAJAR
        </span>
        <span className="hidden font-hud text-[10px] uppercase tracking-[0.15em] text-[#f2f1ee]/45 sm:inline">
          GRATIS · TANPA AKUN · LANGSUNG COBA
        </span>
      </div>

      {/* Section 04: Closing Editorial CTA */}
      <section
        id="mulai"
        className="border-t border-[#f2f1ee]/15 bg-[#0e0f12] px-4 py-20 text-center sm:px-6 lg:py-28 lg:pr-28"
      >
        <div className="mx-auto max-w-2xl">
          <p className="font-hud text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f2f1ee]/45">
            BLANKSPACE · KANVAS BELAJAR TERBUKA
          </p>
          <h2 className="ac-subheading mt-3 text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl">
            Siap bangun logika dari <span className="text-[#4f7cff]">kanvas bersih?</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#f2f1ee]/65 sm:text-base">
            Semuanya gratis dan langsung terbuka tanpa perlu daftar atau login. Coba saja modul
            pertamanya sekarang dan rasakan bedanya belajar dari nol.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/lesson/phy-01-intro"
              className="inline-flex h-12 items-center justify-center gap-2 bg-white px-7 font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-[#0b0b0c] transition-opacity hover:opacity-85"
            >
              <span>Mulai Modul Pertama</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/mindmap"
              className="inline-flex h-12 items-center justify-center gap-2 border border-[#f2f1ee]/40 bg-transparent px-7 font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-[#f2f1ee] transition-colors hover:border-white hover:bg-white hover:text-[#0b0b0c]"
            >
              <span>Buka Peta Belajar</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
