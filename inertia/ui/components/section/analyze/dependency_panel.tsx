import { ExternalLink } from 'lucide-react'
import type { AnalyzedDependencyData } from '~/types'
import Modal from '~/ui/components/modal'
import StatusBadge from '~/ui/components/status_badge'
import VulnerabilityItems from '~/ui/components/section/analyze/vulnerability_items'
import ReleaseList from '~/ui/components/section/analyze/release_list'

type Props = {
  dependency: AnalyzedDependencyData | null
  projectUuid?: string
  onClose: () => void
}

const DATE_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })
const RELATIVE_FORMAT = new Intl.RelativeTimeFormat('fr-FR', { numeric: 'auto' })
const DAY_MS = 24 * 60 * 60 * 1000

const LINK_STYLES =
  'inline-flex items-center gap-1.5 rounded text-sm font-medium text-ink underline underline-offset-4 hover:opacity-80 dark:text-white'

function formatPublishedAt(iso: string) {
  const date = new Date(iso)
  const days = Math.round((date.getTime() - Date.now()) / DAY_MS)
  const relative =
    Math.abs(days) < 60
      ? RELATIVE_FORMAT.format(days, 'day')
      : Math.abs(days) < 730
        ? RELATIVE_FORMAT.format(Math.round(days / 30), 'month')
        : RELATIVE_FORMAT.format(Math.round(days / 365), 'year')
  return `${DATE_FORMAT.format(date)} (${relative})`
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
  const repositoryUrl = toRepositoryUrl(dependency?.repositoryUrl ?? null)

  return (
    <Modal isOpen={!!dependency} onClose={onClose} title={dependency?.name ?? ''} position="side">
      {dependency && (
        <div className="flex flex-col gap-8">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="text-muted dark:text-stone-400">Statut</dt>
            <dd>
              <StatusBadge status={dependency.status} />
            </dd>
            <dt className="text-muted dark:text-stone-400">Version installée</dt>
            <dd className="font-mono">
              {dependency.installedVersion ?? '–'}{' '}
              <span className="text-muted dark:text-stone-400">({dependency.versionRange})</span>
            </dd>
            <dt className="text-muted dark:text-stone-400">Dernière version</dt>
            <dd className="font-mono">{dependency.latestVersion ?? '–'}</dd>
            <dt className="text-muted dark:text-stone-400">Dernière publication</dt>
            <dd>
              {dependency.lastPublishedAt ? formatPublishedAt(dependency.lastPublishedAt) : '–'}
            </dd>
            <dt className="text-muted dark:text-stone-400">Type</dt>
            <dd className="font-mono">{dependency.isDev ? 'devDependencies' : 'dependencies'}</dd>
          </dl>

          <section aria-labelledby="panel-releases" className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h3 id="panel-releases" className="font-bold tracking-tight">
                Releases depuis ta version
              </h3>
              <p className="text-sm text-muted dark:text-stone-400">
                « Résumer avec l’IA » résume une release : changements cassants, action recommandée
                et effort.
              </p>
            </div>
            {projectUuid && dependency.packageUuid ? (
              <ReleaseList
                key={dependency.packageUuid}
                projectUuid={projectUuid}
                packageUuid={dependency.packageUuid}
              />
            ) : (
              <p className="text-sm text-muted dark:text-stone-400">
                Enregistre ce package.json comme projet pour voir les releases et leur résumé IA.
              </p>
            )}
          </section>

          {dependency.deprecatedMessage && (
            <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
              {dependency.deprecatedMessage}
            </p>
          )}

          {dependency.status === 'unsupported' && (
            <p className="text-sm text-muted dark:text-stone-400">
              Cette dépendance ne pointe pas vers une version du registre npm (source git, fichier
              local, URL ou alias). Elle ne peut pas être analysée et ne compte pas dans le score.
            </p>
          )}

          {dependency.status === 'error' && (
            <p className="text-sm text-muted dark:text-stone-400">
              Les données de ce package n’ont pas pu être récupérées. Relance l’analyse dans
              quelques minutes.
            </p>
          )}

          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a
              href={`https://www.npmjs.com/package/${dependency.name}`}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_STYLES}
            >
              Page npm
              <ExternalLink aria-hidden className="size-3.5" />
              <span className="sr-only">(nouvel onglet)</span>
            </a>
            {repositoryUrl && (
              <a
                href={repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={LINK_STYLES}
              >
                Dépôt du code
                <ExternalLink aria-hidden className="size-3.5" />
                <span className="sr-only">(nouvel onglet)</span>
              </a>
            )}
          </div>

          <section aria-labelledby="panel-vulnerabilities" className="flex flex-col gap-4">
            <h3 id="panel-vulnerabilities" className="font-bold tracking-tight">
              Failles connues
            </h3>
            {dependency.vulnerabilities.length > 0 ? (
              <VulnerabilityItems vulnerabilities={dependency.vulnerabilities} />
            ) : (
              <p className="text-sm text-muted dark:text-stone-400">
                {dependency.installedVersion
                  ? `Aucune faille connue pour la version ${dependency.installedVersion}.`
                  : 'Pas de vérification possible sans version installée.'}
              </p>
            )}
          </section>
        </div>
      )}
    </Modal>
  )
}
