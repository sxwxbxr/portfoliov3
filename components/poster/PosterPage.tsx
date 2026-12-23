import type { ReactNode } from "react"
import Navigation from "@/components/Navigation"
import { Motif } from "./Motif"
import type { MotifName } from "./motifs"
import { fitWord, titleSize } from "./fit"
import "./poster.css"
import "./portfolio.css"

interface PosterPageProps {
  children: ReactNode
  /** The page ends on its own invitation, so the footer leaves its large one out. */
  ownAsk?: boolean
}

/** The frame of every portfolio page: colours, faces and the bar on top. */
export function PosterPage({ children, ownAsk }: PosterPageProps) {
  return (
    <div data-site="portfolio" data-look="poster" data-own-ask={ownAsk ? "" : undefined} className="poster-page">
      <Navigation />
      {children}
    </div>
  )
}

interface PosterOpeningProps {
  title: string
  /** The tool of the page. A page can bring a picture of its own instead. */
  motif?: MotifName
  picture?: ReactNode
  /** Stands above the title, e.g. a link back. */
  top?: ReactNode
  label?: string
  lead?: string
  /** More to read or press next to the picture. */
  children?: ReactNode
}

/** A page opens on its title, set as large as its longest word allows, and one picture. */
export function PosterOpening({ title, motif, picture, top, label, lead, children }: PosterOpeningProps) {
  return (
    <header className="poster-sheet opening" data-title={titleSize(title)}>
      {top}
      <h1 className="opening-title" style={fitWord(title)}>
        {title}
      </h1>
      <div className="opening-picture">{picture ?? (motif && <Motif name={motif} opening />)}</div>
      <div className="opening-desk">
        {label && label !== title && <p className="annotate">{label}</p>}
        {lead && <p className="poster-box">{lead}</p>}
        {children}
      </div>
    </header>
  )
}
