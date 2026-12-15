import type { ReactNode } from 'react'
import { BellRing } from 'lucide-react'
import SectionHeading from '~/ui/components/section/landing/section_heading'
import StatusDistribution from '~/ui/components/status_distribution'

type Step = {
  title: string
  description: string
  preview: ReactNode
}

const PREVIEW_STYLES =
  'rounded-xl border border-line bg-white p-4 text-sm dark:border-white/10 dark:bg-neutral-900'

const STEPS: Step[] = [
  {
    title: 'Importe ton package.json',
    description: 'Colle son contenu ou dépose le fichier. Rien d’autre n’est lu.',
    preview: (
      <pre
        className={`${PREVIEW_STYLES} font-mono text-xs leading-5 text-muted dark:text-stone-400`}
      >
        {'"dependencies": {\n  "axios": "^0.21.1",\n  "zod": "^3.24.1"\n}'}
      </pre>
    ),
  },
  {
    title: 'Lis le diagnostic',
    description:
      'Chaque dépendance est comparée au registre npm et à la base de failles OSV. Tu obtiens un score et une liste triée par urgence.',
    preview: (
      <div className={PREVIEW_STYLES}>
        <StatusDistribution counts={{ vulnerable: 1, deprecated: 1, major: 3, minor: 6, ok: 31 }} />
      </div>
    ),
  },
  {
    title: 'Sois prévenu des changements',
    description:
      'Avec un compte, on vérifie tes projets chaque jour. Nouvelle faille, nouvelle version majeure ou package déprécié : tout arrive dans ton fil.',
    preview: (
      <div className={`${PREVIEW_STYLES} flex items-start gap-3`}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-600/10 text-red-700 dark:text-red-400">
          <BellRing className="size-4" />
        </span>
        <div className="flex flex-col">
          <span className="font-semibold text-ink dark:text-white">Nouvelle faille sur axios</span>
          <span className="text-muted dark:text-stone-400">mon-api, il y a 2 heures</span>
        </div>
      </div>
    ),
  },
]

export default function HowItWorks() {
  return (
    <section
      id="fonctionnement"
      aria-labelledby="fonctionnement-title"
      className="scroll-mt-20 border-t border-line bg-white px-4 py-20 sm:px-6 md:py-28 dark:border-white/10 dark:bg-white/2"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <SectionHeading id="fonctionnement-title" title="Trois étapes, quelques secondes" />

        <ol className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map(({ title, description, preview }, index) => (
            <li key={title} className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink text-sm font-bold text-ink dark:border-stone-200 dark:text-stone-200">
                  {index + 1}
                </span>
                <span aria-hidden className="h-px flex-1 bg-line dark:bg-white/10" />
              </div>
              <h3 className="text-lg font-bold tracking-tight text-ink dark:text-white">{title}</h3>
              <p className="text-muted dark:text-stone-400">{description}</p>
              <div className="mt-auto pt-2">{preview}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
