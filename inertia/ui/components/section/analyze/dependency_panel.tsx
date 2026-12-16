import { ExternalLink } from 'lucide-react'
import type { AnalyzedDependencyData } from '~/types'
import Modal from '~/ui/components/modal'
import StatusBadge from '~/ui/components/status_badge'
import VulnerabilityItems from '~/ui/components/section/analyze/vulnerability_items'
import ReleaseList from '~/ui/components/section/analyze/release_list'
import useTranslation from '~/hooks/use_translation'

type Props = {
  dependency: AnalyzedDependencyData | null
  projectUuid?: string
  onClose: () => void
}

const DAY_MS = 24 * 60 * 60 * 1000

const LINK_STYLES =
  'inline-flex items-center gap-1.5 rounded text-sm font-medium text-ink underline underline-offset-4 hover:opacity-80 dark:text-white'

function formatPublishedAt(iso: string, locale: string) {
  const relativeFormat = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const date = new Date(iso)
  const days = Math.round((date.getTime() - Date.now()) / DAY_MS)
  const relative =
    Math.abs(days) < 60
      ? relativeFormat.format(days, 'day')
      : Math.abs(days) < 730
        ? relativeFormat.format(Math.round(days / 30), 'month')
        : relativeFormat.format(Math.round(days / 365), 'year')
  return `${new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(date)} (${relative})`
}

/**
 * npm renvoie souvent `git+https://…/repo.git` ou `git://…` : on n'affiche
 * le lien que s'il devient une URL https exploitable.
 */
function toRepositoryUrl(raw: string | null) {
  if (!raw) return null
  const url = raw
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/\.git$/, '')
  return url.startsWith('https://') ? url : null
}

export default function DependencyPanel({ dependency, projectUuid, onClose }: Props) {
  const { t, locale } = useTranslation()
  const repositoryUrl = toRepositoryUrl(dependency?.repositoryUrl ?? null)

  return (
    <Modal isOpen={!!dependency} onClose={onClose} title={dependency?.name ?? ''} position="side">
      {dependency && (
        <div className="flex flex-col gap-8">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="text-muted dark:text-stone-400">{t('results.status')}</dt>
            <dd>
              <StatusBadge status={dependency.status} />
            </dd>
            <dt className="text-muted dark:text-stone-400">{t('panel.installed_version')}</dt>
            <dd className="font-mono">
              {dependency.installedVersion ?? '–'}{' '}
              <span className="text-muted dark:text-stone-400">({dependency.versionRange})</span>
            </dd>
            <dt className="text-muted dark:text-stone-400">{t('panel.latest_version')}</dt>
            <dd className="font-mono">{dependency.latestVersion ?? '–'}</dd>
            <dt className="text-muted dark:text-stone-400">{t('panel.last_published')}</dt>
            <dd>
              {dependency.lastPublishedAt
                ? formatPublishedAt(dependency.lastPublishedAt, locale)
                : '–'}
            </dd>
            <dt className="text-muted dark:text-stone-400">{t('panel.type')}</dt>
            <dd className="font-mono">{dependency.isDev ? 'devDependencies' : 'dependencies'}</dd>
          </dl>

          <section aria-labelledby="panel-releases" className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h3 id="panel-releases" className="font-bold tracking-tight">
                {t('panel.releases_title')}
              </h3>
              <p className="text-sm text-muted dark:text-stone-400">{t('panel.releases_hint')}</p>
            </div>
            {projectUuid && dependency.packageUuid ? (
              <ReleaseList
                key={dependency.packageUuid}
                projectUuid={projectUuid}
                packageUuid={dependency.packageUuid}
              />
            ) : (
              <p className="text-sm text-muted dark:text-stone-400">
                {t('panel.releases_need_project')}
              </p>
            )}
          </section>

          {dependency.deprecatedMessage && (
            <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
              {dependency.deprecatedMessage}
            </p>
          )}

          {dependency.status === 'unsupported' && (
            <p className="text-sm text-muted dark:text-stone-400">{t('panel.unsupported')}</p>
          )}

          {dependency.status === 'error' && (
            <p className="text-sm text-muted dark:text-stone-400">{t('panel.error')}</p>
          )}

          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a
              href={`https://www.npmjs.com/package/${dependency.name}`}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_STYLES}
            >
              {t('panel.npm_page')}
              <ExternalLink aria-hidden className="size-3.5" />
              <span className="sr-only">{t('common.new_tab')}</span>
            </a>
            {repositoryUrl && (
              <a
                href={repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={LINK_STYLES}
              >
                {t('panel.repository')}
                <ExternalLink aria-hidden className="size-3.5" />
                <span className="sr-only">{t('common.new_tab')}</span>
              </a>
            )}
          </div>

          <section aria-labelledby="panel-vulnerabilities" className="flex flex-col gap-4">
            <h3 id="panel-vulnerabilities" className="font-bold tracking-tight">
              {t('results.vulnerabilities_title')}
            </h3>
            {dependency.vulnerabilities.length > 0 ? (
              <VulnerabilityItems vulnerabilities={dependency.vulnerabilities} />
            ) : (
              <p className="text-sm text-muted dark:text-stone-400">
                {dependency.installedVersion
                  ? t('panel.no_vulnerabilities', { version: dependency.installedVersion })
                  : t('panel.no_version')}
              </p>
            )}
          </section>
        </div>
      )}
    </Modal>
  )
}
