import { useState } from 'react'

export interface TextEvidenceLabProps {
  isDark: boolean
}

type LensMode = 'all' | 'hook' | 'contrast' | 'evidence'

interface PassageSentence {
  id: string
  role: 'hook' | 'contrast' | 'evidence'
  roleLabel: string
  text: string
  scientistNote: string
}

const PASSAGE_SENTENCES: PassageSentence[] = [
  {
    id: 's1',
    role: 'hook',
    roleLabel: 'Anggapan Umum (Bukan Inti Akhir)',
    text: 'Many high school students assume that staying awake all night before an exam guarantees higher recall.',
    scientistNote:
      'Hati-hati! Kalimat pertama sering dipakai penulis sebagai "umpan" anggapan umum yang justru akan dibantah pada kalimat berikutnya.',
  },
  {
    id: 's2',
    role: 'contrast',
    roleLabel: 'Sinyal Kontras → Inti Argumen (Main Idea)',
    text: 'However, neuroscience studies reveal that sleep deprivation severely disrupts memory consolidation in the hippocampus.',
    scientistNote:
      'Kata "However" adalah kompas utama peneliti teks! Klaim setelah kata kontras inilah gagasan utama penulis.',
  },
  {
    id: 's3',
    role: 'evidence',
    roleLabel: 'Bukti Empiris Pendukung (Basis Inference)',
    text: 'In controlled laboratory trials, students who slept eight hours retained 40% more complex formulas the following morning than peers who crammed overnight.',
    scientistNote:
      'Data eksperimen (+40% retensi pada kelompok tidur 8 jam) menjadi bukti sah untuk menarik simpulan tersirat (inference) bahwa tidur mengunci memori jangka panjang.',
  },
]

export function TextEvidenceLab({ isDark }: TextEvidenceLabProps) {
  const [lens, setLens] = useState<LensMode>('all')
  const [selectedId, setSelectedId] = useState<string>('s2')

  const activeSentence =
    PASSAGE_SENTENCES.find((s) => s.id === selectedId) ?? PASSAGE_SENTENCES[1]

  const boxCls = isDark
    ? 'rounded-xl border border-white/12 bg-[#101116]'
    : 'rounded-xl border border-slate-200 bg-slate-50'
  const mutedCls = isDark ? 'text-white/60' : 'text-slate-600'

  const getHighlightStyle = (role: PassageSentence['role'], isSelected: boolean) => {
    const dim = lens !== 'all' && lens !== role
    if (dim) return 'opacity-35'
    if (role === 'contrast') {
      return isDark
        ? `bg-blue-500/20 text-blue-100 ${isSelected ? 'ring-1 ring-blue-400' : ''}`
        : `bg-blue-100 text-blue-950 ${isSelected ? 'ring-1 ring-blue-500' : ''}`
    }
    if (role === 'evidence') {
      return isDark
        ? `bg-emerald-500/20 text-emerald-100 ${isSelected ? 'ring-1 ring-emerald-400' : ''}`
        : `bg-emerald-100 text-emerald-950 ${isSelected ? 'ring-1 ring-emerald-500' : ''}`
    }
    return isDark
      ? `bg-amber-500/15 text-amber-100 ${isSelected ? 'ring-1 ring-amber-400' : ''}`
      : `bg-amber-100 text-amber-950 ${isSelected ? 'ring-1 ring-amber-500' : ''}`
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih lensa analisis teks">
        {(
          [
            { id: 'all', label: 'Tampilkan Semua Lensa' },
            { id: 'hook', label: '1. Umpan Pembuka' },
            { id: 'contrast', label: '2. Sinyal Kontras (Inti)' },
            { id: 'evidence', label: '3. Bukti Empiris' },
          ] as const
        ).map((item) => {
          const active = lens === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setLens(item.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? isDark
                    ? 'border-white bg-white text-[#0b0b0c]'
                    : 'border-slate-950 bg-slate-950 text-white'
                  : isDark
                    ? 'border-white/15 bg-[#14151a] text-white/75 hover:bg-white/10'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div className={`${boxCls} p-5`}>
        <p className="font-hud text-[10px] font-bold uppercase tracking-wider opacity-60">
          Klik Setiap Kalimat untuk Membedah Perannya
        </p>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed">
          {PASSAGE_SENTENCES.map((sentence) => (
            <button
              key={sentence.id}
              type="button"
              onClick={() => setSelectedId(sentence.id)}
              className={`block w-full rounded-lg px-3 py-2 text-left transition-all cursor-pointer ${getHighlightStyle(
                sentence.role,
                selectedId === sentence.id
              )}`}
            >
              {sentence.text}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`rounded-xl border p-4 text-xs leading-relaxed ${
          isDark ? 'border-white/12 bg-white/[0.03]' : 'border-slate-200 bg-white'
        }`}
      >
        <p className="font-hud text-[10px] font-bold uppercase tracking-wider text-blue-500">
          Bedah Peneliti: {activeSentence.roleLabel}
        </p>
        <p className={`mt-1.5 text-sm ${mutedCls}`}>{activeSentence.scientistNote}</p>
      </div>
    </div>
  )
}
