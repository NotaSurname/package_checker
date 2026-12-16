import { useState, type ReactNode } from 'react'
import { Info, Sparkles } from 'lucide-react'
import type { AnalysisData, AnalyzedDependencyData, DependencyStatus } from '~/types'
import ScoreRing from '~/ui/components/score_ring'
import StatusBadge, { STATUS_CONFIG } from '~/ui/components/status_badge'
import StatusDistribution from '~/ui/components/status_distribution'
import VulnerabilityList from '~/ui/components/section/analyze/vulnerability_list'
import DependencyPanel from '~/ui/components/section/analyze/dependency_panel'
import useTranslation from '~/hooks/use_translation'

type Props = {
  result: AnalysisData
  projectUuid?: string
}

type Scope = 'all' | 'prod' | 'dev'

const SCOPES: { value: Scope; label: string }[] = [
  { value: 'all', label: 'results.scope_all' },
  { value: 'prod', label: 'dependencies' },
  { value: 'dev', label: 'devDependencies' },
]

const STATUS_FILTERS: DependencyStatus[] = [
  'vulnerable',
  'deprecated',
  'major',
  'abandoned',
  'minor',
  'ok',
  'error',
  'unsupported',
]

const CHIP_STYLES =
  'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors'

const strong = (chunks: ReactNode[]) => (
  <strong className="font-semibold text-ink dark:text-stone-200">{chunks}</strong>
)
const code = (chunks: ReactNode[]) => <code className="font-mono">{chunks}</code>

function getVerdictKey(score: number) {
  if (score >= 80) return 'results.verdict_good'
  if (score >= 50) return 'results.verdict_medium'
  return 'results.verdict_bad'
}

