import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { home as homeEn } from "@/content/home/en"
import { home as homeDe } from "@/content/home/de"
import type { getExperience, getProjects, SiteSettings } from "@/lib/data"
import { getCopy, localizePath, type Locale } from "@/lib/i18n"
import { servicePath, servicesLabels, servicesOverview } from "@/lib/services"
import { fitWord, titleSize } from "./poster/fit"
import { PosterPage } from "./poster/PosterPage"
import { LoomStage } from "./poster/loom/LoomStage"
import { Motif, PrintedPhoto } from "./poster/Motif"
import { SERVICE_MOTIFS, motifOfProject } from "./poster/motifs"
import { PORTRAIT } from "./poster/portrait"
import { FaqList } from "./site/FaqList"

type Project = Awaited<ReturnType<typeof getProjects>>[number]
type Experience = Awaited<ReturnType<typeof getExperience>>[number]

/** The projects the home page shows, in this order. /projects lists them all. */
const HOME_PROJECTS = [/flowlychat/, /home-network/, /questionnaire|fragebogen/, /migration/, /blogpilot/, /gotthard/]
/** Shown when none of them is entered yet. */
const FALLBACK_COUNT = 2

interface HomeContentProps {
  locale: Locale
  projects: Project[]
  experience: Experience[]
  settings: SiteSettings
}

/** The home page: a loom, and below it one poster for every part of the site. */
export default function HomeContent({ locale, projects, experience, settings }: HomeContentProps) {
  const copy = getCopy(locale)
  const services = servicesOverview(locale).services

  return (
    <PosterPage ownAsk>
      <div className="poster-start">
        <LoomStage
          services={services.map(({ key, linkLabel }) => ({
            key,
            label: linkLabel,
            href: servicePath(key, locale),
            woven: copy.home.woven[key],
          }))}
          location={settings.contactLocation || copy.common.locationFallback}
          status={settings.heroAvailable ? settings.heroAvailabilityLabel || copy.home.availabilityFallback : undefined}
        />
        <Services locale={locale} />
        <Projects locale={locale} projects={homeProjects(projects)} />
        <Person locale={locale} metrics={metricsOf(settings, projects, experience, locale)} />
        {experience.length > 0 && <Career locale={locale} experience={experience} />}
        <Questions locale={locale} />
        <Ask locale={locale} email={settings.contactEmail || "info@sweber.dev"} />
      </div>
    </PosterPage>
  )
}

function homeProjects(projects: Project[]): Project[] {
  const chosen = HOME_PROJECTS.flatMap((slug) => projects.find((project) => slug.test(project.slug)) ?? [])
  return chosen.length > 0 ? chosen : projects.slice(0, FALLBACK_COUNT)
}

/**
 * Numbers about the work. Without any in site_settings they are counted from
 * the rows that exist, so the page never claims more than its content backs.
 */
function metricsOf(settings: SiteSettings, projects: Project[], experience: Experience[], locale: Locale) {
  if (settings.heroMetrics.length > 0) return settings.heroMetrics
  const copy = getCopy(locale).home
  const years = experience.map((e) => parseInt(e.period.match(/\d{4}/)?.[0] ?? "", 10)).filter(Number.isFinite)
  return [
    ...(projects.length > 0 ? [{ value: String(projects.length), label: copy.metricProjects }] : []),
    ...(experience.length > 0 ? [{ value: String(experience.length), label: copy.metricEmployers }] : []),
    ...(years.length > 0 ? [{ value: copy.metricSinceValue(Math.min(...years)), label: copy.metricSince }] : []),
  ]
}

const arrow = <ArrowRight className="h-[1em] w-[1em] shrink-0" aria-hidden="true" />

function Services({ locale }: { locale: Locale }) {
  const { servicesHeading, services } = servicesOverview(locale)
  const { complement, serviceArea } = locale === "de" ? homeDe : homeEn
  return (
    <section className="poster-sheet">
      <h2 className="headline" style={fitWord(servicesHeading)}>{servicesHeading}</h2>
      <p className="home-lead">{complement}</p>
      <ul className="home-services">
        {services.map(({ key, title, text, linkLabel }) => (
          <li key={key} className="poster-box">
            <Motif name={SERVICE_MOTIFS[key]} />
            <h3>{title}</h3>
            <p>{text}</p>
            <Link href={servicePath(key, locale)} className="control">
              {linkLabel}
              {arrow}
            </Link>
          </li>
        ))}
      </ul>
      <p className="home-area">{serviceArea}</p>
    </section>
  )
}

