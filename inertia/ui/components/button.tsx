import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { type LinkRoute } from '~/types'

type Props = {
  children: ReactNode
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type']
  variant?: 'primary' | 'secondary' | 'ghost' | 'inverse' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  route?: LinkRoute
  routeParams?: Record<string, string>
  disabled?: boolean
  className?: string
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick']
}

const BASE_STYLES =
  'inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-lg font-semibold transition-colors active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:shrink-0'

const SIZE_STYLES = {
  sm: 'min-h-9 gap-1.5 px-3 text-sm [&>svg]:size-4',
  md: 'min-h-11 gap-2 px-4 text-sm sm:text-base [&>svg]:size-4',
  lg: 'min-h-12 gap-2 px-5 text-base [&>svg]:size-5',
}

const VARIANT_STYLES = {
  primary:
    'bg-ink text-white hover:bg-ink/85 dark:bg-stone-100 dark:text-neutral-950 dark:hover:bg-white',
  secondary:
    'border border-line bg-white text-ink hover:border-ink/30 hover:bg-paper dark:border-white/15 dark:bg-white/5 dark:text-stone-100 dark:hover:bg-white/10',
  ghost:
    'bg-transparent text-muted hover:bg-ink/5 hover:text-ink dark:text-stone-300 dark:hover:bg-white/10 dark:hover:text-white',
  danger: 'bg-red-700 text-white hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-500',
  inverse:
    'bg-white text-ink hover:bg-white/90 focus-visible:outline-white dark:bg-neutral-950 dark:text-white dark:hover:bg-neutral-800 dark:focus-visible:outline-neutral-950',
}

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  route,
  routeParams,
  disabled = false,
  className = '',
  onClick,
}: Props) {
  const classes = `${BASE_STYLES} ${SIZE_STYLES[size]} ${VARIANT_STYLES[variant]} ${fullWidth ? 'w-full' : ''} ${className}`

  if (route) {
    return (
      <Link route={route} routeParams={routeParams} className={classes}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} className={classes} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  )
}
