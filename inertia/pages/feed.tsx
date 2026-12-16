import { useState } from 'react'
import { Head, router } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { Archive, ArrowUpCircle, CheckCheck, ShieldAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import AppLayout from '~/layouts/app'
import type { EventType, FeedEventData, InertiaProps } from '~/types'
import Button from '~/ui/components/button'
import useTranslation from '~/hooks/use_translation'

type Translate = ReturnType<typeof useTranslation>['t']

type Props = InertiaProps<{
  events: FeedEventData[]
  pagination: { currentPage: number; lastPage: number }
}>

const EVENT_CONFIG: Record<EventType, { icon: LucideIcon; className: string }> = {
  new_cve: { icon: ShieldAlert, className: 'bg-red-600/10 text-red-700 dark:text-red-400' },
  new_major: {
    icon: ArrowUpCircle,
    className: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  },
  deprecated: { icon: Archive, className: 'bg-amber-500/15 text-amber-800 dark:text-amber-300' },
}

function formatRelative(iso: string, locale: string) {
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const minutes = Math.round((new Date(iso).getTime() - Date.now()) / 60_000)
  if (Math.abs(minutes) < 60) return format.format(minutes, 'minute')
  if (Math.abs(minutes) < 60 * 24) return format.format(Math.round(minutes / 60), 'hour')
  return format.format(Math.round(minutes / (60 * 24)), 'day')
}

function describe({ type, payload, packageName }: FeedEventData, t: Translate) {
  if (type === 'new_cve' && 'osvId' in payload) {
    return {
      title: t('feed.new_cve_title', { name: packageName }),
      detail:
        t('feed.new_cve_detail', {
          id: payload.osvId,
          severity: t(`severity.${payload.severity}`).toLowerCase(),
          summary: payload.summary,
        }) + (payload.fixedVersion ? t('feed.fixed_in', { version: payload.fixedVersion }) : ''),
    }
  }
  if (type === 'new_major' && 'version' in payload) {
    return {
      title: t('feed.new_major_title', { name: packageName, version: payload.version }),
      detail: t('feed.new_major_detail'),
    }
  }
  return {
    title: t('feed.deprecated_title', { name: packageName }),
    detail: ('message' in payload && payload.message) || t('feed.deprecated_detail'),
  }
}

export default function Feed({ events, pagination }: Props) {
  const { t, locale } = useTranslation()
  const [isMarking, setIsMarking] = useState(false)
  const hasUnread = events.some(({ isRead }) => !isRead)

  const markAllRead = () => {
    router.post(
      '/feed/read-all',
      {},
      {
        preserveScroll: true,
        onStart: () => setIsMarking(true),
        onFinish: () => setIsMarking(false),
      }
    )
  }

  const markRead = (uuid: string) => {
    router.post(`/feed/${uuid}/read`, {}, { preserveScroll: true })
  }

  return (
    <>
      <Head title={t('feed.title')} />

      <div className="flex max-w-3xl flex-col gap-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink dark:text-white">
              {t('feed.title')}
            </h1>
            <p className="text-muted dark:text-stone-400">{t('feed.description')}</p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={markAllRead}
            disabled={!hasUnread || isMarking}
          >
            <CheckCheck />
            {isMarking ? t('common.saving') : t('feed.mark_all_read')}
          </Button>
        </div>

        {events.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line p-10 text-center dark:border-white/15">
            <p className="font-semibold text-ink dark:text-white">{t('feed.empty_title')}</p>
            <p className="max-w-sm text-sm text-muted dark:text-stone-400">
              {t('feed.empty_text')}
            </p>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white dark:divide-white/10 dark:border-white/10 dark:bg-white/3">
            {events.map((event) => {
              const { icon: Icon, className } = EVENT_CONFIG[event.type]
              const { title, detail } = describe(event, t)

              return (
                <li
                  key={event.uuid}
                  className={`flex gap-4 p-4 sm:p-5 ${event.isRead ? '' : 'bg-paper/70 dark:bg-white/3'}`}
                >
                  <span
                    aria-hidden
                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${className}`}
                  >
                    <Icon className="size-4" />
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="flex items-start gap-2">
                      {!event.isRead && (
                        <>
                          <span
                            aria-hidden
                            className="mt-2 size-2 shrink-0 rounded-full bg-ink dark:bg-white"
                          />
                          <span className="sr-only">{t('feed.unread')}</span>
                        </>
                      )}
                      <span className="font-semibold text-ink dark:text-white">{title}</span>
                    </p>
                    <p className="text-sm text-muted dark:text-stone-400">{detail}</p>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <Link
                        route="projects.show"
                        routeParams={{ uuid: event.project.uuid }}
                        className="rounded font-mono text-ink underline underline-offset-4 dark:text-stone-200"
                      >
                        {event.project.name}
                      </Link>
                      <time dateTime={event.createdAt} className="text-muted dark:text-stone-400">
                        {formatRelative(event.createdAt, locale)}
                      </time>
                      {!event.isRead && (
                        <button
                          type="button"
                          onClick={() => markRead(event.uuid)}
                          className="cursor-pointer rounded font-medium text-muted underline underline-offset-4 hover:text-ink dark:text-stone-400 dark:hover:text-white"
                        >
                          {t('feed.mark_read')}
                        </button>
                      )}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        {pagination.lastPage > 1 && (
          <nav
            aria-label={t('feed.pagination')}
            className="flex items-center justify-between gap-3"
          >
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.currentPage <= 1}
              onClick={() => router.get('/feed', { page: pagination.currentPage - 1 })}
            >
              {t('feed.newer')}
            </Button>
            <span className="text-sm text-muted dark:text-stone-400">
              {t('feed.page', { current: pagination.currentPage, last: pagination.lastPage })}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.currentPage >= pagination.lastPage}
              onClick={() => router.get('/feed', { page: pagination.currentPage + 1 })}
            >
              {t('feed.older')}
            </Button>
          </nav>
        )}
      </div>
    </>
  )
}

Feed.layout = [AppLayout]