/** Posters on a pile: each one slides over the last. */
function Projects({ locale, projects }: { locale: Locale; projects: Project[] }) {
  const copy = getCopy(locale)
  if (projects.length === 0) return null
  return (
    <section className="pile" aria-labelledby="projects-title">
      <h2 id="projects-title" className="headline pile-title" style={fitWord(copy.home.workTitle)}>
        {copy.home.workTitle}
      </h2>
      {projects.map((project) => (
        <article key={project.slug} className="poster-sheet pile-poster">
          <h3 className="pile-name" data-title={titleSize(project.title)} style={fitWord(project.title)}>
            {project.title}
          </h3>
          <Motif name={motifOfProject(project.slug)} />
          <div className="pile-desk">
            <p className="poster-box">{project.shortDescription}</p>
            {project.tags.length > 0 && (
              <ul className="poster-marks">
                {project.tags.slice(0, 4).map((tag) => (
                  <li key={tag} className="poster-box">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
            <Link href={localizePath(`/projects/${project.slug}`, locale)} className="control control-primary">
              {copy.home.viewProject}
              {arrow}
            </Link>
          </div>
        </article>
      ))}
    </section>
  )
}

function Person({ locale, metrics }: { locale: Locale; metrics: { value: string; label: string }[] }) {
  const copy = getCopy(locale)
  return (
    <section className="poster-sheet home-split">
      <PrintedPhoto src={PORTRAIT} alt={copy.about.portraitAlt} />
      <div className="home-text">
        <h2 className="headline" style={fitWord(copy.home.introTitle)}>{copy.home.introTitle}</h2>
        <p>{copy.home.introLead}</p>
        <p>{copy.home.introBody}</p>
        <dl className="home-metrics">
          {metrics.map(({ value, label }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <Link href={localizePath("/about", locale)} className="control">
          {copy.nav.about}
          {arrow}
        </Link>
      </div>
    </section>
  )
}

function Career({ locale, experience }: { locale: Locale; experience: Experience[] }) {
  const copy = getCopy(locale)
  const current = experience.find((entry) => entry.current)
  return (
    <section className="poster-sheet home-split" data-picture="right">
      <Motif name="drum" />
      <div className="home-text">
        <h2 className="headline" style={fitWord(copy.home.careerTitle)}>{copy.home.careerTitle}</h2>
        {current && <p>{copy.home.currentRole(current.role, current.company)}</p>}
        <ol className="home-stations">
          {experience.map((entry) => (
            <li key={entry.id}>
              <b>{entry.company}</b>
              <span>{entry.role}</span>
              <small>{entry.period}</small>
            </li>
          ))}
        </ol>
        <Link href={localizePath("/career", locale)} className="control">
          {copy.home.fullCareer}
          {arrow}
        </Link>
      </div>
    </section>
  )
}

/** Only questions with a finished answer. The others wait in content/home. */
function Questions({ locale }: { locale: Locale }) {
  const { faq } = locale === "de" ? homeDe : homeEn
  if (faq.length === 0) return null
  return (
    <section className="poster-sheet">
      <h2 className="headline" style={fitWord(servicesLabels(locale).faq)}>{servicesLabels(locale).faq}</h2>
      <div className="home-questions">
        <FaqList items={faq} />
      </div>
    </section>
  )
}

function Ask({ locale, email }: { locale: Locale; email: string }) {
  const copy = getCopy(locale).home
  return (
    <section className="poster-sheet home-ask">
      <h2 className="pile-name" style={fitWord(copy.ctaTitle)}>
        {copy.ctaTitle}
      </h2>
      <Motif name="phone" />
      <div className="pile-desk">
        <Link href={localizePath("/contact", locale)} className="control control-primary">
          {copy.ctaButton}
          {arrow}
        </Link>
        <a href={`mailto:${email}`} className="control">
          {email}
        </a>
      </div>
    </section>
  )
}
