import { type ReactNode } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { ArrowLeft } from 'lucide-react'
import Logo from '~/ui/components/logo'
import StatusBadge, { type DependencyStatus } from '~/ui/components/status_badge'

const ALERTS: { status: DependencyStatus; text: string }[] = [
  { status: 'vulnerable', text: 'Nouvelle faille sur axios dans mon-api' },
  { status: 'major', text: 'vite 7.0.0 publiée, tu es en 5.4.2' },
  { status: 'deprecated', text: 'request est déprécié' },
]

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-full grid-cols-1 lg:grid-cols-[1fr_1.1fr]">
      <aside className="hidden flex-col justify-between bg-ink p-10 text-white lg:flex dark:bg-white/3 dark:text-stone-200">
        <Link
          route="home"
          aria-label="package_checker, accueil"
          className="inline-flex w-fit items-center gap-2 rounded-md focus-visible:outline-white"
        >
          <span
            aria-hidden
            className="flex size-8 items-center justify-center rounded-lg bg-white font-mono text-lg font-medium text-ink"
          >
            ^
          </span>
          <span className="font-bold tracking-tight">package_checker</span>
        </Link>

        <div className="flex max-w-md flex-col gap-8">
          <p className="text-3xl font-extrabold leading-tight tracking-tight text-balance">
            Tes projets vérifiés chaque jour. Tu es prévenu quand quelque chose change.
          </p>
          <ul aria-label="Exemples d’alertes" className="flex flex-col gap-3">
            {ALERTS.map(({ status, text }) => (
              <li
                key={text}
                className="flex flex-wrap items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm text-ink dark:bg-white/5 dark:text-stone-200"
              >
                <StatusBadge status={status} />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-white/60 dark:text-stone-400">
          Données issues du registre npm, d’OSV.dev et de GitHub.
        </p>
      </aside>

      <div className="flex flex-col">
        <header className="flex items-center justify-between px-4 py-4 sm:px-6">
          <span className="lg:invisible">
            <Logo />
          </span>
          <Link
            route="home"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-muted transition-colors hover:text-ink dark:text-stone-400 dark:hover:text-white"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Retour à l’accueil
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-6 sm:px-6">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  )
}
