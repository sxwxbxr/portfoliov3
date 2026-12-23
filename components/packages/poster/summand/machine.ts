import { type Box, type Printer, createPrinter, loadImage } from "@/components/poster/print"
import type { InvoiceKind } from "./invoices"
import { type SheetFonts, drawSheet } from "./sheet"

const PICTURES = "/posters/summand/"
/** Height of the machine picture for a width of 1. */
const RATIO = 0.78
const PULL_MS = 1900
const HEADLIGHT: [number, number, number] = [0.655, 0.19, 0.42]
/** Invoices along the whole way of the paper. */
const SHEETS = 4.65

/** What moves while an invoice is pulled in. */
interface Pose {
  lamp: number
  feed: number
  /** Dot size against the resting size. */
  coarse: number
  shake: number
}
const REST: Pose = { lamp: 1, feed: 0.28, coarse: 1, shake: 0 }

interface MachineParts {
  canvas: HTMLCanvasElement
  /** The gap in the page the machine stands in when everything is stacked (phone). */
  gap: HTMLElement
  fonts: SheetFonts
}

/** The Σ-shaped machine on the Summand poster. */
export class Machine {
  private pose: Pose = { ...REST, lamp: 0 }
  private scrolled = 0
  private frame = 0

  private constructor(
    private readonly parts: MachineParts,
    private readonly printer: Printer,
  ) {}

  /** Null where the browser cannot print it (no WebGL2). */
  static async load(parts: MachineParts): Promise<Machine | null> {
    const printer = createPrinter(parts.canvas)
    if (!printer) return null
    // Text drawn on a canvas does not wait for its font by itself. A face that
    // fails is no reason to stop: next/font lists local fallbacks many systems lack.
    await Promise.allSettled(Object.values(parts.fonts).map((font) => document.fonts.load(`20px ${font}`)))
    const names = ["off", "on", "sheet-map", "eye"]
    const [off, lit, map, eye] = await Promise.all(names.map((name) => loadImage(`${PICTURES}${name}.webp`)))
    printer.picture("off", off)
    printer.picture("lit", lit)
    printer.picture("map", map)
    printer.picture("eye", eye)
    return new Machine(parts, printer)
  }

  draw() {
    const { canvas, gap } = this.parts
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    const stacked = gap.offsetHeight > 0
    const [x, y, w, h] = stacked ? standInGap(width, gap) : standRight(width, height)
    const { lamp, feed, coarse, shake } = this.pose
    this.printer.print(width, height, {
      scene: 1,
      pitch: (stacked ? 3.8 : 4.8) * coarse,
      lamp,
      feed: feed + this.scrolled,
      sheets: SHEETS,
      glow: HEADLIGHT,
      at: [x + shake, y + shake * 0.6, w, h],
      eyeAt: stacked ? OUT_OF_SIGHT : [width * 0.47, height * -0.02, width * 0.56, width * 0.56 * RATIO],
    })
  }

  /** The paper follows the page a little while the reader scrolls. */
  followScroll(scrollY: number) {
    this.scrolled = scrollY * 0.0011
    this.draw()
  }

  /** Puts the invoice in place without movement. */
  show(kind: InvoiceKind) {
    this.insert(kind)
    this.pose = REST
    this.draw()
  }

  /** Pulls the invoice in, then calls back. A second call replaces the first. */
  pull(kind: InvoiceKind, done: () => void) {
    this.insert(kind)
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min((now - start) / PULL_MS, 1)
      this.pose = progress < 1 ? poseAt(progress, now, kind) : REST
      this.draw()
      if (progress < 1) this.frame = requestAnimationFrame(step)
      else done()
    }
    this.frame = requestAnimationFrame(step)
  }

  stop() {
    cancelAnimationFrame(this.frame)
  }

  private insert(kind: InvoiceKind) {
    this.stop()
    this.printer.picture("sheet", drawSheet(kind, this.parts.fonts))
  }
}

const OUT_OF_SIGHT: Box = [-9, -9, 1, 1]

function standInGap(width: number, gap: HTMLElement): Box {
  const w = Math.min(width * 1.16, gap.offsetHeight * 1.36)
  const bottom = gap.offsetTop + gap.offsetHeight
  return [(width - w) / 2 + width * 0.02, bottom - w * RATIO + 10, w, w * RATIO]
}

function standRight(width: number, height: number): Box {
  // Leaves the top right corner to the verdict.
  const w = Math.min(width * 0.62, (height - 40) * 1.26)
  const x = Math.min(width * 0.31, width * 0.94 - w * 0.9)
  return [x, height - w * RATIO + 2, w, w * RATIO]
}

/** `progress` runs from 0 to 1 over one pull. */
function poseAt(progress: number, now: number, kind: InvoiceKind): Pose {
  const eased = 1 - (1 - progress) ** 3
  return {
    lamp: lampAt(progress, kind),
    feed: REST.feed + 3 * eased,
    coarse: 1 + 1.7 * Math.max(0, 1 - Math.abs(progress - 0.1) / 0.16),
    shake: progress < 0.9 ? Math.sin(now * 0.09) * 2.2 * (1 - progress) : 0,
  }
}

/** The headlights fade in and dip once on a broken invoice. */
function lampAt(progress: number, kind: InvoiceKind): number {
  if (progress < 0.12) return progress / 0.12
  const dips = kind === "broken" && progress > 0.76 && progress < 0.86
  return dips ? 0.25 : 1
}
