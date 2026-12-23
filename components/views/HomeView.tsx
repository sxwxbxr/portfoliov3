import { getExperience, getProjects, getSiteSettings } from "@/lib/data"
import HomeContent from "@/components/HomeContent"
import { localizeExperience, localizeProject, localizeSettings } from "@/lib/i18n-data"
import { derivePeriodRange } from "@/lib/period-range"
import type { Locale } from "@/lib/i18n"
import { JsonLd } from "@/components/JsonLd"
import { faqPage } from "@/lib/structured-data"
import { home as homeEn } from "@/content/home/en"
import { home as homeDe } from "@/content/home/de"

export async function HomeView({ locale = "en" }: { locale?: Locale }) {
  const [projects, experience, settings] = await Promise.all([getProjects(), getExperience(), getSiteSettings()])

  const { faq } = locale === "de" ? homeDe : homeEn

  return (
    <>
    {faq.length > 0 && <JsonLd data={faqPage(faq, locale === "de" ? "/de" : "/", locale)} />}
    <HomeContent
      locale={locale}
      projects={projects.map((project) => localizeProject(project, locale))}
      experience={experience.map((e) => {
        const row = localizeExperience(e, locale)
        // The stored period is English ("Jan 2023 -- Present"); rebuild it for German.
        if (locale !== "de") return row
        return { ...row, period: derivePeriodRange(e.startDate, e.endDate, locale).period || row.period }
      })}
      settings={localizeSettings(settings, locale)}
    />
    </>
  )
}
