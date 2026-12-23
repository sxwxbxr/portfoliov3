import type { ServiceKey } from "@/content/services/types"

/**
 * The pictures of the portfolio. "Weber" is German for weaver, so every page
 * has a tool that works with thread. Each picture is one file with a grid of
 * views in which the object turns and its parts move (public/posters/motifs).
 */
export type MotifName =
  | "bust"
  | "button"
  | "cans"
  | "cards"
  | "clipboard"
  | "drum"
  | "mountain"
  | "phone"
  | "pin"
  | "rack"
  | "scissors"
  | "sewing"
  | "spools"
  | "tag"
  | "typewriter"
  | "yarn"

/** How the views lie in a picture file. */
export const GRID = { columns: 5, rows: 4 }
export const VIEWS = GRID.columns * GRID.rows

export const motifFile = (name: MotifName) => `/posters/motifs/${name}.webp`

export const SERVICE_MOTIFS: Record<ServiceKey, MotifName> = {
  "custom-software": "bust",
  "process-automation-ai": "sewing",
  "digital-project-leadership": "yarn",
}

/**
 * Projects are found by a word in their slug, so a picture appears as soon as
 * the project is entered in /admin, whatever its exact title.
 */
const PROJECT_MOTIFS: { slug: RegExp; motif: MotifName }[] = [
  { slug: /flowlychat/, motif: "cans" },
  { slug: /home-network/, motif: "rack" },
  { slug: /questionnaire|fragebogen/, motif: "clipboard" },
  { slug: /migration/, motif: "spools" },
  { slug: /blogpilot/, motif: "typewriter" },
  { slug: /gotthard/, motif: "mountain" },
]

/** Any other project shows the punched cards, the first programs. */
export const motifOfProject = (slug: string): MotifName =>
  PROJECT_MOTIFS.find((entry) => entry.slug.test(slug))?.motif ?? "cards"
