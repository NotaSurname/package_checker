import { Newspaper, Plus, RefreshCw } from 'lucide-react'
import SectionTitle from '~/ui/components/section/landing/section_title'
import ScoreRing from '~/ui/components/score_ring'
import StatusBadge, { type DependencyStatus } from '~/ui/components/status_badge'

type PreviewDependency = {
  name: string
  installed: string
  latest: string
  status: DependencyStatus
}

/**
 * Maquette statique du dashboard : les données sont fictives.
 */
const DEPENDENCIES: PreviewDependency[] = [
  { name: 'axios', installed: '0.21.1', latest: '1.7.9', status: 'vulnerable' },
  { name: 'request', installed: '2.88.2', latest: '2.88.2', status: 'deprecated' },
  { name: 'react-router-dom', installed: '5.3.4', latest: '7.1.1', status: 'major' },
  { name: 'moment', installed: '2.29.4', latest: '2.30.1', status: 'minor' },
  { name: 'zod', installed: '3.24.1', latest: '3.24.1', status: 'ok' },
]

const PROJECTS = [
  { name: 'mon-api', score: 63, active: true },
  { name: 'portfolio', score: 92, active: false },
  { name: 'shop-front', score: 41, active: false },
]

const COUNTERS = [
  { label: 'Vulnérables', value: 1, className: 'text-red-500' },
  { label: 'Dépréciées', value: 1, className: 'text-orange-500' },
  { label: 'Majeures', value: 1, className: 'text-violet-500' },
  { label: 'À jour', value: 38, className: 'text-emerald-500' },
]

export default function Preview() {
  return (
    <section
      id="apercu"
      className="scroll-mt-20 border-y border-neutral-200 bg-neutral-50 px-4 py-20 sm:px-6 md:py-28 dark:border-white/10 dark:bg-white/2"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <SectionTitle
          eyebrow="aperçu"
          title="Un tableau de bord clair, trié par urgence"
          description="Les problèmes les plus graves en premier, pour savoir quoi corriger d’abord."
        />

        <div
          aria-label="Maquette du tableau de bord"
          className="flex overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl shadow-neutral-300/40 dark:border-white/10 dark:bg-neutral-900 dark:shadow-black/50"
        >
          <aside className="hidden w-56 shrink-0 flex-col gap-1 border-r border-neutral-200 p-3 md:flex dark:border-white/10">
            <span className="mb-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-neutral-950">
              <Plus className="size-4" />
              Nouveau projet
            </span>
            <span className="flex items-center justify-between rounded-lg px-3 py-1.5 text-sm text-neutral-600 dark:text-stone-200/60">
              <span className="inline-flex items-center gap-2">
                <Newspaper className="size-4" />
                Ce qui a changé
              </span>
              <span className="rounded-full bg-emerald-500 px-1.5 text-xs font-medium text-white">
                3
              </span>
            </span>
            <span className="mt-3 px-3 font-mono text-xs text-neutral-400 dark:text-stone-200/40">
              Projets
            </span>
            {PROJECTS.map(({ name, score, active }) => (
              <span
                key={name}
                className={`flex items-center justify-between rounded-lg px-3 py-1.5 font-mono text-sm ${active ? 'bg-neutral-100 text-neutral-900 dark:bg-white/10 dark:text-white' : 'text-neutral-600 dark:text-stone-200/60'}`}
              >
                {name}
                <span className="text-xs tabular-nums">{score}</span>
              </span>
            ))}
          </aside>

          <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <ScoreRing score={63} />
                <div>
                  <p className="font-mono font-semibold text-neutral-900 dark:text-white">
                    mon-api
                  </p>
                  <p className="text-sm text-neutral-500 dark:text-stone-200/60">
                    Dernier scan il y a 2 heures
                  </p>
                </div>
              </div>
              <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 dark:border-white/15 dark:text-stone-200">
                <RefreshCw className="size-4" />
                Relancer l’analyse
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {COUNTERS.map(({ label, value, className }) => (
                <div
                  key={label}
                  className="rounded-lg border border-neutral-200 p-3 dark:border-white/10"
                >
                  <dt className="text-xs text-neutral-500 dark:text-stone-200/60">{label}</dt>
                  <dd className={`text-2xl font-semibold tabular-nums ${className}`}>{value}</dd>
                </div>
              ))}
            </dl>

            <div className="overflow-x-auto">
              <table className="w-full min-w-md text-left text-sm">
                <thead className="text-xs text-neutral-500 dark:text-stone-200/50">
                  <tr className="border-b border-neutral-200 dark:border-white/10">
                    <th className="py-2 pr-4 font-medium">Package</th>
                    <th className="py-2 pr-4 font-medium">Installée</th>
                    <th className="py-2 pr-4 font-medium">Dernière</th>
                    <th className="py-2 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {DEPENDENCIES.map(({ name, installed, latest, status }) => (
                    <tr
                      key={name}
                      className="border-b border-neutral-100 last:border-0 dark:border-white/5"
                    >
                      <td className="py-3 pr-4 font-mono text-neutral-900 dark:text-white">
                        {name}
                      </td>
                      <td className="py-3 pr-4 font-mono text-neutral-600 dark:text-stone-200/60">
                        {installed}
                      </td>
                      <td className="py-3 pr-4 font-mono text-neutral-600 dark:text-stone-200/60">
                        {latest}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
