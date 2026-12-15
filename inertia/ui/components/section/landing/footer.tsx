import { Link } from '@adonisjs/inertia/react'
import Logo from '~/ui/components/logo'

/**
 * TODO: remplacer par l'URL du dépôt quand il sera publié.
 */
const GITHUB_URL = 'https://github.com'

const LINKS = [
  { route: 'analyze', label: 'Analyser un package.json' },
  { route: 'login', label: 'Se connecter' },
  { route: 'signup', label: 'Créer un compte' },
] as const

const LINK_STYLES =
  'rounded-md text-sm text-muted transition-colors hover:text-ink dark:text-stone-400 dark:hover:text-white'

export default function Footer() {
  return (
    <footer className="border-t border-line px-4 py-10 sm:px-6 dark:border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted dark:text-stone-400">
            La veille de tes dépendances npm : vulnérables, obsolètes ou abandonnées.
          </p>
        </div>

        <nav aria-label="Pied de page" className="flex flex-col gap-3 sm:flex-row sm:gap-6">
          {LINKS.map(({ route, label }) => (
            <Link key={route} route={route} className={LINK_STYLES}>
              {label}
            </Link>
          ))}
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={LINK_STYLES}>
            Code source sur GitHub
          </a>
        </nav>
      </div>

      <p className="mx-auto mt-8 max-w-6xl text-xs text-muted dark:text-stone-400">
        © {new Date().getFullYear()} package_checker. Données : registre npm, OSV.dev, GitHub.
      </p>
    </footer>
  )
}
