import { type ReactNode } from 'react'
import { LogOut } from 'lucide-react'
import { router, usePage } from '@inertiajs/react'
import Logo from '~/ui/components/logo'
import Button from '~/ui/components/button'
import ThemeToggle from '~/ui/components/theme_toggle'
import FlashToasts from '~/ui/components/flash_toasts'

/**
 * Layout de la zone connectée. La sidebar des projets arrivera en phase 5.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  const { props } = usePage()

  return (
    <div className="flex min-h-full flex-col bg-neutral-50 dark:bg-neutral-950">
      <header className="border-b border-neutral-200 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo route="projects.index" />
          <div className="flex items-center gap-2">
            {props.user && (
              <span className="hidden text-sm text-neutral-500 sm:inline dark:text-stone-400">
                {props.user.email}
              </span>
            )}
            <ThemeToggle />
            <Button variant="secondary" size="sm" onClick={() => router.post('/logout')}>
              <LogOut />
              <span className="hidden sm:inline">Se déconnecter</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <FlashToasts />
    </div>
  )
}
