"use client"

import { type CSSProperties, useEffect, useRef } from "react"
import { GRID, type MotifName, motifFile } from "./motifs"
import { type TurntableOptions, mountTurntable } from "./turntable"

/** A tool of the weaver, printed in dots. It turns while the page scrolls. */
export function Motif({ name, opening, pitch = 4.4 }: { name: MotifName; opening?: boolean; pitch?: number }) {
  const src = motifFile(name)
  const canvas = useTurntable({ src, ...GRID, pitch, opening })
  return <canvas ref={canvas} className="poster-motif" style={asPicture(src)} aria-hidden="true" />
}

/** A photograph, printed in dots that become finer as it comes into view. */
export function PrintedPhoto({ src, alt, pitch = 4.6 }: { src: string; alt: string; pitch?: number }) {
  const canvas = useTurntable({ src, columns: 1, rows: 1, pitch, develops: true })
  return <canvas ref={canvas} className="poster-photo" style={asPicture(src)} role="img" aria-label={alt} />
}

/** The file for the style sheet, which shows it where there is no WebGL2. */
const asPicture = (src: string) => ({ "--picture": `url("${src}")` }) as CSSProperties

function useTurntable({ src, columns, rows, pitch, opening, develops }: TurntableOptions) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(
    () => mountTurntable(canvas.current!, { src, columns, rows, pitch, opening, develops }),
    [src, columns, rows, pitch, opening, develops],
  )
  return canvas
}
