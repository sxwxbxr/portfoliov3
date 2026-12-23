import type { CSSProperties } from "react"

/**
 * Titles are set as large as their longest word allows. The style sheet
 * divides the width by --chars. Never less than six, or short titles outgrow
 * the window.
 */
export const fitWord = (text: string) => ({ "--chars": longestWord(text) }) as CSSProperties

export const longestWord = (text: string) => Math.max(6, ...text.split(/[\s-]+/).map((word) => word.length))

/** How a title is set: short ones fill the width, longer ones run over several lines. */
export function titleSize(title: string): "short" | "long" | "very-long" {
  if (title.length > 40) return "very-long"
  return title.length > 24 || title.split(" ").length > 2 ? "long" : "short"
}
