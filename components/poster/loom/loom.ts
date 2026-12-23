import { type Box, type Printer, createPrinter, loadImage } from "../print"
import { drawCloth } from "./cloth"

const PICTURES = "/posters/loom/"
/** The film shows two picks of the weft and starts over without a seam. */
const FILM = { columns: 4, rows: 3 }
const FILM_VIEWS = FILM.columns * FILM.rows
const VIEWS_PER_SECOND = 11
const WEAVE_MS = 3600
/** Repeats of the pattern between the reed and the end of the cloth. */
const REPEATS = 2.27
/** Cloth made per view, in repeats. */
const CLOTH_PER_VIEW = 1 / 54
const GLOW: [number, number, number] = [0.52, 0.34, 0.5]
const OUT_OF_SIGHT: Box = [-9, -9, 1, 1]

interface LoomParts {
  canvas: HTMLCanvasElement
  /** The gap in the page the loom stands in when everything is stacked (phone). */
  gap: HTMLElement
  font: string
}

/** The loom that opens the home page. It weaves the name of the chosen service. */
export class Loom {
  /** Way the loom has run, in views of the film. */
  private woven = 3
  private scrolled = 0
  private coarse = 1
  private shown = -1
  private frame = 0
  private readonly view = document.createElement("canvas")

  private constructor(
    private readonly parts: LoomParts,
    private readonly printer: Printer,
    private readonly film: HTMLImageElement,
  ) {}

  /** Null where the browser cannot print it (no WebGL2). */
  static async load(parts: LoomParts): Promise<Loom | null> {
    const printer = createPrinter(parts.canvas)
    if (!printer) return null
    // A face that fails to load is no reason to stop: the cloth then shows its fallback.
    await document.fonts.load(`20px ${parts.font}`).catch(() => [])
    const [film, map] = await Promise.all([loadImage(`${PICTURES}film.webp`), loadImage(`${PICTURES}cloth-map.webp`)])
    printer.picture("map", map)
    return new Loom(parts, printer, film)
  }

  /** Changes the pattern without movement. */
  show(lines: readonly string[]) {
    this.thread(lines)
    this.coarse = 1
    this.draw()
  }

  /** Changes the pattern and weaves for a while. */
  weave(lines: readonly string[]) {
    this.thread(lines)
    const start = performance.now()
    const from = this.woven
    const step = (now: number) => {
      const progress = Math.min((now - start) / WEAVE_MS, 1)
      const eased = progress - Math.sin(2 * Math.PI * progress) / (2 * Math.PI)
      this.woven = from + eased * (WEAVE_MS / 1000) * VIEWS_PER_SECOND
      this.coarse = 1 + 1.6 * Math.max(0, 1 - progress / 0.14)
      this.draw()
      if (progress < 1) this.frame = requestAnimationFrame(step)
    }
    this.frame = requestAnimationFrame(step)
  }

  /** The loom runs on while the reader scrolls. */
  followScroll(scrollY: number) {
    this.scrolled = scrollY / 26
    this.draw()
  }

  draw() {
    const { canvas, gap } = this.parts
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    const way = this.woven + this.scrolled
    this.showView(Math.floor(way) % FILM_VIEWS)
    const stacked = gap.offsetHeight > 0
    this.printer.print(width, height, {
      scene: 1,
      pitch: (stacked ? 3.7 : 4.8) * this.coarse,
      lamp: 1,
      feed: -way * CLOTH_PER_VIEW,
      sheets: REPEATS,
      glow: GLOW,
      at: stacked ? standInGap(width, gap) : standFree(width, height),
      eyeAt: OUT_OF_SIGHT,
    })
  }

  stop() {
    cancelAnimationFrame(this.frame)
  }

  private thread(lines: readonly string[]) {
    this.stop()
    this.printer.picture("sheet", drawCloth(lines, this.parts.font))
  }

  private showView(index: number) {
    if (index === this.shown) return
    this.shown = index
    const w = this.film.naturalWidth / FILM.columns
    const h = this.film.naturalHeight / FILM.rows
    this.view.width = w
    this.view.height = h
    const column = index % FILM.columns
    const row = Math.floor(index / FILM.columns)
    this.view.getContext("2d")!.drawImage(this.film, column * w, row * h, w, h, 0, 0, w, h)
    this.printer.picture("lit", this.view)
  }
}

function standInGap(width: number, gap: HTMLElement): Box {
  const side = Math.min(width * 1.12, gap.offsetHeight * 1.04)
  return [(width - side) / 2, gap.offsetTop + gap.offsetHeight - side, side, side]
}

/** Stands right of the middle; the cloth runs out over the lower edge. */
function standFree(width: number, height: number): Box {
  const side = Math.min(height * 1.1, width * 0.66)
  return [Math.min(width * 0.36, width - side * 0.93), height - side, side, side]
}
