import { type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import Logo from '~/ui/components/logo'
import Button from '~/ui/components/button'
import ThemeToggle from '~/ui/components/theme_toggle'
import FlashToasts from '~/ui/components/flash_toasts'
import LocaleSwitcher from '~/ui/components/locale_switcher'
import useTranslation from '~/hooks/use_translation'

/**
 * Layout de la zone démo (`/analyze`), accessible sans compte.
 */
export default function DemoLayout({ children }: { children: ReactNode }) {
  const { props } = usePage()
  const { t } = useTranslation()

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-line dark:border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <ThemeToggle />
            {props.user ? (
              <Button route="projects.index" size="sm">
                {t('common.dashboard')}
              </Button>
            ) : (
              <>
                <Button route="login" variant="ghost" size="sm">
                  {t('common.login')}
                </Button>
                <Button route="signup" size="sm" className="hidden sm:inline-flex">
                  {t('common.signup')}
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {children}
      </main>
      <FlashToasts />
    </div>
  )
}
