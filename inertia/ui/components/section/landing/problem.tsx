import SectionHeading from '~/ui/components/section/landing/section_heading'

const PROBLEMS = [
  {
    title: 'Tes dépendances vieillissent sans prévenir',
    description:
      'Les versions majeures s’enchaînent pendant que tu travailles sur autre chose. Le jour où tu dois mettre à jour, le retard est devenu un chantier.',
    symptom: 'react-router-dom 5.3.4, deux versions majeures de retard',
  },
  {
    title: 'Les failles sont découvertes après coup',
    description:
      'Une CVE est publiée sur un package que tu utilises. Sans outil de veille, tu l’apprends des semaines plus tard, parfois par un utilisateur.',
    symptom: 'axios 0.21.1, CVE-2021-3749 de sévérité élevée',
  },
  {
    title: 'Les changelogs sont trop longs à lire',
    description:
      'Savoir si une mise à jour casse quelque chose demande de parcourir des dizaines de releases, une par une.',
    symptom: 'next 13 vers 15, plus de 300 releases à parcourir',
  },
]

export default function Problem() {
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
            title="Maintenir ses dépendances, c’est un travail à part entière"
            description="Un projet JavaScript moyen embarque des dizaines de packages. Les suivre à la main ne tient pas sur la durée."
          />
        </div>

        <ul className="flex flex-col divide-y divide-line dark:divide-white/10">
          {PROBLEMS.map(({ title, description, symptom }) => (
            <li key={title} className="flex flex-col gap-3 py-8 first:pt-0 last:pb-0">
              <h3 className="text-xl font-bold tracking-tight text-ink dark:text-white">{title}</h3>
              <p className="max-w-prose text-muted dark:text-stone-400">{description}</p>
              <p className="flex w-fit items-center gap-2 font-mono text-sm text-red-700 dark:text-red-400">
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-red-600" />
                {symptom}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
