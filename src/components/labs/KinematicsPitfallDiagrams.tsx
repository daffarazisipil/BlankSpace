import type { CommonPitfallItem } from '../../types/domain'
import { ChalkboardSurface } from '../ui/ChalkboardSurface'

export interface KinematicsPitfallDiagramsProps {
  isDark: boolean
  pitfalls: CommonPitfallItem[]
}

export function KinematicsPitfallDiagrams({
  isDark,
  pitfalls,
}: KinematicsPitfallDiagramsProps) {
  const mutedCls = isDark ? 'text-[#9ea2b0]' : 'text-[#52555f]'
  const dividerCls = isDark ? 'border-[#242731]' : 'border-[#e6e4dd]'
  const accentInk = isDark ? 'text-[#f2726f]' : 'text-[#b91c1c]'

  return (
    <div className="space-y-5">
      {pitfalls.map((item, idx) => (
        <ChalkboardSurface key={item.id} isDark={isDark} className="p-6 sm:p-7">
          <p className="text-sm font-bold sm:text-base">
            Jebakan {idx + 1}: {item.title}
          </p>
          <div
            className={`mt-4 grid grid-cols-1 gap-5 border-t pt-4 md:grid-cols-2 ${dividerCls}`}
          >
            <div>
              <p className={`text-xs font-bold ${accentInk}`}>Sering Keliru</p>
              <p className={`mt-1.5 text-sm leading-relaxed ${mutedCls}`}>{item.wrongSummary}</p>
            </div>
            <div className={`md:border-l md:pl-5 ${dividerCls}`}>
              <p className="text-xs font-bold">Cara Tepat</p>
              <p className="mt-1.5 text-sm leading-relaxed">{item.rightSummary}</p>
            </div>
          </div>
          <p className={`mt-4 border-t pt-3 text-xs italic leading-relaxed ${dividerCls} ${mutedCls}`}>
            Catatan: {item.mentorTip}
          </p>
        </ChalkboardSurface>
      ))}
    </div>
  )
}
