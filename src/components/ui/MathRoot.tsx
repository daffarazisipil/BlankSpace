import { Fragment, type ReactNode } from 'react'
import { MathFormula } from './MathFormula'

export interface MathRootProps {
  /** Isi sebaris di dalam akar (mis. "L / g", "[T]²", "12² + 5²") */
  children?: ReactNode
  /** Pembilang untuk pecahan bertingkat di dalam akar (mis. "L") */
  numerator?: ReactNode
  /** Penyebut untuk pecahan bertingkat di dalam akar (mis. "g") */
  denominator?: ReactNode
  className?: string
}

/**
 * Komponen HTML/UI akar kuadrat penuh dengan kait kiri SVG + garis atap (vinculum) mulus
 * yang menaungi seluruh isi di dalamnya tanpa tanda kurung √(...).
 * Mendukung mode sebaris (children) maupun pecahan bertingkat (numerator + denominator).
 */
export function MathRoot({ children, numerator, denominator, className = '' }: MathRootProps) {
  const isFraction = numerator !== undefined && denominator !== undefined

  return (
    <span
      className={`inline-flex items-stretch leading-none ${className}`}
      style={{
        verticalAlign: isFraction ? '-0.42em' : '-0.12em',
        marginLeft: isFraction ? undefined : '0.12em',
        marginRight: isFraction ? undefined : '0.04em',
      }}
    >
      {/* Kait akar kiri SVG yang menyambung mulus ke garis atap (border-top) */}
      <svg
        viewBox="0 0 12 24"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="shrink-0 overflow-visible"
        style={{
          width: isFraction ? '0.82em' : '0.68em',
          marginRight: '-0.5px',
        }}
      >
        <path
          d="M 0.6 13.8 L 3.2 12.2 L 6.3 22.8 L 11.8 0.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Isi akar dengan garis atap penuh (vinculum) */}
      {isFraction ? (
        <span
          className="inline-flex flex-col items-center justify-center border-t-[1.6px] border-current px-[0.28em] pt-[0.22em] pb-[0.06em] leading-tight"
          style={{ fontSize: '0.86em' }}
        >
          <span className="px-[0.15em] pb-[0.12em]">{numerator}</span>
          <span className="w-full border-t-[1.4px] border-current" aria-hidden="true" />
          <span className="px-[0.15em] pt-[0.12em]">{denominator}</span>
        </span>
      ) : (
        <span className="inline-flex items-baseline border-t-[1.5px] border-current pl-[0.14em] pr-[0.08em] pt-[0.18em] leading-[1.12]">
          {children}
        </span>
      )}
    </span>
  )
}

/**
 * Mengonversi potongan simbol fisika polos (mis. v_x, v_0y, v₀y², t_udara, ½)
 * di luar delimiter KaTeX menjadi ekspresi LaTeX yang valid untuk <MathFormula>.
 */
function toInlinePhysicsLatex(token: string): string | null {
  if (token === '½') return '\\frac{1}{2}'

  // Pola dengan subskrip unicode ₀ (mis. v₀y², v₀y, v₀x, v₀², v₀)
  const uniSub = token.match(/^([A-Za-z])₀([A-Za-z0-9]*)([²³]?)$/)
  if (uniSub) {
    const [, base, extra, sup] = uniSub
    const subLatex = extra ? `{0${extra}}` : '0'
    const supLatex = sup === '²' ? '^2' : sup === '³' ? '^3' : ''
    return `${base}_${subLatex}${supLatex}`
  }

  // Pola underscore fisika (mis. v_x, v_y², v_0y, t_udara, x_polisi)
  const underSub = token.match(/^([A-Za-z])_([A-Za-z0-9]+)([²³]?)$/)
  if (underSub) {
    const [, base, sub, sup] = underSub
    const isWordSub = sub.length > 2 && /^[a-z]+$/.test(sub)
    const subLatex = isWordSub ? `{\\text{${sub}}}` : sub.length > 1 ? `{${sub}}` : sub
    const supLatex = sup === '²' ? '^2' : sup === '³' ? '^3' : ''
    return `${base}_${subLatex}${supLatex}`
  }

  return null
}

/**
 * Regex fallback untuk mendeteksi token simbol fisika bersubskrip atau pecahan `½`
 * di teks biasa agar 0 karakter `_` mentah atau `½` ASCII muncul di layar.
 */
