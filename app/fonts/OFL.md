# Self-hosted fonts

Latin subsets of the variable font files Google Fonts serves, vendored here so
`next build` does not depend on `fonts.gstatic.com` being reachable. See the
comment above the `localFont` calls in `app/layout.tsx` for why.

| File | Family | Axis range | Upstream |
|---|---|---|---|
| `Inter-Variable-latin.woff2` | Inter | 100–900 | https://fonts.google.com/specimen/Inter |
| `SpaceGrotesk-Variable-latin.woff2` | Space Grotesk | 300–700 | https://fonts.google.com/specimen/Space+Grotesk |
| `JetBrainsMono-Variable-latin.woff2` | JetBrains Mono | 100–800 | https://fonts.google.com/specimen/JetBrains+Mono |
| `Syne-Variable-latin.woff2` | Syne (display face of the portfolio's light-console theme, `[data-site="portfolio"]`) | 400–800 | https://fonts.google.com/specimen/Syne |
| `SourceSerif4-Variable-latin.woff2` | Source Serif 4 (headings on physio.sweber.dev, loaded in `app/physio/layout.tsx`) | 500–700 | https://fonts.google.com/specimen/Source+Serif+4 |
| `DelaGothicOne-latin.woff2` | Dela Gothic One (poster look of the package pages, `components/packages/poster`) | 400 | https://fonts.google.com/specimen/Dela+Gothic+One |
| `KronaOne-latin.woff2` | Krona One (poster look) | 400 | https://fonts.google.com/specimen/Krona+One |
| `AbrilFatface-latin.woff2` | Abril Fatface (poster look) | 400 | https://fonts.google.com/specimen/Abril+Fatface |
| `Archivo-Variable-latin.woff2` | Archivo, weight and width (poster look) | 100–900, 62–125 % | https://fonts.google.com/specimen/Archivo |

## Licence

All of them are licensed under the **SIL Open Font License 1.1**, which permits
redistribution and self-hosting, including as part of a larger work, provided
the fonts are not sold on their own and the licence travels with them.

- Inter — Copyright (c) 2016 The Inter Project Authors
  <https://github.com/rsms/inter> · <https://openfontlicense.org/>
- Space Grotesk — Copyright (c) 2020 The Space Grotesk Project Authors
  <https://github.com/floriankarsten/space-grotesk>
- JetBrains Mono — Copyright (c) 2020 The JetBrains Mono Project Authors
  <https://github.com/JetBrains/JetBrainsMono>
- Syne — Copyright 2017 The Syne Project Authors
  <https://gitlab.com/bonjour-monde/fonderie/syne-typeface>
- Source Serif 4 — Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'
  <https://github.com/adobe-fonts/source-serif>
- Dela Gothic One — Copyright 2020 The Dela Gothic Project Authors
  <https://github.com/syakuzen/DelaGothic>
- Krona One — Copyright (c) 2011 Sorkin Type Co, with Reserved Font Name "Krona"
- Abril Fatface — Copyright (c) 2011 TypeTogether, with Reserved Font Names "Abril" and "Abril Fatface"
- Archivo — Copyright 2020 The Archivo Project Authors
  <https://github.com/Omnibus-Type/Archivo>

Full licence text: <https://openfontlicense.org/open-font-license-official-text/>

## Refreshing them

Only needed when upstream ships a new version. Fetch the CSS with a modern
browser user-agent, take the URL from the **last** `@font-face` block (the
plain `latin` subset — its unicode-range starts at U+0000 and covers German
umlauts), and download it:

```
https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap
https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&display=swap
https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800&display=swap
https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@500..700&display=swap
```

Without a browser user-agent Google serves ttf instead of woff2.
