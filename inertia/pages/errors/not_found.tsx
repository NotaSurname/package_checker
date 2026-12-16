import { Head } from '@inertiajs/react'
import Button from '~/ui/components/button'
import useTranslation from '~/hooks/use_translation'

export default function NotFound() {
  const { t } = useTranslation()

  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-3 px-4 text-center">
      <Head title={t('errors.not_found.title')} />
      <p className="font-mono text-6xl font-medium text-line dark:text-white/15">404</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
        {t('errors.not_found.title')}
      </h1>
      <p className="max-w-md text-muted dark:text-stone-400">{t('errors.not_found.text')}</p>
      <Button route="home" className="mt-3">
        {t('common.back_home')}
      </Button>
    </main>
  )
}
