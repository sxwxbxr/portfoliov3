/** The pattern the loom weaves: one repeat, as wide as the cloth. */

const WIDTH = 768
const HEIGHT = 768
const [BLACK, WHITE] = ["#0b0b0b", "#fff"]
const ROW = 32

/** Two short lines, woven in the display face between two borders. */
export function drawCloth(lines: readonly string[], font: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const pen = canvas.getContext("2d")!
  pen.fillStyle = WHITE
  pen.fillRect(0, 0, WIDTH, HEIGHT)
  pen.fillStyle = BLACK
  drawZigzag(pen, 40)
  drawPunches(pen, HEIGHT - 150, lines.join(""))
  lines.forEach((line, i) => drawLine(pen, line, font, 250 + i * 190))
  for (const x of [14, WIDTH - 22]) pen.fillRect(x, 0, 8, HEIGHT)
  return canvas
}

function drawLine(pen: CanvasRenderingContext2D, line: string, font: string, y: number) {
  const room = WIDTH - 110
  pen.font = `100px ${font}`
  const size = Math.min((room / pen.measureText(line).width) * 100, 190)
  pen.font = `${size}px ${font}`
  pen.textAlign = "center"
  pen.textBaseline = "middle"
  pen.fillText(line, WIDTH / 2, y)
}

function drawZigzag(pen: CanvasRenderingContext2D, top: number) {
  const step = 48
  for (let x = 48; x < WIDTH - 48; x += step) {
    pen.beginPath()
    pen.moveTo(x, top + step)
    pen.lineTo(x + step / 2, top)
    pen.lineTo(x + step, top + step)
    pen.fill()
  }
}

/** The word once more as a loom reads it: one column a letter, one hole a bit. */
function drawPunches(pen: CanvasRenderingContext2D, top: number, word: string) {
  const gap = (WIDTH - 120) / word.length
  for (const [column, letter] of [...word].entries()) {
    for (let bit = 0; bit < 4; bit++) {
      if (!((letter.charCodeAt(0) >> bit) & 1)) continue
      pen.beginPath()
      pen.arc(60 + (column + 0.5) * gap, top + bit * ROW, 11, 0, 2 * Math.PI)
      pen.fill()
    }
  }
}
