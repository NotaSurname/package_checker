import type { DependencyStatus } from '~/types'

export type { DependencyStatus }

type Props = {
  status: DependencyStatus
}

/**
 * Même couleur pour un même statut partout dans l'app (MVP §9).
 */
const STATUS_CONFIG: Record<DependencyStatus, { label: string; className: string }> = {
  vulnerable: {
    label: 'Vulnérable',
    className: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
  },
  deprecated: {
    label: 'Dépréciée',
    className: 'border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400',
  },
  major: {
    label: 'Majeure',
    className: 'border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400',
  },
  abandoned: {
    label: 'Abandonnée',
    className: 'border-stone-500/30 bg-stone-500/10 text-stone-600 dark:text-stone-400',
  },
  minor: {
    label: 'Mineure',
    className: 'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400',
  },
  ok: {
    label: 'À jour',
    className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  unsupported: {
    label: 'Non supportée',
    className: 'border-neutral-500/30 bg-neutral-500/10 text-neutral-500',
  },
  error: {
    label: 'Erreur',
    className: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400',
  },
}

export default function StatusBadge({ status }: Props) {
  const { label, className } = STATUS_CONFIG[status]

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  )
}
