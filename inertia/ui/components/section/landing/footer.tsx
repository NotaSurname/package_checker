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
  'text-sm text-neutral-600 transition-colors hover:text-neutral-900 dark:text-stone-200/60 dark:hover:text-white'

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 px-4 py-10 sm:px-6 dark:border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-xs text-sm text-neutral-500 dark:text-stone-200/50">
            La veille de tes dépendances npm : obsolètes, vulnérables ou abandonnées.
          </p>
        </div>

        <nav
          aria-label="Liens du pied de page"
          className="flex flex-col gap-3 sm:flex-row sm:gap-6"
        >
          {LINKS.map(({ route, label }) => (
            <Link key={route} route={route} className={LINK_STYLES}>
              {label}
            </Link>
          ))}
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={LINK_STYLES}>
            GitHub
          </a>
        </nav>
      </div>

      <p className="mx-auto mt-8 max-w-6xl text-xs text-neutral-400 dark:text-stone-200/40">
        © {new Date().getFullYear()} package_checker
      </p>
    </footer>
  )
}
