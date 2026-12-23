"use client"

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Motif } from "@/components/poster/Motif"
import { motifOfProject } from "@/components/poster/motifs"
import { useCopy, useLocale } from "@/components/LocaleProvider"
import { localizePath } from "@/lib/i18n"

interface Project {
  title: string
  shortDescription: string
  tags: string[]
  slug: string
}

interface ProjectListItemProps {
  project: Project
  index: number
}

/** A project as a card: its tool on top, title and a line of description underneath. */
export function ProjectListItem({ project, index }: ProjectListItemProps) {
  const copy = useCopy()
  const locale = useLocale()
  const indexLabel = String(index + 1).padStart(2, "0")
  const category = project.tags[0] ?? ""

  return (
    <Link
      href={localizePath(`/projects/${project.slug}`, locale)}
      className="cast card-link group flex flex-col gap-6 p-5 md:p-6"
    >
      <Motif name={motifOfProject(project.slug)} />

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-3">
          <span className="annotate">{copy.projects.itemMeta(indexLabel, category)}</span>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-fg-subtle transition-[transform,color] duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg motion-reduce:transform-none"
            aria-hidden="true"
          />
        </div>

        <h2 className="card-name">{project.title}</h2>

        {project.shortDescription && (
          <p className="text-sm leading-relaxed text-fg-muted line-clamp-2">
            {project.shortDescription}
          </p>
        )}
      </div>
    </Link>
  )
}
