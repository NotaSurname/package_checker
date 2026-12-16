import { useEffect, useRef, useState } from 'react'
import { ChevronUp, SlidersHorizontal } from 'lucide-react'
import { usePage } from '@inertiajs/react'
import useTranslation from '~/hooks/use_translation'
import { applyTheme, type Theme } from '~/ui/components/theme_toggle'

type Props = {
  className?: string
}

const THEMES: { value: Theme; label: string }[] = [
  { value: 'light', label: 'theme.light' },
  { value: 'dark', label: 'theme.dark' },
]

/**
 * Chaque langue est affichée dans sa propre langue, elle n'est donc pas traduite.
 */
const LOCALES = [
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'English' },
]

/**
 * Même contrôle segmenté que le choix « Toutes / dependencies / devDependencies »
 * de la page d'analyse.
 */
const SEGMENTED_STYLES =
  'grid grid-cols-2 rounded-lg border border-line bg-paper p-0.5 dark:border-white/10 dark:bg-white/5'

const SEGMENT_STYLES =
  'min-h-9 cursor-pointer rounded-md px-3 text-sm font-medium transition-colors'

const SEGMENT_STATE_STYLES = {
  active: 'bg-white text-ink shadow-sm dark:bg-white/15 dark:text-white',
  inactive: 'text-muted hover:text-ink dark:text-stone-400 dark:hover:text-white',
}

const GROUP_LABEL_STYLES = 'text-xs font-semibold text-muted dark:text-stone-400'

/**
 * Menu déroulant du thème et de la langue. Il s'ouvre vers le haut : il est placé
 * en bas de la sidebar.
 */
export default function PreferencesMenu({ className = '' }: Props) {
  const { props } = usePage()
  const { t, locale, setLocale } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>(props.preferences?.theme ?? 'light')
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const closeOnOutsideClick = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setIsOpen(false)
    }
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setIsOpen(false)
      triggerRef.current?.focus()
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen])

  const selectTheme = (next: Theme) => {
    setTheme(next)
    applyTheme(next)
  }

  const selectLocale = (next: string) => {
    if (next !== locale) setLocale(next)
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="preferences-menu"
        className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted transition-colors hover:bg-ink/5 hover:text-ink aria-expanded:bg-ink/5 aria-expanded:text-ink dark:text-stone-400 dark:hover:bg-white/5 dark:hover:text-white dark:aria-expanded:bg-white/5 dark:aria-expanded:text-white"
      >
        <SlidersHorizontal aria-hidden className="size-4 shrink-0" />
        {t('preferences.title')}
        <ChevronUp
          aria-hidden
          className={`ml-auto size-4 shrink-0 transition-transform ${isOpen ? '' : 'rotate-180'}`}
        />
      </button>

      {isOpen && (
        <div
          id="preferences-menu"
          className="absolute inset-x-0 bottom-full z-20 mb-2 flex flex-col gap-4 rounded-xl border border-line bg-white p-3 shadow-lg dark:border-white/10 dark:bg-neutral-900"
        >
          <div className="flex flex-col gap-1.5">
            <p id="preferences-theme" className={GROUP_LABEL_STYLES}>
              {t('theme.label')}
            </p>
            <div role="group" aria-labelledby="preferences-theme" className={SEGMENTED_STYLES}>
              {THEMES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={theme === value}
                  onClick={() => selectTheme(value)}
                  className={`${SEGMENT_STYLES} ${SEGMENT_STATE_STYLES[theme === value ? 'active' : 'inactive']}`}
                >
                  {t(label)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <p id="preferences-locale" className={GROUP_LABEL_STYLES}>
              {t('locale.label')}
            </p>
            <div role="group" aria-labelledby="preferences-locale" className={SEGMENTED_STYLES}>
              {LOCALES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  lang={value}
                  aria-pressed={locale === value}
                  onClick={() => selectLocale(value)}
                  className={`${SEGMENT_STYLES} ${SEGMENT_STATE_STYLES[locale === value ? 'active' : 'inactive']}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
