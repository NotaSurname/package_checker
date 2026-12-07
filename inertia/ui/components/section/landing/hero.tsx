import { usePage } from '@inertiajs/react'
import { ArrowRight, Check } from 'lucide-react'
import Button from '~/ui/components/button'
import ScoreRing from '~/ui/components/score_ring'
import StatusBadge, { type DependencyStatus } from '~/ui/components/status_badge'

type ReportLine = {
  name: string
  installed: string
  latest: string
  status: DependencyStatus
}

/**
 * Rapport fictif, uniquement illustratif.
 */
const REPORT: ReportLine[] = [
  { name: 'axios', installed: '0.21.1', latest: '1.7.9', status: 'vulnerable' },
  { name: 'request', installed: '2.88.2', latest: '2.88.2', status: 'deprecated' },
  { name: 'react-router-dom', installed: '5.3.4', latest: '7.1.1', status: 'major' },
  { name: 'moment', installed: '2.29.4', latest: '2.30.1', status: 'minor' },
  { name: 'zod', installed: '3.24.1', latest: '3.24.1', status: 'ok' },
]

const SOURCES = ['registre npm', 'OSV.dev', 'GitHub Releases']

export default function Hero() {
  const { props } = usePage()

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--color-neutral-200)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-neutral-200)_1px,transparent_1px)] bg-size-[48px_48px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)] dark:bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)]"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 md:pb-28 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-700 dark:text-emerald-400">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Veille de dépendances npm
          </span>

          <h1 className="text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl lg:text-6xl dark:text-white">
            Tes dépendances sont-elles{' '}
            <span className="text-emerald-600 dark:text-emerald-400">à jour et sûres</span> ?
          </h1>

          <p className="max-w-xl text-base text-neutral-600 sm:text-lg dark:text-stone-200/60">
            Importe le{' '}
            <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-sm text-neutral-900 dark:bg-white/10 dark:text-stone-200">
              package.json
            </code>{' '}
            de tes projets : en quelques secondes, tu sais ce qui est obsolète, vulnérable ou
            abandonné. Ensuite, on te prévient quand ça change.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button route="analyze" size="lg">
              Analyser mon package.json
              <ArrowRight />
            </Button>
            {props.user ? (
              <Button route="projects.index" variant="secondary" size="lg">
                Mon dashboard
              </Button>
            ) : (
              <Button route="login" variant="secondary" size="lg">
                Se connecter
              </Button>
            )}
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-neutral-500 dark:text-stone-200/60">
            <li className="inline-flex items-center gap-1.5">
              <Check className="size-4 text-emerald-500" />
              Sans compte pour essayer
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="size-4 text-emerald-500" />
              Aucun accès à ton code
            </li>
          </ul>
        </div>

        <div
          aria-label="Exemple de rapport d’analyse"
          className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl shadow-neutral-300/50 dark:border-white/10 dark:bg-neutral-900 dark:shadow-black/60"
        >
          <div className="flex items-center gap-2 border-b border-neutral-200 px-4 py-3 dark:border-white/10">
            <span className="size-3 rounded-full bg-neutral-200 dark:bg-white/10" />
            <span className="size-3 rounded-full bg-neutral-200 dark:bg-white/10" />
            <span className="size-3 rounded-full bg-neutral-200 dark:bg-white/10" />
            <span className="ml-2 font-mono text-xs text-neutral-500 dark:text-stone-200/50">
              ~/mon-api
            </span>
          </div>

          <div className="flex flex-col gap-4 p-4 font-mono text-xs sm:p-5 sm:text-sm">
            <div className="flex flex-col gap-1">
              <p className="text-neutral-900 dark:text-stone-200">
                <span className="text-emerald-600 dark:text-emerald-400">$</span> package_checker
                analyze package.json
              </p>
              <p className="text-neutral-500 dark:text-stone-200/50">
                ✓ 42 dépendances analysées en 3,2 s
              </p>
            </div>

            <ul className="flex flex-col divide-y divide-neutral-100 dark:divide-white/5">
              {REPORT.map(({ name, installed, latest, status }) => (
                <li key={name} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-neutral-900 dark:text-white">{name}</p>
                    <p className="text-neutral-500 dark:text-stone-200/50">
                      {installed}
                      {installed !== latest && ` → ${latest}`}
                    </p>
                  </div>
                  <StatusBadge status={status} />
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-3 font-sans dark:border-white/10 dark:bg-white/5">
              <ScoreRing score={63} size="sm" />
              <div>
                <p className="text-sm font-medium text-neutral-900 dark:text-white">
                  Score de santé
                </p>
                <p className="text-xs text-neutral-500 dark:text-stone-200/60">
                  3 problèmes à traiter en priorité
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-y border-neutral-200 bg-neutral-50/80 px-4 py-4 sm:px-6 dark:border-white/10 dark:bg-white/2">
        <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 text-sm text-neutral-500 dark:text-stone-200/60">
          <span>Données issues de</span>
          {SOURCES.map((source) => (
            <span key={source} className="font-mono text-neutral-900 dark:text-stone-200">
              {source}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
