import { usePage } from '@inertiajs/react'
import Button from '~/ui/components/button'
import ScoreRing from '~/ui/components/score_ring'
import StatusBadge, { type DependencyStatus } from '~/ui/components/status_badge'

type ManifestLine = {
  code: string
  diagnostic?: { status: DependencyStatus; detail: string }
}

/**
 * Exemple illustratif : un package.json annoté comme le ferait un linter,
 * avec le diagnostic de chaque dépendance dans la marge.
 */
const MANIFEST: ManifestLine[] = [
  { code: '{' },
  { code: '  "name": "mon-api",' },
  { code: '  "dependencies": {' },
  {
    code: '    "axios": "^0.21.1",',
    diagnostic: { status: 'vulnerable', detail: 'CVE-2021-3749, corrigée en 0.21.2' },
  },
  {
    code: '    "request": "^2.88.2",',
    diagnostic: { status: 'deprecated', detail: 'Plus maintenu depuis 2020' },
  },
  {
    code: '    "react-router-dom": "^5.3.4",',
    diagnostic: { status: 'major', detail: '5.3.4 vers 7.1.1' },
  },
  {
    code: '    "express": "^4.21.1",',
    diagnostic: { status: 'minor', detail: '4.21.2 disponible' },
  },
  { code: '    "zod": "^3.24.1"', diagnostic: { status: 'ok', detail: 'Dernière version' } },
  { code: '  }' },
  { code: '}' },
]

const DIAGNOSTIC_DELAY_MS = 140

export default function Hero() {
  const { props } = usePage()

  return (
    <section aria-labelledby="hero-title" className="px-4 pb-20 pt-12 sm:px-6 sm:pt-20 md:pb-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 lg:gap-14">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-12">
          <h1
            id="hero-title"
            className="text-5xl font-extrabold leading-[0.95] tracking-tight text-balance text-ink sm:text-6xl lg:text-7xl dark:text-white"
          >
            Tes dépendances sont-elles à jour et sûres ?
          </h1>

          <div className="flex flex-col gap-6">
            <p className="max-w-md text-lg text-pretty text-muted dark:text-stone-400">
              Importe le{' '}
              <code className="font-mono text-base text-ink dark:text-stone-200">package.json</code>{' '}
              de ton projet : tu vois en quelques secondes ce qui est vulnérable, obsolète ou
              abandonné. Ensuite, on te prévient quand ça change.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button route={props.user ? 'projects.create' : 'analyze'} size="lg">
                Analyser mon package.json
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
            <p className="text-sm text-muted dark:text-stone-400">
              Sans compte pour essayer. Seul le package.json est lu, jamais ton code.
            </p>
          </div>
        </div>

        <figure className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_60px_-30px_rgb(21_27_40/0.35)] dark:border-white/10 dark:bg-neutral-900 dark:shadow-black/60">
          <figcaption className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 text-sm dark:border-white/10">
            <span className="font-mono text-ink dark:text-stone-200">mon-api/package.json</span>
            <span className="text-muted dark:text-stone-400">Exemple d’analyse</span>
          </figcaption>

          <ol className="py-3 font-mono text-[13px] leading-6 sm:text-sm">
            {MANIFEST.map(({ code, diagnostic }, line) => {
              const order = MANIFEST.slice(0, line).filter((entry) => entry.diagnostic).length
              const delay = 300 + order * DIAGNOSTIC_DELAY_MS

              return (
                <li
                  key={line}
                  className={`grid grid-cols-[2.5rem_1fr] md:grid-cols-[2.5rem_minmax(0,22rem)_1fr] ${
                    diagnostic ? 'hover:bg-paper dark:hover:bg-white/3' : ''
                  }`}
                >
                  <span
                    aria-hidden
                    className="select-none pr-3 text-right text-muted/60 dark:text-stone-600"
                  >
                    {line + 1}
                  </span>
                  <span className="overflow-hidden whitespace-pre text-ink dark:text-stone-200">
                    {code}
                  </span>
                  {diagnostic && (
                    <span
                      style={{ animationDelay: `${delay}ms` }}
                      className="col-start-2 flex animate-diagnostic flex-wrap items-center gap-x-3 gap-y-1 pb-2 pl-4 font-sans md:col-start-3 md:pb-0 md:pl-0"
                    >
                      <StatusBadge status={diagnostic.status} />
                      <span className="text-sm text-muted dark:text-stone-400">
                        {diagnostic.detail}
                      </span>
                    </span>
                  )}
                </li>
              )
            })}
          </ol>

          <div className="flex items-center gap-4 border-t border-line bg-paper/60 px-4 py-3 dark:border-white/10 dark:bg-white/3">
            <ScoreRing score={63} size="sm" />
            <p className="text-sm text-muted dark:text-stone-400">
              <span className="font-semibold text-ink dark:text-white">Score de santé 63/100.</span>{' '}
              Commence par axios : une faille connue touche ta version.
            </p>
          </div>
        </figure>
      </div>
    </section>
  )
}
