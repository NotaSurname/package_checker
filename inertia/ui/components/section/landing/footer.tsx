import { Link } from '@adonisjs/inertia/react'
import Logo from '~/ui/components/logo'
import useTranslation from '~/hooks/use_translation'

const GITHUB_URL = 'https://github.com/NotaSurname/package_checker'

const LINKS = [
  { route: 'analyze', label: 'common.analyze_package' },
  { route: 'login', label: 'common.login' },
  { route: 'signup', label: 'common.signup' },
] as const

const LINK_STYLES =
  'rounded-md text-sm text-muted transition-colors hover:text-ink dark:text-stone-400 dark:hover:text-white'

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="border-t border-line px-4 py-10 sm:px-6 dark:border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted dark:text-stone-400">
            {t('landing.footer.tagline')}
          </p>
        </div>

        <nav
          aria-label={t('landing.footer.label')}
          className="flex flex-col gap-3 sm:flex-row sm:gap-6"
        >
          {LINKS.map(({ route, label }) => (
            <Link key={route} route={route} className={LINK_STYLES}>
              {t(label)}
            </Link>
          ))}
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={LINK_STYLES}>
            {t('landing.footer.github')}
          </a>
        </nav>
      </div>

      <p className="mx-auto mt-8 max-w-6xl text-xs text-muted dark:text-stone-400">
        {t('landing.footer.copyright', { year: String(new Date().getFullYear()) })}
      </p>
    </footer>
  )
}
