import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { type LinkRoute } from '~/types'

type Props = {
  children: ReactNode
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type']
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  route?: LinkRoute
  disabled?: boolean
  className?: string
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick']
}

const BASE_STYLES =
  'inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-lg font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:shrink-0'

const SIZE_STYLES = {
  sm: 'gap-1.5 px-3 py-1.5 text-sm [&>svg]:size-4',
  md: 'gap-2 px-4 py-2.5 text-sm sm:text-base [&>svg]:size-4',
  lg: 'gap-2 px-5 py-3 text-base [&>svg]:size-5',
}

const VARIANT_STYLES = {
  primary:
    'bg-neutral-900 text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200',
  secondary:
    'border border-neutral-300 bg-transparent text-neutral-900 hover:bg-neutral-100 dark:border-white/15 dark:text-white dark:hover:bg-white/10',
  ghost:
    'bg-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-stone-300 dark:hover:bg-white/10 dark:hover:text-white',
}

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  route,
  disabled = false,
  className = '',
  onClick,
}: Props) {
  const classes = `${BASE_STYLES} ${SIZE_STYLES[size]} ${VARIANT_STYLES[variant]} ${fullWidth ? 'w-full' : ''} ${className}`

  if (route) {
    return (
      <Link route={route} className={classes}>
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
