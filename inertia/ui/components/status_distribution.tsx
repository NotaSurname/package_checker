import type { DependencyStatus } from '~/types'
import { STATUS_CONFIG } from '~/ui/components/status_badge'
import useTranslation from '~/hooks/use_translation'

type Props = {
  counts: Partial<Record<DependencyStatus, number>>
  className?: string
}

const ORDER: DependencyStatus[] = [
  'vulnerable',
  'deprecated',
  'major',
  'abandoned',
  'minor',
  'ok',
  'error',
  'unsupported',
]

/**
 * Barre empilée + légende chiffrée. La légende porte toujours le libellé et le nombre :
 * la couleur seule ne suffit pas (contraste < 3:1 pour certains statuts sur fond clair).
 */
export default function StatusDistribution({ counts, className = '' }: Props) {
  const { t } = useTranslation()
  const entries = ORDER.map((status) => ({ status, count: counts[status] ?? 0 }))
  const total = entries.reduce((sum, { count }) => sum + count, 0)
  const visible = entries.filter(({ count }) => count > 0)

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div aria-hidden className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
        {total === 0 ? (
          <span className="flex-1 bg-line dark:bg-white/10" />
        ) : (
          visible.map(({ status, count }) => (
            <span
              key={status}
              title={`${t(`status.${status}`)} : ${count}`}
              style={{ flexGrow: count }}
              className={`basis-0 first:rounded-l-full last:rounded-r-full ${STATUS_CONFIG[status].swatch}`}
            />
          ))
        )}
      </div>

      <dl className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {entries
          .filter(({ status, count }) => count > 0 || ORDER.indexOf(status) < 6)
          .map(({ status, count }) => (
            <div key={status} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className={`size-2 rounded-full ${count === 0 ? 'bg-line dark:bg-white/15' : STATUS_CONFIG[status].swatch}`}
              />
              <dt className="text-muted dark:text-stone-400">{t(`status.${status}`)}</dt>
              <dd
                className={`tabular-nums ${count === 0 ? 'text-muted dark:text-stone-400' : 'font-semibold text-ink dark:text-white'}`}
              >
                {count}
              </dd>
            </div>
          ))}
      </dl>
    </div>
  )
}