export default function AnalysisResults({ result, projectUuid }: Props) {
  const { t, rich } = useTranslation()
  const { healthScore, counts, dependencies } = result
  const [scope, setScope] = useState<Scope>('all')
  const [status, setStatus] = useState<DependencyStatus | null>(null)
  const [selected, setSelected] = useState<AnalyzedDependencyData | null>(null)

  const visible = dependencies.filter(
    (dependency) =>
      (scope === 'all' || dependency.isDev === (scope === 'dev')) &&
      (!status || dependency.status === status)
  )

  return (
    <section aria-labelledby="results-title" className="flex flex-col gap-8">
      <div className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-white/3">
        <div className="flex items-center gap-5">
          <ScoreRing score={healthScore} size="lg" />
          <div className="flex flex-col gap-1">
            <h2
              id="results-title"
              className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl dark:text-white"
            >
              {t('results.score_title', { score: healthScore })}
            </h2>
            <p className="text-muted dark:text-stone-400">
              {t(getVerdictKey(healthScore))}{' '}
              {t('results.analyzed', { count: dependencies.length })}
            </p>
          </div>
        </div>

        <StatusDistribution counts={counts} />
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-1">
            <h3 className="text-xl font-bold tracking-tight text-ink dark:text-white">
              {t('results.list_title')}
            </h3>
            <p className="text-sm text-muted dark:text-stone-400">
              {projectUuid ? t('results.hint_project') : t('results.hint')}
            </p>
          </div>

          <div
            role="group"
            aria-label={t('results.scope_label')}
            className="inline-flex w-fit rounded-lg border border-line bg-paper p-0.5 dark:border-white/10 dark:bg-white/5"
          >
            {SCOPES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={scope === value}
                onClick={() => setScope(value)}
                className={`min-h-9 cursor-pointer rounded-md px-3 text-sm transition-colors ${value === 'all' ? 'font-medium' : 'font-mono'} ${
                  scope === value
                    ? 'bg-white text-ink shadow-sm dark:bg-white/15 dark:text-white'
                    : 'text-muted hover:text-ink dark:text-stone-400 dark:hover:text-white'
                }`}
              >
                {value === 'all' ? t(label) : label}
              </button>
            ))}
          </div>
        </div>

        <div role="group" aria-label={t('results.status_label')} className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={status === null}
            onClick={() => setStatus(null)}
            className={`${CHIP_STYLES} ${status === null ? 'border-ink bg-ink text-white dark:border-stone-100 dark:bg-stone-100 dark:text-neutral-950' : 'border-line text-muted hover:border-ink/30 hover:text-ink dark:border-white/10 dark:text-stone-400 dark:hover:text-white'}`}
          >
            {t('results.all_statuses')}
          </button>
          {STATUS_FILTERS.filter((value) => counts[value] > 0).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={status === value}
              onClick={() => setStatus(status === value ? null : value)}
              className={`${CHIP_STYLES} ${status === value ? 'border-ink bg-ink text-white dark:border-stone-100 dark:bg-stone-100 dark:text-neutral-950' : 'border-line text-muted hover:border-ink/30 hover:text-ink dark:border-white/10 dark:text-stone-400 dark:hover:text-white'}`}
            >
              <span aria-hidden className={`size-2 rounded-full ${STATUS_CONFIG[value].swatch}`} />
              {t(`status.${value}`)}
              <span className="tabular-nums">{counts[value]}</span>
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-2xl border border-line bg-white dark:border-white/10 dark:bg-white/3">
          <table className="w-full min-w-xl text-left text-sm">
            <caption className="sr-only">{t('results.caption', { count: visible.length })}</caption>
            <thead className="text-xs text-muted dark:text-stone-400">
              <tr className="border-b border-line dark:border-white/10">
                <th scope="col" className="px-4 py-3 font-semibold sm:px-6">
                  {t('results.package')}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {t('results.installed')}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {t('results.latest')}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold sm:px-6">
                  {t('results.status')}
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-muted dark:text-stone-400">
                    {t('results.no_match')}
                  </td>
                </tr>
              ) : (
                visible.map((dependency) => (
                  <tr
                    key={`${dependency.name}-${dependency.isDev}`}
                    className="border-b border-line/70 last:border-0 hover:bg-paper/70 dark:border-white/5 dark:hover:bg-white/3"
                  >
                    <th scope="row" className="px-4 py-3 text-left font-normal sm:px-6">
                      <button
                        type="button"
                        onClick={() => setSelected(dependency)}
                        aria-haspopup="dialog"
                        className="cursor-pointer rounded text-left font-mono text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink dark:text-white dark:decoration-white/25 dark:hover:decoration-white"
                      >
                        {dependency.name}
                      </button>
                      {dependency.isDev && (
                        <span className="ml-2 rounded border border-line px-1.5 py-0.5 font-mono text-xs text-muted dark:border-white/10 dark:text-stone-400">
                          dev
                        </span>
                      )}
                      {dependency.deprecatedMessage && (
                        <p className="mt-1 max-w-sm text-xs text-muted dark:text-stone-400">
                          {dependency.deprecatedMessage}
                        </p>
                      )}
                    </th>
                    <td className="px-4 py-3 font-mono text-muted dark:text-stone-400">
                      {dependency.installedVersion ?? dependency.versionRange}
                    </td>
                    <td className="px-4 py-3 font-mono text-muted dark:text-stone-400">
                      {dependency.latestVersion ?? '–'}
                    </td>
                    <td className="px-4 py-3 sm:px-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={dependency.status} />
                        {dependency.status === 'unsupported' && (
                          <span className="group relative inline-flex">
                            <button
                              type="button"
                              aria-describedby={`unsupported-${dependency.name}`}
                              aria-label={t('results.unsupported_why')}
                              className="flex size-6 cursor-help items-center justify-center rounded-full text-muted hover:text-ink dark:text-stone-400 dark:hover:text-white"
                            >
                              <Info aria-hidden className="size-4" />
                            </button>
                            <span
                              role="tooltip"
                              id={`unsupported-${dependency.name}`}
                              className="pointer-events-none invisible absolute bottom-full right-0 z-10 mb-2 w-64 rounded-lg bg-ink px-3 py-2 text-xs text-white opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 dark:bg-stone-100 dark:text-neutral-950"
                            >
                              {t('results.unsupported_tooltip')}
                            </span>
                          </span>
                        )}
                        {projectUuid &&
                          dependency.latestVersion &&
                          dependency.installedVersion &&
                          dependency.latestVersion !== dependency.installedVersion && (
                            <button
                              type="button"
                              onClick={() => setSelected(dependency)}
                              aria-haspopup="dialog"
                              className="inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-md border border-line px-2 text-xs font-medium text-ink transition-colors hover:border-ink/30 hover:bg-paper dark:border-white/15 dark:text-stone-200 dark:hover:bg-white/10"
                            >
                              <Sparkles aria-hidden className="size-3.5" />
                              {t('results.ai_summary')}
                              <span className="sr-only">
                                {t('results.ai_summary_sr', { name: dependency.name })}
                              </span>
                            </button>
                          )}
                        {dependency.vulnerabilities.length > 0 && (
                          <a
                            href={`#failles-${dependency.name}`}
                            className="rounded text-xs font-medium text-ink underline underline-offset-4 dark:text-stone-200"
                          >
                            {t('results.vulnerability_count', {
                              count: dependency.vulnerabilities.length,
                            })}
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {(counts.unsupported > 0 || counts.error > 0) && (
          <ul className="flex flex-col gap-2 text-sm text-muted dark:text-stone-400">
            {counts.unsupported > 0 && (
              <li className="flex gap-2">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>{rich('results.unsupported_note', { strong, code })}</span>
              </li>
            )}
            {counts.error > 0 && (
              <li className="flex gap-2">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>{rich('results.error_note', { strong })}</span>
              </li>
            )}
          </ul>
        )}
      </div>

      <VulnerabilityList dependencies={dependencies} />

      <DependencyPanel
        dependency={selected}
        projectUuid={projectUuid}
        onClose={() => setSelected(null)}
      />
    </section>
  )
}
