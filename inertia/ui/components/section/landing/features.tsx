import type { ReactNode } from 'react'
import { Activity, ArrowUpCircle, Newspaper, ShieldAlert, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import SectionHeading from '~/ui/components/section/landing/section_heading'
import StatusBadge from '~/ui/components/status_badge'
import useTranslation from '~/hooks/use_translation'

type Translation = ReturnType<typeof useTranslation>

type Feature = {
  key: string
  icon: LucideIcon
  detail: ((translation: Translation) => ReactNode) | null
  className: string
}

/**
 * Barème réel du score (MVP §5.3), affiché tel quel pour que le score soit explicable.
 */
const PENALTIES = [
  { key: 'severe_vulnerability', points: -20 },
  { key: 'mild_vulnerability', points: -8 },
  { key: 'deprecated', points: -10 },
  { key: 'major', points: -6 },
  { key: 'abandoned', points: -5 },
  { key: 'minor', points: -1 },
]

const FEATURES: Feature[] = [
  {
    key: 'score',
    icon: Activity,
    detail: ({ t }) => (
      <table className="w-full text-sm">
        <caption className="sr-only">{t('landing.features.penalties_caption')}</caption>
        <tbody className="divide-y divide-line dark:divide-white/10">
          {PENALTIES.map(({ key, points }) => (
            <tr key={key}>
              <th
                scope="row"
                className="py-2 pr-4 text-left font-normal text-muted dark:text-stone-400"
              >
                {t(`landing.features.penalties.${key}`)}
              </th>
              <td className="py-2 text-right font-mono tabular-nums text-ink dark:text-stone-200">
                {points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    ),
    className: 'md:row-span-2',
  },
  {
    key: 'vulnerabilities',
    icon: ShieldAlert,
    detail: ({ t }) => (
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <StatusBadge status="vulnerable" />
        <span className="font-mono text-ink dark:text-stone-200">CVE-2021-3749</span>
        <span className="text-muted dark:text-stone-400">{t('landing.features.fixed_in')}</span>
      </p>
    ),
    className: '',
  },
  {
    key: 'major',
    icon: ArrowUpCircle,
    detail: ({ t }) => (
      <p className="font-mono text-sm text-muted dark:text-stone-400">
        5.3.4 <span aria-label={t('landing.features.to')}>→</span>{' '}
        <span className="text-violet-700 dark:text-violet-300">7.1.1</span>
      </p>
    ),
    className: '',
  },
  {
    key: 'changelogs',
    icon: Sparkles,
    detail: ({ rich }) => (
      <p className="rounded-lg bg-paper px-3 py-2 text-sm text-muted dark:bg-white/5 dark:text-stone-400">
        {rich('landing.features.summary_example', {
          mono: (chunks) => (
            <span className="font-mono text-ink dark:text-stone-200">{chunks}</span>
          ),
        })}
      </p>
    ),
    className: 'md:col-span-2',
  },
  {
    key: 'feed',
    icon: Newspaper,
    detail: null,
    className: 'md:col-span-3',
  },
]

export default function Features() {
  const translation = useTranslation()
  const { t } = translation

  return (
    <section
      id="fonctionnalites"
      aria-labelledby="fonctionnalites-title"
      className="scroll-mt-20 border-t border-line px-4 py-20 sm:px-6 md:py-28 dark:border-white/10"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <SectionHeading
          id="fonctionnalites-title"
          title={t('landing.features.title')}
          description={t('landing.features.description')}
        />

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3 dark:border-white/10 dark:bg-white/10">
          {FEATURES.map(({ key, icon: Icon, detail, className }) => (
            <article
              key={key}
              className={`flex flex-col gap-4 bg-paper p-6 sm:p-8 dark:bg-neutral-950 ${className}`}
            >
              <Icon aria-hidden className="size-5 text-ink dark:text-stone-200" />
              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-bold tracking-tight text-ink dark:text-white">
                  {t(`landing.features.${key}.title`)}
                </h3>
                <p className="text-muted dark:text-stone-400">
                  {t(`landing.features.${key}.description`)}
                </p>
              </div>
              {detail && <div className="mt-auto pt-2">{detail(translation)}</div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
