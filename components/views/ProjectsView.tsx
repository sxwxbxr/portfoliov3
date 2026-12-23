import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { PosterOpening, PosterPage } from "@/components/poster/PosterPage"
import { EmptyState } from "@/components/EmptyState"
import { ProjectListItem } from "@/components/ProjectListItem"
import { getProjects } from "@/lib/data"
import { CASE_STUDIES_ENABLED } from "@/lib/features"
import { getCopy, localizePath, type Locale } from "@/lib/i18n"
import { localizeProject } from "@/lib/i18n-data"
import { JsonLd } from "@/components/JsonLd"
import { breadcrumbList } from "@/lib/structured-data"

export async function ProjectsView({ locale = "en" }: { locale?: Locale }) {
  const copy = getCopy(locale)
  const projects = (await getProjects()).map((project) => localizeProject(project, locale))

  return (
    <PosterPage>
      <PosterOpening title={copy.projects.title} motif="cards" label={copy.projects.label(projects.length)} lead={copy.projects.subtitle} />
      <JsonLd
        data={breadcrumbList(
          [{ name: locale === "de" ? "Projekte" : "Projects", path: localizePath("/projects", locale) }],
          locale
        )}
      />
      <section className="poster-sheet flex flex-col gap-10">
        {projects.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project, i) => (
              <ProjectListItem key={project.slug} project={project} index={i} />
            ))}
          </div>
        ) : (
          <EmptyState>{copy.projects.empty}</EmptyState>
        )}

        {CASE_STUDIES_ENABLED && (
          <Link
            href="/case-studies"
            className="control inline-flex items-center gap-1.5 self-start py-2.5 pr-4 pl-5 text-sm"
          >
            {copy.projects.viewCaseStudies}
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </section>
    </PosterPage>
  )
}
