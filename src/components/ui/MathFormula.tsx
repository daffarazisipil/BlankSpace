import katex from 'katex'
import { useMemo } from 'react'

export interface MathFormulaProps {
  latex: string
  displayMode?: boolean
  className?: string
}

export function MathFormula({ latex, displayMode = false, className = '' }: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: 'ignore',
      })
    } catch {
      return latex
    }
  }, [latex, displayMode])

  return (
    <span
      className={`normal-case ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
