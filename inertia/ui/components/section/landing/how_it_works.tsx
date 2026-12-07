import type { ReactNode } from 'react'
import { BellRing } from 'lucide-react'
import SectionTitle from '~/ui/components/section/landing/section_title'

type Step = {
  title: string
  description: string
  preview: ReactNode
}

const PREVIEW_STYLES =
  'rounded-xl border border-neutral-200 bg-white p-4 font-mono text-xs dark:border-white/10 dark:bg-neutral-950'

const STEPS: Step[] = [
  {
    title: 'Importe',
    description: 'Colle ou dépose le package.json de ton projet. Aucun accès à ton code.',
    preview: (
      <pre className={`${PREVIEW_STYLES} text-neutral-600 dark:text-stone-200/60`}>
        {'"dependencies": {\n  '}
        <span className="text-emerald-600 dark:text-emerald-400">&quot;axios&quot;</span>
        {': "^0.21.1",\n  '}
        <span className="text-emerald-600 dark:text-emerald-400">&quot;zod&quot;</span>
        {': "^3.24.1"\n}'}
      </pre>
    ),
  },
  {
    title: 'Analyse',
    description:
      'Chaque dépendance est comparée au registre npm et à la base de failles OSV. Tu obtiens un score de santé.',
    preview: (
      <div className={`${PREVIEW_STYLES} flex flex-col gap-2`}>
        <div className="flex justify-between text-neutral-600 dark:text-stone-200/60">
          <span>Analyse…</span>
          <span>42 / 42</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-white/10">
          <div className="h-full w-full rounded-full bg-emerald-500" />
        </div>
        <span className="text-neutral-900 dark:text-stone-200">Score : 63 / 100</span>
      </div>
    ),
  },
  {
    title: 'Sois alerté',
    description:
      'Nouvelle CVE, nouvelle version majeure, package déprécié : tout arrive dans ton feed.',
    preview: (
      <div className={`${PREVIEW_STYLES} flex items-start gap-3 font-sans`}>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
          <BellRing className="size-4" />
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-neutral-900 dark:text-white">
            Nouvelle CVE sur axios
          </span>
          <span className="text-neutral-500 dark:text-stone-200/60">mon-api · il y a 2 h</span>
        </div>
      </div>
    ),
  },
]

export default function HowItWorks() {
  return (
    <section
      id="fonctionnement"
      className="scroll-mt-20 border-y border-neutral-200 bg-neutral-50 px-4 py-20 sm:px-6 md:py-28 dark:border-white/10 dark:bg-white/2"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <SectionTitle eyebrow="comment ça marche" title="Trois étapes, quelques secondes" />

        <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map(({ title, description, preview }, index) => (
            <li key={title} className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-900 font-mono text-sm font-semibold text-white dark:bg-white dark:text-neutral-950">
                  {index + 1}
                </span>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">{title}</h3>
                <span
                  aria-hidden
                  className="hidden h-px flex-1 bg-neutral-200 md:block dark:bg-white/10"
                />
              </div>
              <p className="text-sm text-neutral-600 dark:text-stone-200/60">{description}</p>
              <div className="mt-auto">{preview}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
