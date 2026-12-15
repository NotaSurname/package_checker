import { router } from '@inertiajs/react'
import useTranslation from '~/hooks/use_translation'

const COOKIE = 'app_locale'
const ONE_YEAR = 60 * 60 * 24 * 365

/**
 * Les traductions viennent du serveur (props partagées) : on pose le cookie
 * lu par `detect_user_locale_middleware`, puis on recharge les props.
 */
export default function LocaleSwitcher() {
  const { t, locale } = useTranslation()

  const toggle = () => {
    const next = locale === 'fr' ? 'en' : 'fr'
    document.cookie = `${COOKIE}=${next}; path=/; max-age=${ONE_YEAR}; samesite=lax`
    document.documentElement.lang = next
    router.reload()
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t('locale.switch')}
      title={t('locale.switch')}
      className="flex size-10 cursor-pointer items-center justify-center rounded-lg font-mono text-xs font-semibold text-muted transition-colors hover:bg-ink/5 hover:text-ink dark:text-stone-300 dark:hover:bg-white/10 dark:hover:text-white"
    >
      {t('locale.short')}
    </button>
  )
}
