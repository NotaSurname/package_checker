import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, FolderGit2, LogOut, Menu, Newspaper, Plus, UserRound, X } from 'lucide-react'
import { Link } from '@adonisjs/inertia/react'
import { router, usePage } from '@inertiajs/react'
import Logo from '~/ui/components/logo'
import Button from '~/ui/components/button'
import FlashToasts from '~/ui/components/flash_toasts'
import PreferencesMenu from '~/ui/components/preferences_menu'
import useTranslation from '~/hooks/use_translation'

const NAV_LINK_STYLES =
  'flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors'

const SCORE_DOT = (score: number) =>
  score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-red-600'

/**
 * Layout de la zone connectée : sidebar à gauche, repliée derrière un bouton sur mobile.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  const { props, url } = usePage()
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => router.on('navigate', () => setIsOpen(false)), [])

  useEffect(() => {
    if (!isOpen) return
    const closeOnEscape = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false)
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [isOpen])

  const projects = props.projects ?? []
  const unreadEvents = props.unreadEvents ?? 0
  const linkStyles = (isActive: boolean) =>
    `${NAV_LINK_STYLES} ${
      isActive
        ? 'bg-white text-ink shadow-sm dark:bg-white/10 dark:text-white'
        : 'text-muted hover:bg-ink/5 hover:text-ink dark:text-stone-400 dark:hover:bg-white/5 dark:hover:text-white'
    }`

  const sidebar = (
    <div className="flex min-h-0 flex-1 flex-col gap-6 p-4">
      <Button route="projects.create" size="sm" fullWidth>
        <Plus />
        {t('common.new_project')}
      </Button>

      <nav aria-label={t('app_layout.main_nav')} className="flex min-h-0 flex-col gap-1">
        <Link
          route="projects.index"
          aria-current={url === '/projects' ? 'page' : undefined}
          className={linkStyles(url === '/projects')}
        >
          <FolderGit2 aria-hidden className="size-4" />
          {t('app_layout.projects')}
        </Link>
        <Link
          route="feed"
          aria-current={url.startsWith('/feed') ? 'page' : undefined}
          className={`${linkStyles(url.startsWith('/feed'))} justify-between`}
        >
          <span className="flex items-center gap-2.5">
            <Newspaper aria-hidden className="size-4" />
            {t('app_layout.feed')}
          </span>
          {unreadEvents > 0 && (
            <span className="rounded-full bg-ink px-1.5 text-xs font-semibold tabular-nums text-white dark:bg-stone-100 dark:text-neutral-950">
              {unreadEvents}
              <span className="sr-only"> {t('app_layout.unread', { count: unreadEvents })}</span>
            </span>
          )}
        </Link>

        <p className="mt-5 px-3 pb-1 text-xs font-semibold text-muted dark:text-stone-400">
          {t('app_layout.projects_heading')}
        </p>
        {projects.length === 0 ? (
          <p className="px-3 text-sm text-muted dark:text-stone-400">
            {t('app_layout.no_projects')}
          </p>
        ) : (
          <ul className="flex min-h-0 flex-col gap-0.5 overflow-y-auto">
            {projects.map(({ uuid, name, healthScore }) => {
              const isActive = url.startsWith(`/projects/${uuid}`)
              return (
                <li key={uuid}>
                  <Link
                    route="projects.show"
                    routeParams={{ uuid }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`${linkStyles(isActive)} justify-between`}
                  >
                    <span className="truncate font-mono">{name}</span>
                    {healthScore !== null && (
                      <span className="flex shrink-0 items-center gap-1.5 text-xs tabular-nums">
                        <span
                          aria-hidden
                          className={`size-1.5 rounded-full ${SCORE_DOT(healthScore)}`}
                        />
                        <span className="sr-only">{t('app_layout.score')}</span>
                        {healthScore}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4 dark:border-white/10">
        <Link route="home" className={linkStyles(false)}>
          <ArrowLeft aria-hidden className="size-4 shrink-0" />
          {t('common.back_home')}
        </Link>
        <Link
          route="account.show"
          aria-current={url === '/account' ? 'page' : undefined}
          className={linkStyles(url === '/account')}
        >
          <UserRound aria-hidden className="size-4 shrink-0" />
          <span className="min-w-0 truncate" title={props.user?.email}>
            {props.user?.email ?? t('app_layout.account')}
          </span>
        </Link>
        <PreferencesMenu />
        <button
          type="button"
          onClick={() => router.post('/logout')}
          className={`${NAV_LINK_STYLES} cursor-pointer text-muted hover:bg-ink/5 hover:text-ink dark:text-stone-400 dark:hover:bg-white/5 dark:hover:text-white`}
        >
          <LogOut aria-hidden className="size-4" />
          {t('app_layout.logout')}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-full">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-paper lg:flex dark:border-white/10 dark:bg-neutral-950">
        <div className="px-6 pt-5">
          <Logo route="projects.index" />
        </div>
        {sidebar}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-white/2">
        <header className="flex items-center justify-between border-b border-line px-4 py-3 lg:hidden dark:border-white/10">
          <Logo route="projects.index" />
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label={t('common.open_menu')}
            aria-expanded={isOpen}
            aria-controls="mobile-sidebar"
            className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-ink/5 dark:text-stone-200 dark:hover:bg-white/10"
          >
            <Menu className="size-5" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
          {children}
        </main>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={t('common.close_menu')}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 cursor-pointer bg-ink/40 dark:bg-black/60"
          />
          <aside
            id="mobile-sidebar"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-paper shadow-xl dark:bg-neutral-950"
          >
            <div className="flex items-center justify-between px-4 pt-3">
              <Logo route="projects.index" />
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t('common.close_menu')}
                className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-ink/5 dark:text-stone-200 dark:hover:bg-white/10"
              >
                <X className="size-5" />
              </button>
            </div>
            {sidebar}
          </aside>
        </div>
      )}

      <FlashToasts />
    </div>
  )
}
