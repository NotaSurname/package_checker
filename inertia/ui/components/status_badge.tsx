import type { DependencyStatus } from '~/types'

export type { DependencyStatus }

type Props = {
  status: DependencyStatus
}

/**
 * Même couleur pour un même statut partout dans l'app (MVP §9). Ce sont les seules
 * couleurs vives de l'interface. Palette vérifiée pour la lisibilité daltonienne :
 * « dépréciée » est en ambre et non en orange pour rester distincte de « vulnérable ».
 */
export const STATUS_CONFIG: Record<
  DependencyStatus,
  { label: string; badge: string; swatch: string }
> = {
  vulnerable: {
    label: 'Vulnérable',
    badge: 'border-red-600/30 bg-red-600/10 text-red-700 dark:text-red-400',
    swatch: 'bg-red-600',
  },
  deprecated: {
    label: 'Dépréciée',
    badge: 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300',
    swatch: 'bg-amber-500',
  },
  major: {
    label: 'Majeure en retard',
    badge: 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300',
    swatch: 'bg-violet-500',
  },
  abandoned: {
    label: 'Abandonnée',
    badge: 'border-stone-400/40 bg-stone-400/10 text-stone-600 dark:text-stone-300',
    swatch: 'bg-stone-400',
  },
  minor: {
    label: 'Mineure',
    badge: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
    swatch: 'bg-sky-500',
  },
  ok: {
    label: 'À jour',
    badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    swatch: 'bg-emerald-500',
  },
  unsupported: {
    label: 'Non supportée',
    badge: 'border-line bg-transparent text-muted dark:border-white/15 dark:text-stone-400',
    swatch: 'bg-line dark:bg-white/15',
  },
  error: {
    label: 'Erreur',
    badge:
      'border-dashed border-muted/60 bg-transparent text-muted dark:border-stone-400/50 dark:text-stone-400',
    swatch: 'bg-muted/40',
  },
}

export default function StatusBadge({ status }: Props) {
  const { label, badge, swatch } = STATUS_CONFIG[status]

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${badge}`}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${swatch}`} />
      {label}
    </span>
  )
}
