import { BROKEN_TOTAL_LINE, INVOICES } from "./invoices"

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

/** Words on the Summand poster (components/packages/poster/summand). */
export const summandPosterCopy = {
  name: "Summand",
  nameLine: "Checks every\ne-invoice",
  shout: ["No", "Java"],
  picture:
    "A racing machine in the shape of the summation sign pulls in a long printed invoice.",
  formatsLabel: "Formats",
  formats: ["XRechnung", "ZUGFeRD", "Factur-X"],
  intro:
    "Validates e-invoices against EN 16931 with the official rules from CEN and KoSIT, in pure TypeScript: in Node, the browser and at the edge.",
  feed: { broken: "Feed the broken invoice", fixed: "Feed the fixed invoice" },
  verdict: { broken: "Invalid", fixed: "Valid" },
  counts: (errors: number, warnings: number) =>
    errors + warnings === 0 ? "No errors, no warnings." : `${count(errors, "error")}, ${count(warnings, "warning")}.`,
  toFinding: "See the finding",
  checkOwn: "Check your own invoice",
  finding: {
    broken: {
      heading: "Not so fast",
      sum: {
        title: "The amounts do not add up",
        body: "Invoice total minus paid amount plus rounding has to equal the amount due.",
        source: `Error ${INVOICES.broken.errors[0]}, line ${BROKEN_TOTAL_LINE}`,
      },
      leitweg: {
        title: "The Leitweg-ID is wrong",
        body: `The check digits of ${INVOICES.broken.leitwegId} do not fit, 88 would be right. Public buyers in Germany reject an invoice like this.`,
        source: `Warning ${INVOICES.broken.warnings[0]}`,
      },
      origin: {
        title: "A test invoice, our mistakes",
        body: "Invoice 18383 comes from the KoSIT test suite. We changed these two values on purpose.",
      },
    },
    fixed: {
      heading: "Clear road",
      sum: {
        title: "The amounts add up",
        body: "Invoice total minus paid amount plus rounding equals the amount due.",
        source: "No errors, no warnings",
      },
      leitweg: {
        title: "The Leitweg-ID is right",
        body: `${INVOICES.fixed.leitwegId} has the right check digits.`,
        source: "ISO 7064",
      },
      origin: {
        title: "Ready to send",
        body: "Invoice 18383 passes every rule of XRechnung 3.0. It comes from the KoSIT test suite.",
      },
    },
  },
}
