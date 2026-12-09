import { Fragment } from 'react'

export interface SvgVarProps {
  /** Huruf/simbol dasar variabel (mis. "v", "t", "x", "y", "a") */
  base: string
  /** Subskrip asli SVG (mis. "x", "y", "0y", "0", "t", "udara", "puncak") */
  sub?: string
  /** Pangkat/superskrip opsional (mis. "2") */
  sup?: string
  /** Teks lanjutan setelah simbol pada baseline normal (mis. " = 15 m/s") */
  after?: string
}

/**
 * Helper SVG tajam (0 filter kapur) untuk merender variabel fisika bersubskrip/berpangkat
 * di dalam elemen `<text>` memakai `<tspan dy="...">` asli tanpa karakter underscore mentah.
 */
export function SvgVar({ base, sub, sup, after }: SvgVarProps) {
  let currentDy = 0

  return (
    <Fragment>
      <tspan>{base}</tspan>
      {sub
        ? (() => {
            const delta = 3 - currentDy
            currentDy = 3
            return (
              <tspan dy={delta} fontSize="0.72em">
                {sub}
              </tspan>
            )
          })()
        : null}
      {sup
        ? (() => {
            const delta = -3.5 - currentDy
            currentDy = -3.5
            return (
              <tspan dy={delta} dx={sub ? '-0.12em' : undefined} fontSize="0.72em">
                {sup}
              </tspan>
            )
          })()
        : null}
      {after !== undefined ? (
        <tspan dy={-currentDy}>{after}</tspan>
      ) : currentDy !== 0 ? (
        <tspan dy={-currentDy}>&#8203;</tspan>
      ) : null}
    </Fragment>
  )
}

export interface SvgSupProps {
  /** Pangkat yang ditampilkan (mis. "2") */
  exp: string
  /** Teks lanjutan setelah pangkat pada baseline normal */
  after?: string
}

/**
 * Helper SVG tajam untuk pangkat/superskrip di dalam `<text>` (mis. `m/s` + `<SvgSup exp="2" />`).
 */
export function SvgSup({ exp, after }: SvgSupProps) {
  return (
    <Fragment>
      <tspan dy="-3.5" fontSize="0.72em">
        {exp}
      </tspan>
      {after !== undefined ? (
        <tspan dy="3.5">{after}</tspan>
      ) : (
        <tspan dy="3.5">&#8203;</tspan>
      )}
    </Fragment>
  )
}

export interface SvgHalfProps {
  /** Teks lanjutan setelah pecahan 1/2 pada baseline normal */
  after?: string
}

/**
 * Helper SVG tajam untuk merender pecahan 1/2 yang rapi di dalam `<text>` tanpa karakter ASCII `½`.
 */
export function SvgHalf({ after }: SvgHalfProps) {
  return (
    <Fragment>
      <tspan dy="-2.5" fontSize="0.7em">
        1
      </tspan>
      <tspan dy="2.5" fontSize="0.82em">
        /
      </tspan>
      <tspan dy="2.2" fontSize="0.7em">
        2
      </tspan>
      {after !== undefined ? (
        <tspan dy="-2.2">{after}</tspan>
      ) : (
        <tspan dy="-2.2">&#8203;</tspan>
      )}
    </Fragment>
  )
}
