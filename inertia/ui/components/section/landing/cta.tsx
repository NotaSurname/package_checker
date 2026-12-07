import { usePage } from '@inertiajs/react'
import { ArrowRight } from 'lucide-react'
import Button from '~/ui/components/button'

export default function Cta() {
  const { props } = usePage()

  return (
    <section className="px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-10 sm:px-10 sm:py-14 md:flex-row md:items-center md:justify-between dark:border-white/10 dark:bg-white/5">
        <div className="flex max-w-xl flex-col gap-3">
          <h2 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
            Crée ton compte pour suivre tes projets
          </h2>
          <p className="text-neutral-600 dark:text-stone-200/60">
            Enregistre tes projets et sois prévenu des nouvelles failles, versions majeures et
            dépréciations dès qu’elles apparaissent.
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <Button route="analyze" variant="secondary" size="lg">
            Essayer sans compte
          </Button>
          {props.user ? (
            <Button route="projects.index" size="lg">
              Mon dashboard
              <ArrowRight />
            </Button>
          ) : (
            <Button route="signup" size="lg">
              Créer un compte
              <ArrowRight />
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
