import SectionHeading from '~/ui/components/section/landing/section_heading'
import useTranslation from '~/hooks/use_translation'

const PROBLEMS = ['aging', 'vulnerabilities', 'changelogs']

export default function Problem() {
  const { t } = useTranslation()

  return (
    <section
      id="probleme"
      aria-labelledby="probleme-title"
      className="scroll-mt-20 border-t border-line px-4 py-20 sm:px-6 md:py-28 dark:border-white/10"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            id="probleme-title"
            title={t('landing.problem.title')}
            description={t('landing.problem.description')}
          />
        </div>

        <ul className="flex flex-col divide-y divide-line dark:divide-white/10">
          {PROBLEMS.map((key) => (
            <li key={key} className="flex flex-col gap-3 py-8 first:pt-0 last:pb-0">
              <h3 className="text-xl font-bold tracking-tight text-ink dark:text-white">
                {t(`landing.problem.${key}.title`)}
              </h3>
              <p className="max-w-prose text-muted dark:text-stone-400">
                {t(`landing.problem.${key}.description`)}
              </p>
              <p className="flex w-fit items-center gap-2 font-mono text-sm text-red-700 dark:text-red-400">
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-red-600" />
                {t(`landing.problem.${key}.symptom`)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
