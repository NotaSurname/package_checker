import { Link } from '@adonisjs/inertia/react'
import { usePage } from '@inertiajs/react'
import Button from '~/ui/components/button'
import useTranslation from '~/hooks/use_translation'

export default function Cta() {
  const { props } = usePage()
  const { t } = useTranslation()

  return (
    <section aria-labelledby="cta-title" className="px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 rounded-2xl bg-ink px-6 py-12 text-white sm:px-12 sm:py-16 md:flex-row md:items-end md:justify-between dark:bg-stone-100 dark:text-neutral-950">
        <div className="flex max-w-xl flex-col gap-3">
          <h2
            id="cta-title"
            className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl"
          >
            {t('landing.cta.title')}
          </h2>
          <p className="text-lg text-white/75 dark:text-neutral-950/75">{t('landing.cta.text')}</p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-4 sm:flex-row sm:items-center">
          {props.user ? (
            <Button route="projects.index" variant="inverse" size="lg">
              {t('common.dashboard')}
            </Button>
          ) : (
            <Button route="signup" variant="inverse" size="lg">
              {t('common.signup')}
            </Button>
          )}
          <Link
            route="analyze"
            className="rounded-md font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white focus-visible:outline-white dark:decoration-neutral-950/40 dark:focus-visible:outline-neutral-950 dark:hover:decoration-neutral-950"
          >
            {t('landing.cta.try')}
          </Link>
        </div>
      </div>
    </section>
  )
}
