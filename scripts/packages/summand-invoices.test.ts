// The findings printed on the Summand poster against the real validator.
// Run: npx tsx --test scripts/packages/summand-invoices.test.ts
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import {
  BROKEN_TOTAL_LINE,
  INVOICE_DATE,
  INVOICE_NUMBER,
  INVOICE_TOTAL,
  INVOICES,
} from "../../components/packages/poster/summand/invoices"

const DEMO = new URL("../../public/demos/summand/", import.meta.url)

for (const [kind, invoice] of Object.entries(INVOICES)) {
  test(`the ${kind} invoice gives the findings on the poster`, async () => {
    const { validateInvoice } = await import(new URL("summand-0.3.0.min.js", DEMO).href)
    const result = validateInvoice(new Uint8Array(readFileSync(new URL(`samples/${invoice.file}`, DEMO))))
    const ids = (messages: { id: string }[]) => messages.map((m) => m.id)

    assert.deepEqual(ids(result.errors), invoice.errors)
    assert.deepEqual(ids(result.warnings), invoice.warnings)
    assert.equal(result.valid, invoice.errors.length === 0)
    assert.equal(result.summary.payableAmount, invoice.amountDue)
    assert.equal(result.summary.buyerReference, invoice.leitwegId)
    assert.equal(result.summary.taxInclusiveTotal, INVOICE_TOTAL)
    assert.equal(result.summary.number, INVOICE_NUMBER)
    assert.equal(result.summary.issueDate, INVOICE_DATE)
    if (!result.valid) assert.equal(result.errors[0].line, BROKEN_TOTAL_LINE)
  })
}
