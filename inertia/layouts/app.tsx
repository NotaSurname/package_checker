import { useEffect, useState, type ReactNode } from 'react'
import { FolderGit2, LogOut, Menu, X } from 'lucide-react'
import { Link } from '@adonisjs/inertia/react'
import { router, usePage } from '@inertiajs/react'
import Logo from '~/ui/components/logo'
import ThemeToggle from '~/ui/components/theme_toggle'
import FlashToasts from '~/ui/components/flash_toasts'

const NAV_LINK_STYLES =
  'flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors'

/**
 * Layout de la zone connectée : sidebar à gauche, repliée derrière un bouton sur mobile.
 * Les projets, « Nouveau projet » et le fil arriveront avec la phase 5.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  const { props, url } = usePage()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => router.on('navigate', () => setIsOpen(false)), [])

  useEffect(() => {
    if (!isOpen) return
    const closeOnEscape = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false)
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [isOpen])

  const sidebar = (
    <div className="flex h-full flex-col gap-6 p-4">
      <nav aria-label="Navigation principale" className="flex flex-col gap-1">
        <Link
          route="projects.index"
          aria-current={url.startsWith('/projects') ? 'page' : undefined}
          className={`${NAV_LINK_STYLES} ${
            url.startsWith('/projects')
              ? 'bg-white text-ink shadow-sm dark:bg-white/10 dark:text-white'
              : 'text-muted hover:bg-ink/5 hover:text-ink dark:text-stone-400 dark:hover:bg-white/5 dark:hover:text-white'
          }`}
        >
          <FolderGit2 aria-hidden className="size-4" />
          Mes projets
        </Link>
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4 dark:border-white/10">
        {props.user && (
          <p
            className="truncate px-3 text-sm text-muted dark:text-stone-400"
            title={props.user.email}
          >
            {props.user.email}
          </p>
        )}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => router.post('/logout')}
            className={`${NAV_LINK_STYLES} cursor-pointer text-muted hover:bg-ink/5 hover:text-ink dark:text-stone-400 dark:hover:bg-white/5 dark:hover:text-white`}
          >
            <LogOut aria-hidden className="size-4" />
            Se déconnecter
          </button>
          <ThemeToggle />
        </div>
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
            aria-label="Ouvrir le menu"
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
            aria-label="Fermer le menu"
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
                aria-label="Fermer le menu"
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
