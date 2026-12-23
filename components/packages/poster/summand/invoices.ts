/**
 * The two invoices on the Summand poster. Both are real files the live demo
 * offers, and the findings are what @sweberdev/summand reports for them.
 * scripts/packages/summand-invoices.test.ts runs the validator and compares.
 */
export type InvoiceKind = "broken" | "fixed"

export interface Invoice {
  /** File in public/demos/summand/samples. */
  file: string
  amountDue: string
  leitwegId: string
  /** Rule IDs. */
  errors: string[]
  warnings: string[]
}

export const INVOICE_NUMBER = "18383"
export const INVOICE_DATE = "2020-11-27"
export const INVOICE_TOTAL = "233.00"
/** Where BR-CO-16 points in the broken file. */
export const BROKEN_TOTAL_LINE = 121

export const INVOICES: Record<InvoiceKind, Invoice> = {
  broken: {
    file: "broken.xml",
    amountDue: "253.00",
    leitwegId: "04011000-12349-87",
    errors: ["BR-CO-16"],
    warnings: ["SUM-LEITWEG"],
  },
  fixed: {
    file: "xrechnung-ubl.xml",
    amountDue: "233.00",
    leitwegId: "04011000-12349-88",
    errors: [],
    warnings: [],
  },
}
