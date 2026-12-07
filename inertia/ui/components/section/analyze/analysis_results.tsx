import type { AnalysisData, DependencyStatus } from '~/types'
import ScoreRing from '~/ui/components/score_ring'
import StatusBadge from '~/ui/components/status_badge'
import VulnerabilityList from '~/ui/components/section/analyze/vulnerability_list'

type Props = {
  result: AnalysisData
}

const COUNTERS: { status: DependencyStatus; label: string; className: string }[] = [
  { status: 'vulnerable', label: 'Vulnérables', className: 'text-red-500' },
  { status: 'deprecated', label: 'Dépréciées', className: 'text-orange-500' },
  { status: 'major', label: 'Majeures en retard', className: 'text-violet-500' },
  { status: 'abandoned', label: 'Abandonnées', className: 'text-stone-500' },
  { status: 'minor', label: 'Mineures', className: 'text-sky-500' },
  { status: 'ok', label: 'À jour', className: 'text-emerald-500' },
]

export default function AnalysisResults({ result }: Props) {
  const { healthScore, counts, dependencies } = result

  return (
    <section aria-labelledby="results-title" className="flex flex-col gap-6">
      <div className="flex items-center gap-5">
        <ScoreRing score={healthScore} size="lg" />
        <div>
          <h2
            id="results-title"
            className="text-xl font-semibold text-neutral-900 sm:text-2xl dark:text-white"
          >
            Score de santé
          </h2>
          <p className="text-sm text-neutral-500 dark:text-stone-200/60">
            {dependencies.length} dépendance{dependencies.length > 1 ? 's' : ''} analysée
            {dependencies.length > 1 ? 's' : ''}, triées par urgence.
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {COUNTERS.map(({ status, label, className }) => (
          <div
            key={status}
            className="rounded-lg border border-neutral-200 bg-white p-3 dark:border-white/10 dark:bg-white/5"
          >
            <dt className="text-xs text-neutral-500 dark:text-stone-200/60">{label}</dt>
            <dd className={`text-2xl font-semibold tabular-nums ${className}`}>{counts[status]}</dd>
          </div>
        ))}
      </dl>

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white px-4 sm:px-6 dark:border-white/10 dark:bg-white/5">
        <table className="w-full min-w-lg text-left text-sm">
          <thead className="text-xs text-neutral-500 dark:text-stone-200/50">
            <tr className="border-b border-neutral-200 dark:border-white/10">
              <th scope="col" className="py-3 pr-4 font-medium">
                Package
              </th>
              <th scope="col" className="py-3 pr-4 font-medium">
                Installée
              </th>
              <th scope="col" className="py-3 pr-4 font-medium">
                Dernière
              </th>
              <th scope="col" className="py-3 font-medium">
                Statut
              </th>
            </tr>
          </thead>
          <tbody>
            {dependencies.map((dependency) => (
              <tr
                key={`${dependency.name}-${dependency.isDev}`}
                className="border-b border-neutral-100 last:border-0 dark:border-white/5"
              >
                <td className="py-3 pr-4">
                  <span className="font-mono text-neutral-900 dark:text-white">
                    {dependency.name}
                  </span>
                  {dependency.isDev && (
                    <span className="ml-2 rounded bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-500 dark:bg-white/10 dark:text-stone-200/60">
                      dev
                    </span>
                  )}
                </td>
                <td className="py-3 pr-4 font-mono text-neutral-600 dark:text-stone-200/60">
                  {dependency.installedVersion ?? dependency.versionRange}
                </td>
                <td className="py-3 pr-4 font-mono text-neutral-600 dark:text-stone-200/60">
                  {dependency.latestVersion ?? '—'}
                </td>
                <td className="py-3">
                  <StatusBadge status={dependency.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(counts.unsupported > 0 || counts.error > 0) && (
        <ul className="flex flex-col gap-1 text-sm text-neutral-500 dark:text-stone-200/60">
          {counts.unsupported > 0 && (
            <li>
              <strong className="font-medium">Non supportée</strong> : sans lockfile, la version
              installée est estimée à partir de la plage semver. Les sources git, fichiers locaux,
              URL et alias <code className="font-mono">npm:</code> ne peuvent pas être analysés et
              ne comptent pas dans le score.
            </li>
          )}
          {counts.error > 0 && (
            <li>
              <strong className="font-medium">Erreur</strong> : les données de ces packages n’ont
              pas pu être récupérées (package introuvable ou source indisponible). Ils ne comptent
              pas dans le score.
            </li>
          )}
        </ul>
      )}

      <VulnerabilityList dependencies={dependencies} />
    </section>
  )
}
