import { type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import Logo from '~/ui/components/logo'
import Button from '~/ui/components/button'
import ThemeToggle from '~/ui/components/theme_toggle'
import FlashToasts from '~/ui/components/flash_toasts'

/**
 * Layout de la zone démo (`/analyze`), accessible sans compte.
 */
export default function DemoLayout({ children }: { children: ReactNode }) {
  const { props } = usePage()

  return (
    <div className="flex min-h-full flex-col bg-neutral-50 dark:bg-neutral-950">
      <header className="border-b border-neutral-200 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {props.user ? (
              <Button route="projects.index" size="sm">
                Mon dashboard
              </Button>
            ) : (
              <Button route="login" variant="secondary" size="sm">
                Se connecter
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <FlashToasts />
    </div>
  )
}
