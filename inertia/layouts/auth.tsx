import { type ReactNode } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { ArrowLeft } from 'lucide-react'
import Logo from '~/ui/components/logo'
import StatusBadge from '~/ui/components/status_badge'
import LocaleSwitcher from '~/ui/components/locale_switcher'
import useTranslation from '~/hooks/use_translation'

const ALERTS = ['vulnerable', 'major', 'deprecated'] as const

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation()

  return (
    <div className="grid min-h-full grid-cols-1 lg:grid-cols-[1fr_1.1fr]">
      <aside className="hidden flex-col justify-between bg-ink p-10 text-white lg:flex dark:bg-white/3 dark:text-stone-200">
        <Link
          route="home"
          aria-label={t('common.home_label')}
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
            {t('auth_layout.tagline')}
          </p>
          <ul aria-label={t('auth_layout.alerts_label')} className="flex flex-col gap-3">
            {ALERTS.map((status) => (
              <li
                key={status}
                className="flex flex-wrap items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm text-ink dark:bg-white/5 dark:text-stone-200"
              >
                <StatusBadge status={status} />
                {t(`auth_layout.alerts.${status}`)}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-white/60 dark:text-stone-400">{t('common.data_sources')}</p>
      </aside>

      <div className="flex flex-col">
        <header className="flex items-center justify-between px-4 py-4 sm:px-6">
          <span className="lg:invisible">
            <Logo />
          </span>
          <div className="flex items-center gap-1">
            <LocaleSwitcher />
            <Link
              route="home"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-muted transition-colors hover:text-ink dark:text-stone-400 dark:hover:text-white"
            >
              <ArrowLeft aria-hidden className="size-4" />
              {t('common.back_home')}
            </Link>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-6 sm:px-6">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  )
}
