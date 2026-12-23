import fs from "fs"
import path from "path"
import { PosterOpening, PosterPage } from "@/components/poster/PosterPage"
import { Section } from "@/components/PageLayout"
import { ProseMarkdown } from "@/components/ProseMarkdown"
import { getCopy, localizePath, type Locale } from "@/lib/i18n"
import { JsonLd } from "@/components/JsonLd"
import { breadcrumbList } from "@/lib/structured-data"

export function ImprintView({ locale = "en" }: { locale?: Locale }) {
  const copy = getCopy(locale)
  const body = fs.readFileSync(
    path.join(process.cwd(), "content", "legal", locale === "de" ? "imprint.de.md" : "imprint.md"),
    "utf8"
  )
  return (
    <PosterPage>
      <PosterOpening title={copy.packages.imprintTitle} motif="tag" label={copy.packages.imprintLabel} lead={copy.packages.imprintSubtitle} />
      <JsonLd
        data={breadcrumbList(
          [{ name: locale === "de" ? "Impressum" : "Imprint", path: localizePath("/imprint", locale) }],
          locale
        )}
      />
      <section className="poster-sheet">
        <Section>
          <article>
            <ProseMarkdown>{body}</ProseMarkdown>
          </article>
        </Section>
      </section>
    </PosterPage>
  )
}
