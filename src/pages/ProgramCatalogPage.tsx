import { RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProgramCard } from '../components/program/ProgramCard'
import { ProgramDetailModal } from '../components/program/ProgramDetailModal'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { DemoBanner } from '../components/ui/DemoBanner'
import { EmptyState, LoadingState } from '../components/ui/StateFeedback'
import { BIMBEL_PROGRAMS } from '../data/programs'
import type { BimbelProgram, EducationLevel, ProgramCategory } from '../types/domain'

type LevelFilter = 'Semua' | EducationLevel
type CategoryFilter = 'Semua' | ProgramCategory

const LEVEL_OPTIONS: LevelFilter[] = ['Semua', 'SD', 'SMP', 'SMA']
const CATEGORY_OPTIONS: CategoryFilter[] = [
  'Semua',
  'Reguler Sekolah',
  'Persiapan Ujian',
  'Pendalaman Sains & Matematika',
]

function parseLevelParam(raw: string | null): LevelFilter {
  if (raw === 'SD' || raw === 'SMP' || raw === 'SMA') {
    return raw
  }
  return 'Semua'
}

export function ProgramCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeLevel = parseLevelParam(searchParams.get('jenjang'))

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('Semua')
  const [selectedProgram, setSelectedProgram] = useState<BimbelProgram | null>(null)
  const [isRefreshingDemo, setIsRefreshingDemo] = useState(false)

  const handleChangeLevel = (level: LevelFilter) => {
    const nextParams = new URLSearchParams(searchParams)
    if (level === 'Semua') {
      nextParams.delete('jenjang')
    } else {
      nextParams.set('jenjang', level)
    }
    setSearchParams(nextParams, { replace: true })
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setActiveCategory('Semua')
    setSearchParams({}, { replace: true })
  }

  const handleSimulateRefresh = () => {
    setIsRefreshingDemo(true)
    window.setTimeout(() => {
      setIsRefreshingDemo(false)
    }, 450)
  }

  const filteredPrograms = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return BIMBEL_PROGRAMS.filter((program) => {
      const matchesLevel = activeLevel === 'Semua' || program.level === activeLevel
      const matchesCategory =
        activeCategory === 'Semua' || program.category === activeCategory
      const matchesQuery =
        normalizedQuery.length === 0 ||
        program.title.toLowerCase().includes(normalizedQuery) ||
        program.subject.toLowerCase().includes(normalizedQuery) ||
        program.shortDescription.toLowerCase().includes(normalizedQuery) ||
        program.mentorName.toLowerCase().includes(normalizedQuery)

      return matchesLevel && matchesCategory && matchesQuery
    })
  }, [activeLevel, activeCategory, searchQuery])

  const hasActiveFilters =
    activeLevel !== 'Semua' || activeCategory !== 'Semua' || searchQuery.trim().length > 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <DemoBanner
          compact
          title="Katalog Program Demonstrasi — MVP Fase 1"
          description="Daftar kelas, jadwal rutin, dan kuota di bawah ini merupakan data demonstrasi untuk meninjau struktur katalog bimbel SD, SMP, dan SMA."
        />
      </div>

      {/* Header Katalog */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Katalog blankspace (Arsip Fase 1)
            </p>
            <Badge variant="demo">Data Demo</Badge>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Program Bimbingan Belajar SD, SMP, &amp; SMA
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Temukan program belajar berdasarkan jenjang pendidikan, kategori pendampingan, atau
            mata pelajaran yang ingin diperkuat semester ini.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleSimulateRefresh}
          disabled={isRefreshingDemo}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshingDemo ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Segarkan Daftar</span>
        </Button>
      </div>

      {/* Panel Pencarian & Filter */}
      <section
        aria-label="Filter katalog program"
        className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label
              htmlFor="cari-program"
              className="block text-xs font-semibold text-slate-700"
            >
              Cari Mata Pelajaran, Topik, atau Pengajar
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="cari-program"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Misal: Matematika, Fisika, SNBT, IPAS..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Bersihkan kata kunci pencarian"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-3">
            <span className="block text-xs font-semibold text-slate-700">Jenjang Kelas</span>
            <div
              role="group"
              aria-label="Filter berdasarkan jenjang"
              className="mt-1.5 grid grid-cols-4 gap-1.5"
            >
              {LEVEL_OPTIONS.map((lvl) => {
                const isSelected = activeLevel === lvl
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleChangeLevel(lvl)}
                    className={`rounded-lg border py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {lvl}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="lg:col-span-4">
            <label
              htmlFor="filter-kategori"
              className="block text-xs font-semibold text-slate-700"
            >
              Fokus Pendampingan
            </label>
            <div className="relative mt-1.5">
              <SlidersHorizontal
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                id="filter-kategori"
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value as CategoryFilter)}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-4 pl-9 text-sm text-slate-900 focus:border-blue-600"
              >
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>
                    {category === 'Semua' ? 'Semua Kategori Fokus' : category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <p>
            Menampilkan <strong className="font-bold text-slate-900">{filteredPrograms.length}</strong>{' '}
            dari {BIMBEL_PROGRAMS.length} program demonstrasi
            {activeLevel !== 'Semua' ? ` untuk jenjang ${activeLevel}` : ''}.
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              Atur Ulang Semua Filter
            </button>
          ) : null}
        </div>
      </section>

      {/* Daftar Hasil Program */}
      <section aria-label="Daftar program bimbel" className="mt-7">
        {isRefreshingDemo ? (
          <LoadingState
            label="Memperbarui tampilan katalog program..."
            description="Menampilkan ulang data katalog demonstrasi blankspace."
          />
        ) : filteredPrograms.length === 0 ? (
          <EmptyState
            title="Program Tidak Ditemukan"
            description="Belum ada program demonstrasi yang cocok dengan kombinasi kata kunci dan filter jenjang yang dipilih. Silakan ubah kata kunci atau atur ulang filter."
            action={
              <Button variant="primary" size="sm" onClick={handleResetFilters}>
                Tampilkan Semua Program
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPrograms.map((program) => (
              <ProgramCard
                key={program.id}
                program={program}
                onSelectDetail={(selected) => setSelectedProgram(selected)}
              />
            ))}
          </div>
        )}
      </section>

      <ProgramDetailModal
        program={selectedProgram}
        onClose={() => setSelectedProgram(null)}
      />
    </div>
  )
}
