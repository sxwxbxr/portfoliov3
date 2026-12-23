"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { pkgPath } from "@/lib/packages/urls"
import { type Box, type Printer, createPrinter, fitCanvas, loadImage } from "./print"

export interface FleetEntry {
  slug: string
  name: string
  line: string
}

/** Every package with its mathematical sign, cast in metal and printed in dots. */
export function Fleet({ entries, current }: { entries: FleetEntry[]; current: string }) {
  const list = useRef<HTMLUListElement>(null)
  usePrintedSigns(list)

  return (
    <ul ref={list} className="poster-fleet">
      {entries.map(({ slug, name, line }) => (
        <li key={slug}>
          <Link href={pkgPath(`/${slug}`)} className="poster-box" aria-current={slug === current ? "page" : undefined}>
            <canvas data-sign={slug} aria-hidden="true" />
            <b>{name}</b>
            <span>{line}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Prints the signs once the list comes near the window, and again when it changes size. */
function usePrintedSigns(list: React.RefObject<HTMLUListElement | null>) {
  useEffect(() => {
    const element = list.current!
    let stopped = false
    let resize: ResizeObserver | undefined

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        void loadSigns(element).then((signs) => {
          if (stopped) return
          const plate = document.createElement("canvas")
          const printer = createPrinter(plate)
          resize = new ResizeObserver(() => signs.forEach((sign) => printSign(sign, plate, printer)))
          resize.observe(element)
        })
      },
      { rootMargin: "600px" },
    )
    near.observe(element)
    return () => {
      stopped = true
      near.disconnect()
      resize?.disconnect()
    }
  }, [list])
}

interface Sign {
  canvas: HTMLCanvasElement
  image: HTMLImageElement
}

/** A package without a picture in public/posters/signs keeps an empty field. */
async function loadSigns(list: HTMLElement): Promise<Sign[]> {
  const canvases = [...list.querySelectorAll<HTMLCanvasElement>("canvas[data-sign]")]
  const loaded = await Promise.allSettled(
    canvases.map(async (canvas) => ({ canvas, image: await loadImage(`/posters/signs/${canvas.dataset.sign}.webp`) })),
  )
  return loaded.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []))
}

/** Every sign goes through one shared plate, because browsers allow only a few WebGL canvases. */
function printSign({ canvas, image }: Sign, plate: HTMLCanvasElement, printer: Printer | null) {
  const { clientWidth: width, clientHeight: height } = canvas
  if (!width || !height) return
  const side = Math.min(width, height) * 1.08
  const at: Box = [(width - side) / 2, (height - side) / 2, side, side]
  fitCanvas(canvas, width, height)
  const pen = canvas.getContext("2d")!
  pen.clearRect(0, 0, canvas.width, canvas.height)
  if (!printer) {
    const scale = canvas.width / width
    pen.drawImage(image, ...(at.map((n) => n * scale) as Box))
    return
  }
  printer.picture("off", image)
  printer.picture("lit", image)
  printer.print(width, height, { scene: 0, pitch: 3.6, lamp: 0, feed: 0, at, eyeAt: [0, 0, 1, 1] })
  pen.drawImage(plate, 0, 0)
}
