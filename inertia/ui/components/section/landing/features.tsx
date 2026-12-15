import type { ReactNode } from 'react'
import { Activity, ArrowUpCircle, Newspaper, ShieldAlert, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import SectionHeading from '~/ui/components/section/landing/section_heading'
import StatusBadge from '~/ui/components/status_badge'

type Feature = {
  icon: LucideIcon
  title: string
  description: string
  detail: ReactNode
  className: string
}

/**
 * Barème réel du score (MVP §5.3), affiché tel quel pour que le score soit explicable.
 */
const PENALTIES = [
  { label: 'Faille critique ou élevée', points: -20 },
  { label: 'Faille modérée ou faible', points: -8 },
  { label: 'Package déprécié', points: -10 },
  { label: 'Version majeure en retard', points: -6 },
  { label: 'Aucune publication depuis un an', points: -5 },
  { label: 'Version mineure en retard', points: -1 },
]

const FEATURES: Feature[] = [
  {
    icon: Activity,
    title: 'Un score de santé que tu peux expliquer',
    description:
      'Chaque projet part de 100. Chaque problème retire des points, les devDependencies comptent pour moitié.',
    detail: (
      <table className="w-full text-sm">
        <caption className="sr-only">Barème du score de santé</caption>
        <tbody className="divide-y divide-line dark:divide-white/10">
          {PENALTIES.map(({ label, points }) => (
            <tr key={label}>
              <th
                scope="row"
                className="py-2 pr-4 text-left font-normal text-muted dark:text-stone-400"
              >
                {label}
              </th>
              <td className="py-2 text-right font-mono tabular-nums text-ink dark:text-stone-200">
                {points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    ),
    className: 'md:row-span-2',
  },
  {
    icon: ShieldAlert,
    title: 'Les failles qui touchent ta version',
    description:
      'Seules les CVE qui concernent la version installée sont remontées, avec leur sévérité et la version corrigée.',
    detail: (
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <StatusBadge status="vulnerable" />
        <span className="font-mono text-ink dark:text-stone-200">CVE-2021-3749</span>
        <span className="text-muted dark:text-stone-400">corrigée en 0.21.2</span>
      </p>
    ),
    className: '',
  },
  {
    icon: ArrowUpCircle,
    title: 'Les versions majeures en retard',
    description: 'Tu vois l’écart entre ta version et la dernière publiée.',
    detail: (
      <p className="font-mono text-sm text-muted dark:text-stone-400">
        5.3.4 <span aria-label="vers">→</span>{' '}
        <span className="text-violet-700 dark:text-violet-300">7.1.1</span>
      </p>
    ),
    className: '',
  },
  {
    icon: Sparkles,
    title: 'Des changelogs résumés',
    description:
      'L’IA résume les releases : changements cassants, action recommandée et effort estimé. Les données, elles, viennent toujours de npm, OSV et GitHub.',
    detail: (
      <p className="rounded-lg bg-paper px-3 py-2 text-sm text-muted dark:bg-white/5 dark:text-stone-400">
        Mettre à jour vers <span className="font-mono text-ink dark:text-stone-200">1.7.9</span>,
        effort faible.
      </p>
    ),
    className: 'md:col-span-2',
  },
  {
    icon: Newspaper,
    title: 'Un fil « Ce qui a changé »',
    description:
      'Les nouvelles failles, versions majeures et dépréciations de tous tes projets, du plus récent au plus ancien.',
    detail: null,
    className: 'md:col-span-3',
  },
]

export default function Features() {
  return (
    <section
      id="fonctionnalites"
      aria-labelledby="fonctionnalites-title"
      className="scroll-mt-20 border-t border-line px-4 py-20 sm:px-6 md:py-28 dark:border-white/10"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <SectionHeading
          id="fonctionnalites-title"
          title="Ce que tu sais après une analyse"
          description="Les données viennent du registre npm, d’OSV.dev et de GitHub. L’IA ne sert qu’à résumer, jamais à décider."
        />

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3 dark:border-white/10 dark:bg-white/10">
          {FEATURES.map(({ icon: Icon, title, description, detail, className }) => (
            <article
              key={title}
              className={`flex flex-col gap-4 bg-paper p-6 sm:p-8 dark:bg-neutral-950 ${className}`}
            >
              <Icon aria-hidden className="size-5 text-ink dark:text-stone-200" />
              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-bold tracking-tight text-ink dark:text-white">
                  {title}
                </h3>
                <p className="text-muted dark:text-stone-400">{description}</p>
              </div>
              {detail && <div className="mt-auto pt-2">{detail}</div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
