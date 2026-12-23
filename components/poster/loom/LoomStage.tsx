"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useCopy } from "@/components/LocaleProvider"
import { Loom } from "./loom"

export interface WovenService {
  key: string
  label: string
  href: string
  /** The name in two short lines, as it is woven. */
  woven: readonly string[]
}

interface LoomStageProps {
  services: WovenService[]
  location: string
  /** Availability line from site settings; omitted when not available. */
  status?: string
}

/** Opening of the home page: a loom that weaves the service you pick. */
export function LoomStage({ services, location, status }: LoomStageProps) {
  const copy = useCopy().home
  const { canvas, gap, picked, flat, pick } = useLoom(services)
  const service = services[picked]

  return (
    <header className="poster-sheet poster-stage loom">
      <canvas ref={canvas} className="poster-press" data-flat={flat || undefined} role="img" aria-label={copy.loomPicture(service.label)} />
      <p className="loom-company">{copy.heroHeadline}</p>
      <h1 className="loom-name">
        {copy.heroName.split(" ").map((word) => (
          <span key={word}>{word} </span>
        ))}
        <span className="sr-only">: {copy.heroOffer}</span>
      </h1>
      <div ref={gap} className="poster-gap" aria-hidden="true" />
      <ul className="poster-marks loom-marks">
        {status && <li className="poster-box">{status}</li>}
        <li className="poster-box">{location}</li>
      </ul>
      <div className="poster-desk">
        <p className="poster-box">
          <strong>{copy.heroOffer}</strong> {copy.weaver}
        </p>
        <div className="loom-picks" role="group" aria-label={copy.loomPick}>
          {services.map(({ key, label }, i) => (
            <button key={key} type="button" className="control" aria-pressed={i === picked} onClick={() => pick(i)}>
              {label}
            </button>
          ))}
        </div>
        <Link href={service.href} className="control control-primary loom-go">
          {copy.loomOpen(service.label)}
          <ArrowRight className="h-[1em] w-[1em] shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </header>
  )
}

/** Runs the loom on a canvas and keeps which service it weaves. */
function useLoom(services: WovenService[]) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const gap = useRef<HTMLDivElement>(null)
  const loom = useRef<Loom | null>(null)
  const [picked, setPicked] = useState(0)
  /** No WebGL2, or the pictures did not load: a still picture stands in. */
  const [flat, setFlat] = useState(false)

  function pick(index: number) {
    setPicked(index)
    const { woven } = services[index]
    if (prefersStillness()) loom.current?.show(woven)
    else loom.current?.weave(woven)
  }

  useEffect(() => {
    const press = canvas.current!
    let stopped = false
    const onScroll = () => {
      if (window.scrollY < press.clientHeight && !prefersStillness()) loom.current?.followScroll(window.scrollY)
    }
    const onLost = () => setFlat(true)
    const resize = new ResizeObserver(() => loom.current?.draw())
    // next/font gives the faces generated names, which only the CSS variables know.
    const font = getComputedStyle(press).getPropertyValue("--font-dela").trim()

    Loom.load({ canvas: press, gap: gap.current!, font })
      .catch(() => null)
      .then((loaded) => {
        if (stopped) return
        loom.current = loaded
        setFlat(!loaded)
        pick(0)
      })
    resize.observe(press)
    window.addEventListener("scroll", onScroll, { passive: true })
    press.addEventListener("webglcontextlost", onLost)
    return () => {
      stopped = true
      loom.current?.stop()
      resize.disconnect()
      window.removeEventListener("scroll", onScroll)
      press.removeEventListener("webglcontextlost", onLost)
    }
    // Runs once: `pick` only reads refs, setters and the services of this page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { canvas, gap, picked, flat, pick }
}

const prefersStillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
