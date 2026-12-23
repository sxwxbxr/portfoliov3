import katex from "katex"

/**
 * LaTeX as MathML, set on the server. MathML needs neither KaTeX's stylesheet
 * nor its fonts in the browser. Only for formulas written in this repository.
 */
export function Formula({ tex }: { tex: string }) {
  const html = katex.renderToString(tex, { displayMode: true, output: "mathml", throwOnError: true })
  return <div dangerouslySetInnerHTML={{ __html: html }} />
}
