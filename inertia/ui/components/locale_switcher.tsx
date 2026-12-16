import useTranslation from '~/hooks/use_translation'

export default function LocaleSwitcher() {
  const { t, locale, setLocale } = useTranslation()

  return (
    <button
      type="button"
      onClick={() => setLocale(locale === 'fr' ? 'en' : 'fr')}
      aria-label={t('locale.switch')}
      title={t('locale.switch')}
      className="flex size-10 cursor-pointer items-center justify-center rounded-lg font-mono text-xs font-semibold text-muted transition-colors hover:bg-ink/5 hover:text-ink dark:text-stone-300 dark:hover:bg-white/10 dark:hover:text-white"
    >
      {t('locale.short')}
    </button>
  )
}
