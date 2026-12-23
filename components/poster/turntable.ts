import { type Box, PLAIN, type Printer, createPrinter, fitCanvas, loadImage } from "./print"

/** A picture that turns, or is developed, while the page scrolls. */
export interface TurntableOptions {
  src: string
  columns: number
  rows: number
  /** Distance between two dots in CSS pixels. */
  pitch: number
  /** The picture stands at the top of the page: it turns while it leaves the window. */
  opening?: boolean
  /** Coarse dots become a sharp picture on the way in. For photographs. */
  develops?: boolean
}

interface Turntable extends TurntableOptions {
  canvas: HTMLCanvasElement
  image?: HTMLImageElement
  /** Eased position between the first and the last view. */
  turn: number
  /** 0 = just arrived, printed in coarse dots, 1 = finished. */
  ink: number
  /** What is on the canvas, so an unchanged picture is not printed again. */
  printed: string
}

/** Way of an element through the window: 0 as it enters below, 1 as it leaves above. */
export function wayThrough(top: number, height: number, windowHeight: number): number {
  return clamp(1 - (top + height) / (windowHeight + height))
}

/** Which of `count` views shows at `turn` (0 to 1). */
export const viewAt = (turn: number, count: number) => Math.min(Math.floor(clamp(turn) * count), count - 1)

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)

const NEAR = 900
/** Dots start this much coarser and run finer while a picture arrives. */
const COARSE = 2.6
/** Fades out just inside the picture's own field. */
const HALO: [number, number, number] = [0.5, 0.58, 0.6]

/** All turning pictures share one plate, because browsers allow only a few WebGL canvases. */
class Press {
  private readonly plate = document.createElement("canvas")
  private readonly printer: Printer | null = createPrinter(this.plate)
  private readonly view = document.createElement("canvas")
  private readonly tables = new Map<Element, Turntable>()
  private frame = 0

  private readonly arrivals = new IntersectionObserver(
    (entries) => entries.filter((e) => e.isIntersecting).forEach((e) => void this.load(e.target)),
    { rootMargin: `${NEAR}px` },
  )
  private readonly sizes = new ResizeObserver(() => this.wake())

  mount(canvas: HTMLCanvasElement, options: TurntableOptions): () => void {
    // The style sheet shows one view of the file where nothing can be printed.
    if (!this.printer) canvas.dataset.flat = ""
    if (!this.tables.size) window.addEventListener("scroll", this.wake, { passive: true })
    this.tables.set(canvas, { ...options, canvas, turn: 0, ink: 0, printed: "" })
    this.arrivals.observe(canvas)
    this.sizes.observe(canvas)
    return () => {
      this.arrivals.unobserve(canvas)
      this.sizes.unobserve(canvas)
      this.tables.delete(canvas)
      if (!this.tables.size) window.removeEventListener("scroll", this.wake)
    }
  }

  private async load(canvas: Element) {
    this.arrivals.unobserve(canvas)
    const table = this.tables.get(canvas)
    if (!table || !this.printer) return
    try {
      table.image = await loadImage(table.src)
      this.wake()
    } catch {
      // The picture is decoration: without it the field stays empty.
    }
  }

  private readonly wake = () => {
    this.frame ||= requestAnimationFrame(this.step)
  }

  private readonly step = () => {
    this.frame = 0
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let moving = false
    for (const table of this.tables.values()) {
      if (!table.image) continue
      const place = table.canvas.getBoundingClientRect()
      if (!place.width || place.top > window.innerHeight || place.bottom < 0) continue
      moving = this.advance(table, still ? 0.5 : goal(table, place), still) || moving
      this.print(table, place)
    }
    if (moving) this.wake()
  }

  /** Eases towards the goal and says whether there is way left. */
  private advance(table: Turntable, to: number, still: boolean): boolean {
    if (still) {
      table.turn = to
      table.ink = 1
      return false
    }
    table.turn += (to - table.turn) * 0.16
    table.ink = Math.min(table.ink + 0.045, 1)
    return table.ink < 1 || Math.abs(to - table.turn) > 0.004
  }

  private print(table: Turntable, { width, height }: DOMRect) {
    const { canvas, columns, rows, image } = table
    const view = viewAt(table.turn, columns * rows)
    const pitch = pitchOf(table)
    const printed = [view, pitch.toFixed(2), width, height, window.devicePixelRatio].join()
    if (printed === table.printed) return
    table.printed = printed

    this.cutView(image!, view, table)
    this.printer!.picture("lit", this.view)
    const side = Math.min(width, height)
    const at: Box = [(width - side) / 2, (height - side) / 2, side, side]
    this.printer!.print(width, height, { ...PLAIN, pitch, at, glow: HALO })
    fitCanvas(canvas, width, height)
    const pen = canvas.getContext("2d")!
    pen.clearRect(0, 0, canvas.width, canvas.height)
    pen.drawImage(this.plate, 0, 0)
  }

  private cutView(image: HTMLImageElement, view: number, { columns, rows }: Turntable) {
    const w = image.naturalWidth / columns
    const h = image.naturalHeight / rows
    this.view.width = w
    this.view.height = h
    this.view.getContext("2d")!.drawImage(image, (view % columns) * w, Math.floor(view / columns) * h, w, h, 0, 0, w, h)
  }
}

function goal({ opening }: Turntable, place: DOMRect): number {
  if (opening) return clamp(window.scrollY / (window.scrollY + place.bottom)) * 0.6 + 0.4
  return wayThrough(place.top, place.height, window.innerHeight)
}

function pitchOf({ pitch, develops, turn, ink }: Turntable): number {
  if (!develops) return pitch * (1 + (COARSE - 1) * (1 - ink) ** 2)
  return pitch * (1 + 3 * (1 - clamp(turn / 0.4)) ** 1.5)
}

let press: Press | undefined

/** Shows a turning picture on a canvas. Returns the clean-up. */
export function mountTurntable(canvas: HTMLCanvasElement, options: TurntableOptions): () => void {
  press ??= new Press()
  return press.mount(canvas, options)
}
