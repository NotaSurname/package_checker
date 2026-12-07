import { PackageCheck } from 'lucide-react'
import { Link } from '@adonisjs/inertia/react'
import { type LinkRoute } from '~/types'

type Props = {
  route?: LinkRoute
}

export default function Logo({ route = 'home' }: Props) {
  return (
    <Link
      route={route}
      aria-label="package_checker, accueil"
      className="inline-flex items-center gap-2 font-semibold tracking-tight text-neutral-900 dark:text-white"
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
        <PackageCheck className="size-5" />
      </span>
      <span className="font-mono text-sm sm:text-base">package_checker</span>
    </Link>
  )
}
