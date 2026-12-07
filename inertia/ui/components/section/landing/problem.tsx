import SectionTitle from '~/ui/components/section/landing/section_title'

const PROBLEMS = [
  {
    title: 'Des dépendances qui vieillissent en silence',
    description:
      'Les versions majeures s’enchaînent et tes projets prennent du retard sans que tu ne le voies.',
    symptom: 'react-router-dom@5.3.4 · 2 majeures de retard',
  },
  {
    title: 'Des CVE découvertes trop tard',
    description:
      'Une faille est publiée sur un package que tu utilises, et tu l’apprends des semaines après.',
    symptom: 'axios@0.21.1 · CVE-2021-3749 (high)',
  },
  {
    title: 'Des changelogs trop longs à lire',
    description:
      'Savoir si une mise à jour casse quelque chose demande de fouiller des dizaines de releases.',
    symptom: 'next 13 → 15 · des dizaines de releases',
  },
]

export default function Problem() {
  return (
    <section id="probleme" className="scroll-mt-20 px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <SectionTitle
          eyebrow="le problème"
          title="Maintenir ses dépendances, c’est un travail à plein temps"
        />

        <ol className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {PROBLEMS.map(({ title, description, symptom }, index) => (
            <li
              key={title}
              className="flex flex-col gap-3 border-t border-neutral-200 pt-6 dark:border-white/10"
            >
              <span className="font-mono text-sm text-neutral-400 dark:text-stone-200/40">
                0{index + 1}
              </span>
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">{title}</h3>
              <p className="text-sm text-neutral-600 dark:text-stone-200/60">{description}</p>
              <code className="mt-auto w-fit rounded-lg border border-red-500/20 bg-red-500/5 px-2.5 py-1 font-mono text-xs text-red-600 dark:text-red-400">
                {symptom}
              </code>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
