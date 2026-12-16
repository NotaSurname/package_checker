import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { usePage } from '@inertiajs/react'
import useTranslation from '~/hooks/use_translation'

export type Theme = 'light' | 'dark'

const COOKIE = 'app_theme'
const ONE_YEAR = 60 * 60 * 24 * 365

/**
 * Le thème est lu côté serveur depuis le cookie et posé sur <html data-theme>,
 * ce qui évite le flash au chargement.
 */
export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
  document.cookie = `${COOKIE}=${theme}; path=/; max-age=${ONE_YEAR}; samesite=lax`
}

export default function ThemeToggle() {
  const { props } = usePage()
  const { t } = useTranslation()
  const [theme, setTheme] = useState<Theme>(props.preferences?.theme ?? 'light')
  const isDark = theme === 'dark'

  const toggle = () => {
    const next: Theme = isDark ? 'light' : 'dark'
    setTheme(next)
    applyTheme(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t('theme.toggle')}
      title={isDark ? t('theme.to_light') : t('theme.to_dark')}
      className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-ink/5 hover:text-ink dark:text-stone-300 dark:hover:text-white dark:hover:bg-white/10"
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  )
}
