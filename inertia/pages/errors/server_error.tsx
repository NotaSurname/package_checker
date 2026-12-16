import { Head } from '@inertiajs/react'
import Button from '~/ui/components/button'
import useTranslation from '~/hooks/use_translation'

export default function ServerError() {
  const { t } = useTranslation()

  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-3 px-4 text-center">
      <Head title={t('errors.server_error.title')} />
      <p className="font-mono text-6xl font-medium text-line dark:text-white/15">500</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
        {t('errors.server_error.heading')}
      </h1>
      <p className="max-w-md text-muted dark:text-stone-400">{t('errors.server_error.text')}</p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <Button onClick={() => window.location.reload()}>{t('common.retry')}</Button>
        <Button route="home" variant="secondary">
          {t('common.back_home')}
        </Button>
      </div>
    </main>
  )
}
