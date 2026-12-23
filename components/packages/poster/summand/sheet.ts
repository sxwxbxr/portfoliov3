import {
  INVOICES,
  INVOICE_DATE,
  INVOICE_NUMBER,
  INVOICE_TOTAL,
  type InvoiceKind,
} from "./invoices"

const WIDTH = 512
const HEIGHT = 973
const [LEFT, RIGHT] = [34, 478]
const [BLACK, WHITE, GREY] = ["#000", "#fff", "#222"]

export interface SheetFonts {
  display: string
  wide: string
  text: string
}

/** The invoice as it is printed onto the paper that runs into the machine. */
export function drawSheet(kind: InvoiceKind, fonts: SheetFonts): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const pen = canvas.getContext("2d")!
  pen.fillStyle = WHITE
  pen.fillRect(0, 0, WIDTH, HEIGHT)
  drawHead(pen, fonts)
  drawAmounts(pen, kind, fonts)
  drawSource(pen, kind, fonts)
  return canvas
}

function drawHead(pen: CanvasRenderingContext2D, fonts: SheetFonts) {
  pen.fillStyle = BLACK
  pen.font = `44px ${fonts.display}`
  pen.fillText("INVOICE", LEFT, 72)
  pen.font = `17px ${fonts.wide}`
  pen.fillText(`${INVOICE_NUMBER}   ${INVOICE_DATE}`, LEFT + 2, 106)
}

function drawAmounts(pen: CanvasRenderingContext2D, kind: InvoiceKind, fonts: SheetFonts) {
  const rows = [
    ["Door repair", "208.00"],
    ["Delivery", "25.00"],
    ["Invoice total", INVOICE_TOTAL],
    ["Amount due", INVOICES[kind].amountDue],
  ]
  pen.font = `20px ${fonts.wide}`
  rows.forEach(([label, amount], i) => {
    const y = 128 + i * 50
    const wrong = kind === "broken" && i === rows.length - 1
    pen.fillStyle = BLACK
    pen.fillRect(LEFT, y, RIGHT - LEFT, wrong ? 48 : 3)
    pen.fillStyle = wrong ? WHITE : BLACK
    const inset = wrong ? 10 : 2
    pen.textAlign = "left"
    pen.fillText(label, LEFT + inset, y + 33)
    pen.textAlign = "right"
    pen.fillText(amount, RIGHT - inset + 2, y + 33)
  })
  pen.textAlign = "left"
}

function drawSource(pen: CanvasRenderingContext2D, kind: InvoiceKind, fonts: SheetFonts) {
  const { amountDue, leitwegId } = INVOICES[kind]
  const lines = [
    "<cbc:LineExtensionAmount>208.00",
    "<cbc:ChargeTotalAmount>25.00",
    `<cbc:TaxExclusiveAmount>${INVOICE_TOTAL}`,
    `<cbc:TaxInclusiveAmount>${INVOICE_TOTAL}`,
    `<cbc:PayableAmount>${amountDue}`,
    "<cbc:BuyerReference>",
    leitwegId,
    "<cbc:InvoiceTypeCode>380",
    "<cbc:DocumentCurrencyCode>EUR",
  ]
  pen.font = `600 17px ${fonts.text}`
  for (let i = 0; i < 3 * lines.length; i++) {
    const text = lines[i % lines.length]
    const y = 372 + i * 22
    const wrong = kind === "broken" && text === leitwegId
    if (wrong) {
      pen.fillStyle = BLACK
      pen.fillRect(LEFT, y - 17, pen.measureText(text).width + 12, 22)
    }
    pen.fillStyle = wrong ? WHITE : GREY
    pen.fillText(text, LEFT + (wrong ? 6 : 2), y)
  }
}
