import type { ReactElement, ReactNode } from "react"
import { Formula } from "./Formula"
import { INVOICES, INVOICE_TOTAL } from "./summand/invoices"
import { SummandStage } from "./summand/SummandStage"

type Stage = (props: { children: ReactNode }) => ReactElement

/**
 * Opening pictures by package. A package listed here gets the poster look
 * (poster.css) for its whole page, every other one keeps the plain page.
 */
const STAGES: Record<string, Stage> = {
  summand: SummandPoster,
}

export const stageOf = (slug: string): Stage | undefined => STAGES[slug]

function SummandPoster({ children }: { children: ReactNode }) {
  const holds = `${INVOICE_TOTAL}-0.00+0.00=${INVOICE_TOTAL}`
  return (
    <SummandStage
      formulas={{
        broken: (
          <>
            <Formula tex={holds} />
            <Formula tex={`${INVOICE_TOTAL}\\neq ${INVOICES.broken.amountDue}`} />
          </>
        ),
        fixed: <Formula tex={holds} />,
      }}
    >
      {children}
    </SummandStage>
  )
}
