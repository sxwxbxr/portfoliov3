import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { PosterOpening, PosterPage } from "@/components/poster/PosterPage"
import { getCopy, localizePath, type Locale } from "@/lib/i18n"

export function NotFoundView({ locale = "en" }: { locale?: Locale }) {
  const copy = getCopy(locale)
  return (
    <PosterPage ownAsk>
      {/* Next drops the title of a page that ends in notFound() once it runs in the browser. */}
      <title>{copy.notFound.title}</title>
      <PosterOpening title={copy.notFound.title} motif="button" label={copy.notFound.code} lead={copy.notFound.body}>
        <Link
          href={localizePath("/", locale)}
          className="control control-primary inline-flex items-center gap-2 py-2.5 pr-4 pl-5 text-sm"
        >
          {copy.notFound.home}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </PosterOpening>
    </PosterPage>
  )
}
