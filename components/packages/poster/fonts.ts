import localFont from "next/font/local"

/* Faces of the poster look. Not preloaded: the package page shares its route
   with packages that do not use them. Licences: app/fonts/OFL.md. */

const dela = localFont({
  src: "../../../app/fonts/DelaGothicOne-latin.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-dela",
  preload: false,
  fallback: ["Impact", "sans-serif"],
})

const krona = localFont({
  src: "../../../app/fonts/KronaOne-latin.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-krona",
  preload: false,
  fallback: ["Arial", "sans-serif"],
})

const abril = localFont({
  src: "../../../app/fonts/AbrilFatface-latin.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-abril",
  preload: false,
  fallback: ["Georgia", "serif"],
})

const archivo = localFont({
  src: "../../../app/fonts/Archivo-Variable-latin.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  display: "swap",
  variable: "--font-archivo",
  preload: false,
  fallback: ["Arial", "sans-serif"],
})

export const posterFonts = [dela, krona, abril, archivo].map((font) => font.variable).join(" ")
