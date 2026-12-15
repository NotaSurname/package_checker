import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import type { Effort, ReleaseData } from '~/types'
import Button from '~/ui/components/button'

type Props = {
  projectUuid: string
  packageUuid: string
}

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; available: boolean; releases: ReleaseData[] }

const DATE_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' })

const EFFORT_LABELS: Record<Effort, string> = {
  low: 'Effort faible',
  medium: 'Effort moyen',
  high: 'Effort élevé',
}

const EFFORT_STYLES: Record<Effort, string> = {
  low: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  medium: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  high: 'bg-red-600/10 text-red-700 dark:text-red-400',
}

function getXsrfToken() {
  const cookie = document.cookie.split('; ').find((entry) => entry.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.split('=')[1]) : ''
}

function ReleaseItem({ release, projectUuid }: { release: ReleaseData; projectUuid: string }) {
  const [summary, setSummary] = useState(release.summary)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const summarize = async () => {
    setIsSummarizing(true)
    setError(null)
    try {
      const response = await fetch(`/projects/${projectUuid}/releases/${release.uuid}/summary`, {
        method: 'POST',
        headers: { 'accept': 'application/json', 'x-xsrf-token': getXsrfToken() },
      })
      const body = await response.json()
      if (!response.ok) setError(body.message ?? 'Résumé indisponible pour le moment.')
      else setSummary(body)
    } catch {
      setError('Impossible de joindre le serveur. Vérifie ta connexion.')
    } finally {
      setIsSummarizing(false)
    }
  }

  return (
    <li className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-mono font-medium">{release.version}</span>
        {release.isMajor && (
          <span className="rounded-md bg-violet-500/10 px-2 py-0.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
            Version majeure
          </span>
        )}
        {release.publishedAt && (
          <span className="text-sm text-muted dark:text-stone-400">
            {DATE_FORMAT.format(new Date(release.publishedAt))}
          </span>
        )}
      </div>

      {summary ? (
        <div className="flex flex-col gap-2 rounded-lg bg-paper p-3 text-sm dark:bg-white/5">
          <p>{summary.summary}</p>
          {summary.breakingChanges && (
            <p>
              <strong className="font-semibold">Changements cassants : </strong>
              {summary.breakingChanges}
            </p>
          )}
          <p className="flex flex-wrap items-center gap-2">
            <strong className="font-semibold">{summary.recommendedAction}</strong>
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${EFFORT_STYLES[summary.effort]}`}
            >
              {EFFORT_LABELS[summary.effort]}
            </span>
          </p>
          <p className="text-xs text-muted dark:text-stone-400">
            Résumé généré par IA à partir du changelog, à vérifier avant de migrer.
          </p>
        </div>
      ) : (
        release.changelog && (
          <div className="flex flex-col gap-2">
            <div>
              <Button variant="secondary" size="sm" onClick={summarize} disabled={isSummarizing}>
                <Sparkles />
                {isSummarizing ? 'Résumé en cours…' : 'Résumer avec l’IA'}
              </Button>
            </div>
            {error && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
          </div>
        )
      )}

      {release.changelog ? (
        <details className="group text-sm">
          <summary className="w-fit cursor-pointer rounded font-medium text-muted hover:text-ink dark:text-stone-400 dark:hover:text-white">
            Changelog complet
          </summary>
          {/* rendu en texte brut, jamais en HTML (MVP §8) */}
          <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-line p-3 font-mono text-xs leading-5 dark:border-white/10">
            {release.changelog}
          </pre>
        </details>
      ) : (
        <p className="text-sm text-muted dark:text-stone-400">
          Pas de changelog pour cette release.
        </p>
      )}
    </li>
  )
}

/**
 * Monté avec `key={packageUuid}` : changer de package repart d'un état de chargement neuf.
 */
export default function ReleaseList({ projectUuid, packageUuid }: Props) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/projects/${projectUuid}/packages/${packageUuid}/releases`, {
      headers: { accept: 'application/json' },
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((body) => setState({ status: 'ready', ...body }))
      .catch(() => !controller.signal.aborted && setState({ status: 'error' }))
    return () => controller.abort()
  }, [projectUuid, packageUuid, attempt])

  if (state.status === 'loading') {
    return (
      <div role="status" className="flex animate-pulse flex-col gap-3">
        <span className="sr-only">Chargement des releases…</span>
        <div className="h-5 w-32 rounded bg-line/70 dark:bg-white/10" />
        <div className="h-16 rounded bg-line/70 dark:bg-white/10" />
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-sm text-muted dark:text-stone-400">
          Impossible de charger les releases pour le moment.
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setState({ status: 'loading' })
            setAttempt((value) => value + 1)
          }}
        >
          Réessayer
        </Button>
      </div>
    )
  }

  if (!state.available) {
    return (
      <p className="text-sm text-muted dark:text-stone-400">
        Changelog indisponible pour le moment.
      </p>
    )
  }

  if (state.releases.length === 0) {
    return (
      <p className="text-sm text-muted dark:text-stone-400">
        Aucune release publiée sur GitHub entre ta version et la dernière.
      </p>
    )
  }

  return (
    <ul className="flex flex-col divide-y divide-line dark:divide-white/10">
      {state.releases.map((release) => (
        <ReleaseItem key={release.uuid} release={release} projectUuid={projectUuid} />
      ))}
    </ul>
  )
}
