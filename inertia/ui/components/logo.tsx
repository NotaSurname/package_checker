import { Link } from '@adonisjs/inertia/react'
import { type LinkRoute } from '~/types'
import useTranslation from '~/hooks/use_translation'

type Props = {
  route?: LinkRoute
}

/**
 * La marque reprend la syntaxe d'un range semver : `^` devant le nom.
 */
export default function Logo({ route = 'home' }: Props) {
  const { t } = useTranslation()

  return (
    <Link
      route={route}
      aria-label={t('common.home_label')}
      className="inline-flex items-center gap-2 rounded-md text-ink dark:text-white"
    >
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-lg bg-ink font-mono text-lg font-medium text-white dark:bg-stone-100 dark:text-neutral-950"
      >
        ^
      </span>
      <span className="text-base font-bold tracking-tight">package_checker</span>
    </Link>
  )
}
