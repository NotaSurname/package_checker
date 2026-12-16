import { Newspaper, Plus, RefreshCw } from 'lucide-react'
import SectionHeading from '~/ui/components/section/landing/section_heading'
import ScoreRing from '~/ui/components/score_ring'
import StatusBadge, { type DependencyStatus } from '~/ui/components/status_badge'
import StatusDistribution from '~/ui/components/status_distribution'
import useTranslation from '~/hooks/use_translation'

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

export default function Preview() {
  const { t } = useTranslation()

  return (
    <section
      id="apercu"
      aria-labelledby="apercu-title"
      className="scroll-mt-20 border-t border-line bg-white px-4 py-20 sm:px-6 md:py-28 dark:border-white/10 dark:bg-white/2"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <SectionHeading
          id="apercu-title"
          title={t('landing.preview.title')}
          description={t('landing.preview.description')}
        />

        <div
          role="img"
          aria-label={t('landing.preview.label')}
          className="flex overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_24px_60px_-30px_rgb(21_27_40/0.35)] dark:border-white/10 dark:bg-neutral-900 dark:shadow-black/50"
        >
          <div
            aria-hidden
            className="hidden w-56 shrink-0 flex-col gap-1 border-r border-line p-3 md:flex dark:border-white/10"
          >
            <span className="mb-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-white dark:bg-stone-100 dark:text-neutral-950">
              <Plus className="size-4" />
              {t('landing.preview.new_project')}
            </span>
            <span className="flex items-center justify-between rounded-lg px-3 py-1.5 text-sm text-muted dark:text-stone-400">
              <span className="inline-flex items-center gap-2">
                <Newspaper className="size-4" />
                {t('landing.preview.feed')}
              </span>
              <span className="rounded-full bg-ink px-1.5 text-xs font-semibold text-white dark:bg-stone-100 dark:text-neutral-950">
                3
              </span>
            </span>
            <span className="mt-4 px-3 pb-1 text-xs font-semibold text-muted dark:text-stone-400">
              {t('landing.preview.projects')}
            </span>
            {PROJECTS.map(({ name, score, active }) => (
              <span
                key={name}
                className={`flex items-center justify-between rounded-lg px-3 py-1.5 font-mono text-sm ${active ? 'bg-white text-ink shadow-sm dark:bg-white/10 dark:text-white' : 'text-muted dark:text-stone-400'}`}
              >
                {name}
                <span className="text-xs tabular-nums">{score}</span>
              </span>
            ))}
          </div>

          <div
            aria-hidden
            className="flex min-w-0 flex-1 flex-col gap-6 bg-white p-4 sm:p-6 dark:bg-transparent"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <ScoreRing score={63} />
                <div>
                  <p className="font-mono text-lg font-medium text-ink dark:text-white">mon-api</p>
                  <p className="text-sm text-muted dark:text-stone-400">
                    {t('landing.preview.last_analysis')}
                  </p>
                </div>
              </div>
              <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink dark:border-white/15 dark:text-stone-200">
                <RefreshCw className="size-4" />
                {t('landing.preview.rerun')}
              </span>
            </div>

            <StatusDistribution
              counts={{ vulnerable: 1, deprecated: 1, major: 1, minor: 4, ok: 35 }}
            />

            <div className="overflow-x-auto">
              <table className="w-full min-w-md text-left text-sm">
                <thead className="text-xs text-muted dark:text-stone-400">
                  <tr className="border-b border-line dark:border-white/10">
                    <th className="py-2 pr-4 font-semibold">{t('results.package')}</th>
                    <th className="py-2 pr-4 font-semibold">{t('results.installed')}</th>
                    <th className="py-2 pr-4 font-semibold">{t('results.latest')}</th>
                    <th className="py-2 font-semibold">{t('results.status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {DEPENDENCIES.map(({ name, installed, latest, status }) => (
                    <tr
                      key={name}
                      className="border-b border-line/70 last:border-0 dark:border-white/5"
                    >
                      <td className="py-3 pr-4 font-mono text-ink dark:text-white">{name}</td>
                      <td className="py-3 pr-4 font-mono text-muted dark:text-stone-400">
                        {installed}
                      </td>
                      <td className="py-3 pr-4 font-mono text-muted dark:text-stone-400">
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
