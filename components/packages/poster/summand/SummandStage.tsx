"use client"

import { type ReactNode, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { pkgPath } from "@/lib/packages/urls"
import { summandPosterCopy as t } from "./copy"
import { INVOICES, type InvoiceKind } from "./invoices"
import { Machine } from "./machine"

const KINDS: InvoiceKind[] = ["broken", "fixed"]

interface SummandStageProps {
  /** Fits between the poster and the finding: install command and links. */
  children: ReactNode
  /** The sums behind the verdict, typeset on the server. */
  formulas: Record<InvoiceKind, ReactNode>
}

/** Opening of the Summand page: the machine pulls an invoice in and says what is wrong with it. */
export function SummandStage({ children, formulas }: SummandStageProps) {
  const { canvas, gap, kind, busy, flat, feed } = useMachine()

  return (
    <>
      <header className="poster-sheet poster-stage" data-busy={busy || undefined}>
        <canvas ref={canvas} className="poster-press" data-flat={flat || undefined} role="img" aria-label={t.picture} />
        <h1>
          <span className="poster-name">
            {t.name}
            <small>{t.nameLine}</small>
          </span>
          <span className="poster-shout">
            {t.shout.map((word) => (
              <span key={word}>{word} </span>
            ))}
          </span>
        </h1>
        <div ref={gap} className="poster-gap" aria-hidden="true" />
        <div className="poster-box poster-verdict" role="status">
          {!busy && <Verdict kind={kind} />}
        </div>
        <div className="poster-desk">
          <ul className="poster-marks" aria-label={t.formatsLabel}>
            {t.formats.map((format) => (
              <li key={format} className="poster-box">
                {format}
              </li>
            ))}
          </ul>
          <p className="poster-box">{t.intro}</p>
          <div className="poster-feed">
            {KINDS.map((k) => (
              <button key={k} type="button" className="control" aria-pressed={k === kind} onClick={() => feed(k)}>
                {t.feed[k]}
              </button>
            ))}
          </div>
        </div>
      </header>
      {children}
      <Finding kind={kind} formula={formulas[kind]} />
    </>
  )
}

/** Runs the machine on a canvas and keeps which invoice it holds. */
function useMachine() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const gap = useRef<HTMLDivElement>(null)
  const machine = useRef<Machine | null>(null)
  const [kind, setKind] = useState<InvoiceKind>("broken")
  const [busy, setBusy] = useState(false)
  /** No WebGL2, or the pictures did not load: a still picture stands in. */
  const [flat, setFlat] = useState(false)

  function feed(next: InvoiceKind) {
    setKind(next)
    if (!machine.current) return
    if (prefersStillness()) return machine.current.show(next)
    setBusy(true)
    machine.current.pull(next, () => setBusy(false))
  }

  useEffect(() => {
    const press = canvas.current!
    let stopped = false
    const redraw = () => machine.current?.draw()
    const onScroll = () => {
      if (window.scrollY < press.clientHeight && !prefersStillness()) machine.current?.followScroll(window.scrollY)
    }
    const onLost = () => setFlat(true)
    const resize = new ResizeObserver(redraw)

    Machine.load({ canvas: press, gap: gap.current!, fonts: fontsOf(press) })
      .catch(() => null)
      .then((loaded) => {
        if (stopped) return
        machine.current = loaded
        setFlat(!loaded)
        feed("broken")
      })
    resize.observe(press)
    window.addEventListener("scroll", onScroll, { passive: true })
    press.addEventListener("webglcontextlost", onLost)
    return () => {
      stopped = true
      machine.current?.stop()
      resize.disconnect()
      window.removeEventListener("scroll", onScroll)
      press.removeEventListener("webglcontextlost", onLost)
    }
    // Runs once: `feed` only reads refs and setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { canvas, gap, kind, busy, flat, feed }
}

const prefersStillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** next/font gives the faces generated names, which only the CSS variables know. */
function fontsOf(element: HTMLElement) {
  const style = getComputedStyle(element)
  const face = (name: string) => style.getPropertyValue(name).trim()
  return { display: face("--font-dela"), wide: face("--font-krona"), text: face("--font-archivo") }
}

function Verdict({ kind }: { kind: InvoiceKind }) {
  const { errors, warnings } = INVOICES[kind]
  return (
    <>
      <p className="poster-word">{t.verdict[kind]}</p>
      <p>
        {t.counts(errors.length, warnings.length)} <a href="#finding">{t.toFinding}</a>
      </p>
    </>
  )
}

function Finding({ kind, formula }: { kind: InvoiceKind; formula: ReactNode }) {
  const { heading, sum, leitweg, origin } = t.finding[kind]
  return (
    <section id="finding" className="poster-sheet poster-finding">
      <h2 className="headline">{heading}</h2>
      <div className="poster-findings">
        <div className="poster-box">
          <h3>{sum.title}</h3>
          <p>{sum.body}</p>
          <div className="poster-formula">{formula}</div>
          <p className="annotate">{sum.source}</p>
        </div>
        <div className="poster-box">
          <h3>{leitweg.title}</h3>
          <p>{leitweg.body}</p>
          <p className="annotate">{leitweg.source}</p>
        </div>
        <div className="poster-box">
          <h3>{origin.title}</h3>
          <p>{origin.body}</p>
          <Link href={pkgPath("/summand/demo")} className="control">
            {t.checkOwn}
          </Link>
        </div>
      </div>
    </section>
  )
}