const INLINE_FALLBACK_RE =
  /(½|\b[vtxyaVTXYA]_(?:[A-Za-z0-9]+)[²³]?|\b[vtxyaVTXYA]₀[A-Za-z0-9]*[²³]?)/g

function renderPlainSegment(segment: string, keyPrefix: string): ReactNode {
  if (!INLINE_FALLBACK_RE.test(segment)) return segment
  INLINE_FALLBACK_RE.lastIndex = 0

  const out: ReactNode[] = []
  let lastIdx = 0
  let match: RegExpExecArray | null
  let partIdx = 0

  while ((match = INLINE_FALLBACK_RE.exec(segment)) !== null) {
    if (match.index > lastIdx) {
      out.push(
        <Fragment key={`${keyPrefix}-p-${partIdx++}`}>
          {segment.slice(lastIdx, match.index)}
        </Fragment>
      )
    }
    const token = match[0]
    const latex = toInlinePhysicsLatex(token)
    if (latex) {
      out.push(<MathFormula key={`${keyPrefix}-k-${partIdx++}`} latex={latex} />)
    } else {
      out.push(<Fragment key={`${keyPrefix}-r-${partIdx++}`}>{token}</Fragment>)
    }
    lastIdx = match.index + token.length
  }

  if (lastIdx < segment.length) {
    out.push(<Fragment key={`${keyPrefix}-e-${partIdx}`}>{segment.slice(lastIdx)}</Fragment>)
  }

  return out
}

/**
 * Mengurai teks prosa yang memuat:
 * 1. Inline KaTeX dengan delimiter `\(...\)` → dirender oleh `<MathFormula>` KaTeX asli
 * 2. Notasi akar `√(...)` atau `√token` → dirender oleh `<MathRoot>` berakar penuh
 * 3. Simbol fisika bersubskrip (`v_x`, `v_y`, `v_0y`, `v₀y`, `t_udara`, dll.) & `½` → dirender `<MathFormula>`
 */
export function MathText({ text }: { text: string }) {
  const needsSpecial =
    text.includes('\\(') ||
    text.includes('√') ||
    text.includes('_') ||
    text.includes('₀') ||
    text.includes('½')

  if (!needsSpecial) return <>{text}</>

  const parts: ReactNode[] = []
  let i = 0
  let buffer = ''
  let keyIdx = 0

  const flushBuffer = () => {
    if (buffer) {
      parts.push(
        <Fragment key={`t-${keyIdx}`}>{renderPlainSegment(buffer, `s${keyIdx}`)}</Fragment>
      )
      keyIdx += 1
      buffer = ''
    }
  }

  while (i < text.length) {
    // 1. Delimiter inline KaTeX \( ... \)
    if (text[i] === '\\' && text[i + 1] === '(') {
      const closeIdx = text.indexOf('\\)', i + 2)
      if (closeIdx !== -1) {
        flushBuffer()
        const latex = text.slice(i + 2, closeIdx).trim()
        parts.push(<MathFormula key={`m-${keyIdx++}`} latex={latex} />)
        i = closeIdx + 2
        continue
      }
    }

    // 2. Akar kuadrat √(...) atau √token
    if (text[i] === '√') {
      if (text[i + 1] === '(') {
        let depth = 0
        let j = i + 1
        while (j < text.length) {
          if (text[j] === '(') depth += 1
          else if (text[j] === ')') {
            depth -= 1
            if (depth === 0) break
          }
          j += 1
        }
        if (j < text.length && text[j] === ')') {
          flushBuffer()
          const inner = text.slice(i + 2, j).trim()
          parts.push(<MathRoot key={`r-${keyIdx++}`}>{inner}</MathRoot>)
          i = j + 1
          continue
        }
      }

      const rest = text.slice(i + 1)
      const tokenMatch = rest.match(
        /^(\[[A-Za-z]+\][⁰¹²³⁴⁵⁶⁷⁸⁹⁻]*|[0-9]+(?:[.,][0-9]+)*|[A-Za-z][₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹]*)/
      )
      if (tokenMatch) {
        flushBuffer()
        const token = tokenMatch[1]
        parts.push(<MathRoot key={`r-${keyIdx++}`}>{token}</MathRoot>)
        i += 1 + token.length
        continue
      }
    }

    buffer += text[i]
    i += 1
  }

  flushBuffer()
  return <>{parts}</>
}
